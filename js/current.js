// (10.22.0, owner: "Do we have currents in this game? I think it would be nice... not even visible... currents that take
// the marine snow a certain direction"; "keep it subtle") The sea's one slow current: which way the water is going and
// how fast, in metres a second, turning over minutes. Nothing draws the current itself and it moves nobody: the marine
// snow goes with it, the kelp leans with it, and the small living specks work against it (render_water.js).
export const currentAt = (t) => ({
  x: 0.18 * (Math.sin(t * 0.031) + 0.6 * Math.sin(t * 0.0113 + 1.7)),
  y: 0.04 * Math.sin(t * 0.019 + 0.6)
});
