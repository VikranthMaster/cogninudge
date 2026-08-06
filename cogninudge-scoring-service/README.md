# CogniNudge Scoring Service

Local FastAPI service for CogniNudge voice transcription and drawing scoring.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run

```bash
uvicorn main:app --host 0.0.0.0 --port 8008
```

Health check:

```bash
curl http://localhost:8008/health
```

## Notes

- Speech transcription uses `faster-whisper` with `small.en` on CPU.
- Drawing scoring uses CLIP (`openai/clip-vit-base-patch32`) for image similarity — no GPU required. The model is downloaded automatically from Hugging Face on first run (~600 MB, cached in `~/.cache/huggingface`).
- Sentence and abstraction judging call Ollama directly at `http://localhost:11434/api/generate`.
- Handwriting scoring (`POST /score/handwriting`) uses **pytesseract** OCR, then passes extracted text into `judge_sentence`. Install the system package as well as the Python dep:
  - Ubuntu/Debian: `sudo apt install tesseract-ocr`
  - macOS: `brew install tesseract`
- For fluency scoring, the service prefers `/usr/share/dict/words` and falls back to `scoring/wordlist_en.txt`.
