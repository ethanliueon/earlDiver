# (8.10.0, owner: "reintroduce more color and variety in each color") The colour pass that follows all.py's lighting.
# all.py lifts faces and keeps clothes dark; that stays. What changed is colour only:
# - no fixed tint replaces a garment's own hue (a tint pulled every pixel to one colour, flattening the brushwork);
# - a person's signature colour (Sid's cap, Ansel's hair, Ossie's oilskin, Margaret's strap) keeps its hue and strength;
# - a painter's light on the head: the lit side a touch warm, the shadow a touch cool (variety inside one colour);
# - strength is only added where there is light enough to carry it (deep darks stay quiet: no rusty specks).
import cv2, numpy as np
from base import ss

def colour(regions=(), warm=1.3, cool=1.1, rosy=0.2, match=None, tone=None):
    """run()'s post step. regions: [(mask_fn(ctx, L), chroma multiplier)]; match: (mask_fn, strength) sets that part's
    hue back to the source picture's own; tone: (mask_fn, dL, db) moves a part's lightness and warmth."""
    def post(out, ctx):
        L = cv2.cvtColor(out.astype(np.float32), cv2.COLOR_BGR2LAB)
        f = ctx['f'].astype(np.float32)
        k = np.ones(f.shape, np.float32)
        mid = ss(L[..., 0], 14, 24)
        for fn, mult in regions:
            m = cv2.GaussianBlur(fn(ctx, L).astype(np.float32), (0, 0), 3) * mid
            k = k * (1 - m) + k * mult * m
        L[..., 1] *= k; L[..., 2] *= k
        lo, hi = np.percentile(L[..., 0][f > 0], [20, 90]); t = np.clip((L[..., 0] - lo) / max(1, hi - lo), 0, 1)
        hd = np.maximum(ctx['h'], ctx['ex']) * f
        L[..., 2] += (warm * t - cool * (1 - t)) * hd
        L[..., 1] += (rosy * warm * t) * hd
        if match:
            fn, st = match; m = cv2.GaussianBlur(fn(ctx, L).astype(np.float32), (0, 0), 2) * f
            S = cv2.cvtColor(ctx['im'].astype(np.float32) / 255., cv2.COLOR_BGR2LAB); w = m > 0.5
            d = np.arctan2(S[..., 2][w].mean(), S[..., 1][w].mean()) - np.arctan2(L[..., 2][w].mean(), L[..., 1][w].mean())
            ca, sa = np.cos(d), np.sin(d); a2 = (L[..., 1] * ca - L[..., 2] * sa) * st; b2 = (L[..., 1] * sa + L[..., 2] * ca) * st
            L[..., 1] = L[..., 1] * (1 - m) + a2 * m; L[..., 2] = L[..., 2] * (1 - m) + b2 * m
        if tone:
            fn, dl, db = tone; m = cv2.GaussianBlur(fn(ctx, L).astype(np.float32), (0, 0), 2) * f
            L[..., 0] += dl * m; L[..., 2] += db * m; L[..., 1] += 0.3 * db * m
        return np.clip(cv2.cvtColor(L, cv2.COLOR_LAB2BGR), 0, 1)
    return post
