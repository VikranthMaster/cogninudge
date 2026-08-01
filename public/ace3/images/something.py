from transformers import CLIPProcessor, CLIPModel
from PIL import Image
import torch

model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")

img1 = Image.open("infinity_loops.png")
img2 = Image.open("sample.png")

inputs = processor(images=[img1, img2], return_tensors="pt")

with torch.no_grad():
    vision_outputs = model.vision_model(pixel_values=inputs["pixel_values"])
    pooled_output = vision_outputs.pooler_output
    features = model.visual_projection(pooled_output)

features = features / features.norm(dim=-1, keepdim=True)

similarity = torch.cosine_similarity(
    features[0].unsqueeze(0),
    features[1].unsqueeze(0)
)

print(float(similarity))
