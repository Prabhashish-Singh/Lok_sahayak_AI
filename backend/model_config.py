from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from typing import Literal, Optional

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

ModelMode = Literal["adaption_api", "huggingface_endpoint", "local_peft"]

VALID_MODEL_MODES = {"adaption_api", "huggingface_endpoint", "local_peft"}
DEFAULT_ADAPTION_BASE_URL = "https://api.prod.adaptionlabs.ai"
DEFAULT_ADAPTION_MODEL = "gemma-4-26b-a4b-it"
DEFAULT_HF_ROUTER_URL = "https://router.huggingface.co/v1/chat/completions"
DEFAULT_HF_MODEL_ID = "PrabhashishSingh/adaption_starter_punjabi_sft_examples"
DEFAULT_LOCAL_BASE_MODEL = "Qwen/Qwen3.5-4B"


def _clean_env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


def _parse_int_env(name: str, default: int, *, minimum: int = 0, maximum: int = 4096) -> int:
    raw = _clean_env(name)
    if not raw:
        return default
    try:
        value = int(raw)
    except ValueError as exc:
        raise RuntimeError(f"Environment variable {name} must be an integer, got {raw!r}") from exc
    return max(minimum, min(maximum, value))


def _parse_float_env(name: str, default: float, *, minimum: float = 1.0, maximum: float = 300.0) -> float:
    raw = _clean_env(name)
    if not raw:
        return default
    try:
        value = float(raw)
    except ValueError as exc:
        raise RuntimeError(f"Environment variable {name} must be a number, got {raw!r}") from exc
    return max(minimum, min(maximum, value))


@dataclass(frozen=True)
class ModelConfig:
    """Centralized configuration for all supported AI model backends."""

    mode: ModelMode
    request_timeout_seconds: float
    max_retries: int
    max_new_tokens: int

    # Adaption API settings
    adaption_api_key: Optional[str]
    adaption_base_url: str
    adaption_model: str
    adaption_base_model: Optional[str]

    # Hugging Face Inference Endpoint / Router settings
    hf_model_id: str
    hf_endpoint_url: str
    hf_token: Optional[str]

    # Local PEFT settings
    local_base_model: str
    local_checkpoint: str

    @property
    def active_model_id(self) -> str:
        if self.mode == "adaption_api":
            return self.adaption_model
        if self.mode == "huggingface_endpoint":
            return self.hf_model_id
        return f"{self.local_base_model} + {self.local_checkpoint}"

    @property
    def active_endpoint(self) -> str:
        if self.mode == "adaption_api":
            return self.adaption_base_url
        if self.mode == "huggingface_endpoint":
            return self.hf_endpoint_url or DEFAULT_HF_ROUTER_URL
        return "local_peft"


def load_model_config() -> ModelConfig:
    """Load and validate model configuration from environment variables."""
    load_dotenv(BASE_DIR / ".env", override=False)

    mode_raw = _clean_env("MODEL_MODE", "adaption_api").lower()
    if mode_raw not in VALID_MODEL_MODES:
        raise RuntimeError(
            "MODEL_MODE must be 'adaption_api', 'huggingface_endpoint', or 'local_peft'; "
            "mock mode is not supported."
        )

    adaption_key = _clean_env("ADAPTION_API_KEY") or _clean_env("ADAPTATION_API_KEY") or None
    adaption_base_url = (_clean_env("ADAPTION_BASE_URL") or DEFAULT_ADAPTION_BASE_URL).rstrip("/")
    adaption_model = _clean_env("ADAPTION_MODEL") or _clean_env("ADAPTATION_MODEL") or DEFAULT_ADAPTION_MODEL
    adaption_base_model = _clean_env("ADAPTION_BASE_MODEL") or None

    hf_model_id = _clean_env("HF_MODEL_ID") or DEFAULT_HF_MODEL_ID
    hf_endpoint_url = _clean_env("HF_ENDPOINT_URL") or DEFAULT_HF_ROUTER_URL
    hf_token = (
        _clean_env("HF_TOKEN")
        or _clean_env("HUGGINGFACEHUB_API_TOKEN")
        or _clean_env("HUGGINGFACE_TOKEN")
        or None
    )

    local_base_model = _clean_env("BASE_MODEL_NAME") or DEFAULT_LOCAL_BASE_MODEL
    local_checkpoint = _clean_env("CHECKPOINT_DIR") or DEFAULT_HF_MODEL_ID

    return ModelConfig(
        mode=mode_raw,  # type: ignore[arg-type]
        request_timeout_seconds=_parse_float_env("AI_REQUEST_TIMEOUT", 45.0, minimum=5.0, maximum=300.0),
        max_retries=_parse_int_env("AI_MAX_RETRIES", 2, minimum=0, maximum=5),
        max_new_tokens=_parse_int_env("MAX_NEW_TOKENS", 512, minimum=64, maximum=4096),
        adaption_api_key=adaption_key,
        adaption_base_url=adaption_base_url,
        adaption_model=adaption_model,
        adaption_base_model=adaption_base_model,
        hf_model_id=hf_model_id,
        hf_endpoint_url=hf_endpoint_url,
        hf_token=hf_token,
        local_base_model=local_base_model,
        local_checkpoint=local_checkpoint,
    )
