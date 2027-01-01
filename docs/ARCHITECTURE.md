# How the game is built (7.36)

A map of the code for whoever works on it next. CLAUDE.md says what the game should be and how to work; this says where
things are. About 49,000 lines of plain JavaScript modules, no build step, no framework: the browser loads `index.html`,
which loads `js/main.js`, which imports the rest.

## Running it

- Serve the repository's root over HTTP (`python3 -m http.server 8765`) and open `http://localhost:8765/`. A phone loads
  the game inside a turned frame (index.html's shell, so a phone held sideways is the game's landscape); `?noshell` loads
  it directly, which is what every test does. `?dev` shows the test shop when `purchases.js TEST_STORE` is false; `?fps`
  shows where a frame's time goes; `?noa3d` draws animals the old flat way; `?nobake` paints posed animals in the browser
  instead of loading their baked sheets.
- `window.__earl` is the test handle: `g` (the running game), `profile`, `stage(depth, { sub, lamp })` (puts a fully
  geared diver at a depth with the tutorial done), `touch`, `pressed` (press a key or button by name), `hud`, `ui`,
  `step(dt)`, `die`, `tapFish`, `say`.

## The frame

`main.js` owns the loop (`frame`, near the foot of the file): each animation frame it calls `update(dt)`, then
`renderer.updateCamera` and `renderer.render(g)`, then the HUD. Everything lives on two objects:

- **`g`, the run** (`newGame(mode)`): the world, the diver (`g.earl`), the sub (`g.sub`), the fauna, the thing
  (`g.entity`), effects, timers, the camera. Made fresh for each dive session; never saved.
- **`profile` (P), the save** (`economy.js`): money, pearls, the kit (`P.kit`: items and what is worn in each slot),
  journal, quests, traps, pets, levels, records. Saved to localStorage by `saveProfile(P)`; three slots.
  Saves are not migrated between versions (owner's rule).

`update(dt)` runs, in order: input (touch.js, input.js), the diver or the sub (player.js, autopilot.js, arm.js), skills
(abilities.js through main.js `tickAbility`), the fauna (fauna.js, hunters.js, squids.js, routes.js), the floor's animals
(floorlife.js), the thing (entity.js), air, pressure and health (health.js), catching (capture.js), quests and
achievements, then the camera.

## The world

- **world.js** `generateWorld(seed)`: the map, seeded per game. The floor is a height table (`W.floorAt(x)`), rocks are
  polygons (`W.rocks`; some hidden ones are walls round things drawn as pictures, like the whale's bones), and the named
  places sit at fixed x (`BOAT`, `CAVE`, `WHALE_FALL`, `SEEP`, `DAVE`, `STATION`, `ISLE`, `yardX`...). `W.statics` are the
  floor's animals, `W.decor` the rooted scenery (never caught), `W.zoneAt(x, depth)` names the water (reef, cold, slope,
  deep, vent, abyss).
- **fauna.js**: who is met where (`usualDepth`, `depthPref`, `CROWD_FILL`, `NEAR_FLOOR`; docs/PLAN_SPAWN.md), groups and
  the loose deep crowd, steering, fleeing, resting on the floor (`STAND`).
- **species.js**, **data/species_more.js**: every animal's data. **specimens.js**: what each pays and its rarity (from its
  price and its depth). `isDecor` marks scenery.

## Drawing

