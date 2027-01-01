// (10.8.0, owner: "we need to make the game structured so that these things don't keep happening") The one place where a
// thing's spot on the screen is worked out from the view. A layer of the world never reads the camera itself: it asks
// for a `layerView` at its own pace and places everything through it. So the rule of places (CLAUDE.md, Performance)
// is kept by the way the code is built: a layer has no means of taking a fraction of a pixel that follows the view,
// of sampling the world at columns of the screen, or of pinning a thing to the screen's edge.
//
//   const V = layerView(cam, ppm, Wpx, Hpx, par)       par: the layer's pace (1 the world's own, less behind, more in front)
//   V.X(lx), V.Y(ly)      where a place in the layer falls on the layer's picture: one whole-pixel offset for the whole
//                         layer, so each thing keeps its own fraction of a pixel for good
//   V.range(margin)       [from, to]: the stretch of the layer that is in view, with metres to spare each side
//   V.cx, V.cy            the middle of the view, for choosing what to draw (never for where to draw it)
//   V.dx, V.dy            where the layer's own picture is laid on the scene: the fraction of a pixel its pace leaves over
//   V.offX, V.offY        the whole-pixel offsets themselves (for a pattern that must stay still on the layer)
// tools/tests/places.cjs counts what still reads the camera directly; the count may only fall.
export function layerView(cam, ppm, Wpx, Hpx, par = 1) {
  const offX = Math.round(cam.x * ppm * par),
    offY = Math.round(cam.y * ppm * par),
    rx = cam.rx || 0,
    ry = cam.ry || 0,
    k = ppm * par;
  return {
    par,
    k,
    offX,
    offY,
    cx: cam.x,
    cy: cam.y,
    X: (lx) => Wpx / 2 + lx * k - offX,
    Y: (ly) => Hpx / 2 + ly * k - offY,
    range: (m = 0) => {
      const half = Wpx / k / 2 + m;
      return [cam.x - half, cam.x + half];
    },
    dx: -((cam.x * ppm + rx) * par - offX - rx),
    dy: -((cam.y * ppm + ry) * par - offY - ry),
    share: (1 - par) * rx,
    shareY: (1 - par) * ry /* for a layer drawn straight onto the scene: its part of the slide the whole picture is given */
  };
}

// Walks a line of the world (the sea's surface, the floor) at places of the world's own: every `step` metres, counted
// from the world's zero, so a polyline's corners stay where they are as the view moves. (Walked at columns of the
// screen, each corner slid along the curve with every pixel of travel and the line crawled: form 1 of the rule.)
//   alongWorld(cam, ppm, Wpx, step, (wx, sx) => ...)      wx: the place, sx: where it falls on the scene
export function alongWorld(cam, ppm, Wpx, step, fn, margin = 1) {
  const half = Wpx / ppm / 2 + margin,
    i0 = Math.floor((cam.x - half) / step),
    i1 = Math.ceil((cam.x + half) / step);
  for (let i = i0; i <= i1; i++) {
    const wx = i * step;
    fn(wx, (wx - cam.x) * ppm + Wpx / 2);
  }
}

// (10.18.1) The plain readings of the camera, each the arithmetic it replaced, in the same order (tools/view_codemod.cjs):
// where a place of the world falls on the scene, and the view's four edges in the world.
export const viewX = (cam, k, W, x) => (x - cam.x) * k + W / 2;
export const viewY = (cam, k, H, y) => (y - cam.y) * k + H / 2;
export const viewLeft = (cam) => cam.x - cam.w / 2;
export const viewRight = (cam) => cam.x + cam.w / 2;
export const viewTop = (cam) => cam.y - cam.h / 2;
export const viewBottom = (cam) => cam.y + cam.h / 2;
