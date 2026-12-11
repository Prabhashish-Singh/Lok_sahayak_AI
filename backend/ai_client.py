from __future__ import annotations

import time
from pathlib import Path
from typing import Any, Optional, Tuple

import httpx
from fastapi import HTTPException

try:
    from backend.model_config import BASE_DIR, ModelConfig
except ImportError:
    from model_config import BASE_DIR, ModelConfig

TRANSIENT_HTTP_STATUSES = {429, 500, 502, 503, 504}


def _retry_delay(attempt: int) -> float:
    return min(4.0, 0.5 * (2 ** attempt))


def _raise_for_upstream_status(status_code: int, provider: str, detail_text: str, model_id: str) -> None:
    """Map upstream HTTP status codes to accurate FastAPI HTTPExceptions."""
    snippet = detail_text.strip()[:300]
    if status_code == 401:
        raise HTTPException(
            status_code=401,
            detail=f"{provider} authentication failed (401). Check your API token configuration. {snippet}",
        )
    if status_code == 403:
        raise HTTPException(
            status_code=403,
            detail=f"{provider} access denied (403) for model '{model_id}'. Check token permissions or gated access. {snippet}",
        )
    if status_code == 404:
        raise HTTPException(
            status_code=404,
            detail=(
                f"{provider} model not found (404) for '{model_id}'. "
                f"Verify the model ID and active inference endpoint/provider. {snippet}"
            ),
        )
    if status_code == 429:
        raise HTTPException(
            status_code=429,
            detail=f"{provider} rate limit exceeded (429). Please retry shortly. {snippet}",
        )
    if status_code in (400, 422):
        raise HTTPException(
            status_code=502,
            detail=f"{provider} rejected the inference request ({status_code}): {snippet}",
        )
    if status_code == 504:
        raise HTTPException(
            status_code=504,
            detail=f"{provider} request timed out (504). {snippet}",
        )
    raise HTTPException(
        status_code=502 if status_code >= 500 else status_code,
        detail=f"{provider} upstream error ({status_code}): {snippet}",
    )


def _extract_adaption_message(exc: Exception) -> str:
    body = getattr(exc, "body", None)
    if isinstance(body, dict):
        err = body.get("error")
        if isinstance(err, dict) and err.get("message"):
            return str(err["message"])
        if body.get("detail"):
            return str(body["detail"])
    return str(exc)


