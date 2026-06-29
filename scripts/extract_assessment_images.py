"""
Extract assessment images using PDF-detected bounding boxes.
Run: .venv/bin/python scripts/extract_assessment_images.py
"""
import fitz
import os
from PIL import Image
import io

OUT = "public/ace3/images"
SCALE = 3.0
PAD = 4

os.makedirs(OUT, exist_ok=True)


def crop_bbox(pdf_path: str, page_num: int, rect, out_name: str, pad: int = PAD):
    doc = fitz.open(pdf_path)
    page = doc[page_num]
    x0, y0, x1, y1 = rect
    clip = fitz.Rect(x0 - pad, y0 - pad, x1 + pad, y1 + pad)
    clip = clip & page.rect
    mat = fitz.Matrix(SCALE, SCALE)
    pix = page.get_pixmap(matrix=mat, clip=clip, alpha=False)
    path = os.path.join(OUT, out_name)
    pix.save(path)
    print(f"  {out_name}: {pix.width}x{pix.height} ({os.path.getsize(path)} bytes)")


def crop_image_rects(pdf_path: str, page_num: int, out_map: dict[str, tuple]):
    """out_map: name -> (x0,y0,x1,y1) or use get_image_rects"""
    doc = fitz.open(pdf_path)
    page = doc[page_num]
    for name, rect in out_map.items():
        crop_bbox(pdf_path, page_num, rect, name)


def split_grid(pdf_path: str, page_num: int, rect, prefix: str, rows=2, cols=2):
    x0, y0, x1, y1 = rect
    w = (x1 - x0) / cols
    h = (y1 - y0) / rows
    n = 1
    for r in range(rows):
        for c in range(cols):
            sub = (x0 + c * w, y0 + r * h, x0 + (c + 1) * w, y0 + (r + 1) * h)
            crop_bbox(pdf_path, page_num, sub, f"{prefix}_{n}.png", pad=2)
            n += 1


ACE = "pdfs/ACE III Administration.pdf"
MOCA = "pdfs/MOCA-8.1.8.2-English-1.pdf"
SMMSE = "pdfs/Standardized mini mental state -smmse-tool-v2-1.pdf"

print("ACE-III images:")
crop_bbox(ACE, 1, (58, 108, 410, 208), "address_card.png")
crop_bbox(ACE, 2, (58, 172, 548, 512), "naming_figures.png")
crop_bbox(ACE, 3, (58, 225, 295, 338), "pentagons.png")
crop_bbox(ACE, 3, (58, 350, 295, 522), "wire_cube.png")
print("  dot counting (split from page 5):")
split_grid(ACE, 4, (58, 52, 558, 700), "dot_counting", rows=2, cols=2)
crop_bbox(ACE, 5, (58, 52, 558, 448), "fragmented_letters.png")

print("\nMoCA images:")
crop_bbox(MOCA, 11, (15.8, 87.6, 190.3, 261.3), "moca_trail.png")
crop_bbox(MOCA, 11, (268, 98, 328, 188), "moca_cube.png")
crop_bbox(MOCA, 11, (25, 294, 135, 404), "moca_naming_lion.png")
crop_bbox(MOCA, 11, (170, 294, 312, 396), "moca_naming_rhino.png")
crop_bbox(MOCA, 11, (352, 308, 516, 388), "moca_naming_camel.png")
# Combined naming strip for UI
crop_bbox(MOCA, 11, (22, 290, 518, 408), "moca_naming.png")
crop_bbox(MOCA, 11, (168, 294, 312, 396), "moca_abstract.png")

print("\nSMMSE images:")
crop_bbox(SMMSE, 2, (36.4, 333.8, 301.1, 414.1), "smmse_pentagons.png")

print("\nDone →", OUT)
