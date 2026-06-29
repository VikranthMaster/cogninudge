import fitz
import os
from PIL import Image
import io

PDF_DIR = "pdfs"
OUT_DIR = "public/ace3/images"
os.makedirs(OUT_DIR, exist_ok=True)

for filename in os.listdir(PDF_DIR):
    if not filename.endswith(".pdf"):
        continue
    doc = fitz.open(os.path.join(PDF_DIR, filename))
    prefix = filename.replace(".pdf", "").replace(" ", "_").lower()
    for page_num, page in enumerate(doc):
        images = page.get_images(full=True)
        for img_index, img in enumerate(images):
            xref = img[0]
            base_image = doc.extract_image(xref)
            img_bytes = base_image["image"]
            ext = base_image["ext"]
            img_pil = Image.open(io.BytesIO(img_bytes))
            out_path = f"{OUT_DIR}/{prefix}_page{page_num+1}_img{img_index+1}.{ext}"
            img_pil.save(out_path)
            print(f"Saved: {out_path} ({img_pil.size[0]}x{img_pil.size[1]})")

print("Done. Check:", OUT_DIR)
