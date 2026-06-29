"""Re-crop key figures with adjusted coordinates."""
import fitz
import os

OUT = "public/ace3/images"
ACE = "pdfs/ACE III Administration.pdf"

def crop_page(pdf_path, page_num, rect, out_name, scale=2.5):
    doc = fitz.open(pdf_path)
    page = doc[page_num]
    mat = fitz.Matrix(scale, scale)
    clip = fitz.Rect(*rect)
    pix = page.get_pixmap(matrix=mat, clip=clip, alpha=False)
    path = os.path.join(OUT, out_name)
    pix.save(path)
    print(f"Cropped {path} ({pix.width}x{pix.height}, {os.path.getsize(path)} bytes)")

# Page 2: address card (index 1)
crop_page(ACE, 1, (40, 350, 400, 520), "address_card.png")

# Page 4: visuospatial (index 3)
crop_page(ACE, 3, (40, 100, 290, 280), "pentagons.png")
crop_page(ACE, 3, (300, 100, 550, 280), "wire_cube.png")
crop_page(ACE, 3, (40, 290, 290, 480), "dot_counting_1.png")
crop_page(ACE, 3, (300, 290, 550, 480), "dot_counting_2.png")

# Page 5 (index 4)
crop_page(ACE, 4, (40, 60, 290, 250), "dot_counting_3.png")
crop_page(ACE, 4, (300, 60, 550, 250), "dot_counting_4.png")
crop_page(ACE, 4, (40, 260, 550, 400), "fragmented_letters.png")

# Page 3 naming (index 2)
crop_page(ACE, 2, (40, 200, 550, 520), "naming_figures.png")

print("Done.")
