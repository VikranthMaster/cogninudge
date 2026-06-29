"""Render PDF pages and crop assessment figures for CogniNudge."""
import fitz
import os
from PIL import Image
import io

OUT = "public/ace3/images"
os.makedirs(OUT, exist_ok=True)

# Render full pages for inspection / cropping
def render_page(pdf_path, page_num, scale=2.0, out_name=None):
    doc = fitz.open(pdf_path)
    page = doc[page_num]
    mat = fitz.Matrix(scale, scale)
    pix = page.get_pixmap(matrix=mat, alpha=False)
    name = out_name or f"page{page_num+1}_full.png"
    path = os.path.join(OUT, name)
    pix.save(path)
    print(f"Rendered {path} ({pix.width}x{pix.height})")
    return path, pix.width, pix.height

def crop_page(pdf_path, page_num, rect, out_name, scale=2.0):
    """rect: (x0, y0, x1, y1) in PDF points"""
    doc = fitz.open(pdf_path)
    page = doc[page_num]
    mat = fitz.Matrix(scale, scale)
    clip = fitz.Rect(*rect)
    pix = page.get_pixmap(matrix=mat, clip=clip, alpha=False)
    path = os.path.join(OUT, out_name)
    pix.save(path)
    print(f"Cropped {path} ({pix.width}x{pix.height})")

ACE = "pdfs/ACE III Administration.pdf"
MOCA = "pdfs/MOCA-8.1.8.2-English-1.pdf"
SMMSE = "pdfs/Standardized mini mental state -smmse-tool-v2-1.pdf"

# ACE-III figures (page indices 0-based, coords in PDF points ~595x842 A4)
# Page 4 (index 3): pentagons, wire cube, clock area
crop_page(ACE, 3, (50, 380, 300, 520), out_name="pentagons.png")
crop_page(ACE, 3, (310, 380, 560, 520), out_name="wire_cube.png")
crop_page(ACE, 3, (50, 530, 300, 700), out_name="dot_counting_1.png")
crop_page(ACE, 3, (310, 530, 560, 700), out_name="dot_counting_2.png")
crop_page(ACE, 4, (50, 80, 300, 250), out_name="dot_counting_3.png")
crop_page(ACE, 4, (310, 80, 560, 250), out_name="dot_counting_4.png")
crop_page(ACE, 4, (50, 260, 560, 420), out_name="fragmented_letters.png")

# Page 2 (index 1): address card
crop_page(ACE, 1, (50, 480, 350, 620), out_name="address_card.png")

# ACE naming - page 3 area
crop_page(ACE, 2, (50, 400, 560, 750), out_name="naming_figures.png")

# MoCA page 12 (index 11) - stimulus page
crop_page(MOCA, 11, (30, 60, 280, 200), out_name="moca_trail.png")
crop_page(MOCA, 11, (290, 60, 540, 200), out_name="moca_cube.png")
crop_page(MOCA, 11, (30, 210, 280, 380), out_name="moca_naming.png")
crop_page(MOCA, 11, (290, 210, 540, 380), out_name="moca_abstract.png")

# SMMSE pentagons page 3
crop_page(SMMSE, 2, (50, 200, 400, 400), out_name="smmse_pentagons.png")

print("Done cropping.")
