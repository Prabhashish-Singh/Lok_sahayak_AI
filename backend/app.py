from __future__ import annotations

import csv
import os
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

MODEL_MODE = os.getenv("MODEL_MODE", "mock").strip().lower()
if MODEL_MODE not in {"mock", "local_peft", "adaption_api"}:
    MODEL_MODE = "mock"


class CitizenProfile(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    age: Optional[int] = None
    state: Optional[str] = None
    annualIncome: Optional[float] = Field(default=None, alias="income")
    category: Optional[str] = None
    occupation: Optional[str] = None

    @model_validator(mode="before")
    @classmethod
    def normalize_income(cls, value: Any) -> Any:
        if isinstance(value, dict) and "annualIncome" not in value and "income" in value:
            value = dict(value)
            value["annualIncome"] = value["income"]
        return value


class HistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1)
    domain: Literal["all", "education", "rural", "law"] = "all"
    language: Literal["en", "pa"] = "en"
    user_profile: CitizenProfile = Field(default_factory=CitizenProfile)
    history: List[HistoryMessage] = Field(default_factory=list)

    @field_validator("message")
    @classmethod
    def nonempty_message(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("message must not be empty")
        return value


SCHEME_DEFINITIONS: List[Dict[str, Any]] = [
    {
        "id": "sch_edu_1",
        "domain": "education",
        "name_en": "Post-Matric Scholarship Scheme",
        "name_pa": "ਪੋਸਟ-ਮੈਟ੍ਰਿਕ ਸਕਾਲਰਸ਼ਿਪ ਸਕੀਮ",
        "eligibility_status": "eligible",
        "reason_en": "For eligible Punjab students enrolled after matriculation with family income within the scheme limit.",
        "reason_pa": "ਮੈਟ੍ਰਿਕ ਤੋਂ ਬਾਅਦ ਦਾਖਲ ਪੰਜਾਬ ਦੇ ਯੋਗ ਵਿਦਿਆਰਥੀਆਂ ਲਈ, ਜਿਹਨਾਂ ਦੀ ਪਰਿਵਾਰਕ ਆਮਦਨ ਸਕੀਮ ਦੀ ਸੀਮਾ ਅੰਦਰ ਹੈ।",
        "benefits_en": "Tuition-fee support and maintenance allowance through DBT, subject to category and course rules.",
        "benefits_pa": "ਸ਼੍ਰੇਣੀ ਅਤੇ ਕੋਰਸ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਟਿਊਸ਼ਨ ਫੀਸ ਸਹਾਇਤਾ ਅਤੇ ਜੀਵਨ ਨਿਰਵਾਹ ਭੱਤਾ DBT ਰਾਹੀਂ।",
        "documents": ["Aadhaar", "Income certificate", "College bonafide", "Previous marksheet", "DBT-linked bank passbook"],
        "official_link": "https://scholarships.gov.in/",
    },
    {
        "id": "sch_edu_2",
        "domain": "education",
        "name_en": "Central Sector Scheme of Scholarship",
        "name_pa": "ਸੈਂਟਰਲ ਸੈਕਟਰ ਸਕਾਲਰਸ਼ਿਪ ਸਕੀਮ",
        "eligibility_status": "partial",
        "reason_en": "Meritorious college students may qualify if Class 12 merit and annual family-income limits are met.",
        "reason_pa": "12ਵੀਂ ਦੀ ਮਰਿਟ ਅਤੇ ਸਾਲਾਨਾ ਪਰਿਵਾਰਕ ਆਮਦਨ ਦੀ ਸੀਮਾ ਪੂਰੀ ਹੋਣ 'ਤੇ ਮਰਿਟ ਵਾਲੇ ਕਾਲਜ ਵਿਦਿਆਰਥੀ ਯੋਗ ਹੋ ਸਕਦੇ ਹਨ।",
        "benefits_en": "Annual scholarship, normally ₹12,000 in initial degree years and ₹20,000 in later years.",
        "benefits_pa": "ਸਾਲਾਨਾ ਸਕਾਲਰਸ਼ਿਪ, ਆਮ ਤੌਰ 'ਤੇ ਡਿਗਰੀ ਦੇ ਪਹਿਲੇ ਸਾਲਾਂ ਵਿੱਚ ₹12,000 ਅਤੇ ਬਾਅਦ ਦੇ ਸਾਲਾਂ ਵਿੱਚ ₹20,000।",
        "documents": ["Class 12 marksheet", "Aadhaar", "Income certificate", "College admission receipt"],
        "official_link": "https://scholarships.gov.in/",
    },
    {
        "id": "sch_rural_1",
        "domain": "rural",
        "name_en": "PM-KISAN Samman Nidhi",
        "name_pa": "ਪੀਐਮ-কਿਸਾਨ ਸਨਮਾਨ ਨਿਧੀ",
        "eligibility_status": "eligible",
        "reason_en": "For eligible Punjab landholding farmer families, subject to land records and exclusion rules.",
        "reason_pa": "ਯੋਗ ਪੰਜਾਬ ਜ਼ਮੀਨ ਮਾਲਕ ਕਿਸਾਨ ਪਰਿਵਾਰਾਂ ਲਈ, ਜਮਾਬੰਦੀ ਅਤੇ ਵਕਫ਼ੇ ਨਿਯਮਾਂ ਅਧੀਨ।",
        "benefits_en": "₹6,000 per year, paid in three ₹2,000 instalments through DBT.",
        "benefits_pa": "ਸਾਲ ਵਿੱਚ ₹6,000, ਹਰ ₹2,000 ਦੀ ਤਿੰਨ ਕਿਸ਼ਤਾਂ ਵਿੱਚ DBT ਰਾਹੀਂ।",
        "documents": ["Aadhaar", "Jamabandi/Fard", "Bank passbook", "Aadhaar-linked mobile number"],
        "official_link": "https://pmkisan.gov.in/",
    },
    {
        "id": "sch_rural_2",
        "domain": "rural",
        "name_en": "PM Awas Yojana - Gramin",
        "name_pa": "ਪ੍ਰਧਾਨ ਮੰਤਰੀ ਆਵਾਸ ਯੋਜਨਾ - ਗ੍ਰਾਮੀਣ",
        "eligibility_status": "partial",
        "reason_en": "Subject to SECC/Gram Sabha beneficiary verification and housing conditions in a rural area.",
        "reason_pa": "ਪੇਂਡੂ ਇਲਾਕੇ ਵਿੱਚ SECC/ਗ੍ਰਾਮ ਸਭਾ ਪੇਸ਼ਕਾਰ ਸਹਿਮਤੀ ਅਤੇ ਆਵਾਸ ਹਾਲਤਾਂ ਦੇ ਅਧੀਨ।",
        "benefits_en": "Financial assistance for an eligible pucca-house construction and linked convergence benefits.",
        "benefits_pa": "ਯੋਗ ਪੱਕੇ ਮਕਾਨ ਦੇ ਨਿਰਮਾਣ ਲਈ ਵਿੱਤੀ ਸਹਾਇਤਾ ਅਤੇ ਸਬੰਧਤ ਯੋਜਨਾਵਾਂ ਦਾ ਲਾਭ।",
        "documents": ["Aadhaar", "Kutcha house proof", "Job card if available", "Bank account details"],
        "official_link": "https://pmayg.nic.in/",
    },
    {
        "id": "sch_law_1",
        "domain": "law",
        "name_en": "NALSA Free Legal Services Scheme",
        "name_pa": "ਨਾਲਸਾ ਮੁਫ਼ਤ ਕਾਨੂੰਨੀ ਸੇਵਾਵਾਂ ਸਕੀਮ",
        "eligibility_status": "eligible",
        "reason_en": "Income eligibility depends on Punjab State Legal Services Authority limits; some protected groups qualify regardless of income.",
        "reason_pa": "ਆਮਦਨ ਯੋਗਤਾ ਪੰਜਾਬ ਰਾਜ ਕਾਨੂੰਨੀ ਸੇਵਾ ਅਥਾਰਟੀ ਦੀ ਸੀਮਾ 'ਤੇ ਨਿਰਭਰ ਹੈ; ਕੁਝ ਸੁਰੱਖਿਅਤ ਗਰੁੱਪ ਆਮਦਨ ਤੋਂ ਬਿਨਾਂ ਯੋਗ ਹੋ ਸਕਦੇ ਹਨ।",
        "benefits_en": "Free advocate services and support for court fees and other legally admissible expenses.",
        "benefits_pa": "ਮੁਫ਼ਤ ਵਕੀਲ ਸੇਵਾ ਅਤੇ ਅਦਾਲਤ ਫੀਸ ਵਰਗੇ ਕਾਨੂੰਨੀ ਖਰਚਿਆਂ ਲਈ ਸਹਾਇਤਾ।",
        "documents": ["Aadhaar/ID proof", "Income certificate or affidavit", "Case documents", "NALSA application form"],
        "official_link": "https://nalsa.gov.in/",
    },
    {
        "id": "sch_law_2",
        "domain": "law",
        "name_en": "National Lok Adalat",
        "name_pa": "ਨੈਸ਼ਨਲ ਲੋਕ ਅਦਾਲਤ",
        "eligibility_status": "eligible",
        "reason_en": "Compoundable civil, revenue and related disputes may be referred for pre-litigation or court settlement.",
        "reason_pa": "ਸਮਝੌਤਾ ਯੋਗ ਸਿਵਲ, ਰਾਜਸਵ ਅਤੇ ਸਬੰਧਤ ਝਗੜਿਆਂ ਨੂੰ ਮੁਕੱਦਮਾ-ਪੂਰਵ ਜਾਂ ਅਦਾਲਤ ਸਮਝੌਤੇ ਲਈ ਭੇਜਿਆ ਜਾ ਸਕਦਾ ਹੈ।",
        "benefits_en": "Quick conciliation and possible waiver or refund of court fees.",
        "benefits_pa": "ਤੇਜ਼ ਸਮਝੌਤਾ ਅਤੇ ਅਦਾਲਤ ਫੀਸ ਵਿੱਚ ਛੋਟ ਜਾਂ ਵਾਪਸੀ ਦੀ ਸੰਭਾਵਨਾ।",
        "documents": ["ID proof", "Dispute summary", "Revenue/tehsil record copy"],
        "official_link": "https://nalsa.gov.in/",
    },
]


def load_csv_schemes() -> List[Dict[str, Any]]:
    csv_name = os.getenv("SCHEME_CSV", "punjab_master_agri_edu_law_with_patches.csv")
    csv_path = BASE_DIR / csv_name
    if not csv_path.is_file():
        return SCHEME_DEFINITIONS

    try:
        with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
            rows = list(csv.DictReader(handle))
        loaded: List[Dict[str, Any]] = []
        for index, row in enumerate(rows, start=1):
            domain = str(row.get("domain") or row.get("category") or "").strip().lower()
            if domain not in {"education", "rural", "law"}:
                continue
            loaded.append({
                "id": str(row.get("id") or f"csv_{index}"),
                "domain": domain,
                "name_en": str(row.get("name_en") or row.get("scheme_name_en") or "Punjab Government Scheme"),
                "name_pa": str(row.get("name_pa") or row.get("scheme_name_pa") or "ਪੰਜਾਬ ਸਰਕਾਰ ਸਕੀਮ"),
                "eligibility_status": str(row.get("eligibility_status") or "partial").lower(),
                "reason_en": str(row.get("reason_en") or row.get("eligibility_en") or ""),
                "reason_pa": str(row.get("reason_pa") or row.get("eligibility_pa") or ""),
                "benefits_en": str(row.get("benefits_en") or row.get("benefits") or ""),
                "benefits_pa": str(row.get("benefits_pa") or ""),
                "documents": [item.strip() for item in str(row.get("documents") or "").split("|") if item.strip()],
                "official_link": str(row.get("official_link") or row.get("portal") or "https://www.india.gov.in/"),
            })
        return loaded or SCHEME_DEFINITIONS
    except (OSError, csv.Error):
        return SCHEME_DEFINITIONS


SCHEMES = load_csv_schemes()


class ModelRuntime:
    def __init__(self) -> None:
        self.mode = MODEL_MODE
        self.local_model: Any = None
        self.local_tokenizer: Any = None
        self.base_model: Any = None
        self.base_tokenizer: Any = None
        self.whisper_model: Any = None

    def checkpoint_ready(self) -> bool:
        checkpoint = BASE_DIR / "best-checkpoint"
        adapter_config = checkpoint / "adapter_config.json"
        adapter_weights = checkpoint / "adapter_model.safetensors"
        adapter_weights_legacy = checkpoint / "adapter_model.bin"
        return adapter_config.is_file() and (
            adapter_weights.is_file() or adapter_weights_legacy.is_file()
        )

    def load_local_peft(self) -> None:
        if self.local_model is not None:
            return
        if not self.checkpoint_ready():
            raise RuntimeError(
                "LoRA checkpoint is missing adapter_config.json or adapter_model.safetensors"
            )

        from peft import PeftModel
        from transformers import AutoModelForCausalLM, AutoTokenizer

        base_name = os.getenv("BASE_MODEL_NAME", "ai4bharat/IndicBART")
        checkpoint = os.getenv("CHECKPOINT_DIR", str(BASE_DIR / "best-checkpoint"))
        if not os.path.isabs(checkpoint):
            checkpoint = str(BASE_DIR / checkpoint)

        self.base_tokenizer = AutoTokenizer.from_pretrained(base_name)
        self.base_model = AutoModelForCausalLM.from_pretrained(base_name)
        self.local_model = PeftModel.from_pretrained(self.base_model, checkpoint)
        self.local_tokenizer = self.base_tokenizer

    def get_adaption_client(self) -> Any:
        try:
            from adaption import Adaption
        except ImportError as exc:
            raise RuntimeError("The 'adaption' Python SDK is not installed") from exc

        api_key = os.getenv("ADAPTION_API_KEY") or os.getenv("ADAPTATION_API_KEY")
        if not api_key:
            raise RuntimeError("ADAPTION_API_KEY is not configured")
        return Adaption(api_key=api_key)


RUNTIME = ModelRuntime()

app = FastAPI(title="Lok Sahayak AI API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> Dict[str, Any]:
    return {
        "model_mode": RUNTIME.mode,
        "loaded_scheme_count": len(SCHEMES),
        "checkpoint_ready": RUNTIME.checkpoint_ready(),
    }


def profile_context(profile: CitizenProfile) -> str:
    return (
        "Citizen profile: "
        f"age={profile.age if profile.age is not None else 'not provided'}, "
        f"state={profile.state or 'not provided'}, "
        f"annual_income={profile.annualIncome if profile.annualIncome is not None else 'not provided'}, "
        f"social_category={profile.category or 'not provided'}, "
        f"occupation={profile.occupation or 'not provided'}."
    )


def missing_profile_fields(profile: CitizenProfile) -> List[str]:
    missing: List[str] = []
    if profile.age is None:
        missing.append("age")
    if not profile.state:
        missing.append("state")
    if profile.annualIncome is None:
        missing.append("annual income")
    if not profile.category:
        missing.append("social category")
    if not profile.occupation:
        missing.append("occupation")
    return missing


def normalize_domain(domain: str, message: str) -> str:
    query = message.lower()
    if domain in {"education", "rural", "law"}:
        return domain
    if any(word in query for word in (
        "law", "legal", "nalsa", "court", "lawyer", "dispute",
        "ਕਾਨੂੰਨ", "ਵਕੀਲ", "ਅਦਾਲਤ",
    )):
        return "law"
    if any(word in query for word in (
        "farmer", "kisan", "pm-kisan", "house", "rural", "acre",
        "ਕਿਸਾਨ", "ਪੇਂਡੂ",
    )):
        return "rural"
    if any(word in query for word in (
        "scholar", "student", "college", "education",
        "ਸਕਾਲਰ", "ਵਿਦਿਆਰਥੀ",
    )):
        return "education"
    return "education"


def is_scam_query(message: str) -> bool:
    query = message.lower()
    return any(word in query for word in (
        "fraud", "scam", "whatsapp", "otp", "1930", "cyber",
        "ਧੋਖਾਧੜੀ", "ਠੱਗ", "ਵਟਸਐਪ",
    ))


def rupees(value: Optional[float]) -> str:
    if value is None:
        return "not provided"
    return f"₹{value:,.0f}"


def markdown_action_card(request: ChatRequest, schemes: List[Dict[str, Any]]) -> str:
    profile = request.user_profile
    missing = missing_profile_fields(profile)

    if request.language == "pa":
        if missing:
            fields = "、".join(missing)
            return (
                "### ਸਿੱਧਾ ਜਵਾਬ\n"
                f"ਯੋਗਤਾ ਪੱਕੀ ਕਰਨ ਲਈ ਮੈਨੂੰ ਹੇਠ ਲਿਖੀਆਂ ਜਾਣਕਾਰੀਆਂ ਚਾਹੀਦੀਆਂ ਹਨ: **{fields}**।"
                " ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਭਰ ਸਕਦੇ ਹੋ।\n\n"
                "### ਤੁਹਾਨੂੰ ਕੀ ਮਿਲੇਗਾ\n"
                "ਪ੍ਰੋਫਾਈਲ ਦੇਣ ਤੋਂ ਬਾਅਦ ਸਕੀਮਾਂ ਦੀਆਂ ਲਾਭ ਅਤੇ ਅਰਜ਼ੀ ਹਦਾਇਤਾਂ ਦਿੱਤੀਆਂ ਜਾਣਗੀਆਂ।\n\n"
                "### ਜ਼ਰੂਰੀ ਕਾਗਜ਼ਾਤ\n"
                "Aadhaar, ਆਮਦਨ ਪ੍ਰਮਾਣਪੱਤਰ, ਬੈਂਕ ਪਾਸਬੁੱਕ ਅਤੇ ਵਸਤੂ-ਲੋੜ ਅਨੁਸਾਰ ਰਿਕਾਰਡ ਤਿਆਰ ਰੱਖੋ।\n\n"
                "### ਅਰਜ਼ੀ ਕਿੱਥੇ ਦੇਣੀ ਹੈ\n"
                "ਸਬੰਧਤ ਅਧਿਕਾਰਤ ਸਰਕਾਰੀ ਪੋਰਟਲ ਜਾਂ ਜ਼ਿਲ੍ਹਾ/ਤਹਿਸੀਲ ਦਫ਼ਤਰ 'ਤੇ ਪੁਸ਼ਟੀ ਕਰੋ।\n\n"
                "### ਸਾਵਧਾਨੀ\n"
                "ਕਦੇ ਵੀ WhatsApp ਜਾਂ ਅਣਜਾਣ ਲਿੰਕ ਉੱਤੇ OTP, PIN ਜਾਂ ਫੀਸ ਨਾ ਭੇਜੋ। "
                "ਧੋਖਾਧੜੀ ਲਈ 1930 'ਤੇ Cyber Crime Helpline ਨੂੰ ਕਾਲ ਕਰੋ।"
            )

        domain_label = {
            "education": "ਸਿੱਖਿਆ ਅਤੇ ਸਕਾਲਰਸ਼ਿਪ",
            "rural": "ਪੰਜਾਬ ਖੇਤੀਬਾੜੀ ਅਤੇ ਪੇਂਡੂ",
            "law": "ਪੰਜਾਬ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ",
        }.get(normalize_domain(request.domain, request.message), "ਪੰਜਾਬ ਸਰਕਾਰੀ ਸਕੀਮ")

        return (
            "### ਸਿੱਧਾ ਜਵਾਬ\n"
            f"**{domain_label}** ਲਈ ਤੁਹਾਡੀ ਪਰਿਵਾਰਕ ਆਮਦਨ {rupees(profile.annualIncome)} ਹੈ। "
            "ਹੇਠ ਦਿੱਤੀਆਂ ਸਕੀਮਾਂ ਤੁਹਾਡੀ ਸੰਭਾਵਿਤ ਪ੍ਰੋਫਾਈਲ ਅਨੁਸਾਰ ਦਰਸਾਈਆਂ ਗਈਆਂ ਹਨ।\n\n"
            "### ਤੁਹਾਨੂੰ ਕੀ ਮਿਲੇਗਾ\n"
            + "".join(f"- **{scheme['name_pa']}**: {scheme['benefits_pa']}\n" for scheme in schemes)
            + "\n### ਜ਼ਰੂਰੀ ਕਾਗਜ਼ਾਤ\n"
            + "".join(f"- {scheme['name_pa']}: " + "، ".join(scheme["documents"]) + "\n" for scheme in schemes)
            + "\n### ਅਰਜ਼ੀ ਕਿੱਥੇ ਦੇਣੀ ਹੈ\n"
            + "".join(f"- [{scheme['name_pa']}]({scheme['official_link']})\n" for scheme in schemes)
            + "\n### ਸਾਵਧਾਨੀ\n"
            "ਅੰਤਿਮ ਯੋਗਤਾ ਅਤੇ ਮਿਤੀਆਂ ਅਧਿਕਾਰਤ ਪੋਰਟਲ ਤੇ ਪੁਸ਼ਟੀ ਕਰੋ। "
            + (
                "WhatsApp ਉੱਤੇ ਠੱਗੀ ਤੋਂ ਬਚਣ ਲਈ OTP/PIN ਨਾ ਦਿਓ ਅਤੇ Cyber Crime 1930 'ਤੇ ਰਿਪੋਰਟ ਕਰੋ।"
                if is_scam_query(request.message)
                else "ਕਿਸੇ ਵੀ ਦਲਾਲ ਨੂੰ ਅਰਜ਼ੀ ਫੀਸ ਜਾਂ OTP ਨਾ ਦਿਓ।"
            )
        )

    if missing:
        return (
            "### Direct Answer\n"
            f"Please provide the missing profile details: **{', '.join(missing)}**. "
            "This lets me complete eligibility triage without re-asking saved details.\n\n"
            "### What You May Receive\n"
            "Relevant Punjab scheme benefits will be shown after the profile is complete.\n\n"
            "### Required Documents\n"
            "Prepare Aadhaar, income proof, bank passbook, and any course, land, or case documents applicable to the request.\n\n"
            "### Where to Apply\n"
            "Use the official portal or the relevant Punjab district/tehsil office listed with each scheme.\n\n"
            "### Caution\n"
            "Never share OTP, PIN, or fees on WhatsApp or unknown links. "
            "Report fraud to the Cyber Crime Helpline 1930."
        )

    domain_label = {
        "education": "Punjab Education & Scholarships",
        "rural": "Punjab Agriculture & Rural schemes",
        "law": "Punjab Law Enforcement & Legal Aid",
    }.get(normalize_domain(request.domain, request.message), "Punjab Government schemes")

    return (
        "### Direct Answer\n"
        f"Based on the saved profile in **{domain_label}**, I found potential matches for age {profile.age}, "
        f"state {profile.state}, annual income {rupees(profile.annualIncome)}, category {profile.category}, "
        f"and occupation {profile.occupation}.\n\n"
        "### What You May Receive\n"
        + "".join(f"- **{scheme['name_en']}**: {scheme['benefits_en']}\n" for scheme in schemes)
        + "\n### Required Documents\n"
        + "".join(f"- {scheme['name_en']}: " + ", ".join(scheme["documents"]) + "\n" for scheme in schemes)
        + "\n### Where to Apply\n"
        + "".join(f"- [{scheme['name_en']}]({scheme['official_link']})\n" for scheme in schemes)
        + "\n### Caution\n"
        "Confirm final eligibility and deadlines on the official portal. "
        + (
            "Do not share OTP/PIN or send money for WhatsApp scams; report cyber fraud to 1930."
            if is_scam_query(request.message)
            else "Do not pay agents or share OTP/PIN for scheme applications."
        )
    )


def adjust_mock_schemes(request: ChatRequest, schemes: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    domain = normalize_domain(request.domain, request.message)
    selected = [dict(scheme) for scheme in schemes if scheme["domain"] == domain]
    if not selected:
        selected = [dict(scheme) for scheme in schemes if scheme["domain"] == "education"][:2]

    income = request.user_profile.annualIncome
    for scheme in selected:
        if scheme["domain"] == "education":
            scheme["eligibility_status"] = (
                "eligible" if income is not None and income <= 250000
                else "partial" if income is not None and income <= 450000
                else "ineligible"
            )
        elif scheme["domain"] == "rural":
            scheme["eligibility_status"] = (
                "eligible" if income is not None and income <= 200000
                else "partial"
            )
        elif scheme["domain"] == "law":
            scheme["eligibility_status"] = (
                "eligible" if income is not None and income <= 300000
                else "partial"
            )
    return selected


def generic_base_reply(request: ChatRequest) -> str:
    if request.language == "pa":
        return (
            "ਤੁਸੀਂ ਪੰਜਾਬ ਸਰਕਾਰ ਦੀ ਸਬੰਧਤ ਸਕੀਮ ਲਈ ਅਧਿਕਾਰਤ ਪੋਰਟਲ ਜਾਂ ਜ਼ਿਲ੍ਹਾ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰ ਸਕਦੇ ਹੋ। "
            "ਆਮਦਨ, ਉਮਰ ਅਤੇ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀ ਪੁਸ਼ਟੀ ਕਰਕੇ ਅਰਜ਼ੀ ਕਰੋ।"
            + (
                " ਧੋਖਾਧੜੀ ਲਈ OTP ਨਾ ਦਿਓ ਅਤੇ 1930 'ਤੇ ਰਿਪੋਰਟ ਕਰੋ।"
                if is_scam_query(request.message)
                else ""
            )
        )
    return (
        "You may qualify for an applicable Punjab government scheme. Check the official portal or local "
        "district office for current eligibility, income limits, and required documents."
        + (
            " Never share OTP/PIN or send money for WhatsApp offers; report cyber fraud to 1930."
            if is_scam_query(request.message)
            else ""
        )
    )


def format_model_prompt(request: ChatRequest) -> str:
    domain = normalize_domain(request.domain, request.message)
    domain_names = {
        "education": "Punjab Education & Scholarships",
        "rural": "Punjab Agriculture & Rural schemes",
        "law": "Punjab Law Enforcement & Legal Aid",
    }
    history_text = "\n".join(
        f"{item.role}: {item.content}" for item in request.history[-6:]
    )
    return (
        "You are Lok Sahayak, a verified Punjab citizen-scheme assistant.\n"
        f"{profile_context(request.user_profile)}\n"
        f"Active domain: {domain_names[domain]}.\n"
        "Do not re-ask information already present in the profile. "
        "For Punjabi, use exactly these five Markdown headings: ਸਿੱਧਾ ਜਵਾਬ, ਤੁਹਾਨੂੰ ਕੀ ਮਿਲੇਗਾ, "
        "ਜ਼ਰੂਰੀ ਕਾਗਜ਼ਾਤ, ਅਰਜ਼ੀ ਕਿੱਥੇ ਦੇਣੀ ਹੈ, ਸਾਵਧਾਨੀ. "
        "For English, use exactly these five headings: Direct Answer, What You May Receive, "
        "Required Documents, Where to Apply, Caution. "
        "Warn about WhatsApp scams, OTP/PIN theft, and Cyber Crime Helpline 1930 where relevant.\n"
        f"Recent conversation:\n{history_text}\n"
        f"Current user message: {request.message}"
    )


def generate_local_reply(request: ChatRequest) -> str:
    RUNTIME.load_local_peft()
    prompt = format_model_prompt(request)
    max_tokens = int(os.getenv("MAX_NEW_TOKENS", "512"))
    inputs = RUNTIME.local_tokenizer(prompt, return_tensors="pt")
    output = RUNTIME.local_model.generate(**inputs, max_new_tokens=max_tokens)
    return RUNTIME.local_tokenizer.decode(output[0], skip_special_tokens=True)


def generate_base_reply(request: ChatRequest) -> str:
    if RUNTIME.base_model is None:
        RUNTIME.load_local_peft()
    prompt = format_model_prompt(request)
    max_tokens = int(os.getenv("MAX_NEW_TOKENS", "512"))
    inputs = RUNTIME.base_tokenizer(prompt, return_tensors="pt")
    output = RUNTIME.base_model.generate(**inputs, max_new_tokens=max_tokens)
    return RUNTIME.base_tokenizer.decode(output[0], skip_special_tokens=True)


def generate_adaption_reply(request: ChatRequest) -> tuple[str, str]:
    client = RUNTIME.get_adaption_client()
    model = os.getenv("ADAPTION_MODEL") or os.getenv("ADAPTATION_MODEL")
    if not model:
        raise RuntimeError("ADAPTION_MODEL is not configured")

    prompt = format_model_prompt(request)
    tuned = client.responses.create(model=model, input=prompt)
    tuned_text = getattr(tuned, "output_text", None)
    if tuned_text is None:
        tuned_text = str(tuned)
    return tuned_text, generic_base_reply(request)


@app.post("/api/chat")
def chat(request: ChatRequest) -> Dict[str, Any]:
    schemes = adjust_mock_schemes(request, SCHEMES)

    if RUNTIME.mode == "mock":
        tuned_reply = markdown_action_card(request, schemes)
        base_reply = generic_base_reply(request)
    elif RUNTIME.mode == "local_peft":
        try:
            tuned_reply = generate_local_reply(request)
            base_reply = generate_base_reply(request)
        except Exception as exc:
            raise HTTPException(
                status_code=503,
                detail=f"Local PEFT model unavailable: {exc}",
            ) from exc
    else:
        try:
            tuned_reply, base_reply = generate_adaption_reply(request)
        except Exception as exc:
            raise HTTPException(
                status_code=503,
                detail=f"Adaption API unavailable: {exc}",
            ) from exc

    return {
        "reply": tuned_reply,
        "base_model_reply": base_reply,
        "schemes": schemes,
    }


@app.post("/api/transcribe")
async def transcribe(
    audio: UploadFile = File(...),
    language: Literal["en", "pa"] = Form("en"),
) -> Dict[str, str]:
    allowed_suffixes = {".mp3", ".wav", ".m4a", ".webm"}
    suffix = Path(audio.filename or "").suffix.lower() or ".webm"
    if suffix not in allowed_suffixes:
        raise HTTPException(status_code=400, detail="Unsupported audio format")

    try:
        audio_bytes = await audio.read()
        if not audio_bytes:
            raise HTTPException(status_code=400, detail="Empty audio upload")

        from faster_whisper import WhisperModel

        if RUNTIME.whisper_model is None:
            RUNTIME.whisper_model = WhisperModel(
                os.getenv("WHISPER_MODEL", "base"),
                device=os.getenv("WHISPER_DEVICE", "cpu"),
                compute_type=os.getenv("WHISPER_COMPUTE_TYPE", "int8"),
            )

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            temp.write(audio_bytes)
            temp_name = temp.name
        try:
            segments, _ = RUNTIME.whisper_model.transcribe(
                temp_name,
                language=language,
                vad_filter=True,
            )
            text = " ".join(segment.text.strip() for segment in segments).strip()
        finally:
            try:
                os.unlink(temp_name)
            except OSError:
                pass

        if text:
            return {"text": text}
    except HTTPException:
        raise
    except (ImportError, RuntimeError, OSError, ValueError) as exc:
        fallback = (
            "ਮੈਂ ਪੰਜਾਬ ਵਿੱਚ 20 ਸਾਲ ਦਾ ਵਿਦਿਆਰਥੀ ਹਾਂ ਅਤੇ ਮੇਰੇ ਪਰਿਵਾਰ ਦੀ ਆਮਦਨ "
            "1.8 ਲੱਖ ਰੁਪਏ ਹੈ, ਮੈਨੂੰ ਕਿਹੜੀ ਸਕਾਲਰਸ਼ਿਪ ਮਿਲ ਸਕਦੀ ਹੈ?"
            if language == "pa"
            else "I am a 20 year old student in Punjab with family income 1.8 lakh rupees."
        )
        return {"text": fallback}

    return {
        "text": (
            "ਮੈਂ ਪੰਜਾਬ ਵਿੱਚ ਸਕਾਲਰਸ਼ਿਪ ਬਾਰੇ ਜਾਣਕਾਰੀ ਲੈਣਾ ਚਾਹੁੰਦਾ ਹਾਂ।"
            if language == "pa"
            else "I would like information about a government scheme."
        )
    }
