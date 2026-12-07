# (9.13.3, owner: "old coins borrow the loading bar's hatchetfish", "the loading bar's hatchetfish in a cartouche"; "don't
# redesign" the coin) The old coin's face: a cartouche (the Egyptian name-ring: an oval with the tie bar at its end)
# struck into the coin, the loading screen's hatchetfish (assets/loading/hatchetfish.png) in low relief inside it.
# Baked as a light-and-shade overlay laid on the coin's own metal (catalog.js drawGoldCoins), so the metal, rim, beads
# and wear stay the coin's: lit from the upper left like the rest of the face. Height: the fish's silhouette, rounded,
# plus a little of its own shading (eye, gill plates, fins), and the cartouche's ring and bar raised.
# Usage: python3 tools/bake_coin_relief.py   -> assets/ui/coin/old_face.png (256 x 256, the coin's face edge to edge)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
N = 256
src = Image.open('assets/loading/hatchetfish.png').convert('RGBA')
fw = 158; fh = round(src.height * fw / src.width)
fish = src.resize((fw, fh), Image.LANCZOS)
fa = np.asarray(fish).astype(float) / 255
H = np.zeros((N, N))
ox, oy = (N - fw) // 2 + 4, (N - fh) // 2 + 2
# the fish: a rounded body (distance in from its outline, capped) plus a little of its own light and dark
al = fa[..., 3]; lum = fa[..., :3].mean(2)
d = ndimage.distance_transform_edt(al > 0.5); body = np.minimum(d / 5.0, 1.0) ** 0.7
det = ndimage.gaussian_filter(lum, 1.8) - ndimage.gaussian_filter(lum, 6.0)
H[oy:oy + fh, ox:ox + fw] += body * 1.0 + det * 1.3 * (al > 0.5)
# what makes it a hatchetfish, struck plain: the big eye as a ring with its hollow, the belly's lights as small dots
# (found in the picture itself: its small bright blue-white spots)
rgb = fa[..., :3]; spots = (rgb.mean(2) > 0.72) & (rgb[..., 2] > rgb[..., 0] + 0.02) & (al > 0.5) & (d < 7) & (np.mgrid[0:fh, 0:fw][0] > fh * 0.45)
lab, n = ndimage.label(spots); yy, xx = np.mgrid[0:N, 0:N]
for c in ndimage.center_of_mass(spots, lab, range(1, n + 1)):
    cy, cx = c[0] + oy, c[1] + ox; H += 0.55 * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * 1.1 ** 2))
ex, ey, er = ox + fw * 0.823, oy + fh * 0.262, fw * 0.045                     # the eye, from the picture (790, 135 of 960)
rr = np.hypot(xx - ex, yy - ey); H += 0.7 * np.exp(-((rr - er) ** 2) / (2 * 1.0 ** 2)) - 0.5 * np.exp(-(rr ** 2) / (2 * (er * 0.45) ** 2))
# the cartouche: an oval ring with the tie bar at its right end
ring = Image.new('L', (N, N), 0); dr = ImageDraw.Draw(ring)
x0, y0, x1, y1 = 34, 66, 212, 190
dr.rounded_rectangle((x0, y0, x1, y1), radius=62, outline=255, width=9)
dr.rectangle((x1 + 8, y0 + 8, x1 + 18, y1 - 8), fill=255)          # the tie, standing just off the end
ring = np.asarray(ring.filter(ImageFilter.GaussianBlur(1.6))).astype(float) / 255
H += ring * 1.1
H = ndimage.gaussian_filter(H, 0.9)
# shading from the height: light from the upper left
gy, gx = np.gradient(H); s = -(gx * -0.7 + gy * -0.7) * 6.0
light = np.clip(s, 0, 1); dark = np.clip(-s, 0, 1)
# the struck field inside the ring sits a touch lower: a faint grime in it, more in the corners by the fish
field = Image.new('L', (N, N), 0); ImageDraw.Draw(field).rounded_rectangle((x0 + 9, y0 + 9, x1 - 9, y1 - 9), radius=54, fill=255)
field = np.asarray(field.filter(ImageFilter.GaussianBlur(3))).astype(float) / 255
out = np.zeros((N, N, 4))
L = np.array([238, 214, 158]); D = np.array([46, 30, 8])
a_l = light * 0.85; a_d = np.clip(dark * 0.9 + field * 0.16, 0, 1)
tot = np.clip(a_l + a_d, 1e-6, None)
out[..., :3] = (L * a_l[..., None] + D * a_d[..., None]) / tot[..., None]
out[..., 3] = np.clip(a_l + a_d, 0, 1) * 255
Image.fromarray(out.astype(np.uint8), 'RGBA').save('assets/ui/coin/old_face.png')
print('baked assets/ui/coin/old_face.png')
