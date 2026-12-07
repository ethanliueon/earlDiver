# Plan: the light on the graphics chip, and the app wrapper (version 9.14)

Agreed with the owner on 7 December 2026 (docs/OWNER_MESSAGES.md, the last messages of that day: "Go ahead with the
wrapping, making the lighting, on the GPU"). Written before the work so it can be carried on from here by anyone, in
this conversation or a new one. Read CLAUDE.md first; this plan follows its rules (show before and after, test at both
phone sizes, commit each version, keep the owner's looks).

## Why
- 9.13.8 found the cause of "horizontal lines in the water" and "boxes and weird rectangles": the light is a separate
  small picture (the light map) laid over the world with a multiply. On phones it was a quarter of the world canvas
  (142 x 80 on a 667 x 375 phone), so every light pixel was a box about 9 screen pixels wide and its 8-bit steps showed
  as stepped lines. 9.13.8 made it half size (four times the pixels) as a stopgap, at some cost on the main processor.
- The light map is drawn every frame with the browser's 2D canvas: an 8-stop depth gradient, the sky above the wave
  line, the thing's ink, then dozens of soft radial gradients and lamp cones, each cone fanned in 16 thin layers.
  That is exactly the work a graphics chip does almost for free.
- The world itself is drawn at about 0.42 of the phone's real pixels (the world canvas is ~0.85 of the CSS size, CSS
  pixels are half a device pixel). Raising that is the bigger sharpness gain, and it is the next step once the light
  costs less. Not part of this plan.

## The design: a small GPU painter that speaks the light code's own operations
render.js `buildLightmap` (about 320 lines) draws into `this.lctx` with only these 2D canvas operations:
fillStyle (a colour string or a gradient), createRadialGradient, createLinearGradient, addColorStop, beginPath, arc,
moveTo, lineTo, closePath, fill, fillRect, globalCompositeOperation ('source-over' and 'lighter'), globalAlpha,
setTransform, save, restore, translate, rotate, scale, drawImage (the Lighthouse's beam picture), canvas.width/height,
and a test for createConicGradient. Nothing reads pixels back out of the light map (the "how lit is this" tests use the
`visR` and `lamps` lists).

So instead of rewriting every light as shader code (a rewrite that would change looks the owner approved), a small
module **js/gl_light.js** implements that same set of operations on WebGL and is handed to `buildLightmap` in place of
the 2D context. The light code is unchanged; every lamp, flood, glow stick, skill light, the Old One's lure and eye,
the thing's ink, keeps its exact shape, stops and strength.

How each part works on the GPU:
- **Paths** (arcs, wedges, polygons, rectangles) are cut into triangles and filled through the stencil buffer (the
  classic fan-and-invert method), so any simple shape fills right, including the sky above the wavy surface line.
- **Paint** is worked out per pixel in a fragment shader, in the path's own space (the inverse of the current
  transform is passed in): solid colour, linear gradient, radial gradient between two concentric circles, or a texture
  (drawImage). Up to 8 colour stops, interpolated unpremultiplied as the 2D canvas does.
- **Blending**: 'source-over' as SRC_ALPHA / ONE_MINUS_SRC_ALPHA, 'lighter' as SRC_ALPHA / ONE; globalAlpha multiplies.
- **Precision**: the light is gathered in a half-float buffer where the phone allows it (WebGL2 with
  EXT_color_buffer_float or half-float), so the 16 thin layers of a cone add up without 8-bit steps; then written to
  the WebGL canvas with a sub-step dither (a fixed noise of less than one 8-bit step), so no banding is left anywhere.
  Where float buffers are not available it falls back to an 8-bit buffer with the same dither.
- **Resolution**: the GPU light map is the full size of the world canvas (not half), so no boxes; it can go higher.
- **Laying it on the world**: unchanged in kind: `ctx.drawImage(glCanvas, ...)` with the multiply, as with the old
  canvas, including the edge strips drawn into the margins. Drawn in the same frame it was rendered.
- **Fallback and comparison**: if WebGL cannot start, or the address has `?light2d`, the old 2D light map is used exactly
  as before. This is also how the two are compared.

## Steps
1. Write js/gl_light.js (context, shaders, path tessellation, stencil fill, gradients, transforms, blending, texture
   upload for drawImage, half-float target, the dithered output pass). Unit-test it alone on a test page that draws the
   same shapes with the 2D canvas and with it side by side, and measure the difference (mean and largest per pixel).
2. Hand it to `buildLightmap` (render.js): when the GPU painter is up, `l` is the painter, the map is the world
   canvas's size, and the multiply draws the GL canvas. Keep `?light2d`.
3. Compare in the game, old beside new, at both phone sizes, each with a screenshot and the pixel difference:
   15 m by day (the sky line, the depth gradient), 600 m with the lamp on and off, the sub's beams at 1,800 m,
   glow sticks (both kinds), Flare / Flare+ / Lighthouse (its turning beams), Riptide, Maelstrom's wake, Whalesong,
   the thing's ink and its marked dread (the lamp's flicker), the Old One's cave (lure and eye), a story flood (the cage
   at 666 m), the squid fight's floods, the legendary moment. A clip of the lamp moving (mp4).
4. Measure the frame time with `?fps`, old and new, on this machine; ask the owner for his phone's figures.
5. Version 9.14.0: commit, push, fast-forward main, both links, CLAUDE.md Performance section, HISTORY.

Done means: every light in step 3 matches the old one by eye (no change in shape or strength the owner would see),
no stepped lines or boxes even at 4x contrast, both phone tests pass, and the 2D fallback still works.

## Part two: the app wrapper (Capacitor)
The store app will be this same web game inside a native shell (Capacitor: on iPhone the shell runs the same Safari
engine with the same WebGL, so whatever runs on the owner's link runs the same in the app). The wrapper is set up in
the repository now so the step to the stores is short, without changing how the game is tested (the githack link).
1. `app/` holds the Capacitor project: package.json (Capacitor core, CLI, iOS, Android), capacitor.config.json
   (app id, name "Hatchetfish", webDir `www`, landscape only, dark background, no bounce).
2. `tools/app/build_www.sh` copies the game (index.html, css, js, assets, the fonts) into app/www, leaving out docs
   and tools. app/www and node_modules are not committed.
3. `npx cap add android` and `npx cap add ios` make the native projects (app/android, app/ios), committed so they can
   be opened in Android Studio and Xcode. Screen orientation locked to landscape in both.
4. What cannot be done here: building the iOS app needs a Mac with Xcode and the owner's Apple developer account; the
   Android build needs the Android SDK. docs/RELEASE.md gets the exact steps (npm install, build_www, cap sync, open
   in Xcode / Android Studio), next to its list (test shop off, real purchases, codes).

## The owner's pictures
Every picture and file the owner has sent is in docs/v9_record (named and described in docs/V9_RECORD.md) and, as the
untouched originals of this conversation's uploads, in docs/v9_record/uploads (named by the month, day and time they
came, e.g. 1207_1827_... is the radar markup, 1207_1840_... the water markup).
