// (10.28.0, owner: of the baked rays, "maybe this should be an entity in the game, its pulsating rays and lighting up the
// water around it at the bottom of the abyssal trench, called the voice of the abyss. it calls you and tells you about
// the other world and now its trapped here. it waits for the day when it can go home. you ask it when will that happen
// and it says when this world is finally destroyed"; "it is found any time, just a cutscene or optional conversation if
// the player finds it"; not part of the story's steps) The Voice of the Abyss.
// It hangs over the pit in the trench's floor, the deepest place there is: a heart of light with rays that slowly come
// and go, lighting the water and the rock round it. Nothing points at it.
// (10.28.0, owner, of words written in the water beside it: "no, dont give it environmental dialogue, make it a text
// boxed interactive thing") It says nothing yet: it is only there, and its light. Its talk, on the talk plate with
// replies, and its part in the story are being agreed with the owner (docs/BACKLOG.md).
import { PIT } from './world.js';

/* over the pit's mouth, where a sub can come beside it: the pit itself is a narrow bowl a hull does not fit */
export const VOICE = { x: PIT.x, y: PIT.y - 34, near: 18, far: 34 };
const RAYS = typeof Image !== 'undefined' ? ['a', 'b'].map((n) => Object.assign(new Image(), { src: `assets/fx/rays_${n}.webp` })) : [];

// each frame of play: is anybody in its light
export function voiceTick(g) {
  const e = g.earl,
    m = e.inSub ? g.sub : e;
  g.voiceNear = Math.hypot(m.x - VOICE.x, m.y - VOICE.y) < VOICE.far; /* in its light nothing of the dark comes for him (deepdanger.js isLit) */
}
// its light on the water and the rock, into the light map (render.js, before the light is built): it breathes slowly
export function voiceLight(R, g, S, Sy, ppm, t) {
  const sx = S(VOICE.x),
    sy = Sy(VOICE.y);
  if (sx < -40 * ppm || sx > R.W + 40 * ppm || sy < -40 * ppm || sy > R.H + 40 * ppm) return;
  const br = 0.72 + 0.28 * Math.sin(t * 0.7) * Math.sin(t * 0.23 + 1);
  (R.extraLights || (R.extraLights = [])).push({ x: sx, y: sy, r: 30 * ppm, col: [120, 160, 255], a: 0.6 * br });
  (R.extraLights || (R.extraLights = [])).push({ x: sx, y: sy, r: 9 * ppm, col: [200, 222, 255], a: 0.5 * br });
}
// itself, after the dark: the two ray pictures turning slowly opposite ways, swelling and sinking
export function drawVoice(ctx, g, S, Sy, ppm, t, W, H) {
  const sx = S(VOICE.x),
    sy = Sy(VOICE.y),
    size = 26 * ppm;
  if (sx < -size || sx > W + size || sy < -size || sy > H + size) return;
  const br = 0.72 + 0.28 * Math.sin(t * 0.7) * Math.sin(t * 0.23 + 1);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (RAYS.length && RAYS[0].complete && RAYS[0].naturalWidth && RAYS[1].complete && RAYS[1].naturalWidth)
    for (let q = 0; q < 2; q++) {
      const s2 = size * (q ? 0.86 + 0.1 * Math.sin(t * 0.5 + 2) : 1 + 0.08 * Math.sin(t * 0.37));
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((q ? -1 : 1) * t * 0.045 + q * 1.1);
      ctx.globalAlpha = (q ? 0.55 : 0.9) * br;
      ctx.drawImage(RAYS[q], -s2 / 2, -s2 / 2, s2, s2);
      ctx.restore();
    }
  ctx.restore();
}
