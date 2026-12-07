# Hatchetfish — Deep Sea Survival

Version 9.12.10 (shown on the home screen and in the pause menu; see `js/version.js`).

A 2D ocean diving and survival horror game for phones, played sideways. There is no computer version (the last desktop
build is the branch `desktop-4.25.5`).

You dive, find animals, catch or photograph them, fill the journal, sell at the boat and buy better gear to go deeper.
The valuable things are deep, and so is something else. Cash and gear survive death; whatever is unsold does not.

**Play (the current build):** https://raw.githack.com/ethanliueon/earlDiver/claude/fish-mobile/index.html
Open it on a phone and add it to the home screen. Held upright, the game shows turned on its side.

## Controls (touch)

| Where | What it does |
| --- | --- |
| Left thumb, anywhere on the left half | The stick grows where the thumb lands: swim, or steer the sub |
| A finger on the right half | Turns the lamp |
| Tap an animal | Observe it: it goes into the journal (any animal you can see on screen) |
| The big button, bottom right | The net or the camera, whichever is in hand |
| The porthole button beside it | Everything else, by where you are: climb the ladder, board the sub, haul a trap, open a door |
| The three small buttons | Skills, one a slot |
| The lamp coin | Lamp on and off |
| Tap a thing in the world | The ladder, the Sell door, the sub, a sign: tapping it uses it |
| The folded column, left | Journal, bag, quests, chart, settings |

## What to know

- **Air** is the upper bar on the plate, top left; health is under it. Surface, or reach the sub, to breathe.
- **Selling** is at the Sell door by the Margaret's stern. The sub's parts are bought at the shipyard barge off her bow.
  Gear comes from the shop on the cabin's computer.
- **The lamp** shows animals and draws others to you. In the dark an animal can be tapped only where the lamp lights it,
  or by its own light when it is close.
- **The radar** reaches 500 m. A red dot on it is the thing that hunts you. Nothing stops it once it strikes.
- **Saves:** three divers on the title screen; the game saves as you play.
- How the game is meant to look, feel and be worked on is in `CLAUDE.md`; where things are in the code is in
  `docs/ARCHITECTURE.md`; every decision, in order, is in `docs/HISTORY.md`.

## Running locally

It is a static site with no build step. Serve the folder with any static server, for example:

```bash
python3 -m http.server 8000
```

then open http://localhost:8000. (Opening `index.html` directly from disk will not work,
because browsers block ES modules on `file://`.)

`tools/gallery.html` shows every species drawing on one page, `tools/variants.html` the rare
variants (add `?ids=1,2,3` for other species) and `tools/gear.html` the catching gear.

## Project layout

```
index.html          page shell and overlays
css/style.css       menus, journal, panels
js/main.js          game loop, state, interactions
js/world.js         ocean generation (terrain, kelp, wrecks, lanterns, pickups)
js/species.js       look and behaviour of each species
js/creatures_draw.js  procedural drawings of every creature
js/fauna.js         swimming life: spawning, schooling, fleeing
js/player.js        Earl and the submersible: movement, air, pressure, hull
js/entity.js        the entity's hunting behaviour
js/hunters.js       animals that attack Earl or the submersible, and the encounter director
js/render.js        scene and light model
js/earl_draw.js     Earl, the submersible, the boat
js/monster_draw.js  the entity itself: its body (painted once into sprites), its lights
js/sleeper_draw.js  the abyssal sleeper shark
js/undocumented_draw.js  the twelve Undocumented animals
js/capture.js       catching alive, the bag, the sub's tanks and chambers, the trawl net
js/tankroom.js      the back of the sub: chambers, the open tank, the large pressure tank, the net's haul
js/aquarium.js      the aquarium aboard: tanks, days, Happy and Famous
js/showcase.js      the shop's showcase window: the selected item drawn now and next
js/gallery.js       the gallery aboard: tanks, the brass tags, lighting, release
js/hud.js           timer, air, dive monitor (sonar, heart rate, journal)
js/audio.js         music and generated sound
js/ui.js            home screen, journal, the boat (shop and ledger), dive log
js/economy.js       save slots, prices, upgrades, the submersibles, what is for sale
data/species_data.js  the first 188 species (183 from Ocean_Species_Reference.pdf, then mammals and the sleeper)
data/species_more.js  321 more (ids 189-509), each with its look and how it lives (reef home, climate, depth band); 447+ are the v2 deep, trench and Undocumented animals
GAME_DESIGN.md      the design this is built from
```

## Credits

- Music: "Polaroid (melodic)" (the first dive, and above 20 m); "Polaroid II - deeper (B)" (`polaroid_twilight.mp3`, the main theme); "Bathyscaphe" and "Open Water" (in the sub, settled below 200 m); "Music box" (at Dave's Haul). Each plays up to ~90 s, then a 5-9 minute rest.
- Sound effects (`assets/audio/sfx/`), all CC0 (public domain), trimmed, levelled and processed here:
  - chamber_plop, tank_plop, surface_lapping: OpenGameArt "Bubble Sound Effects" and
    "40 CC0 water / splash / slime SFX"
  - seagull: OpenGameArt "Solo Seagull Sound Effects"
  - hull_creak_1-3: made here from Kenney "Impact Sounds" metal hits
  - sub_implosion: made here from OpenGameArt "Battle at sea", Kenney "Impact Sounds" and
    synthesised rush and rumble
  - journal_page: Kenney "RPG Audio" (a page turn, softened)
  - ui_click: Kenney "Interface Sounds"; ui_click_soft, ui_rollover: OpenGameArt
    "51 UI sound effects (buttons, switches and clicks)"; ui_sale_coins: made here from Kenney
    "Impact Sounds" and "Interface Sounds"
- Species facts (names, depth ranges, sizes, descriptions) from the project's
  Ocean Species Reference. All creature art is drawn in code; no photos are used.
- Fonts: EB Garamond and IBM Plex Mono (Google Fonts, SIL Open Font License).
