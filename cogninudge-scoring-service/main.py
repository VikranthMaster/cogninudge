import base64
import logging
import os
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import requests
import pytesseract
from PIL import Image
import io

from asr import transcribe
from scoring.deterministic import (
    score_digit_sequence,
    score_exact_phrase,
    score_fluency_words,
    score_naming,
    score_serial7_sequence,
    score_spelled_word,
    score_word_list_recall,
)
from scoring.llm_judge import judge_abstraction, judge_sentence
from scoring.vision_judge import score_drawing_similarity

DEFAULT_WORDLIST = str(Path(__file__).resolve().parent / "scoring" / "wordlist_en.txt")
DEFAULT_SCORING_URL = "http://localhost:8008"
logger = logging.getLogger(__name__)


class SpeechScoreRequest(BaseModel):
    mode: str
    transcript: str
    target: str | None = None
    acceptable_alternates: list[str] = Field(default_factory=list)
    targets: list[str] = Field(default_factory=list)
    sequence: list[int] = Field(default_factory=list)
    acceptable: list[str] = Field(default_factory=list)
    unacceptable: list[str] = Field(default_factory=list)
    letter: str | None = None
    category: str | None = None
    word_list_path: str = DEFAULT_WORDLIST
    max_score: int | None = None


class DrawingScoreRequest(BaseModel):
    task: str
    image_base64: str
    reference_image_path: str
    max: int = 1


class HandwritingScoreRequest(BaseModel):
    image_base64: str
    max: int = 1


def _allowed_origins() -> list[str]:
    configured = os.getenv("ALLOWED_ORIGIN", "*")
    if configured == "*":
        return ["*"]
    return ["http://localhost:3000", configured]


app = FastAPI(title="CogniNudge Scoring Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def check_ollama_models() -> None:
    """Check that the Ollama text model is available (used by llm_judge)."""
    try:
        response = requests.get("http://localhost:11434/api/tags", timeout=10)
        response.raise_for_status()
        tags = response.json().get("models", [])
        names = {model.get("name") for model in tags if model.get("name")}
        # Only check for the text model — vision model is no longer used.
        text_model = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")
        if text_model not in names:
            logger.warning("=== OLLAMA TEXT MODEL MISSING === missing=%s available=%s", text_model, sorted(names))
    except requests.exceptions.RequestException:
        logger.exception("=== OLLAMA TAG CHECK FAILED ===")


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/transcribe")
async def transcribe_audio(audio: UploadFile = File(...)) -> dict:
    suffix = Path(audio.filename or "upload.webm").suffix or ".webm"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
        temp_path = temp_file.name
        temp_file.write(await audio.read())

    try:
        return transcribe(temp_path)
    finally:
        Path(temp_path).unlink(missing_ok=True)


@app.post("/score/speech")
def score_speech(payload: SpeechScoreRequest) -> dict:
    transcript = payload.transcript or ""
    if payload.mode == "exact_phrase":
        if not payload.target:
            raise HTTPException(status_code=400, detail="target is required for exact_phrase")
        detail = score_exact_phrase(transcript, payload.target)
        return {"score": detail["score"], "max": detail["max"], "detail": detail}

    if payload.mode == "naming":
        if not payload.target:
            raise HTTPException(status_code=400, detail="target is required for naming")
        detail = score_naming(transcript, payload.target, payload.acceptable_alternates)
        return {"score": detail["score"], "max": detail["max"], "detail": detail}

    if payload.mode == "fluency":
        detail = score_fluency_words(
            transcript=transcript,
            letter=payload.letter,
            category=payload.category,
            word_list_path=payload.word_list_path,
        )
        return {"score": detail["score"], "max": detail["max"], "detail": detail}

    if payload.mode == "sentence":
        detail = judge_sentence(transcript)
        return {
            "score": 1 if detail.get("is_complete_sentence") else 0,
            "max": 1,
            "detail": detail,
        }

    if payload.mode == "word_list_recall":
        if not payload.targets:
            raise HTTPException(status_code=400, detail="targets is required for word_list_recall")
        detail = score_word_list_recall(transcript, payload.targets)
        return {"score": detail["score"], "max": detail["max"], "detail": detail}

    if payload.mode == "digit_sequence":
        if not payload.sequence:
            raise HTTPException(status_code=400, detail="sequence is required for digit_sequence")
        detail = score_digit_sequence(transcript, payload.sequence)
        return {"score": detail["score"], "max": detail["max"], "detail": detail}

    if payload.mode == "serial7_sequence":
        detail = score_serial7_sequence(transcript)
        return {"score": detail["score"], "max": detail["max"], "detail": detail}

    if payload.mode == "abstraction":
        detail = judge_abstraction(transcript, payload.acceptable, payload.unacceptable)
        return {
            "score": 1 if detail.get("acceptable") else 0,
            "max": 1,
            "detail": detail,
        }

    if payload.mode == "spelled_word":
        target = payload.target or "DLROW"
        detail = score_spelled_word(transcript, target)
        return {"score": detail["score"], "max": detail["max"], "detail": detail}

    raise HTTPException(status_code=400, detail=f"Unsupported mode: {payload.mode}")


@app.post("/score/drawing")
def score_drawing(payload: DrawingScoreRequest) -> dict:
    image_b64 = payload.image_base64
    if image_b64.startswith("data:image/png;base64,"):
        image_b64 = image_b64.split(",", 1)[1]

    try:
        base64.b64decode(image_b64, validate=True)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="image_base64 must be valid base64") from exc

    if not payload.reference_image_path:
        raise HTTPException(status_code=400, detail="reference_image_path is required")

    if not Path(payload.reference_image_path).is_file():
        raise HTTPException(
            status_code=400,
            detail=f"Reference image not found: {payload.reference_image_path}",
        )

    try:
        result = score_drawing_similarity(
            image_b64,
            payload.reference_image_path,
            payload.task,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logging.exception("CLIP scoring failed")
        return JSONResponse(
            status_code=502,
            content={"error": "drawing scoring failed", "detail": str(exc)},
        )

    # Respect the max score from the request if it differs from the band default.
    result["score"] = min(result["score"], payload.max)
    result["max"] = payload.max

    return result


@app.post("/score/handwriting")
def score_handwriting(payload: HandwritingScoreRequest) -> dict:
    image_b64 = payload.image_base64
    if image_b64.startswith("data:image"):
        image_b64 = image_b64.split(",", 1)[1]

    try:
        base64.b64decode(image_b64, validate=True)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="image_base64 must be valid base64") from exc

    try:
        image_bytes = base64.b64decode(image_b64)
        image = Image.open(io.BytesIO(image_bytes))
        
        # Run OCR
        extracted_text = pytesseract.image_to_string(image, config='--psm 6')
        extracted_text = extracted_text.strip()
        
        # Judge the sentence
        judgment = judge_sentence(extracted_text)
        score = 1 if judgment.get("is_complete_sentence") else 0
        
        return {
            "score": score,
            "max": payload.max,
            "extracted_text": extracted_text,
            "feedback": judgment.get("feedback", ""),
        }
    except Exception as exc:
        logging.exception("Handwriting scoring failed")
        return JSONResponse(
            status_code=502,
            content={"error": "handwriting scoring failed", "detail": str(exc)},
        )
