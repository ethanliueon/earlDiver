# (9.12.8, owner: "I also see a dark outline around some of these characters") The cut portraits in assets/people carry
# a dark ring in their outer few pixels (left by the cut from a dark ground and the edge pass's darkening): Ellis's rim
# was 38 % as bright as just inside it, June's, Dave's and the Hunter's about 53 %. This lifts any rim pixel darker than
# the colour just inside it up toward that colour (88 % of it), fully in the outer 2 px and fading out by 7 px. A rim
# already as light as its inside is left alone, so the pass changes nothing when run again. The strands and their thin
# alpha stay (8.9.2, owner: never trim hair). Run after tools/portraits/all.py: python3 tools/portraits/rim_lift.py
import glob, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
for f in sorted(glob.glob('assets/people/*.png')):
    im = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3] / 255
    d = ndimage.distance_transform_edt(a > 0.5)
    core = ((d > 7) & (d <= 22)).astype(np.float32)                        # a band just inside the figure
    sig = 14  # wide enough to reach the thin loose strands (June's ponytail ends)
    num = np.dstack([ndimage.gaussian_filter(rgb[..., i] * core, sig) for i in range(3)]); den = ndimage.gaussian_filter(core, sig)[..., None]
    inner = num / np.maximum(den, 1e-4)                                    # the inside's colour, carried out to the rim
    w = np.clip((7 - d) / 5, 0, 1) * (a > 0.02) * np.clip(den[..., 0] / 0.01, 0, 1)       # 1 in the outer 2 px, 0 from 7 px in
    L, Li = rgb.mean(2), inner.mean(2) * 0.88
    lift = np.clip((Li - L) / np.maximum(Li, 1), 0, 1) * w                 # only where the rim is darker than its inside
    out = rgb + (inner * 0.88 - rgb) * lift[..., None]
    changed = float((lift > 0.05).mean())
    Image.fromarray(np.dstack([np.clip(out, 0, 255), im[..., 3]]).astype(np.uint8), 'RGBA').save(f)
    print(f'{f}: {changed * 100:.1f} % of pixels lifted')
