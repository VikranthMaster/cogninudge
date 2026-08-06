from faster_whisper import WhisperModel

_model = WhisperModel("small.en", device="cpu", compute_type="int8")


def transcribe(audio_path: str) -> dict:
    # Swap point for Parakeet later: keep this signature and replace the body only.
    segments, info = _model.transcribe(audio_path, beam_size=5)
    text = " ".join(seg.text.strip() for seg in segments)
    return {
        "transcript": text.strip(),
        "confidence": float(getattr(info, "language_probability", 0.0)),
    }
