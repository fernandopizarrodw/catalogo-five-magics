"""Create screen derivatives in dist only. Never write to source artwork."""
import concurrent.futures
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from PIL import Image, ImageCms, ImageOps, __version__ as PILLOW_VERSION

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'dist'
MAX_EDGE = 1200
QUALITY = 80
CACHE = ROOT / 'reports/public-image-cache'

def cache_key(item, data):
    policy = json.dumps([item['source'], MAX_EDGE, QUALITY, PILLOW_VERSION, 'icc-exif-alpha-v1']).encode()
    return digest(data + policy)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def optimize(item):
    source = ROOT / item['source']
    target = OUTPUT / item['target']
    relative = Path(item['target'])
    if relative.is_absolute() or '..' in relative.parts or relative.parts[0] != 'images':
        raise ValueError('Invalid derivative path')
    data = source.read_bytes() if source.exists() else subprocess.check_output(['git', 'show', 'HEAD:' + item['source']], cwd=ROOT)
    target.parent.mkdir(parents=True, exist_ok=True)
    record = {**item, 'sourceBytes': len(data), 'sourceSha256': digest(data)}
    if item['source'] == item['target']:
        target.write_bytes(data)
    else:
        with Image.open(io.BytesIO(data)) as original:
            if getattr(original, 'n_frames', 1) != 1:
                raise ValueError('Animated source requires an explicit policy: ' + item['source'])
            image = ImageOps.exif_transpose(original)
            record['sourceDimensions'] = list(image.size)
            icc = image.info.get('icc_profile')
            if image.mode == 'CMYK' and icc:
                image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode='RGB')
                icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
            elif image.mode not in ('RGB', 'RGBA'):
                image = image.convert('RGBA' if 'transparency' in image.info or 'A' in image.getbands() else 'RGB')
            image.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
            options = {'quality': QUALITY, 'method': 6, 'exact': True}
            if any(part in item['source'].lower().split('/') for part in ('logo', 'branding_new_logo')):
                options['lossless'] = True
            if icc:
                options['icc_profile'] = icc
            CACHE.mkdir(parents=True, exist_ok=True)
            cached = CACHE / (cache_key(item, data) + '.webp')
            if not cached.exists():
                temporary = cached.with_suffix('.tmp')
                image.save(temporary, 'WEBP', **options)
                temporary.replace(cached)
            shutil.copyfile(cached, target)
    public = target.read_bytes()
    record.update(bytes=len(public), sha256=digest(public))
    if target.suffix.lower() in ('.webp', '.png', '.jpg', '.jpeg', '.jfif', '.ico'):
        with Image.open(target) as check:
            check.load()
            record.update(dimensions=list(check.size), format=check.format, alpha='A' in check.getbands())
    return record

if __name__ == '__main__':
    plan = json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
    records = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
        for index, record in enumerate(pool.map(optimize, plan), 1):
            records.append(record)
            if index % 250 == 0:
                print(f'Web images: {index}/{len(plan)}', flush=True)
    manifest = {'maxEdge': MAX_EDGE, 'quality': QUALITY, 'images': records}
    (OUTPUT / 'data').mkdir(exist_ok=True)
    (OUTPUT / 'data/public-images.json').write_text(json.dumps(manifest, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
    print(json.dumps({'images': len(records), 'sourceBytes': sum(r['sourceBytes'] for r in records), 'webBytes': sum(r['bytes'] for r in records)}), flush=True)
