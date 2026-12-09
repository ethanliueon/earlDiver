# (9.20.0) The title's save lockers were the last olive metal on screen (olive is retired, 9.2.0): every olive pixel of the
# painted door is moved to the kit's warm grey at the same lightness, as tools/deep_metal.py does for the canvas
# painters; rust (orange-brown) and the dark louvres keep their colour. Source kept: tools/ui_src/locker_door_olive.png.
# Usage: python3 tools/grade_locker.py
import numpy as np
from PIL import Image
src = Image.open('tools/ui_src/locker_door_olive.png').convert('RGBA'); a = np.asarray(src).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
# how olive a pixel is: green at least as strong as red (rust is red over green) and above blue
k = np.clip((g - b - 4) / 14, 0, 1) * np.clip((g - r + 14) / 14, 0, 1)
cast = np.array([1.04, 1.0, 0.93]); cl = 0.2126 * cast[0] + 0.7152 * cast[1] + 0.0722 * cast[2]
warm = lum[..., None] / cl * cast[None, None, :]
out = a.copy(); out[..., :3] = a[..., :3] * (1 - k[..., None]) + warm * k[..., None]
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save('assets/ui/front/locker_door.png', optimize=True)
print('locker graded', round(float(k.mean()), 3))