class AIClientRuntime:
    """Manages AI inference calls across Adaption API, Hugging Face endpoints, and local PEFT."""

    def __init__(self, config: ModelConfig) -> None:
        self.config = config
        self.local_model: Any = None
        self.local_tokenizer: Any = None
        self.base_model: Any = None
        self.base_tokenizer: Any = None
        self.whisper_model: Any = None

    def resolve_checkpoint_target(self) -> Tuple[str, bool]:
        """Return (resolved_path_or_repo_id, is_local_dir_ready)."""
        raw = self.config.local_checkpoint
        candidate = Path(raw)
        if not candidate.is_absolute():
            local_path = BASE_DIR / candidate
        else:
            local_path = candidate

        if local_path.is_dir():
            adapter_config = local_path / "adapter_config.json"
            weights_safetensors = local_path / "adapter_model.safetensors"
            weights_bin = local_path / "adapter_model.bin"
            ready = adapter_config.is_file() and (weights_safetensors.is_file() or weights_bin.is_file())
            return str(local_path), ready

        # If not a local directory, treat as a Hugging Face repo ID when formatted as owner/repo.
        is_hf_repo = "/" in raw and not raw.startswith(".") and not raw.startswith("/")
        return raw, is_hf_repo

    def checkpoint_ready(self) -> bool:
        if self.config.mode == "adaption_api":
            return bool(self.config.adaption_api_key and self.config.adaption_model)
        if self.config.mode == "huggingface_endpoint":
            return bool(self.config.hf_token and self.config.hf_model_id)
        _, ready = self.resolve_checkpoint_target()
        return ready

    def _get_adaption_client(self) -> Any:
        try:
            from adaption import Adaption
        except ImportError as exc:
            raise HTTPException(
                status_code=500,
                detail="The 'adaption' Python SDK is not installed.",
            ) from exc

        if not self.config.adaption_api_key:
            raise HTTPException(
                status_code=401,
                detail="ADAPTION_API_KEY is not configured.",
            )

        return Adaption(
            api_key=self.config.adaption_api_key,
            base_url=self.config.adaption_base_url,
            timeout=self.config.request_timeout_seconds,
            max_retries=self.config.max_retries,
        )

    def _call_adaption_single(self, client: Any, model_id: str, system_prompt: str, user_prompt: str) -> str:
        from adaption import (
            APIConnectionError,
            APIStatusError,
            APITimeoutError,
        )

        try:
            response = client.responses.create(
                model=model_id,
                instructions=system_prompt,
                input=user_prompt,
                max_output_tokens=max(self.config.max_new_tokens, 1024),
            )
        except APITimeoutError as exc:
            raise HTTPException(
                status_code=504,
                detail=f"Adaption API timed out after {self.config.request_timeout_seconds}s: {exc}",
            ) from exc
        except APIConnectionError as exc:
            raise HTTPException(
                status_code=503,
                detail=f"Cannot reach Adaption API at {self.config.adaption_base_url}: {exc}",
            ) from exc
        except APIStatusError as exc:
            _raise_for_upstream_status(
                exc.status_code,
                "Adaption API",
                _extract_adaption_message(exc),
                model_id,
            )

        output_text = getattr(response, "output_text", None)
        if output_text is None:
            output_text = str(response)
        return output_text

    def generate_adaption_reply(self, system_prompt: str, user_prompt: str) -> Tuple[str, str]:
        client = self._get_adaption_client()
        tuned_text = self._call_adaption_single(
            client,
            self.config.adaption_model,
            system_prompt,
            user_prompt,
        )
        base_text = ""
        if self.config.adaption_base_model:
            base_text = self._call_adaption_single(
                client,
                self.config.adaption_base_model,
                system_prompt,
                user_prompt,
            )
        return tuned_text, base_text

    def generate_huggingface_reply(self, system_prompt: str, user_prompt: str) -> Tuple[str, str]:
        if not self.config.hf_token:
            raise HTTPException(
                status_code=401,
                detail="HF_TOKEN is not configured for Hugging Face inference.",
            )

        endpoint = self.config.hf_endpoint_url.rstrip("/")
        model_id = self.config.hf_model_id
        headers = {
            "Authorization": f"Bearer {self.config.hf_token}",
            "Content-Type": "application/json",
        }

        is_chat_completions = endpoint.endswith("/v1/chat/completions") or endpoint.endswith("/chat/completions")
        if is_chat_completions:
            payload: dict[str, Any] = {
                "model": model_id,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "max_tokens": max(self.config.max_new_tokens, 768),
                "temperature": 0.3,
            }
            url = endpoint
        else:
            # Dedicated HF Inference Endpoint / TGI text-generation endpoint
            combined_prompt = f"{system_prompt}\n\n{user_prompt}"
            payload = {
                "inputs": combined_prompt,
                "parameters": {
                    "max_new_tokens": max(self.config.max_new_tokens, 768),
                    "temperature": 0.3,
                    "return_full_text": False,
                },
            }
            url = endpoint

        last_exc: Optional[Exception] = None
        response: Optional[httpx.Response] = None

        with httpx.Client(timeout=self.config.request_timeout_seconds) as client:
            for attempt in range(self.config.max_retries + 1):
                try:
                    response = client.post(url, headers=headers, json=payload)
                except httpx.TimeoutException as exc:
                    last_exc = exc
                    if attempt < self.config.max_retries:
                        time.sleep(_retry_delay(attempt))
                        continue
                    raise HTTPException(
                        status_code=504,
                        detail=f"Hugging Face endpoint timed out after {self.config.request_timeout_seconds}s.",
                    ) from exc
                except httpx.HTTPError as exc:
                    last_exc = exc
                    if attempt < self.config.max_retries:
                        time.sleep(_retry_delay(attempt))
                        continue
                    raise HTTPException(
                        status_code=503,
                        detail=f"Cannot reach Hugging Face endpoint at {url}: {exc}",
                    ) from exc

                if response.status_code in TRANSIENT_HTTP_STATUSES and attempt < self.config.max_retries:
                    time.sleep(_retry_delay(attempt))
                    continue
                break

        if response is None:
            raise HTTPException(
                status_code=503,
                detail=f"Hugging Face request failed: {last_exc}",
            )

        if not response.is_success:
            detail_text = response.text
            try:
                body = response.json()
                if isinstance(body, dict):
                    err = body.get("error")
                    if isinstance(err, dict):
                        detail_text = str(err.get("message") or err)
                    elif err:
                        detail_text = str(err)
            except ValueError:
                pass
            _raise_for_upstream_status(response.status_code, "Hugging Face", detail_text, model_id)

        try:
            data = response.json()
        except ValueError as exc:
            raise HTTPException(
                status_code=502,
                detail="Hugging Face endpoint returned non-JSON response.",
            ) from exc

        if isinstance(data, dict) and "choices" in data:
            choices = data.get("choices") or []
            if choices:
                msg = choices[0].get("message") or {}
                content = msg.get("content") or choices[0].get("text") or ""
                return str(content), ""
        if isinstance(data, list) and data and isinstance(data[0], dict):
            return str(data[0].get("generated_text") or ""), ""
        if isinstance(data, dict) and "generated_text" in data:
            return str(data["generated_text"]), ""

        raise HTTPException(
            status_code=502,
            detail="Hugging Face endpoint returned an unexpected payload structure.",
        )

    def load_local_peft(self) -> None:
        if self.local_model is not None:
            return

        checkpoint, ready = self.resolve_checkpoint_target()
        if not ready:
            raise HTTPException(
                status_code=404,
                detail=(
                    f"Local PEFT checkpoint '{checkpoint}' was not found or is missing "
                    "adapter_config.json / adapter_model.safetensors."
                ),
            )

        try:
            import torch
            from peft import PeftModel
            from transformers import AutoModelForCausalLM, AutoTokenizer
        except ImportError as exc:
            raise HTTPException(
                status_code=500,
                detail=f"Required local PEFT dependencies are missing: {exc}",
            ) from exc

        base_name = self.config.local_base_model
        token = self.config.hf_token
        dtype = torch.bfloat16 if torch.cuda.is_available() else torch.float32

        try:
            self.base_tokenizer = AutoTokenizer.from_pretrained(base_name, token=token)
            self.base_model = AutoModelForCausalLM.from_pretrained(
                base_name,
                torch_dtype=dtype,
                device_map="auto" if torch.cuda.is_available() else None,
                token=token,
            )
            self.local_model = PeftModel.from_pretrained(self.base_model, checkpoint, token=token)
            self.local_model.eval()
            self.local_tokenizer = self.base_tokenizer
        except Exception as exc:
            raise HTTPException(
                status_code=503,
                detail=f"Failed to load local PEFT model '{base_name}' with adapter '{checkpoint}': {exc}",
            ) from exc

    def _generate_with_transformers(self, model: Any, tokenizer: Any, system_prompt: str, user_prompt: str) -> str:
        import torch

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        if hasattr(tokenizer, "apply_chat_template") and getattr(tokenizer, "chat_template", None):
            prompt_text = tokenizer.apply_chat_template(
                messages,
                tokenize=False,
                add_generation_prompt=True,
            )
        else:
            prompt_text = f"{system_prompt}\n\n{user_prompt}"

        inputs = tokenizer(prompt_text, return_tensors="pt")
        device = next(model.parameters()).device
        inputs = {k: v.to(device) for k, v in inputs.items()}
        input_len = inputs["input_ids"].shape[-1]

        with torch.no_grad():
            output = model.generate(
                **inputs,
                max_new_tokens=self.config.max_new_tokens,
                do_sample=False,
            )

        generated_tokens = output[0][input_len:]
        return tokenizer.decode(generated_tokens, skip_special_tokens=True)

    def generate_local_peft_reply(self, system_prompt: str, user_prompt: str) -> Tuple[str, str]:
        self.load_local_peft()
        tuned_text = self._generate_with_transformers(
            self.local_model,
            self.local_tokenizer,
            system_prompt,
            user_prompt,
        )
        base_text = ""
        if hasattr(self.local_model, "disable_adapter"):
            with self.local_model.disable_adapter():
                base_text = self._generate_with_transformers(
                    self.local_model,
                    self.local_tokenizer,
                    system_prompt,
                    user_prompt,
                )
        return tuned_text, base_text
