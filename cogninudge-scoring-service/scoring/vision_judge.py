import base64
import io
import logging

import torch
from PIL import Image
from transformers import CLIPModel, CLIPProcessor

logger = logging.getLogger(__name__)


# ── Load CLIP once at module import (mirrors how asr.py loads Whisper) ──────
# First request will be slow (~600 MB download from Hugging Face); after that
# the weights are cached locally in ~/.cache/huggingface.
_clip_model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
_clip_processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
_clip_model.eval()


def _b64_to_image(b64: str) -> Image.Image:
    """Decode a base64-encoded PNG/JPEG into a PIL RGB image."""
    raw = base64.b64decode(b64)
    return Image.open(io.BytesIO(raw)).convert("RGB")


def _as_feature_tensor(vision_outputs: object) -> torch.Tensor:
    """Normalize get_image_features output across transformers versions."""
    if isinstance(vision_outputs, torch.Tensor):
        return vision_outputs
    for attr in ("image_embeds", "pooler_output"):
        value = getattr(vision_outputs, attr, None)
        if isinstance(value, torch.Tensor):
            return value
    if isinstance(vision_outputs, (tuple, list)) and vision_outputs:
        first = vision_outputs[0]
        if isinstance(first, torch.Tensor):
            return first
    raise TypeError(f"Unexpected CLIP image features type: {type(vision_outputs)!r}")


def clip_similarity(image_a: Image.Image, image_b: Image.Image) -> float:
    """Return the cosine similarity (0–1) between two images via CLIP."""
    inputs = _clip_processor(images=[image_a, image_b], return_tensors="pt")
    with torch.no_grad():
        vision_outputs = _clip_model.get_image_features(pixel_values=inputs["pixel_values"])
        features = _as_feature_tensor(vision_outputs)
        features = features / features.norm(dim=-1, keepdim=True)
    sim = torch.cosine_similarity(features[0].unsqueeze(0), features[1].unsqueeze(0))
    return float(sim.item())


# ── Similarity → score mapping ──────────────────────────────────────────────
# TODO(vikky): these thresholds are a starting guess, not calibrated against
# real subject drawings.  Tune once you have a batch of real ACE-III/MoCA
# drawing samples — compare a few clearly-good and clearly-bad copies and
# adjust the bands below.
SIMILARITY_BANDS = {
    # Hand-drawn copies vs printed refs rarely exceed ~0.8 on CLIP; keep bands usable.
    "pentagons": [(0.65, 1)],                          # max 1
    # ACE-III wire cube is 0–2; MoCA cube requests max=1 and is clamped in main.py
    "cube":      [(0.80, 2), (0.65, 1)],               # max 2 (clamped by request max)
    # ACE-III clock: circle(1) + numbers(2) + hands(2) = 5 total
    "clock":     [(0.90, 5), (0.82, 3), (0.70, 1)],    # 5=all, 3=circle+numbers, 1=circle only
    "infinity":  [(0.65, 1)],                          # max 1
}


def score_drawing_similarity(
    user_drawing_b64: str,
    reference_image_path: str,
    task: str,
) -> dict:
    """Score a user's drawing by comparing it to a reference image via CLIP.

    Parameters
    ----------
    user_drawing_b64 : str
        The user's drawing as a base64-encoded PNG.
    reference_image_path : str
        Absolute filesystem path to the reference image.
    task : str
        One of "pentagons", "cube", "clock", "infinity".

    Returns
    -------
    dict with keys: score, max, similarity (float 0–1), feedback (str).
    """
    user_img = _b64_to_image(user_drawing_b64)
    ref_img = Image.open(reference_image_path).convert("RGB")
    similarity = clip_similarity(ref_img, user_img)

    bands = SIMILARITY_BANDS.get(task)
    if not bands:
        raise ValueError(f"Unknown drawing task: {task}")

    max_score = bands[0][1]
    score = 0
    for threshold, points in bands:
        if similarity >= threshold:
            score = points
            break

    return {
        "score": score,
        "max": max_score,
        "similarity": round(similarity, 4),
        "feedback": f"Drawing similarity to reference: {round(similarity * 100)}%",
    }
