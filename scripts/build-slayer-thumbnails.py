"""Generate card derivatives without modifying original artwork. Requires Pillow."""
from pathlib import Path
import hashlib
import json
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
output = ROOT / "images/slayer/thumbnails"
output.mkdir(exist_ok=True)
manifest = {}
for source in (ROOT / "images/slayer").rglob("*"):
    if source.suffix.lower() not in {".jpg", ".png"} or "thumbnails" in source.parts:
        continue
    key = "/" + source.relative_to(ROOT).as_posix()
    name = hashlib.sha1(key.encode()).hexdigest()[:14]
    variants = []
    with Image.open(source) as original:
        for width in (360, 640):
            image = original.convert("RGB")
            image.thumbnail((width, round(width * 1.5)))
            target = output / f"{name}-{width}.webp"
            image.save(target, "WEBP", quality=86, method=5)
            variants.append("/" + target.relative_to(ROOT).as_posix())
    manifest[key] = variants
(ROOT / "data/slayer-thumbnails.json").write_text(json.dumps(manifest, ensure_ascii=False), encoding="utf8")
print(f"Generated {len(manifest)} image pairs")
