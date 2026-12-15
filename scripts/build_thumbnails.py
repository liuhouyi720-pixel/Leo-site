"""Refresh portfolio display images without overwriting original photos (Pillow)."""
import json
from pathlib import Path
from PIL import Image, ImageOps

web = Path(__file__).resolve().parents[1] / "Web"
out = web / "image/portfolio"
out.mkdir(exist_ok=True)

def export(source, dest, width, quality=79):
    with Image.open(web / source) as src:
        image = ImageOps.exif_transpose(src).convert("RGB")
        image.thumbnail((width, width * 2), Image.Resampling.LANCZOS)
        image.save(web / dest, "WEBP", quality=quality, method=6)

for photo in json.loads((web / "my-experience.json").read_text(encoding="utf8")):
    export(photo["src"], photo["thumb"], 640)

for article in json.loads((web / "perspectives/articles.json").read_text(encoding="utf8")):
    export(article["imageUrl"], article["thumbnail"], 640)

export("image/Try to find the same location where our great leader stood at.jpg",
       "image/portfolio/leo-at-golden-gate.webp", 1440, 86)
export("image/projects/f1-pitwall-voice-agent/pitwall-preview.png",
       "image/portfolio/pitwall.webp", 960, 88)