- **Since 10.8.0 the renderer and main.js are several files** (see CLAUDE.md, Performance, "The code's structure"): render.js holds the camera and runs eleven stages; the stages are in render_sky.js, render_far.js, render_floor.js, render_life.js, render_places.js, render_water.js, render_craft.js, render_light.js, render_skills.js and render_screen.js. main.js keeps state, input and the frame loop; main_update.js is one step of the game in stages; main_skills.js, main_tutor.js, main_story.js and main_trade.js are what their names say. js/view.js places every layer. What is said of "render.js" below is true of these files together.
- **render.js** (`Renderer.render(g)`) draws the world in passes: sky and surface, water by depth, the far backdrop, the
  floor (baked in chunks by `drawFloorCached`, with graded seabed textures), rocks, the deep places (vents, brine pool,
  seep, the whale fall's baked picture), baked scenery (reef.js), the floor's animals and decor, the fauna, the sub and the
  diver, then the light map (the dark, lamps, living light, the eye's adaptation), marine snow, effects, and the scene's
  words. Pictures that do not change are baked once (into assets/ by tools/, or onto canvases at start-up) and only
  scaled while playing.
- **The animals' renderer** (`a3d.js`, `a3d_gl.js`, `a3d_paint.js`): every painted species (`PAINTED[id]` in a3d_paint.js,
  one painter per species or family, each from a reference photograph) is a picture plus a relief, laid on a WebGL mesh
  that bends as the animal swims (fish) or plays posed frames (octopuses, crabs, jellies: baked sheets in assets/seq,
  `tools/bake_seq.cjs`). render.js draws them all into one hidden canvas first and lays each in at its place, so the
  scene's light still falls on them. biolight.js gives living light its pinpricks. creatures_draw.js and
  undocumented_draw.js hold the older flat drawings (still used for still icons and a few animals, and as stand-ins while
  a painting loads).
- **The diver, sub and boat**: earl_draw.js (diver, sub, boat), face_draw.js (the creator's heads), tools_draw.js (nets),
  suit_art.js, gear_art.js, item_art.js, kit_art.js, coin_art.js (items as turned objects), scrolls.js (skill scrolls and
  their emblems).
- **Places**: station_draw.js, barge_draw.js, dave_art.js, keeper_art.js, monster_draw.js (the thing),
  sleeper_draw.js, scenery_draw.js, buoy_draw.js, cabin.js (the cabin), tankroom.js (the sub's tank room),
  gallery.js / aquarium.js (the aquarium aboard).

## The screen

- **hud.js**: the canvas HUD (the anglerfish plate through hud_plate.js, depth, radar, the action arc of buttons, the
  left menu column, banners). Buttons register hot zones (`hot(...)`) that touch.js and main.js read. `__hudHots` lists
  them for tests.
- **touch.js**: the left thumb's stick (it grows where the thumb lands, `overLeftUi` keeps the plate and menu clear),
  the right hand's lamp, taps on the world.
- **ui.js**: the DOM panels (bag, cards, shop, sell, journal, quests, settings, profile), with catalog.js (the shop's
  pages), chart.js (the chart; travel from it), travel.js (8.11.0: travel points and areas), westline.js (8.11.0: the west the story has opened), chests.js (opening chests), itemcard.js, tutspot.js (the tutorial's spotlight), messages.js.
- **The tutorial** is the first steps of the main quest line (quests.js `MAIN`, `TUT_IDS`), driven each frame by main.js
  `tutor()` (`tutorWelcome`, `tutorFish`, `tutGated` for what a step lets through), shown through tutspot.js and the HUD.

## Systems, one module each

| Module | What it holds |
|---|---|
| economy.js | the save, money formatting, sub prices (INCOME_PER_HOUR), the sell price of a catch |
| items.js, item_data.js, item_words.js | every item: figures, rarity, prices (REMAP), card lines; suit health (`suitHealthAll`) |
| abilities.js | the skill families and tiers, cooldowns, charges (`growCharges`), the three slots (`withSlot`) |
| health.js, levels.js | health, damage by attacker, bleeding and poison; levels and experience |
| entity.js | the thing: roaming, noticing, the mark, stalking, hunting, red water, the jaws |
| hunters.js, squids.js | animals that attack: sharks, orcas, billfish; squid packs and the giant squids |
| capture.js | nets, the camera, observing, catching, what fits in the bag |
| quests.js, achievements.js | the Log's boards and the records |
| traps.js | traps on lines, in real time |
| chests.js, shelf.js, store.js, purchases.js, petshop.js, pets.js, petfeed.js | chests, the scroll shelf, the daily gift, pearls and packs, pets |
| dave.js, oldone.js, survey.js, autopilot.js | the people and places that sell or send you, the sub's autopilot |
| audio.js | sound (ambient on iOS), music |
| settings.js, version.js | settings, the version shown |

## Tools and assets

- `tools/bake_*.cjs` (run with the game served on localhost:8765) and `tools/*.py` bake pictures into `assets/`: clouds,
  the reef's scenery pieces, posed animal sheets, the whale fall, the HUD plate, seabed textures, slot wells. Rebake after
  changing the code that paints them.
- `tools/stamp.py` stamps the version into index.html's asset links (run it before every commit).
- `tools/tests/phone.cjs W H outdir`: the regression test (title, creator, the touch tutorial to the sub trip).
- `tools/econ/measure.cjs`: measures income by depth for pricing (CLAUDE.md, Prices).

## Where to look first

- A number the player sees: search for it in item_data.js, abilities.js, specimens.js or economy.js.
- Something drawn wrong: find what draws it (`grep -n "function draw"`), then where render.js calls it, and in which pass.
- Something that happens at the wrong time: main.js `update`, then the module that owns it.
- Before a visual change, look at it in a screenshot at 844 x 390 and 667 x 375 (CLAUDE.md, How to work).
