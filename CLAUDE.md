# Hatchetfish — Deep Sea Survival: how to work on this game

The game is **Hatchetfish — Deep Sea Survival** (formerly Earl the Diver; the repository and its links keep the old name).
Earl stays the default diver's name. Read this before any change, including the small ones. It is the owner's design
philosophy and working rules, agreed in conversation. Then, as needed:
- `docs/V10_ANSWERS.md`: the owner's answers of 28 December 2026 (the world, the story, the look, the rules he
  corrected): the brief for version 10, and it wins over older documents where they differ. `docs/PLAN_V10.md` is the
  plan built from it, with what was done, what fell short and what was decided for him along the way.
- `docs/PLAN_V9_MASTER.md`: the one plan for version 9 (everything agreed and what comes next, in order); it wins over
  older plans. It stops at 9 December 2026; what was decided after is in docs/BACKLOG.md and docs/HISTORY.md.
- `docs/V9_RECORD.md`: every instruction, decision and picture from the owner's version 9 conversation; read it before
  any version 9 work.
- `docs/OWNER_MESSAGES.md`: every message the owner has written, word for word, in order: the last word on what he said.
- `docs/STYLE_GUIDE.md`: how the game should look (cohesion, microdetail, the kit, colour meanings, rarities, type);
  read before drawing any panel, button, icon or effect.
- `docs/HISTORY.md`: every decision in the order it was made, with its reasons: look there before changing something
  that seems arbitrary.
- `docs/ARCHITECTURE.md` (where things are in the code), `docs/ONBOARDING.pdf` (a picture guide), the plans
  (`docs/PLAN_*.md`).

## What the game is

Being small and alone in water bigger than you, and slowly getting brave enough to go deeper. A calm loop (dive, find
animals, catch or photograph them, fill the journal, sell, buy better gear, go deeper) with the horror *under* it: the
thing in the deep is a presence that marks you, stalks, and turns the water red. Fear comes from the dark, the depth, the
air running low, and knowing something has noticed you. A collecting game in a place that does not want you there.

It is strictly a phone game, played sideways; there is no computer version (the last desktop build is the branch
`desktop-4.25.5`).

**Where it is going (owner, after 7.9.8):**
- **A survival collector where the sea fights back.** The calm loop stays the heart, but the sea has teeth: health,
  bleeding, poison, being dragged down, territorial and light-drawn hunters, stingers unseen in the dark. The thing stays
  apart: the one horror that cannot be fought or out-tanked.
- **A real mobile RPG spine:** levels 1-50 with a rank every ten (Apprentice, Adept, Master, Legendary, Abyssal Diver), a
  visible health bar with its number, status icons, a profile with a portrait. Reference: Vampire's Fall: Origins (the
  quest pulls you where the world will not yet let you go, and you choose to grind).
- **The lamp is the centre:** light shows stingers and fish but draws squid and the thing; dark hides you but you swim
  blind into tentacles. One choice ties fear, catching and survival together.
- **Skills are the heart of the game:** many families, three slots, visible effects that make progress feel earned
  (docs/PLAN_SKILLS.md).
- Fantasy, magic, made-up animals and a trench far deeper than real are welcome. The philosophy is the quality bar, not
  a limit on what the game may become. **Pay to win is fine and wanted**: pearls are a fuel spent every day, not a rare
  premium; never argue against a design for being pay to win.
- Story in the background, gritty, not wholesome: a villain, people who use you, short lines in characters' voices, paced
  by the grind, cheap to build (this became Origins: about 17-20 hours with the grind; see the story below). Nothing paid for (the revive) carries lore.

## The philosophy (the owner's, in his words where possible)

1. **Made by hand: nothing may look generated.** Nothing may look AI-made, coded, app-like or clip-art. Rejected before:
   gradients and plain rectangles standing in for objects, handwriting fonts, generic symbols on things, lines where
   bubbles belong, shiny "treasure" looks, anything set at a fixed tilt. Things look painted, worn, used: matte paper,
   cloth-bound board, weathered steel. If it looks like a default, it is wrong. **The owner's own pictures are the game's
   art** (his portraits, talk plate, steel kit, submarines, painted walls, some made with an image tool): they are cut,
   graded and fitted, never redrawn, and a picture of his that "looks kind of generated" (his words, walls 09 and 10)
   stays out. **One face: Alegreya SC**, for every word (9.0.0, owner), in mixed case and never all capitals, so real
   capitals stand taller (9.7-9.8), its figures lining (tools/font_lining.py), served from assets/fonts. The only other
   writing: the Old One's hieroglyphs (assets/fonts hiero), what a character wrote by hand in pencil strokes (ui.js
   HAND), and the world's own painted signs and stencils, which keep their capitals; a shouted word in a talk may be in
   capitals (9.29). **Speech is in ordinary letters** (10.0.0, owner, after Vampire's Fall; assets/fonts Alegreya,
   css/fonts.css): what people say, narration, thoughts, descriptions and notes are in Alegreya's ordinary upper and
   lower case; names, item names, titles, labels and figures keep the small capitals.
   **The type is light** (10.9.0, owner: Alegreya at its old weight "works for the depth meter but for others looks
   cartoonish"; css/fonts.css): titles, names and the big figures are bold (700); labels, figures and buttons ask for
   600, which is the medium cut; a rarity's kind line, a card's labels and every small heading are regular (400),
   small and spaced. Words over the moving water (the HUD's canvas, the banner, signs in the world) ask for 700 and
   keep their weight.
2. **One mood, one palette.** Deep blue-black, warm grey worn steel, bone, deep water, rust. Olive, bronze and brass
   are retired (9.2.0). No bright gold, nothing cheerful; yellow and gold read the same on a phone: avoid both.
   (The money's coin is old worn gold with rust, 10.15.0, the owner's call: the one gold thing in the game.)
   **Colour means something, and only this**: deep red (#c8222b) is danger and the dark side of the story, used rarely,
   and it may be a button's colour as in Vampire's Fall (10.0.0, owner: "red means danger and nothing else" was "kind
   of wrong"); never orange; words in talks and quests are bone white or this red and no other colour; blue living
   light is power; a rarity's colour (grey, green, purple, then one blue brightening: cornflower, sky blue, starlight)
   goes on the thing itself (an item's name, a coin's trim, its sparks), never on a label or a panel. Every plain
   button is one worn metal. Panels, cards and menus are the talk plate's design: deep blue-black boards in warm grey
   worn metal, bone words; the journal is the one book. Ask whether a colour says anything the thing does not already
   say; if not, leave it out.
3. **Detail is a reward.** Higher rarity = more intricate, then a faint aura and a few sparks at the top (a legendary's
   are four small faint sky-blue slivers on its own edges, never gold; see "The legendaries' and exotics' finish"). Never enlarge something so it reads more
   easily: small details are for whoever looks. A spark is a thin tapered sliver, a speck of living light a sharp
   pinprick: never a plain circle or soft blob (7.4.24).
4. **A real game, not a web page.** Real mobile games are the reference: one red "!" on things and menus (never over a person), the stick bottom left, an arc of
   action buttons bottom right. A symbol means what it says (a padlock only on what is locked behind something; an empty
   slot is a bare socket). Ask "what would a real game do here?"
5. **Nothing left to guessing.** A new player on a phone always knows what to do next, guided in the world (chevrons on
   the water, a glint on a ladder, a glove pointing), not by walls of text.
6. **Nothing is boxed.** A chosen or current thing shows it by itself (its plate a little brighter, a light rising in it);
   never a ring, outline or box drawn round it. Things to use breathe in their own shape.
7. **Calm feedback.** Readable at a glance, never blinding, flickering or shouting. Presses and catches feel good. Nothing
   abrupt: every effect eases in and fades out. Earl makes no sound and never speaks aloud, with two exceptions: his short replies in the story's talks (8.2.0), and after Rebirth he
   thinks "What happened? I'm still here.", written beside him.
8. **Order on screen.** One axis, even spacing, nothing overlapping, no lopsided panels or dead space, nothing important
   in a screen's very corner. Line things up with the edges and their neighbours, and check the pixels. A small card or a
   talk fits round the HUD and never makes it vanish; only rooms (bag, book, shops, chart, settings) put it away. Check at 844 x 390 and 667 x 375, in the thing's real place in the game.
9. **The game shows; it does not talk.** Labels and cards are terse names and figures ("Rare 9 %"), never sentences as if
   someone were speaking. Only the world's own voices (Dave, the shop's copy, quest notes) speak in sentences. Item
   descriptions are plain and factual, like a museum label. Nothing is "she" or "her". Never "Earl" to the player: the
   diver's own name or none.
10. **Everything in 3D, the same way.** Every item is a turned, lit, solid object; a redrawn item changes everywhere.
11. **Simple systems, one job each.** Prefer moving something to stacking options on it.
12. **Fewer buttons; the world is the interface.** Before adding a button, chip or badge, ask whether the job can live
    somewhere more natural (a fish is observed by tapping the fish).
13. **Inside, not outside.** A mark added to an element goes in space it already owns (inside a button's rim). If
    something is cut off, fix it with the space it has, not by moving everything else.
14. **Controls stay quiet.** Painting is for the world; a control is plain, see-through and out of the way.
15. **Earned power is fine.** Do not hold back strength a player has worked for; worry about clarity, not about the
    player being strong.

## How to decide

1. **Made in advance, every time (the most important rule).** If something can be baked into a picture or a prepared
   animation, bake it: posed frame sequences, scripted moments, hand-made routes, scenery composed into pictures. Load by
   depth or region, never everything at once. Random numbers only in things that really move.
2. **Look before you draw.** Before drawing or judging any animal, object or effect, find real references (iNaturalist's
   API and Wikimedia Commons work from here; downloaded into the scratchpad, never into the game) and name them in the
   painter's comment. If none can be found, say so and ask the owner for pictures. Never a shape from memory alone.
3. **Progress through skill and gear, never stockpiling.** No system is beaten mainly by carrying more. Heals have
   cooldowns and carry limits.
4. **Real behaviour first** (squid dragging prey down, red light dying first, a whale fall's stages), fantasy on top.
5. **It must read on a phone.** Subtle detail is a reward, but the main thing on screen must be obvious.
6. **The numbers must work, edge cases included.** Check content can be reached, cap every repeated effect, think through
   the odd player (follows an animal forever, stays in a zone).
7. **Scope discipline.** Plan big, build in steps; big ideas wait on their own branch; end things cleanly.
8. **Think holistically and have opinions.** Ask what a change does to the whole game (the economy, the gear ladder, the
   fear, what a player feels). Push back with reasons and offer your own ideas. Do not play the owner's words back.

## Working with the owner

- **He plans first, thinks out loud and refines, often by voice**, so he sometimes contradicts himself: the last thing
  said, or the clarified thing, is the intention. Answer first, before doing anything; turn ideas into concrete numbers
  and options, catch what breaks, push back with reasons.
- **"Do you know what I mean?" gets a quick reply first** (owner, 1 January 2027: "Always give me a quick reply...
  what you think and what you're gonna do, and then if you want to continue, go ahead... I don't want you to
  immediately start working without checking in with me"): a few lines on each point, what is thought and what will
  be done, written before any work; then the work may go on.
- **"Thoughts?" asks for an opinion, not a go-ahead.** "What are your thoughts?" at the end of a message means thoughts on
  every single point in it, one by one, and a plan. A problem raised or a question asked gets a proposal, then wait.
  Build a design change only on a clear go ("go ahead", "do it", "yes"). Clear fixes are just done.
- **In planning, be curious, critical and honest** (owner, 9.7): ask him for reference images (never guess a look from
  vague words), ask exactly what he thinks should be done, give your own view and then **alternatives, and ask which he
  prefers**; say plainly what you cannot do well (painterly, organic art from nothing) and what you can (hard objects
  modelled and baked, cutting, grading and fitting his pictures, layout).
- **Standing order (7.26.3): once a plan is agreed, carry it on step after step without stopping to ask**; show the
  result of each step and go to the next. Being told to work autonomously covers the agreed plan, not new ideas.
- **Do exactly what was asked**; anything said "do not do" stays out. Check an ambiguous request instead of guessing.
- **If a change he asks for would be a step back, say so** ("Don't just blindly follow me"). Before undoing or replacing
  anything on his word, lay old and new side by side, judge each by itself, and say which is better.
- **When he says something looks off, find the exact cause** and name it in a sentence, then offer the small precise fix.
- **A document goes in the chat as a download card** (owner, 10 December 2026: "please always give me docx in chat
  like this"): every .docx (or other file for him) is sent with SendUserFile, display attach, never only a path or link.
- **Show, don't claim.** Screenshots along the way (phone viewport, touch); for anything that moves, look at a sequence of
  frames. Clips are mp4 (ffmpeg), never dithered GIFs (dither reads as snow in the dark).
- **Art must meet the bar on the first try.** Look at it in a screenshot and critique it harshly before showing it.
- **Finish everything agreed in the same run**: built, tested and shown. Never leave a part for him to check later.
- **The game as it is is the standard**: build on it; change things only where asked or where they clearly fail the
  philosophy, and say why. His own drawings are kept unless he asks (the Anglerfish legend stays his drawing; a legend of
  his is improved by keeping what it has, never redesigned).
- **Ignore saves completely.** He starts fresh with each version: no migration, no compatibility code, never mention saves.

## Every change

- Bump `js/version.js` (last number for small changes, middle for features) and README line 3, run
  `python3 tools/stamp.py`, test, commit, push to `claude/fish-mobile`, and fast-forward `main` to it every version
  (owner, 9.12: he never uses main, so it is simply kept current).
- Give both links: https://raw.githack.com/ethanliueon/earlDiver/claude/fish-mobile/index.html and the pinned
  `https://rawcdn.githack.com/ethanliueon/earlDiver/<commit>/index.html`.
- Add a short note to the "Current state" section below (what changed and the rule it sets), and keep it current: when a
  rule is replaced, change it in place rather than adding a contradicting one (the old wording goes to docs/HISTORY.md).
- **The code has one formatter** (10.18.0, owner: "long lines broken up"; tools/format.cjs, then tools/wrap_comments.cjs:
  prettier at 150 columns, and a file is written only if its syntax tree is unchanged; a long trailing `//` comment is
  stood above its line). Run both after a large edit (`NODE_MODULES=<dir>/node_modules node tools/format.cjs js`); a
  one-statement-a-line style is the code's own now, never many statements on one line.
- Comments say what a thing does and why, tagged with the version: `// (5.9.7) ...`. Mid-line comments are `/* */` only
  (a `//` mid-line once hid the line after it). Owner decisions are marked `owner` in the tag.
- Never commit keys (the Freesound key is an environment secret). Pictures that do not change are baked (tools/) and the
  bake re-run after changing their painter.

## Testing

- **"Your air / come up before it runs out" stuck on screen in a test shot is the tests' own doing** (8.11.1, owner: "a
  lot of the times when you guys do tests that appears... just ignore it"): skipping the tutorial leaves that lesson's
  line up. Ignore it; it is not a bug to report or fix.
- Tests load `?noshell`. Put the diver anywhere with `window.__earl.stage(depth, { sub, lamp })` (deepest gear, lessons
  done): never screenshot an under-geared diver. The shop's Test tab gives cash, pearls, items, skills and "Deep test".
- **A change of structure is proved by the picture tests** (10.8.0; see Performance: `tools/tests/shotall.sh`, `shotcmp.py`), and `node tools/tests/places.cjs` must not read WORSE.
- **Don't break anything:** after a change, `node tools/tests/phone.cjs 844 390 <out>` and `667 375` must print "reached
  the sub trip" and "errors: []" (serve the game at localhost:8765 first: `python3 -m http.server 8765`). After any
  line of the story changes, `node tools/tests/talkfit.cjs 667 375` measures every line on the real talk plate: none
  over two rows (9.12.0). **Tests live in tools/tests**: a scratchpad is lost with its container, so a bench worth
  keeping is committed there. Near the tutorial or the HUD, also the tutorial checklist: the spotlight's dark covers
  the whole screen, edge to edge, easing in softly round its target; no bright gold; the highlighted thing stays readable;
  the action arc keeps its four places; every panel answers real taps inside the turned frame; words about a thing are
  written beside it in the scene, the banner keeps quests, warnings and the tutorial's line.
- **Version 10's story tests** (tools/tests; each takes `PORT`): `beach.cjs W H out` plays the opening on the beach
  by taps ("reached the welcome card"); `blockade.cjs W H out [run]` plays the blockade ("caught", or "got clear" with
  `run`); with `VIDEO=1` it records the run and prints where the scene starts (the clip:
  docs/v9_record/v10/clip_blockade_10_0_27.mp4); `storywalk.cjs` walks every step on three paths ("walked every path to the end"); `talkfit.cjs 667 375 v2`.
  A test that taps the creator's Skip waits for it to stop sliding first (it was tapped off-screen and the game never
  started: the null-profile crash in stageAt was the tests' own doing).
- After code cleanups: ESLint for undefined names, every import resolved, the paintings' fingerprint, the old build served
  beside the new and compared.
- **The pass's harness** (9.29.2): `node tools/tests/pass.cjs W H outdir batch.cjs [query]` starts a diver, skips the
  lessons and runs a batch of named steps (code run in the page, a wait, a screenshot each). The pass of 28 December
  2026 and its 122 points for the owner are docs/PASS_REPORT_9.29.docx (tools/workbook/pass_report.py; its sheets in
  docs/v9_record/pass_9_29). A level-up or a death during a batch holds every later shot: give no experience, and keep
  the thing far off unless it is the subject.
- **The pass of 1 January 2027** is docs/PASS_REPORT_10_6.docx (tools/workbook/pass_report_10_6.py; its sheets in
  docs/v9_record/v10/pass_10_6; the code audit beside it is docs/AUDIT_10_6.md): the world, every screen, the code,
  and a ranked list of what to do next. Nothing in its findings was fixed without a go.
- **A full screenshot pass** (when asked): play the whole game by screenshots at both sizes, with Earl placed through
  `window.__earl` as if he had played there (title, saves, deck, cabin, shop, bag, every depth band, sub and tank room,
  the station, Dave, the Old One, journal, quests, chart, settings, pause, the thing in every state, death and Rebirth,
  low air, over-depth, full bag and locker), judge every shot against the philosophy and report ranked improvements with
  the shots. Fix nothing without a go.

## Current state, by area

What is true now. The version in brackets is where to read more in docs/HISTORY.md.

### The screen and controls
- **HUD** (hud.js): the anglerfish plate top left (hud_plate.js, the owner's painting; portrait in the jaws lit by the
  lure, air above health with their figures, level in the tail, name on the jaw, money and pearls on the belly; marked,
  the fish turns red with a slow heartbeat and the watching eye sits under the tail) (7.10-7.13.4). Money on the HUD is
  never wider than $999,999 ($1.07M after). **Its small parts are the kit's** (9.21.0; tools/bake_hud_parts.py, the
  originals in tools/ui_src): the + studs are domed rivet heads of warm-grey worn steel with a raised bone cross (they
  were flat olive discs), the belly's banknotes a painted stack of worn notes with a paper band (they were a cartoon
  bundle in a box); the menu column's tiles are small worn steel plates, one metal for every tile, a rivet in each
  corner and the picture in a dark recessed window (coins.js drawTile; the sub's tile had been olive). The depth top right (the big figure), the radar under it, pressure under that (7.10.10). **The radar** is the
  owner's approved mock-up (9.2.1; docs/V9_RECORD.md section 6): a cliché scope with a wide dark warm-grey rim, bone ticks
  every 15 degrees (the quarters long), four dark screws, near-black see-through glass, two dull-green rings and the cross,
  no grid, a soft dull-green sweep; the thing's red dot unchanged (fittings.js radarRim). Its ticks are a greyer bone at about half strength (the quarters a little stronger), the band and edge a shade darker, and the rim dims with depth as the action buttons do (9.13.7, owner: it was "a bit too bright... popping out"). **The
  banner is centred on the screen itself**, on the top row, with the same room each side (the wider of the plate's
  side and the depth's), a long line wrapping to two balanced rows (10.0.25, owner: it was "centered on a space in
  the screen instead of the center of the screen"; hud.js bannerGap --ban-s, css/kit2.css; from 7.10.4 it was centred
  in the gap between plate and depth, whose middle is well right of the screen's; a row under the plate, 10.0.24,
  was "a bit awkward" and in the sub's way). The lesson's line keeps the gap. The left menu
  column starts folded and sits only just clear of the Dynamic Island (7.34.1). Lines about a thing are said beside it in
  the scene (main.js `say`), no line to their owner. **A said line takes a place in the world when it is said and
  keeps it** (10.29.1, owner: "the sub is lost..." "micro pixel shifts into position... ensure all text and assets
  never do this"; render_water.js drawSay): placed each frame from where its speaker was on the screen, it crept a
  pixel at a time as the view eased after him; it goes with him only if he gets more than three metres from it.
  When his sub implodes with him outside it the line is "The sub has imploded".
- **Small fixes of the pass** (10.0.0): a lesson's line waits while the sub page or the aquarium is open (main.js);
  the level-up stands in the upper third, clear of him; the depth figure rolls one figure at a time (hud.js: two
  half-figures had overlapped mid-roll).
- **The HUD and cards** (9.7.0, owner): a small card (the Old One's thing, the daily gift, a trap) never puts the
  HUD away: the profile plate stays, and the mark's eye is part of it, shown and hidden with it (never left alone over a
  card). Only rooms (bag, journal, shops, tank room, chart, settings) put it away (ui.anyOpen 'cards'). The eye is drawn only while the plate is (9.9.1). Banners
  (messages.js) wait out of sight, their clock stopped, while a room or card is open. The marked eye is red, a hot red
  at the pupil to a dark blood rim, never orange or gold (hud.js eyePicture).
- **No fixed tilts** (9.7.0, owner: a fixed tilt "is super AI generated"): no stamp, tag, sticker, card, photo or
  plate is set at a slant; only real motion turns a thing (a tag swinging on its string, the slot's jiggle, a note's
  entrance). Rotations that draw a shape (an arrow's 45 degrees) are not tilts.
- **Controls**: the stick grows where the left thumb lands, anywhere on the left half but the plate and the menu column,
  and is hidden until the thumb lands, fading away after it lifts (9.12.0, owner). A finger on the right half turns the lamp relative to his body, by how far it
  moves, never snapping (7.34.1). The action arc bottom right: the big button is only the net or the camera (greyed
  aboard), the interact button (a brass porthole ring) does everything else and changes with where he is; three skill
  buttons; the lamp coin above, and the glow switch beside it when worn gear glows. **Their shapes** (9.1.0-9.2.1, owner; reference
  The Wolf's attack button): every action coin's own outline folds in at 12, 3, 6 and 9 o'clock in four thin fangs (one
  wall nearly straight, the other slanted and bowed, a small round point), the net button's biggest. The coin is
  **shaped, never cut**: tools/bake_coinrim.py bakes the outline and the rim built from it (assets/ui/coin: mask, band,
  linings, shadow), so the dark band and its lining run into each notch and back out as one edge; coins.js shapeCoin,
  coinRim, coinShadow, and shapedPiece for the interact button's bezel and the empty sockets. (A slot cut out of a
  finished coin and traced over read as lines drawn on, and left stubs of the coin's shadow by its mouth.) The camera
  switch and small chips stay plain; an empty skill slot is a bare socket. The joystick (css #stick) is a dark
  see-through disc in a worn warm-grey ring with four wide shallow bites at its diagonals, its knob a slim grey ring.
  Places and sizes never moved (owner: "the structure is right"). **Tapping an animal observes it**: any
  animal on the screen that can be seen (in daylight, in a lamp's light, or by its own light when near), at any depth (8.0.0). Every tappable thing has the same press
  (sinks, brightens, a soft ring from the fingertip, a short vibration). One red "!" everywhere (coins.js `drawBang`). **A thing on the seabed that can be picked up shows it by itself** (10.20.1, owner: a pale disc over some shells was taken for living light, "perfect circle... way too bright... into the sand"): its own picture laid over it again as light, rising and settling, never a disc of light in the water; the soft light on a door, ladder or gate stops at the ground (render_light.js waterClip).
- **The layout pass** (10.0.0, owner; css/kit2.css `@layer v10`, the last block: every new layout rule goes there,
  each `!important`, and wins over the older chains; needs Safari 15.4). Sizes: a question card 480 wide; a panel
  640 x 616 (settings, profile); a board 760 x 318 at zoom 1.32 (the store's pages, the daily gift); rooms full
  screen. The daily gift's Claim is under the day in hand, which is 1.75 times the others' width; waiting, the greyed
  button carries the time. The profile is the settings panel's size, its version at the foot. A locker slot's picture
  runs 5 px past the slot each side, and the rarity's corner runs along two edges and seeps faintly in (an item's own
  slot only). The quest note's reward and Claim are centred at its foot. The book's side tabs are three hand-cut
  cloth strips, no two alike (tools/bake_booktab10.py). The pearl store has five tabs: Coins is on the Pearls page
  (shelf.js bankHtml); helmets are one sliding row; a scroll's description is never cut. The chart has no paper or
  box of its own: ink on the book's page, thinning at a wandering edge (chart.js edge). The aquarium's tanks are 70 %
  of the screen's height, with no words over the water. The pearl store's tabs stand on its frame's top bar, outside the board and centred on it (10.0.21, owner: "the
  tabs are just floating there. They should be tabs onto something"): **a row of tabs stands on a bar of its frame,
  centred, never loose inside a board**. The trap card's title plate has equal space each side. A plate's title and the small line under it
  sit close as one block in its middle (10.0.23). The small cards (10.0.19): revive is a board, the
  chest's reveal is a scene with no card, and the trap card, a crowded 470 px, is enlarged in place (zoom 1.2), its
  two buttons one line each. A quest note's sentence is in ordinary letters.
- **The pass's clear faults** (10.8.0; from docs/PASS_REPORT_10_6.docx, before and after in
  docs/v9_record/v10/fixes_10_8): the bag's item card may be nearly as tall as the screen, so a description and all
  of a thing's skills are in sight at once (the picture well is lower for a thing with skills); on a shop's Sell side
  what a thing does (Quiet, Warm, Gives off light) is one row of words, and a column that still runs past the button
  fades out at its foot (**a scrolling column fades at its foot; it is never cut through a line**: the sub page's too);
  the pearl store's Restock card is as wide as its button. The sub page: the water behind a sub is the sea's muted
  grey-teal with two or three soft falls of light (js/showcase.js; it was five ruled white wedges and round
  bubbles), her rated depth a bone line with the figure beside it (no yellow, no boxed tag), no magnifier, "In
  service" in mixed case, better and worse as the shop card's bright and dim slivers (never green), a sub not yet
  found under a steel-grey padlock. **The depth and the radar go away with the plate** (hud.js roomK): whenever a
  room or the profile panel has put the plate away they ease out too (they had stayed lit alone). B-01 is the deep red
  gone to rust, her lamp bone; the island hut's lit window is bone; old copper (the dress helmet, Dave's and the
  hunters') is a dull brown with a rose light, June's lamp helm a tarnished bone-grey, the seraph's ring worn pale
  steel, and the helmets' brass fittings nearly grey (tools/brass_metal.py, the twin of deep_metal.py: it moves every
  strong yellow-brown in the lines given most of the way to warm grey at the same lightness).
- **The item card is one look, after Vampire's Fall's** (10.9.0, owner: his card is "very clear and easy to read full
  of detail without clutter. and looks powerful and rare"; css/kit2.css "THE ITEM CARD"; main_trade.js showOldCard):
  the bag's card, the shop's chosen thing and the Old One's card are laid out alike: the name bold in its rarity; the
  kind under it small, light and spaced; **the picture on the bare board, in no well**; the figures as plain rows set
  from the left (a dim light label, the figure in bone, the change in brackets); "Skills" as a small dim heading and a
  line a skill; the description last and quietest; the buttons at the foot. Nothing is ruled between rows. **What a
  thing "does" in a word (Quiet, Warm, Gives off light) is not on any card**, buying or selling (owner: "awkward and
  these are confusing"; a skill's line says each). This replaces 10.0.15's "then what else it does".
  **The scroll's card** (10.14.0-10.15.0, owner: "a cluster of rectangular buttons and the cream white flat bar
  doesnt match the quality of our game"; then "still too many rectangles... everything being centered is just kind of
  ridiculous, because nothing is centered, if everything is centered"; ui.js chargeBox, combineBox, slotBtn;
  css/kit2.css "THE SCROLL'S CARD"): **set from the left**: the scroll at the left, its name and kind beside it over
  its charges; the description; then **Combine as its own part** (the three scrolls themselves, ghosts for the ones
  he lacks, then the next rarity's scroll with its name and what it does; **no plate** (10.17.0, owner: a Combine
  plate "parallels" Equip under it; "not even a button... displayed... in the combine animation itself"): with all
  three his the row's arrow lights and says Combine, the row is what is pressed, and the three run into the next
  one, which swells as it takes them, before it is his; never by itself: owner, "no combine automatically"); at the foot **one Equip** (10.16.0, owner: a row of coins under "Equip"
  and "Move to" was not understood; "Pop-up screen do the job... if you're about to replace something, pop up"): it
  opens a small pop-up of the three slots, each the skill coin it holds or a bare socket, named **Slot 1, Slot 2,
  Slot 3** (his names, everywhere: the bag's own slots too) with what is in it ("Replaces Sprint", "Empty"); a free
  slot equips at a tap, a taken one asks first ("Replace Sprint?"). A worn scroll has Move (the same pop-up) and
  Unequip as words. **Throw away is a small forged bin at the card's right, on every card of the bag** (baked in the kit's metal, tools/bake_bin.py, 10.19.1; 10.17.0, owner:
  "throwaway is just a text. It should be trash can icon... like vampires fall origins"). A Heart's Equip has no choice to make. **A card stays simple and
  a pop-up does the job of a choice.** Load and
  Fill are words under the charges, and a tap on the charges loads one. One plate is left on the card: Equip.
  **The charges are vials of living light** (10.15.0, owner: the coloured wave of 10.14 "works, but it's just a
  cheap fix to an old problem... glowing particle effects... liquid physics... undulating, pulsating, releasing
  particles for the legendaries... or mythics"; js/chargefx.js, one small canvas, alive only while the card is open):
  a rack of small glass vials, one a charge, full of light in the scroll's own rarity or empty, the one being
  recharged part full; **the vials are sized by how many there are** (10.16.0, owner: "the dynamic sized flask"): ten
  stand slim, five broader, and a skill with one charge has one large vial, so it never reads as a row with most
  of it missing; the light is a liquid whose surface is a row of springs (it swells, is set rocking now and
  then, and a charge just loaded pours in and slaps); pinpricks rise in it; an Exotic's breathe, a Legendary's let
  thin slivers go from their mouths, a Mythical's more and brighter with a hair of starlight over each. Clip:
  docs/v9_record/v10/pass_10_15/clip_scroll_charges.mp4. **No Sell in the bag**: a scroll is sold on any shop's Sell
  side, priced in pearls (catalog.js list, `pearls`); the bag throws scrolls away as it does gear. Lessons: `--rc` is
  already the rarity's hex colour on a card; an old rule pins every canvas in the bag to the screen (a new canvas
  there sets its own `position`); a glow drawn as a gradient in a rectangle shows the rectangle (draw it as a disc).
  **The scroll shelf's cards have the same rows at the same heights** (owner: "displayed the same way just
  scrollable"): time, picture at one size and clear of the time, name, kind, the words in a space of fixed height that
  scrolls and fades at its foot, price. The sub page's title plate is one block in its middle (10.0.23's rule).
  `node tools/tests/pass.cjs 667 375 <out> tools/tests/screens.cjs` opens every room, card and panel in turn;
  `python3 tools/tests/sidebyside.py <before> <after> <out>` lays two runs side by side: **a change to the type or a
  layout is shot before and after with them.**
- **Settings' switches are the owner's** (9.13.3; tools/bake_settings_kit.py cuts his sheet owner_kit_settings into
  assets/ui/kit/set_*.png: the switch on and off, the two check boxes, the slider's track empty and full): on, the
  knob right and its red light lit; off, the knob left; the two cross over softly.
- **The Log** (9.13.3, after VFO's quest page; ui.js logList): in the journal's Quests, the Log tab is a list on the left
  page (the main step first, then the board; the chosen row a little darker on the paper, never boxed; a red dot when
  ready) and the chosen one's note on the right page, on the owner's papyrus (assets/ui/note/parchment.webp, cleaned of
  its cut's fringe, laid as a border-image so the torn edges keep their size): its title, words, progress, time,
  reward and Claim. The refresh stays under the list. Every room (shop, book, bag, settings, chart) hides the HUD.
- **Panels**: one close cross on screen at a time, in the panel's top right (about 40 pt in, 14 pt down on full-screen
  rooms). Item names always in their rarity's colour; every item has a card line and description (js/item_words.js),
  figures stay on its page. Rarity always names the kind of thing ("Rare suit"). An empty bag slot shows an engraved
  outline of a starter piece of its kind, cut into the plate (9.12.0, owner). **Nothing can overfill the locker**
  (9.12.0, owner): buying, opening a chest (counted at its most contents) or taking from the Old One is refused first
  with a flat card, "No room in the locker" and one OK (main.js noRoom), never a passing toast.
- **The panel kit** (9.2.0; tools/bake_deep_kit.py, assets/ui/deep): the owner's talk plate cut into a family (panel,
  board tile, sunken well, plain and "press me" buttons) under the olive kit's own names, so nothing moved. **The close
  mark** is a small forged iron cross on a dark plate (tools/bake_close.py), never the rust-red tile: red is for danger.
  **Rarities** (9.8.0, owner; docs/STYLE_GUIDE.md section 5; item_data.js RARITY): Common grey, Rare green (the
  'uncommon' key), Unique a deep strong purple (#9163e0, 10.9.0, owner: "darker vigorous purple like my VFO legendary rarity examples"; it was a pale lilac; the 'rare' key), then one blue getting brighter as the power rises: Exotic cornflower,
  Legendary sky blue, Mythical starlight; blue living light is power, red is danger and never a rarity. Names in plain
  colour, never a glow. Legendary sparks and slivers are sky blue (scrolls.js ember, glint; glint's own default is gold, so every legendary caller passes the blue; a legendary pet glows sky blue, a mythical one starlight, 9.21.0), never gold or ash; scroll
  cloths follow the tiers (9.17.3: a legendary scroll sky blue, a mythical one and the Heart's seal starlight; chests'
  light and sparks in the same colours). **Skill coins show their tier only in the trim** (9.17.3, owner: a wash of
  one colour over the face "downgraded the quality"; coin_art.js TIER_PAL): each picture keeps its own colours (the
  waves red and blue); Unique a faint purple ring, Exotic an engraved cornflower ring with ticks, Legendary sky-blue
  filigree, Mythical starlight filigree and its own emblem made a jewel (9.17.4-9.17.5, owner: "it needs to look
  better and better... slightly more ornamental"; coin_art.js mythFace, paintHeartFace): a domed old-silver relief lit as
  a height field, blue enamel in a groove inside every edge and in its enclosed eyes (glassy, lit toward the middle),
  pinpricks of starlight at its tips, a faint engraved rosette on the coin face behind it; no heart on the coin (the
  Heart's seal stays on the scroll). **A Heart has colour** (9.17.6, owner: "mythic should have a bit of color, not just
  one single color"): its parts are inked in the emblem's own painter (scrolls.js ink, an ink pass beside the mask) and
  laid as enamel in silver: Maelstrom a blue whirlpool round a large pair of fins, Leviathan silver teeth over a dark red
  maw, Riven the spear on a blue crack, Pharos a red tower with silver bands, pale beams, a blue sea, Whalesong silver
  with its blue eye (the owner's favourite, kept), Hadal the blue triangle with a pale crack and pale arrows, Bloodmoon a red moon
  dripping into the sea; the sea enamel is the legendary wave's muted blue (owner: "a bit too blue"), and a sea at an
  emblem's foot runs level to the coin's edge and down its bottom curve (owner: a wave "shouldn't stop in the coin").
  **Two Hearts are painted pictures** set into the coin inside a silver lip (9.17.7; coin_art.js HEART_ART, drawn at the
  coin's size, clipped to r 40): Warden is the legendary's own wave, same orientation (owner), larger and richer (a
  translucent lip, the curl's hollow, streaks following the face, laced foam, spray drops, a red dusk and low sun, the
  sea to the coin's edge, the closed eye in silver at its foot); Lifeblood is the Mend picture with silver stitches, a
  seam closing in light and blood drawn back, on a deep red field engraved in rings. **Mend is painted** at every tier
  (9.17.7, owner: "just a half circle and a bunch of lines"; ABIL_ART.mend): a thin cut, dark blue sutures with
  punctures and knotted tails, the curved needle with the thread looping back to it; more stitches up the tiers. **Every skill family is painted** (9.18.0, owner: the stencils "look too similar between the rarities, or the best
  rarity doesn't really look too good"; coin_art.js ABIL_ART), each the thing it is, richer up its tiers: Breath a
  regulator breathing out (Bellows: a forge bellows), Gust a bronze propeller in its wake (Splintering Gale: sky-blue
  blades, the wake in shards), Temper a bar tempered on an anvil (struck; Adamant glowing sky-blue steel), Plunge an
  admiralty anchor (rusted; Drowned: barnacled, weeded), Lookout a brass spyglass (drawn out; Eagle Eye: an iris in the
  lens, sky-blue joints), Cast a cast net opening as a bell (Dragnet: a purse of mesh on glass floats round the catch),
  Snatch a gaff (a fish on it; Talon: iron claws), Ironskin an old copper diving helmet on its breastplate, Calm the
  mirror of the Bloodmoon Heart (9.18.1, owner: a pale moon over dead-still water, its road unbroken, the thing's eye shut
  far below, set in the coin with a sky-blue lip), Lure a lit lure with fish turning in (Tidecall: a triton's
  conch), Nacre an opened oyster and its pearl, Shoal and Siphon drawn with the game's own animals (9.18.1, owner: "borrow the games own animals";
  tools/bake_skill_animals.cjs bakes them from the renderer into assets/ui/skill; re-run it if an animal is repainted):
  Shoal a school of the silver schooling fish in formation (Silverstorm: the deep anglerfish, lure lit, in their swirl),
  Revel ship's lanterns of coloured glass (one, three, five), Siphon the Humboldt squid jetting through its ink (Kraken:
  the colossal squid crossing a deep-water picture set in the coin, its eye lit), and the Bloodmoon Heart painted on the coin (a red moon
  over a reddening sea, fish rushing in, the thing's eye opening below). The scrolls keep their emblems for now (owner).
  A sheet of the skills shows only the tiers a family has. **Tiers per family** (abilities.js ABILITY_DEFS): rare to mythical Sprint, Vigor, Dash,
  Flare, Echo, Dauntless, Mend; legendary and mythical Tidewarden; mythical only Bloodmoon (test); legendary only
  Ironskin, Calm; rare only Ironhull; exotic only Nacre; the rest rare to legendary. A sheet of every family at every
  tier shows fallbacks the game never draws. A flat blue
  enamel fill outlined in white read as a sticker (tried and dropped). **Danger is the deep red** (#c8222b, 9.17.3, owner): the
  pressure note, low air, Heavy, and every danger banner; never orange. **Nothing in all capitals** (9.8.0, owner): every word in mixed case in Alegreya SC, so its
  real capitals stand taller; the world's own painted signs and stencils (a hull's name, Dave's sign, a printed form)
  keep their capitals. **Card figures say what is good**: "HP +620" for health, "Efficiency +6 %" for air saved. **The chart is engraved** on the book's paper (chart.js plate: the sea hatched in
  blue-black ink, closer with depth, the rock cut in sepia with its relief in lines, words inked with a paper halo).
  Painted metal in canvas painters goes warm grey at the same lightness (tools/deep_metal.py). A pop-up that is plainly
  too small or crowded is enlarged in place (`zoom`), never redesigned (owner): the shop 1.32, the daily gift 1.25.
- **The sub's rooms** (9.6.1; tankroom.js): the hatches are baked solids (tools/bake_hatch.py: frame, bolts, door,
  hinges, dogs; the wheel apart, turning), kept inside the screen on a narrow phone; the tank's window is a baked steel
  frame with hex bolts and a rubber gasket (tools/bake_tankframe.py, drawn as corners and whole bolt lengths); a
  chamber's price is the supplier's card tag on a string with the price typed large (fittings.js paperTag `big`); the
  light switch's plate is warm grey and its pilot light bone. The pearl store's packs are wide rows; helmet buttons
  are the kit's.
  **Step 4 of the pass** (9.22.0, owner: "really put some detail and effort"; structure and placement unchanged): the
  catch bag is baked (tools/bake_catchbag.py, five fullnesses): knotted diamond mesh in hemp twine on its drawBag
  outline, the far side behind the catch, a gathered neck with a tarred drawstring, a galvanised ring. The pressure
  chamber is baked after the SubCAS chambers it was modelled on (tools/bake_chamber.py): a thick acrylic tube between
  cast-steel end plates with bolted lips, four tie rods, the feed valve's handwheel, a drain cock; the gauge, readout
  and number drawn live over it; a cable from each chamber runs into the wall. The tank's water is murky and lit by
  the room's caged lamp (tankWater `lamp`; the cabin aquarium keeps its sunlight shafts). The walls have a welded
  repair patch, stencilled frame numbers and cable runs in cleats (baked into the wall's cached picture); the porthole
  rim is warm-grey steel with hex bolts; the alarm beacon has its wire guard; the "?" is the kit's slot plate. The
  trawl's bag in the water (it stretches and sways live, so it is drawn, not baked) is knotted diamond mesh in the same
  twine, its cod end tied with tarred line. The bag's hint is written beside the bag where the hatch is under it.
- **The tutorial** is the first steps of the main quest line, played in the running world with Earl's own glove pointing
  (tut-point.png) and the thing itself glowing in its own outline; the first fish's two moments are the one frozen
  lesson (7.6.82). It ends with the first sub trip. Skipping it marks every taught-once lesson done.

### The diver, light and water
- **Walls are walls** (10.0.0, owner; render.js beamVis, visAt, waterClip): the lamp's light, its haze and the specks in
  it stop at rock (41 rays walked through the ground and the boulders, 0.8 m into the stone so a face is lit, nothing
  behind it); every skill's effect is cut along the real ground; the pressure bubble's rim stops at rock, flattening
  along a wall and pinching in a corner. Not in the temple's rooms, which are cut inside the rock.
  **Every other light stops there too** (10.20.2, owner: "all light... should not go through walls... it might extend
  a bit into the sand, but that's about it"; render_light.js groundShade, render_screen.js): after the light is laid,
  the ground is dimmed in five steps from about a metre in to about six, to a dim rock and never black (10.21.3,
  owner: at full strength from 0.7 m "the wall is just entirely black... It looks unnatural"; only where the water
  is dark: by day the ground is left alone), so a flare, a glow stick or a skill's light no longer lights a cliff all
  through; glows hanging in the water and the burst that opens every skill (its bent water and its pale disc) are
  cut at the ground. `node tools/tests/pass.cjs 844 390 <out> tools/tests/walls.cjs` casts all 21 skill families
  against a cliff in the dark and shoots each: **a new light or skill effect is run through it.** A big boulder is
  dimmed the same way (10.23.0): its own outline drawn in toward its middle a step at each depth.
- **The surface is muted and falls into the dark** (10.0.0, owner: "muted, never tropical, murky in places,
  mysterious"; render.js WATER_ALBEDO, drawRays, raySprite, drawMurk, murkTile): grey-teal water, soft uneven shafts
  from prepared sprites that start under the waterline and die downward (never ruled wedges, no bright head), a murk
  picture made once and slid past, and over deep water the foot of the screen going blue-black; over shallow floor it
  stays bright. A tile laid in pieces meets on whole pixels and fades at its edges (a cut cloud was a ruled line).
- **A hull is a roof** (10.0.1, owner: "no rays of light should be below under the boat"; render.js drawRays,
  drawMurk, hullVeil): no shaft starts under the Margaret or the yard's barge, the water under each is in a soft shade
  (a picture made once, leaning as the shafts lean, gone by 16 m), and a streak sliding under one fades out over a metre. A hull below
  the waterline is veiled by drawing its own picture again in a scratch canvas and tinting it there: laid on the main
  canvas, the veil had tinted an 18 m box of open water round each hull (the hard rectangle beside the boat).
- **Shafts of light are broad curtains at three distances** (10.0.3, owner's four photographs: "thicker... bolder...
  3D and realistic"; "the same parallel angles, not like a spotlight"; render.js drawRays, raySprite): bands 7-15 m
  wide and 20-34 m long, each two curtain pictures (many soft streaks, crisp at the head, blurring down) crossing
  slowly over each other, a few broad streaks sliding through with the swell, and a bloom of light under the surface
  where it comes in; in three sheets: a far one small, dim and passing slower than the world, the world's own, and a
  near one broad and soft passing a little faster. All at one slant and one width top to foot (a shear, never a
  cone). Kelp at the surface and hulls are roofs. Drawn at half size every frame. **Every faint picture carries a
  grain** (owner: "fine lines, boundaries, that doesn't look organic"): a clean faint gradient over smooth dark water
  shows its 8-bit steps as curved lines. (Before: thin and hard; soft cones, "too diffuse"; thin streaks, 10.0.2.)
  **Placed in the world, moved by the clock** (owner: "pixel shifts in the player's camera jitters everything"):
  nothing is counted, indexed or rounded from what is in view (the old canopy shafts took their picture and clock
  from their index among the stalks on screen), margins cover a band's width and lean, a wrap happens at zero
  strength, a roof fades and never cuts; a far sheet's place is a straight line in the camera's.
  **A clip is recorded, not stepped** (owner: "the frame rate of the video is pretty choppy"): `VIDEO=1 node
  tools/tests/pass.cjs ...` records the run; cut it with ffmpeg to mp4.
- **A shaft of light breathes** (10.9.0, owner: "real light rays shift and grow and dim we need to make ours like
  that, also these look a bit too straight perhaps and thin"; render_far.js drawRays, raySprite): each band's
  strength comes and goes on its own slow clocks, from about a quarter to full, as the swell gathers the light and lets
  it go; a band is broader while it is bright; its pictures' streaks are fewer and broader and wander a little down
  their fall, so two pictures crossing shift like light through moving water. Still parallel, one slant (10.0.3).
  Lessons: laying a picture in lengths, each set aside on a wave, shows its joins as level lines across the sea (bake
  the wander into the picture); a band's width must not be in a clock's divisor, or its streaks jump as it swells.
  Clip: docs/v9_record/v10/clip_rays_10_9_0.mp4.
- **The water darkens without a band** (10.0.1, owner: "a second turquoise patch below the dark patch... the dark
  patch comes abruptly... everything needs to look natural and organic"; render.js drawMurk, murkTile): the dark below
  comes on only where the floor is 30-85 m under the view (it came on at 4 m, so the far seabed's pale haze showed
  under it as a lighter band) and falls on one eased curve of eleven stops from the top of the water; the murk's
  clouds are broad, deep and faint at any depth (they were long thin strokes in five layers, each a dark band).
- **The beam catches living specks** (10.0.0; render.js motes): rare, each on its own clock, hanging then darting with
  a flash; a third glow blue. Pinpricks and a hair of a streak, never a blob. **Far flashes read and cannot be
  reached** (farLights): they hold against the lit lamp's eye setting, come on fast and die slowly, one in ten a small
  shoal; never within 5 m of him on screen or in his beam. **Life gathers round a diver who stays put** (fauna.js
  gatherStep; `g.fauna.noGather` set in render.js farLights): from 45-70 s a few ordinary animals of that water swim in
  (at most 8) and up to 6 glowing ones draw nearer below 200 m; it lets go when he moves; never in story scenes,
  talks, the tutorial, aboard or under dread. The lens's spill lies along the beam, not a round patch.
- **150 m by day is a deep blue** (10.0.0, owner; render.js ambientAt: the daylight's fall is exp(-depth / 92), it was
  70 and black by 150 m). The far seabed's baked distance pictures are laid in slices sheared to the far floor's slope
  (they stepped, "a grid in the water"). **A far cliff is only haze** (10.0.23, owner: "a clear boundary in the
  water" by the Academy): where the far floor is steep the pictures are let go, eased along the screen by its
  steepness; their solid foot, sheared to a steep slope, was one ruled diagonal line. A hard straight edge in open
  water is first looked for in the far seabed's layers, not in the lamps.
- He is drawn as a 1.6-1.7 m diver (util.js EARL_SIZE 1.4); animals a little larger than life (render.js fishDrawLen).
  The view is 19-22 m across in the water, 32 m in the sub (7.11.2).
- **The lamp**: one colour at every depth (9.7.0, owner: it was white at 1,300 m and blue at 1,900 m; dread turned it
  through white to orange): dread and the mark dim it instead (render.js BEAM_CALM, the sub's lamps too); a straight beam from the lens, a hot core, soft edges, 21 m; seen by how dark the water is (almost nothing
  by day, full in the dark); no light is drawn round him; with the lamp off his outline just shows and a faint red marker
  point on his helmet below 60 m, kept very faint on purpose (7.24.0, 7.17.9). **The eye adjusts** to the brightest thing
  in view over about four seconds (7.14.0). The water by depth as real seawater (green gone by 100 m, nearly dark by
  200 m); the lamp's water stops darkening at 1,000 m (7.9.20, 7.10.7).
- **Living light** (biolight.js): pinpricks at real organs' places, blue, dark most of the time with flashes, runs and
  winks; never a bar, blob or circle; a legend's lights live more, never simply brighter (7.24.0).
- **The world's distance** (9.4.0, owner: the far seabed was "blocky and cartoon-like... a flat color"): the far seabed
  is haze (render.js drawFar: much fainter, no edge, thickening in over ~15 m), and the painted far kelp forest shows on
  phones too (it never had: the game is phone-only); the back kelp stand sits a little into the water, the near blades are
  lit olive-gold from behind near the surface (owner's kelp references). Kelp shapes unchanged (owner). **The kelp is
  baked fronds, in clumps** (10.21.0, owner: "too many parallel kelp forests... just a row... it doesn't look natural";
  "make them like a PNG... already defined"; "some are foreground, some are background... some cover you. That's
  cool"; tools/coral/kinds.py kelp, tools/bake_kelp.py, assets/kelp; render_life.js drawKelp, kelpPics; render_far.js
  bakeKelpBackdrop): a frond is two or three stipes twined up from one holdfast, a bladder at every blade's foot,
  blades of different lengths in uneven groups that all stream one way and droop, bare lengths between, crowded at
  the growing tip; five heights, three of each, dull olive-brown (a first bake was bright gold). Blades are slim and few
  and the near stand is not in shade (10.21.2, owner: "a bit too thick and dark"); a frond's foot thins away over
  its last half metre and it is stood 0.3 m into the seabed (owner: "doesn't fade into the sand"). Each frond has
  its own curl, from nearly straight to strongly bowed (10.21.3, owner: "they're all the same curviness"). Every stalk of the
  world stands one, taken by its height and number, bent with the swell in sheared lengths of 1.5 m; every third is in
  front of him, the rest behind, and the far forest is painted from the same fronds. The stand is in clumps with open
  water between (world.js: stalks taken out along a wave of their own places; the dice are not thrown again). This
  replaces "kelp shapes unchanged": until now a stalk was a line with a blade left and a blade right every 2.4 m. **The far kelp's
  sway** (9.6.2, owner: "some parts of disconnection") is drawn in strips 2 screen px tall that meet on whole pixels,
  one smooth bend up the stand, so a stalk never breaks into steps (it was 48 strips each slid its own way).
- **Weather by story** (9.4.0; 9.7.0, owner: "dying won't overcast. It's mainly for the quest parts... used rarely";
  main.js weatherWant): never random. Only the story's bad moments bring a storm (STORM_STEPS: Ossie's death, the
  ambush, the cage, the fleet; clearing at the radio); nothing after a death or while marked. A new weather waits until
  it has been wanted for 30 s, then turns quickly while the sky cannot be seen (under 10 m, or in a death's dark) and
  only very slowly in sight of it (g.wx). g.storm darkens the sky's deck, raises the sea and dims the day a little.
  **Its skies are baked** (9.4.1; tools/bake_skies.py, assets/sky/deck_overcast.png, deck_storm.png): a grey overcast
  ceiling with lit tops replaces the fair clouds as the weather turns, then a low, dark storm deck; the sky's
  colour greys with them and the day dims (dayEff x (1 - 0.38 storm)), so the sea agrees with the sky.
- **The sea in a storm, the kelp's light, the far shapes** (9.24.0, the pass's step 6; render.js): in the story's storms
  the surface chops (short steep waves on the swell, by g.storm), caps of small uneven foam bubbles break over each
  crest's front (a ruled white line along the crests is gone), rain falls in thin slanted streaks with dimples where
  drops land and rings seen from below, and the upper water takes the sky's grey (a wash following the surface, gone
  by 30 m). Under kelp that tops out within 12 m, narrow brighter shafts come down in the gaps between the stands
  (drawRays, from the stalks in view). The far seabed's haze carries baked distance pictures (tools/bake_far.py,
  assets/far): the shelf's coral heads, fans and outcrops from about 40 m, the twilight slope's broken pinnacles and
  sea whips from about 200 m, gone where the far is dark; soft-edged, a shade darker than the water, laid along the
  far floor line on their own layer (`window.__farDbg` shows them at full strength for tests).
- **Silt is raised off the deep floor** (10.3.0, owner: "sub a bit more, diver a bit less... does not increase lag...
  physically reasonable... the entire abyssal plain"; js/silt.js): none above 1,000 m, full by 2,500 m, and none where
  the cliffs' faces begin (2.5 m down a metre: this sea's level ground is a metre or two down a metre). A sub's wash
  raises it from within about 3 m of the floor, in clouds a few metres across from under her midships back to her
  screw; a diver only from within a metre, a puff a third the size. Nothing at a creep; more with speed. A cloud
  stays where it was raised, swells, lifts a little and thins over 8-12 s. Three cloud pictures made once and at most
  twelve clouds alive: nothing is simulated. Drawn before the dark is laid, so it shows only where light falls: most
  of a sub's trail is behind her in the dark. **Rooted, marked and seen** (10.3.3, owner: it "looks pasted on and not
  part of the ground, if anything the ground should be deforming and silt might get swept higher"): a cloud lies to
  the floor's slope on a wide low skirt of the same silt sunk into the floor's line; a sub's plume is taller and
  leans back with her wash; the floor keeps a shallow scoured streak (g.scour: a darker trough, a paler lip) for
  about a minute; clouds hang 16-24 s; a third of a sub's are thrown 4-8 m ahead of her into her lower lamp's light;
  and every cloud is drawn once more after the dark at 7 %, so a trail in unlit water can just be made out. The
  surface is mysteries.js groundAt (the floor, or a boulder's top); a wide rock shelf raises none. Lessons: small
  billows on a cloud's top read as bubbles (broad and faint); a pale cloud close to a lens burns white (thin it);
  a cloud's lean and slope must be capped, or at a ledge it shears into a wedge.
- **Raised silt is murk, not a picture** (10.4.0, owner: "the sediment looks pasted on rather than part of the scene";
  silt.js drawSilt): the cloud pictures, their lean, their skirt and the faint pass after the dark are gone. A cloud is a
  few soft gradients in the water's own lit grey, hugging the floor, cut off along the real ground, drawn before the
  dark is laid: outside a lamp's light there is nothing, inside it the beam goes milky. The scoured streak stays.
- **A vent's mouth is a small dull ember** (10.8.1, the pass of 1 January: the vent field was "washed rust-orange";
  render_light.js): a few metres of the deep red at each mouth and a faint warm-grey haze so a chimney can just be
  made out. Six orange lights nine metres across under brown hazes twenty across had washed the whole field orange;
  the deep there is dark again, seen by the lamps. Its big polygon boulders are as they were (see docs/HISTORY.md).
- **The brine pool can be entered by sub** (10.4.0, owner: "the brine pool should be enterable with the sub... expanded
  or deepened, this is barely 2 sub widths"; world.js BRINE, main.js, render.js): about 55 m across and 18 m deep (it
  was 33 and 8). She still floats on it; the stick held down for three seconds breaks her through (player.js
  `sub.wantY`: her speed is no measure there). Inside she moves at half her pace, her lamps reach a third as far
  (`g.brineK`), and the brine eats her hull, 1 % every 4 s; she leaves by rising out. Its floor is a crust of salt,
  pale and broken, with crystals in uneven clumps, and at its middle lies a strongbox the brine has kept, taken once
  (`profile.brineBox`). A diver in it still dies in 3 s. The flat bright line there is its surface, not a rock shelf.
- **The sea has one slow current, seen only by what it carries** (10.22.0, owner: "currents that take the marine
  snow a certain direction... keep it subtle"; js/current.js currentAt): a direction and pace that turn over minutes.
  Nothing draws it and it pushes nobody: the snow goes with it and the kelp leans with it. **The small living
  things** (render_water.js drawPlankton; owner: "marine snow sized specks that move erratically or drift against
  current... some only show when you are lighting it up"): specks the size of snow, placed in the world in 7 m
  tiles, each working against the current in darts and rests; drawn before the dark, so in the deep they show only
  in a lamp's light; one in five winks blue now and then (drawn after the dark). Everywhere below about 150 m, and
  near the surface only at night, where a swimmer's fins also leave a blue spark now and then, about one a second
  at a hard swim, each one pixel, struck somewhere in the water the fins have been through (10.23.0, owner: they were
  "too big... too concentrated in one area... few and far between... pinpricks"); every wink is one pixel. Never catchable, never a shape. `tools/tests/plankclip.cjs` records both (clip:
  docs/v9_record/v10/pass_10_22/clip_current_plankton_10_22_0.mp4).
- **Marine snow** (render.js drawSnow): dust, tiny flakes and rare living drifters, each moving its own way, by depth
  (none above 120 m, densest 300-1,000 m); parted by the diver and the sub (7.17.9).

### Animals
- **Who is met where and what it pays**: docs/PLAN_SPAWN.md (7.34.0). One range per animal (its journal range, squeezed
  to the 5,100 m floor); busiest a little over halfway down it, a rare stray above, never below. Exotics 3 % and legends
  0.05 % of what is met; schooling animals are never exotic; exotics, legends and undocumented come alone; below
  1,000 m nothing schools. The undocumented live in the abyss (3,000-5,100 m). Near-floor swimmers rise up to 500 m.
  Rarity belongs to the species. Sizes vary about 15 % and prices about 10 % round the species; legends are oversized
  trophies under the 4 m catch limit; what a net can take is decided by length. No rare forms (albino, golden...).
- **Prices**: an animal pays three times as much for every 1,000 m of the middle of its range; an exotic about one hour
  (rising to two at 4,800 m) and a legend fifteen times an exotic, of the ordinary income where it lives (specimens.js
  ORD_INCOME). Everything else is priced in hours of income at the depth where it is wanted, re-priced whenever income is
  re-measured (tools/econ/measure.cjs): subs 1-5 hours of the one before's income; gear by rarity (common and uncommon
  hand-set); chests with their contents; quests a quarter to a full hour. Traps at half a typical haul (not re-measured
  since 7.34.0).
- **How an animal is drawn** (a3d.js, a3d_gl.js, a3d_paint.js; 7.15-7.28): every animal through the WebGL renderer, each
  species painted from a downloaded photograph, one at a time with real care (the standard is paintHatchetLovely). Rules
  learnt the hard way: its own outline with corners where the animal has them; no cartoon eye (a socket, a streaked iris,
  a deep pupil); no smile and no mouth as a line: two jaws with their bones, the gap cut out to the water; teeth few and
  rooted on the jaw; fins grow out of the body, part-clear, rays showing, never stubs or flat filled shapes (deep-sea fins
  spindly, shallow fins fleshy webs); every part rooted in what it grows from, checked part by part on a sheet; light
  organs follow the body in uneven groups, never a ruled row or anything that reads as teeth; never a random hue per
  scale; a legend is a different animal from its ordinary kind both ways, stranger and more intricate, never the ordinary
  one enlarged or recoloured. New painters go at the end of a3d_paint.js (a later entry replaces an earlier one), and a
  helper's name is checked for clashes (one clash stops the whole file). Count what is painted with a script.
- **How an animal moves**: fish bend with a wave, held on a slant, loose parts trailing; ribbon fish hang head up; floor
  fish rest (fauna.js STAND). **Fins are rays rooted in the body** (8.0.0; a3d_gl.js uFin): each ray rocks about its root,
  the rocking runs tailward along the fin as a wave, the free edge rises and dips; a root never slides. Hard spines are
  set stiff by their painter (`fin`). **Long bodies move by kind** (a3d_paint.js SWIM and the table at the file's end):
  'fin' a nearly straight body driven by its long back and belly fins (cusk-eels, grenadiers, halosaurs), 'eel' the whole
  body (morays, hagfish, snipe eels), 'slink' (dragonfish), 'whip' (gulpers), 'sub' (wolffish, ling, eelpouts), 'drift'
  (siphonophores, Venus' girdle, pyrosomes). A side-on bell or a salp's barrel pumps (`pump`); comb jellies do not pulse,
  colour runs down their rows (`comb`). The new painting is shown wherever an animal is drawn (a3d.js drawAs), dead ones
  and piles included. Far off in the dark, points of living light answer now and then (render.js farLights). Animals with arms, legs, flippers or a bell play posed frame sequences baked
  into assets/seq (tools/bake_seq.cjs; swim, rest, startle, crawl). Sharks that attack open their jaws. **An octopus on the floor is down on it** (8.2.1): mantle slumped on the sand, arms lying fore and aft along it with the tips lifting, never stood up on its arms. **The surface's dapple on animals** is soft and faint and gone by 18 m (it was a hard white band). The floor's
  animals walk, crawl, creep and flee (floorlife.js, 7.31.0).
- **The giant and Humboldt squid hunt** (squids.js, 7.11): Humboldt packs circle flashing, then strike and drag him down;
  giant and colossal squid take him from the dark; the lamp drives the big ones off.

### The sea floor and places
- **If it moves it can be caught; if it does not, it is the sea floor** (7.30.0): everything rooted is decoration only
  (species.js isDecor), never caught or in the journal. Each water has baked scenery pieces and a foreground at the
  screen's foot (tools/bake_reef.cjs ZONES, js/reef.js; reef, cold, slope, deep, vent, abyss), never hiding him. The
  seabed's material changes with steepness; the abyssal plain is strewn with nodules (7.9.24, 7.33.0).
- **The rock is never a void** (8.8.0, owner: "the rock should not be a void... like a real rock face"; render.js
  drawFloor, groundDark): the ground's inside is in shade but stays rock, its beds and joints showing (from 7.9.1 it
  fell to near-black a few metres in, "the ground is not seen into", his call then; and its fill faded to the water's
  own darkness, so a ledge read as a slab on nothing). Its light lies in a skin along every surface.
  The inside is washed in its own rock colour (groundDark `rock`), which covers the sand's textures there (their 3 m
  tile showed as a grid of blots), and bedded over that: beds that roll and tremble and break, never ruled (8.8.1).
- **No line follows the ground down a cliff** (10.0.30; render.js drawDeepRim, drawFloor, cone, drawFar): three ruled
  lines stood in or beside every cliff in a lamp's light. The deep's lit seabed edge was stroked down the wall through
  the painted face (it now fades out where the ground is steeper than 1.2-2.5 down a metre, as the floor's own lit
  edge and silt line do); the beam stopped 0.8 m inside the stone on one line (each of its feather layers now stops a
  little further in or short, so the light dies into the rock over about a metre); and the far seabed's haze, filled
  eight times stepping only downward, had an upright side beside a sheer far floor (each fill is now also set a
  little to one side). **Any line drawn along the ground line must break off on a cliff**: the painted face is the
  edge there and stands out past it. The cliffs' painted pieces themselves are kept (judged against the rock
  builder's work: with the lines gone they read as rock faces).
- **A big boulder wears the cliffs' faces, and is never a void** (10.0.32; js/cliff.js rockFaces, drawFaces; render.js
  drawRock, rockDark): a boulder's outline is a polygon of straight facets, so its tall side under a lamp was a ruled
  edge with a thin lit rim over black. Runs of steep facets 5 m or more tall on one side of a rock more than 4.5 m
  through are cut into lengths that follow its corners and laid with the same painted faces (by the depth of the
  run's top), baked into the rock's own picture; the lit edge is not stroked under a face; and the inside of a big
  rock is its own stone in shade (as the ground's since 8.8.0), no longer black. Where it is met is unchanged.
- **A rock's outline wanders and it breaks along joints and beds** (10.13.0; js/scenery_draw.js wanderPoly,
  drawRockArt; render_floor.js drawRock): every boulder and ledge in the sea is a polygon of straight sides (it is
  what he bumps into) and was drawn as one, with a fan of triangles from its corners for faces and an inked outline.
  Now each side is cut into lengths of about a third of a metre that wander in and out by a hand or two, each corner
  is knocked off by its own amount (never more than about a quarter of a metre from the real side, so what is seen
  is what is touched); its faces are a few beds at the rock's own dip, everything under a bed a shade darker, and
  joints that run only from one bed to the next, no two bands breaking in the same place; no outline is inked (the
  edge darkens inside the shape) and the upper edges catch the light along the wandered line. Lesson: joints and
  beds that each cross the whole rock read as a cross drawn on it. Before and after:
  docs/v9_record/v10/pass_10_13.
- **A rock on the seabed stands in it** (10.21.1, owner: "it just doesn't belong... It's just a rock pasted on";
  render_floor.js drawRock): below an uneven line a little over the floor's the rock's picture is let go, so the real
  sand lies against its foot, higher here and lower there; just over that line the stone is in the shade of its own
  foot; in the shallows (above 60 m) its upper faces carry a few patches of growth, dull pink crust and olive turf,
  never sprinkled. Its shape and where he bumps into it are unchanged; a ledge out of a wall is left alone. Lesson:
  sand painted onto the rock was a pale flat patch over most of it (the rocks are half buried): let the rock go and
  show the real floor.
- **The cliffs' faces are painted pieces** (8.8.0, owner; tools/bake_cliff.cjs, assets/cliff, js/cliff.js). The ground
  is one height per metre, so a cliff's own edge is a ruled line: 12 m lengths of face are laid along every steep run
  (more than 2.5 m down a metre, 5 m or more), turned to its lean, and a **lip** (the nose of a ledge: thick at the wall,
  thinning outward, its underside in shadow) wherever flatter ground breaks over into one. Three kinds of rock by the
  depth of the cliff's top, one kind per cliff, from the owner's three photographs: old reef to 230 m (knobbed, plates
  shelving out), columns to 1,600 m (broken off at different heights), flutes below (long upright grooves, blunt
  plates). Painted in greys and laid in the floor's colour for the depth; baked into the floor's picture, so they cost
  nothing per frame. They stand out past the ground's edge by up to about a metre and are scenery: he passes in front.
  Rules learnt: a plate drawn to a point is a thorn; lumps shaded as balls read as bubbles; a ruled step reads as a
  drawing-office block (knock the corners off, let every edge wander). Run the bake after changing its painter.
- **Rock is built, never smudged** (10.0.0, owner: the temple's rock edges looked "like you got a finger and just
  smudge it on a white window"; tools/rock): stone is modelled as solids (jointed limestone, columnar basalt, dressed
  masonry), fractured, settled and rendered lit with hard alpha, the same for a given seed (`talus`, `boulder`,
  `broken_wall`, `niche`, `passage` hewn along an outline, `recess`; sheet: `python3 tools/rock/sheet.py`). **A wall
  ends only two ways: it breaks (a real fractured edge with its own shade) or the light stops reaching it and it goes
  to black. Never soft, never see-through.** The temple's tunnel and hall outlines, lamp pockets, roof fall, shaft
  niche, fallen block and foreground heaps are built with it (tunnel.json and hall.json unchanged); a foreground heap
  is solid and sinks below the diver instead of fading. Lessons: blocks cracked right at a cut fray the outline; a
  noisy fade into dark reads as smoke (fade by distance only); regular joints read as a laid wall. **The doorway below the Haul and the
  temple's front are built with it** (10.0.29; tools/bake_door.py, tools/bake_facade.py): the door is cut in an
  outcrop of basalt columns rooted in the cliff (its underside runs back down to the wall: a slab hanging in open
  water read as floating), its frame dressed out of the same dark rock and lit in the same scene; the front is a
  pylon built of squared blocks on a terrace of bedded rock in a mass of columns that ends by breaking all round,
  the gate a hand proud of the towers, the east tower's outer top corner fallen onto the terrace; the towers' faces
  stay plain for the owner's two paintings. Sizes and origins are unchanged (js/temple.js DOOR, js/tunnel.js FAC).
  Lessons: columns 0.6 m wide read as stacked boxes on a phone (0.4 m); a recess must be shallower than the rock
  behind it or that rock shows in the doorway; courses a metre high read as brick (1.0-1.45 m, stones to 3.8 m).
  The jars' clay is a dull grey-brown (terracotta read as orange in firelight). Cliffs and boulders keep their
  painted faces (10.0.30, 10.0.32). **The temple's silt is a bank, not a texture** (10.1.3;
  tools/bake_temple_dressing.py drift): smooth broad swells leaning out from the wall, lit as a surface, with chips of
  the wall's stone half buried in a few uneven groups, silt on what faces up; no ripples (a sine of ripples was a
  ruled pattern) and no cross-hatch of noise. Lessons: a chip drawn to a sliver reads as cut paper (corners spread
  round it, two faces meeting on a ridge); a hard drop shadow reads as a sticker. **A haze hangs over it** (10.2.3, owner: it
  looked "a bit smoothed out, it should look hard to see like mist at the bottom"): the bank is lumpy close to (small
  clots and pits), and the silt that never settles lies over its top as a tile of uneven wisps (drift_mist.png), laid
  twice and slid slowly past each other by the clock (tunnel.js drawDrift), so the bank's edge is half lost.
- **Station 7 is modelled and baked** (10.0.0, owner: "too geometric"; tools/solids.py, tools/bake_station.py,
  assets/station/station.webp, js/station_draw.js): pressure modules, a sphere, tanks, pipe runs, a jacket on the
  tower, flaked paint, growth in colonies; seen through the depth's veil and cut off along the real ground
  (drawStation's last argument `{veil, floor}`). Its places, windows and Kade at the glass are unchanged.
- **Dave's Haul is the squid hunters' camp, modelled and baked** (10.0.0, owner: it "looks jolly and flat and yellow
  and bright"; tools/bake_haul.py, assets/haul, js/haul.js): a salvaged pressure hull on cribbing patched with welded
  plate, an old observation bell under a net, a drying line of Humboldt squid (baked apart, they swing), a giant squid
  lashed along the roof under the hand-brushed sign, the airlock trunk turned to the viewer, a board of band guns,
  crates and floats; deep growth in colonies, no seaweed; bone work lamps, never amber, nothing blinks. Place, door
  (main.js nearDave) and Dave's round are unchanged. The bake prints its numbers; js/haul.js HAUL must match after a
  re-bake. Lessons: noise for a hull's bump reads as fur (few discrete dents); rust thresholded from blobby noise
  reads as camouflage (let it run from seams); thin things on open rails read as a fence (give them a back board).
  Its hardware was modelled from memory (Commons refused requests that day): to be checked against photographs.
- **The shipyard is modelled and baked** (10.0.5, owner: "the feel should basically be Dave's Haul... add some
  character"; tools/bake_yard.py, assets/yard, js/barge_draw.js BARGE): a salvage-built steel pontoon with raked ends,
  slate paint worn to steel, two welded doublers and SHIPYARD brushed on her side; sheer legs with wire blocks and a
  hook over an empty launch cradle of three timber-lined saddle chocks; a hand winch; a tin shed open to the viewer
  (bench, vice, a shadow board with one tool gone); a welding bay with its two bottles; hull plate on dunnage; tyres,
  bitts, weed, barnacles and mussels in colonies. Seen from a little above as the Margaret is. Day and night pictures
  crossfade with the daylight; three bone work lamps bloom after the dark, never amber. Place, footprint, deck height
  and tap area are unchanged; the bake prints its numbers and BARGE must match after a re-bake. June is drawn over the
  barge (render.js yardFolk) and her round is about her spot on its deck (she had walked off its east end into the
  air). Lessons: a row of sleepers and posts on a cradle reads as a fence (one spine girder, a few chocks); the Haul's
  warp on a 13 m straight edge reads as melted (a third of it); barnacles from thresholded noise are confetti (model
  small cones in colonies). Its hardware was modelled from memory (Commons refused that day): to be checked.
- **B-01 is modelled and baked** (10.9.0, owner: "if they are ours than these dont match design quality criteria...
  elevate them to the level of daves haul"; tools/bake_buoy.py with the Haul's ray-caster, assets/buoy, js/buoy_draw.js
  BUOY): a riveted steel can of two strakes with rubbing bands and domed ends, her paint the deep red gone to rust, a top
  mark on four legs with its caged lamp, lifting eyes, a number plate the game writes her number on; under the water
  weed, mussels and barnacles in colonies and a two-leg chain bridle to a ring. **Her mooring is a chain**, drawn link
  by link at places of its own: steep under her, bowed by the current, lying along the seabed to its anchor (it was
  a straight laid rope). The old buoy over the cage's water is the same can, her paint long gone
  (assets/buoy/old.webp). BUOY must match the bake's printed numbers after a re-bake. Modelled from memory (Commons
  refused again): to be checked against photographs.
- **The Old One's hoard is built** (10.9.0; tools/bake_hoard.py with the rock builder, assets/oldone/hoard.webp,
  origins_art.js hoardArt, HOARD.tips): columnar basalt, built standing, lit from below and turned over so it hangs,
  one long column to each of the nine places a thing is strung from, an iron ring at its end, thinning away upward
  (it was flat faces filled with gradients; a fade to black at its head showed through the depth's veil as a pale
  block with a ruled top: fade by alpha). HOARD.tips are the bake's printed tips, each x 0.07 on.
- **The sheet of old-style assets** (10.9.0, owner: "check all assets in the game for these types of simplistic
  geometric past version style and elevate them to the level of daves haul"): docs/v9_record/v10/asset_sheet_10_11_0.png,
  every picture still painted in code, out of the water. Done from it: the buoys, the hoard (10.9.0); the small
  things and Ossie's barge (10.11.0, below); the island's huts and tent (10.11.1); the wrecks and the vent chimneys
  (10.12.0). Nothing on the sheet is left; the rocks' painter was redone in 10.13.0 (below). **The reef's corals are grown and baked** (10.20.0, owner: "we just dont want cheap code rendered geometric
  things", his 14 photographs in docs/v9_record/v10/coral_refs, then "Make it bolder"; tools/coral,
  tools/bake_coral.py, assets/coral; tools/bake_reef.cjs lays them on the reef's mounds, CORAL=0 for the old
  paintings): 36 pieces of 14 kinds, each grown as the living thing grows (a fan reaching into the open water of its
  own outline, with a web of tissue in its meshes; stony coral forking in the round; a maze of ridges over a dome;
  soft corals with crowded heads of polyps) and lit as a solid. **A coral is 40-70 px in the game and is made to read
  at that size**: lit from above with no black shade, stronger colour than paint laid flat (the sea's veil takes it
  back with depth), fans and soft corals stood larger. Lessons: judged on a sheet the first set beat the old
  paintings and in the game it lost to them (hair-thin fans vanished, dim sponges went to mud): **a piece is judged in
  a game shot, never on a sheet**; balls left whole read as bubbles (melt the depth); a fan's web under about 0.6
  alpha is a ghost. This is the one place the owner asked for more colour than "muted, never tropical": the warm
  reef east of the boat, above 40 m. **The kelp water's own life is grown with the same builder** (10.23.0;
  tools/coral/kinds.py oarweed, sugarkelp, eelgrass, lettuce, plumose, tubeanem, featherboa and a green anemone; their
  iNaturalist references are named there): dull olive-brown weeds and muted greens, never gold or neon. Mussels and
  sea squirts, a few pixels each, are still the old painting. Lessons: a strap's frill stepped too coarsely is a row
  of beads (a pea pod); a wide strap with a round section is a balloon (flatten it and let it twist).
  Still old, and not on
  the sheet: the aquarium's dressing (owner: "sandy bottom basic coral is fine"), the bag's stage and the creator's diver (organic: the
  owner's pictures are asked for).
- **The story's small things and Ossie's barge are modelled and baked** (10.11.0; tools/bake_props.py, assets/props;
  tools/bake_obarge.py, assets/obarge; js/origins_art.js propArt, potArt, ossieBargeArt): the baulk of timber, the
  logbook, the boots, the spanner, the float, the cast clump and Margaret's lath pot (laths on three bows, a netted
  eye, a bridle, seen a little from its end) are solids lit by the Haul's ray-caster; the barge is a steel work barge
  seen from a little above as the Margaret is (oxide paint flaked to rust, a rubbing strake, tyre fenders on chain,
  two doublers, a tin shed, posts with a drying line, a winch, crates, drums, weed and barnacles in colonies). **Each
  baked picture is laid into a canvas of the size its painter's was** (PROP, POT, OBARGE: same metres, waterline and
  deck height), so nothing that places them moved, and the old painter only stands in until the picture is in.
  Lessons: laths as flat boxes turned about the wrong axis read as a stack of planks (rods along the pot); a pot seen
  square-on is a rectangle (turn it 38 degrees); a hull's raked end made of a turned box leaves a prong at the corner
  (one box with a deep bevel). Modelled from memory (Commons refused again): to be checked against photographs.
  **A hull is never a box** (10.11.1, owner: the barge's details "are nice but its geometric and square"): her ends
  rake in under the water from a short headlog (one turned box whose upper part is hidden inside the hull), her deck
  lifts toward each end outside where Ossie walks (topsides laid in 0.1 m lengths that follow the sheer: 0.3 m
  lengths showed as steps), her bilge is turned, her side shows a seam and her frames, her rubbing strake is bent in
  two places, and mussels lie in a few thick beds below the water.
- **The island's huts and the Listener's tent are modelled and baked** (10.11.1; tools/bake_village.py,
  assets/isle/village.webp, tent.webp; origins_art.js villageArt, tentArt): three huts on stilts on the footprints
  the game shades under, boards of uneven width each its own tone, corrugated roofs of sheets of different ages (a
  rod a corrugation, ridge to eave, each sheet its own length so the eave is uneven); the net shed's net and floats,
  June's slate-blue door, lit bone window, stovepipe and oar, the low hut's tin patches and the stones on its roof.
  The tent is two falls of canvas on a ridge pole over crossed poles, one flap laced and one rolled back on the
  lamp inside (amber: the owner's call), guyed to pegs. VILLAGE.ridge3 and TENT.peak are the bake's printed numbers.
  Lessons: a tent's back must be closed or the sky shows through it; a flap swept from spheres is ribbed (a rod).
- **The wrecks are one modelled freighter, baked** (10.12.0; tools/bake_wreck.py, assets/wreck/ship.webp and
  mud.webp; render_places.js drawWreck, wreckPics): a small coaster seen from a little above so her deck shows (raked
  stem, a raised forecastle, a counter stern, two hatches, a foremast with a boom fallen across the open hatch, a
  snapped mainmast leaning on a three-tier house, a leaning funnel, torn rails, a breach with her frames bare, her
  chain run down into the mud, deep growth in colonies), laid into the frame the old painter drew in, so both wrecks
  use it and the deep wreck's tooth and bell still find her deck from the picture. **Her mud bank is baked apart in
  pale grey and laid in the floor's own colour for the depth** (a thing bedded in ground whose colour changes with
  depth is baked this way). Lessons: mud as a row of ellipsoids is a string of sausages (a few long low swells); a
  hull in 0.1 m slices needs 0.04 m slices where it rakes, or the stem is a staircase.
- **A vent's chimney is built rock** (10.12.0; tools/bake_vents.py with the rock builder, assets/vent/chimney0-2.webp;
  render_places.js drawVent, ventPic): a bundle of thin prisms snapped into lengths, each ending at its own height, so
  the spire's outline is broken all the way up; lesser spires on its flank, a stump, a heap of fallen lengths hiding
  its foot. Three pictures (5, 9, 13 m), the nearest to a vent's height, every other one turned over. Lessons (three
  tries with the ray-caster's round and boxed primitives failed first): lifts of round lumps are a stack of tyres,
  turned boxes a stack of crates, a thick core with knobs a carrot with warts; **mineral and rock come from the rock
  builder, never from balls and boxes**; a stub standing alone on the floor reads as a tooth.
- **The island is baked** (10.0.0, owner; tools/bake_isle.py, assets/isle; render.js isleArt, paintIsleSand,
  drawIsland): the palm is a painted trunk and separate fronds that sway about their own roots; the sand is a painted
  strip of pale coral sand hung from the real ground, damp toward the water, shaded by the hour in eight steps (pale
  sand glared at night); wrack, husked nuts, shells, driftwood and a fallen frond lie bedded in it. References are
  named in the bake. Lessons: fronds from one point read as a star (spiral the pivots); a thing's bedding is a small
  firm mound in the sand's own colour, never a soft patch; things spaced evenly up a slope read as a fence.
- **The cabin's desk set is the boat's echo sounder** (10.0.0; js/cabin_art.js; it was a shop website's screen, and
  shops are places since 9.9): a worn steel case with a wordless dull-green trace of the seabed and fish arches. The
  fish chart (the game's own shelf fish on a foxed plate), the galley cabinet, the fuse panel and the life jacket are
  painted once each at the cabin's scale and kept; layout and hot spots unchanged.
- **The Margaret is modelled and baked** (10.0.0; tools/bake_margaret.py, assets/boat, earl_draw.js drawBoat,
  BOAT_STACK, drawBoatLit): a slate-hulled work boat as one lit solid, her deck gear and wheelhouse part of her; the
  white and red boat painted in code is gone, on the title screen too (checked 10.0.19).
- **Station 7's docking collar** (9.3.0, owner: it "looked very cheap"; tools/bake_collar.py, assets/station/collar.png):
  a real solid rendered once by a small ray-caster and baked, never flat shapes: trunk out of the dome turned toward the
  viewer, bolted flange, hatch with hinge, dogs and handwheel, tube struts to the dome, a caged lamp whose glass is a small
  live point. Matched to the module's matte steel. Big set objects are made this way: modelled, lit, baked.
- **Sunken Sand's statues** (9.13.4, the Osiris test; tools/bake_statue_osiris.py, assets/temple/osiris.png,
  js/temple.js): a colossal granite Osiris modelled as a solid and ray-marched once, from the Louvre's standing Osiris
  and a dark-stone Osiris (Wikimedia Commons): the mummy body in one profile, the atef crown sitting on the head with
  two broad fluted plumes (one snapped), the face under it with its ears, the plaited beard, the broad collar cut in
  rings, the hands at the breastbone with the crook and flail lying diagonally to the shoulders; worn, cracked, silted,
  a few colonies of growth, sunk to the shins in a drift. Drawn on the floor with the story pictures' water veil and lit
  by the light map. Placed only by tests for now (`g.templeTest`); the temple is to come. Lessons: thick round plumes
  read as rabbit ears; a separate chest dome on a column reads as a jar's lid; ring-shaped flutes read as springs.
- **The Old One in its rock** (9.13.6, owner: "only its face and eyes show, its body in the rock"; render.js
  drawDeepPlaces, tools/bake_oldone_rock.py, assets/oldone/rock.png): the Anglerfish legend's own drawing (kept, never
  repainted), 17 m, set back so its jaws stay over the stone table; over it the cave's wall, fractured basalt with a
  ragged mouth cut to the drawing's measured outline (eye at 0.29, -0.17 of its length), so the face, the jaws and the
  long lure come out of the stone and the body, spines and tail are under it; the stone closes over the drawing's own
  short lure, so one lure hangs. Its lure and its eye are lights in the light map (the stone shows only where light
  falls: "a huge creature hidden in the dark"). It blinks slowly now and then, a lid of its own skin.
- **The mysteries** (9.23.0, the pass's step 5; js/mysteries.js, tools/bake_mysteries.py, assets/mystery): sixteen
  things nobody explains, seen and never pointed at (no mark, blip or word; the photograph and the tin boat are held up
  as found things with no caption). Baked as lit height fields or from the game's own painters, seen through the
  depth's veil and lit only by the light map. A hatch welded shut, set in the reef slope's rock face (x 4,628, 186 m);
  an old glass float at the surface with its rope cut at 88 m (4,520); a ring of small standing stones with the door's
  signs by the old reef wall (4,764, 68 m); a diver's lamp still burning on a ledge, its beam crossing the water (4,444,
  1,545 m); a crushed Б-7 made from its own painter, the plating dished between intact frames, its name painted out,
  lying on a ledge of the canyon (4,362); the deep wreck's tooth (about 2 m, in its hull plating) and an observation bell
  on its side on its deck, its window cracked from inside (the deck read from the wreck's sprite); boot prints walking
  away from the whale fall and stopping (3,260-3,272); a tin toy boat on the plain (3,884), held up once when he or his
  sub is near; a tally on the Old One's cave wall, its last group unfinished; names scratched on the hoard's three
  helmets, one his own; a second collar at Station 7's west end, a plate welded over its hatch, its lamp dead; kelp
  tied in overhand knots, one stalk after another, through the home reef; a light far down in the trench, seen once in
  his life (`profile.myst.trench`); signs in the island's dry sand only at night; the torn photograph tucked under the
  cabin's boat photo (a station, its key alone). Things are placed by `groundAt` (the floor, or the top of a boulder or
  ledge standing on it: the canyon's rocks are their own shapes and things set by the floor alone sat inside them).
  `window.__mystDebug` (tests) draws a cross at each anchor. The photograph's Margaret is her own portrait softened in
  sepia: a young Margaret is asked of the owner.
- **The Voice of the Abyss** (10.28.0, owner: of the baked rays, "maybe this should be an entity in the game, its
  pulsating rays and lighting up the water around it at the bottom of the abyssal trench... it calls you and tells you
  about the other world and now its trapped here. it waits for the day when it can go home. you ask it when will
  that happen and it says when this world is finally destroyed"; "found any time, just a cutscene or optional
  conversation"; js/voice.js): a heart of light over the pit in the trench's floor (about
  5,066 m), the two ray pictures turning slowly against each other and swelling, lighting its water and rock through
  the light map. Nothing points at it, and in its light the deep's dark things keep off (deepdanger.js isLit).
  **It says nothing yet** (owner, of a first try with its words written in the water: "no, dont give it
  environmental dialogue, make it a text boxed interactive thing"): its talk on the talk plate, its name ("the Voice
  from the Abyss"), its lines and its part in the story are being agreed (docs/BACKLOG.md). `node
  tools/tests/pass.cjs 844 390 <out> tools/tests/voice.cjs` shows it (the test keeps the thing away: it lives there).
- **The whale fall** (7.36.0): the owner's skeleton kept, painted in detail and baked (assets/whalefall.webp,
  tools/bake_whalefall.cjs): weathered bone, worms, mats, small life for scale, enriched ooze round it; lying on the plain;
  spine sloping from the shoulders, ribs and spines tapering and leaning back, the tail on the ooze; no glow.
- **The boat and home**: the Margaret; sales at the Sell door by the stern; the sub's things bought at the shipyard barge
  off the bow; the cabin (its desk computer is furniture now, 9.9.0). **The yard**: no sub hangs in the water (9.9.0,
  owner: "we shouldn't have the sub displayed in the water"; 9.5.1's sub on the winch line is gone); the barge itself
  opens the sub page. Every sub he has owned has **Use** on its page (economy.js `P.subPick`, ownedHull): he can take
  an older one out again; buying goes on from the
  best he owns. A sub page's Buy or Use stands in its top bar. East, the coconut island (wading ashore; "Area available in a future update" past the palm);
  west, the cliff. A sub left deep can implode empty (lost, back in its cradle once he surfaces).
- **An implosion falls inward** (10.29.0, owner: "the implosion looks like an explosion which is not good";
  render_craft.js, render_screen.js, main_update.js): it was a white glow swelling out, a ring racing ahead, plating
  flung away and a white screen. Now for a third of a second a dark hollow closes to a point where the hull was and
  the water round it is bent inward; one small hard point of light as her air is crushed, gone in a fifth of a
  second; one soft ripple going out with no ring drawn; then a dark cloud of oil and silt that swells a little and
  rises, her plating drawn in to her middle and then only turning and sinking. `VIDEO=1 node tools/tests/pass.cjs
  844 390 <out> tools/tests/implode.cjs` records it from beside her.
- **The Margaret stays at her mooring** (8.11.0, owner: dying wakes him aboard, so a death far out costs the way back,
  "a good risk"): no helm, no sailing (the wheel is the wheelhouse's furniture). **Travel** (js/travel.js) replaces
  sailing: three points, the boat, Station 7 and the trench, each found by reaching it (any depth, within 70 m) and shown
  on the water as a patch of the living light's blue (pinpricks and thin tapered ripples just under the surface, and
  sparks rising out of it 1-2 m into the air, slivers with a sharp head drifting like embers; never a buoy, a glow or a
  disc; drawn after the dark as all living light is, 8.11.1). Finding one shows no card: the chart wears the red "!" until
  opened (`P.chartNew`), and marks each point with an inked rust pin, its name small above (8.11.1, owner: "a normal
  placeholder, like a location icon"). From the chart, at the surface only (in the water, in the sub at the surface or
  aboard), 10 pearls each way, home included; only the short loading screen, no card after it (8.11.1, owner); he arrives
  at the surface on the point. His sub comes only if he is in it, out of its cradle; otherwise the plate says "Sub stays
  behind". Fish are sold at the Margaret's Sell door; gear in the shops.
- **Areas** (8.11.0, owner): the Reef (home), the Western Water, the Trench, the Far Wall, split at the story's marker
  lines. The first time he swims into a new one its moment shows (ui.js areaCard), in the level-up's manner (8.11.1,
  owner: the plaque "looks like a train ticket", "a level up animation does not have a box around it"): nothing boxed,
  the scene dims a little, "NEW AREA" small and spaced, the name large, a thin bone line drawing itself out under it; no
  figure line (a row of middle dots "looks AI generated"). It eases in, holds about three seconds and fades, in the upper
  third, clear of him; nothing waits for it. Never over a talk, a set piece or a loading screen.
- **The west opens with the story** (8.11.0, owner; js/westline.js): until Ossie dies he can go no further than x 4,300
  (the reef, the shelf, the slope, the canyon, to about 1,700 m); until the squid war ends no further than 3,380 (the
  Western Water, to about 3,000 m); until Margaret gives the word no further than 2,450 (the trench); then everywhere.
  The Margaret's own buoy B-01 stands at the current edge (render.js; owner: "just move that buoy to where the limit is")
  and goes back to the mooring when all is open. He and his sub stop a little east of its rope, and "Turn around." is
  written in the water beside it (owner: a few words, no box). Never during a squid fight or a story scene. Tests that
  place him anywhere (`__earl.stage`, the Test tab's deep test) open the west.

### The thing, health and danger
- **The thing** (entity.js): roams, notices, marks, stalks, hunts; red water; the jaws. Nothing stops it once it strikes.
  Revive (pearls, 100-500 by the haul) or Rebirth. Rare omens from a diver's third dive (a radar ghost, a far call).
- **Health** (health.js, docs/PLAN_HEALTH.md): 100 + 10 a level + the suit's. **Every suit its own health** (items.js
  suitHealthAll, 7.35.0): bands common 20-100, uncommon 80-250, rare 200-500, exotic 400-800, legendary 950-1,030 (Forgotten
  Armour 1,030; it was "Skin of the Old One", too long for a slot, 9.7.0 owner); within a band, a skin least and a hardsuit most, a bite adds, better air gives less. Damage was
  not re-tuned to it (a mid-game diver is two to three times harder to kill than before 7.35.0: ask the owner before
  changing). Medicine from the bag (bandage, field kit, surgeon's case), each with a cooldown and carry limit.
- **The deep fights back in the dark too** (9.13.2, owner; js/deepdanger.js; the lamp cuts both ways): **cold**, below
  200 m in a suit without `warm`, takes 0.25 % of his health a second at 200 m to 0.9 % at 1,000 m (less with warmth),
  shown as frost on the health bar (hud_plate.js statusFx), besides the air it already cost; **the small things in the
  dark**: below 250 m, after 20 s with no light near (lamp, sub lights, a glow stick within 10 m, a skill's light, a
  Heart, glowing gear), a nick every 5-10 s, sometimes a swarm of 3-4 a second apart: 1-3 % of his health or of the
  hull; never drawn, only dark slivers passing; **the voices**: below 3,000 m (sub country), after 12 s unlit, words
  written dim in the dark coming closer over 10 s; light, and a faint black serpent's shadow slides away along the
  beam; none, and it strikes: 200 and a poison of 50/s for 10 s, or 12 % of the hull and the sub dragged down for 5 s.
  Then 2-4 minutes' quiet. None of it in the story's scenes, a talk, the tutorial or aboard. Earl says nothing about it.
  A dark shape drawn after the beam's haze needs normal blending set (the haze leaves the canvas adding light).
- **The radar is 500 m** (7.35.0); the thing's red dot always shows on it.

### Skills (abilities.js, docs/PLAN_SKILLS.md)
- **The cast's hieroglyphs are carved and lit from within** (10.0.0, owner: they "look like white marker";
  skillcast.js cutOf): each sign is cut once into a cached picture (a body filled from the font's line art, chipped
  edges, a dark floor, a shadowed upper wall and a pale lower lip) with a soft glow of its own shape breathing inside
  it; the row sits in the middle of the screen. The tiers' colours and counts are as below.
- **A cast is plain, and long at the top** (10.26.0, owner: the cast was "too cluttered... for all skills when its
  activating: screen dims 30-70%, heiroglyphs fade into screen over the course of 1-2 seconds, then that thing
  happens... the first rarity should take like 2 seconds, for mythics up to 4 seconds, and after heirlyphs
  dissapear no animation plays except a imprint burned into the scren... for another 2-4 seconds for legendary
  and mythics"; "skill fires... at the end of the full cast"; skillcast.js CAST, drawCast): by tier, Unique to
  Mythical, the cast takes 2.0, 2.6, 3.2 and 4.0 s, the screen dims 15, 45, 55 and 70 % (a Unique's was 30: "a bit
  too much, make it about half", 10.29.1), and the signs come up out
  of nothing over 1.0, 1.3, 1.6 and 2.0 s, all together, the stone first and the light in its grooves after; they
  stand, that light breathing slowly; at the cast's end they go out and the skill fires. Nothing else moves. **A
  Legendary's signs leave their imprint for 2 s and a Mythical's for 4 s**: their own shapes, soft, in the tier's
  light, fixed on the screen while the world goes on behind, falling away fast at first. The carving (cutOf: chipped,
  pitted, lit from within) and the rows below are as they were. **A Mythical's signs are seen double** (10.29.0, owner: "double vision hard to focus... not on the
  world but on the hieroglyphs like shifting into focus until finally, boom"): two images of each sign, each at half
  strength, that swim apart and together as eyes do that cannot settle; the gap narrows as the cast runs and closes
  in its last moments, so they are one and sharp just as it fires; the world behind is untouched. `VIDEO=1 node tools/tests/pass.cjs 844 390 <out>
  tools/tests/castclip.cjs` records three casts: **a cast effect is judged in a clip.** (10.21's rim of light and
  10.22-10.25's chisel, chips, strain and flying pieces are gone: docs/HISTORY.md. What was learnt from them: each
  round added more and it read busier, not better.)
- **The cast's rows, and the row through the screen's very middle** (10.23.0-10.24.0, owner: two or three abstract
  signs were not known as hieroglyphs; then "all rarities should have at least one consonant looking one like the
  squiggly or the rectangle and all mythics have their second character as [the kneeling god, arms raised]... and
  legendaries have the second as the eye"; "no duplicates means no repeats exactly"; skillcast.js GODS, MARK, CONS,
  castSigns): each family has its own god. **A Mythical row is the family's god and the kneeling god; a Legendary
  row the family's god, the eye, and the family's consonant** (a pure family: god and eye), read left to right as
  written; an Exotic row the family's animal among its plain signs; a Unique row the plain signs, which carry
  consonants. **No two skills cast the same row; a sign may serve many** (`node tools/tests/castsheet.cjs <out.png>`
  draws every family at every tier and prints any row cast twice). **The row is centred on the screen both ways, the
  diver or his sub behind it** (owner: skills are cast from the sub too; this replaces 10.22's "just over the
  diver"); every sign of a row is drawn to one height (cutOf sizes the font by the sign's own ink), the clear space
  between two signs is one share of that height, and the tiers step 10, 12.5, 17.5 and 26 % of the screen's height.
  The font holds 120 signs (tools/bake_hiero.py).
- **A skill's light never steps** (10.26.3, owner: a light "dims then snaps to bright"; main_skills.js abilOutK,
  abilRise): when a Heart's bright light ended with the Heart's own dimmer glow still under it (Pharos 3.2 over 1.6),
  the light fell to nothing over 1.5 s and the dimmer one came on at full strength in one frame. Now the brighter
  comes down nearly to nothing, the dimmer takes its place there and comes up over about a second. Found by measuring
  the mean brightness of every frame of a recorded clip: **a jump in the light is looked for that way**, and a light
  ending in play is tested by letting it end, never by removing it.
- **A skill's light leaves the water dark** (10.28.0, owner: "light skills have this issue where it makes the world
  look unnatural fake and safe. how can we change that? without making it useless"; render_light.js): a Flare, the
  Lighthouse or a Heart was one even disc of light to 28-110 m, and the view is 22 m across, so the whole screen went
  flat grey with no shadow and nothing could be hiding. Now it is a pool a few metres round him (4.5 to 7.5 m by
  tier), a faint wash beyond it out to the skill's reach, and **the light that falls on what is out there**: every
  animal within reach is lit along its own body, brighter the nearer it is, so he still sees all that is in range
  and the dark is still between the shapes. The glare in the water itself is 5-7 m (it was 28-80). Lessons: a "pool"
  of 20 m is the whole screen; a round pool of light on an animal lights a disc of water round it (lay it along the
  body). Night-vision green was weighed and left out (a gadget's overlay, against the palette); Echo may take a dull
  green outline one day, being sonar.
- **Three slots, three buttons**: bag slot n is kit key `ability` / `ability2` / `ability3`; slot 1 alone takes a Heart
  (mythical). Each slot keeps its own timers (`P.abilReadyAt`, `…2`, `…3`) and running state (`g.abil`, `…2`, `…3`); a
  button's action runs through `withSlot(g, P, K, n, fn)`, which swaps that slot's state onto slot 1's places, so every rule
  written for one skill holds for all three. Effects of one kind take the strongest running.
- **Charges** (7.35.0): loaded at the surface for pearls (1 per 5 minutes of cooldown each; 5 on rare and exotic, 10 on
  legendary and mythical; Tidewarden and Warden Heart 1). A charge starts no cooldown: the button shows only the 15 s wait
  every skill has. Charges grow back only out of the dive (surface, aboard, game closed), each taking the cooldown times
  one more than it holds. With none left, the cooldown runs and gives one use back; it can be skipped for pearls.
- **Every skill heats up first** (9.13.1, owner; js/skillcast.js; 2 to 4 s by tier since 10.26.0, it was 1.5 s): the
  world runs, the button trembles, the screen dims and the family's hieroglyphs come up in a row through the screen's
  middle, then go out as the skill's burst goes off. Unique 5 signs, Exotic 4, Legendary 3, Mythical 2 (larger each tier), a
  pure family one fewer; the family's own sign in the middle of a row centred as a whole. Their colour climbs from stone
  to light, never the rarity colours: Unique bone, Exotic pale steel blue, Legendary sky blue, Mythical starlight. The
  aimed skills (Dash, Siphon, Cast) keep their aim as their wind-up. The emblems on scrolls and buttons are unchanged.
  Rebirth shows the ankh and the scarab in the black before the eyes open. Clip: docs/v9_record/clip_skill_cast.mp4.
- **The Cast net is a real net in 3D** (9.19.0, owner: it was "literally like 2D over the screen, a flat net"; built
  by tools/bake_castnet.py into assets/fx/castnet_{cast,drag}_{back,front}.png; render.js draws it): a cone of
  hand-knotted diamond mesh with a lead line of weights, simulated once and baked as frames (made in advance). Thrown, it
  spins and blooms open on a slant; landed, it turns over into a bell and is drawn shut into a sack, the catch held inside
  it (drawn between the mesh behind and the mesh in front, struggling), then hauled back to the diver, shrinking and
  fading (g.castNet purse 0.6 s, haul 0.5 s). Dragnet's net is wider, with sky-blue glass floats among the leads. Rules
  learnt: a dense regular mesh made a machine's moire (fewer meshes, each knot a little off true); pursed, a net hangs as
  a sack (narrow at the line, full in the middle), never a cone.
- **Every skill opens with a burst** of bent water (a Heart's pulls in first and ripples the radar); its light holds and
  fades over 1.5 s; nothing abrupt. **The front is never a circle, the snow goes with it, and a Heart throws rays**
  (10.26.0, owner: the rings were "all the same and boring... not perfect rings? maybe rushes marine particles away?
  maybe does a shimmering ray effect?"; render_screen.js, render_water.js fronts): the light's front is painted
  drawn out one way and pressed in the other, more so as it travels, turning slowly, each family and each second
  wave with its own lean; the marine snow is carried out on the front and drifts back as it dies. **The top tiers' release is slow, one wave, and its power is in what it does to the eye** (10.27.0, owner:
  the releases were "a bit too quick and flashy"; a Mythical's "3 light ray bubbles that expand" were "cluttered
  and unnecessary"; "the effect feeling powerfulness should come from afterburns and overbrights like the screen can
  lose saturation"; main.js BURST, render_screen.js): a Legendary's wave takes 2.8 s to cross and a Mythical's 3.6 s
  (2.0 and 2.6 before), one wave each with no second and no glow left inside it, its water bending 1.6 and 2.1
  times as far as a lesser skill's, its light coming up over the first third. **Overbright**: as the light comes up
  the whole picture lifts for a moment, laid over itself as light, held low (never blinding). **Afterburn**: then
  a Legendary's colour drains out of the scene and it goes a little cold, and **a Mythical's floods**: the scene's
  colours driven up and the water deep blue, most round him, none at the screen's edges (10.28.0, owner: "make the
  water supersaturated and blue especially around the diver"), each coming back as the wave dies. **Its rays are a
  baked field of light** (owner's five pictures of light bursting through water; tools/bake_rays.py, assets/fx/rays_a
  and rays_b): hundreds of fine streaks of uneven length out of a soft heart, deep blue at their ends, two pictures
  laid over each other turning slowly opposite ways so the streaks cross and shimmer; the same strength at both
  tiers, a Mythical's only larger, the second picture faint so it is one burst (10.28.0). **Rays are never drawn as
  shapes**: wedges read as "rectangles", spears as "rods... unnatural", glints and embers as "little dots". **A Heart
  leaves him in a deep blue aura for three seconds** (render_skills.js; its embers, flung out and rising, are gone):
  a deep blue light in the water that hugs his shape, and nothing on it (10.27's hair-thin arcs were "literally
  electricity... not good"). **A light skill's beams and pulse are its opening only** (owner: Pharos's three
  turning beams were "quite annoying... other mythics and light skills should take note"; main_skills.js k3): gone
  by four and a half seconds, the steady light staying. Lesson: two ray pictures laid over each other double their
  hearts: a full-strength heart burnt out to white.
  Lessons: a front laid in wedges shows their seams as spokes; a finished picture turned and stretched
  shows its cut edges inside the screen (stretch it as it is painted); a glow that ends at strength is a ruled disc. Hearts throw the thing 200 m when it is on the radar; the Warden Heart works anywhere,
  washes the mark off and sends the thing 1,500 m away; Bloodmoon (test only) brings it to 750 m. Echo's reach is half the
  radar's tiers: 100 / 250 / 375 / 500 m. Durations, figures and each family's look are in docs/PLAN_SKILLS.md and
  docs/HISTORY.md (7.6.5-7.6.33, 7.12-7.13.3).

### Levels (levels.js; 8.1.0)
- **A new level is its own moment** (main.js levelMoment, ui.js levelUp): the world pauses and dims a little with the HUD
  still there, his level shows and its bar fills, the next level slides down from above and settles, then its pearls; a
  tap takes them. It waits for a quiet moment (in play, nothing open, not the tutorial). Pearls for a level arrive only
  there: 5 a level to 10 and 10 a level after, with 20 at level 5, 50 at 10 and 20, 100 at 30 and 40, 500 at 50.
- Experience comes from catches, photographs, quests, depth stars and sales (levels.js sellXp).

### Money, pearls and shops
- **Money is coins, and its mark is the coin** (10.10.0, owner: "we need a money symbol like the vfo gold coin we can
  make our money gold coins too instead of $"; "banknotes get wet underwater"): an old hand-struck coin, not quite round, of old worn gold with rust in
  patches, **the hatchetfish standing proud of its face in the coin's own gold, never dark** (10.26.0-10.26.2, owner: "the
  hatchetfish outline makes it look hollow": at a letter's size the dark struck-in fish was a hole in the coin; of
  the variants, the raised fish: "i like this coin design best, but the edges need to be less bright and the middle
  should be a bit brighter and it should kind of fuzz into the second coin"; tools/bake_money.py FACE, 'raised' the
  default, 'plain', 'stud' and the old 'fish' kept for comparison): the rim is held down and the face lifted toward
  its middle, and the tipped coin throws a soft shade on the one under it, its outline feathered there, **turned three-quarter so its thick milled edge shows** (10.15.0, owner: the dark face-on coin was "a bit too dim and head-on doesn't really look like a coin. I like Vampire's Fall Origins examples"; a coin is known by its edge), and on its face only the hatchetfish, struck in and dark (owner: "just a
  simple hatchetfish perhaps dark... should look rusty and old, no circle or line"; the first try was the chests' gold
  coin with its cartouche; baked by tools/bake_money.py into assets/ui/coin/money.png and money_stack.png) stands wherever "$" stood before a figure. **One place does it**:
  economy.js money() still writes "$5,000", and js/coinmark.js watches the page and, where a "$" comes before a
  figure in any words set there, drops it and puts the coin (`<i class="cn">`) after the figure, so a new screen needs nothing; real-money prices carry
  `class="no-coin"` and keep their "$". Words drawn on a canvas leave the "$" out in their own code (the HUD's sum,
  the tank room's tags, Margaret's slate). On the HUD the sum is written where the banknotes were and the coin mark drawn after it, and the pearl
  after its count (10.19.1, owner: yes to both; js/hud_plate.js, hud.js); every other picture of money is the stack
  (coins.js drawCash). In speech a sum
  is "5,000,000 coins". **The mark is two thick coins seen from above, one lying and one tipped up against it** (10.17.3, from the owner's
  picture of Vampire's Fall's coin mark; 10.15's one turned coin "just looks like an oval coin", and 10.17.1-2's coin
  standing over two lying "looks a bit like a can of something"); the tipped one rests half over the other's face, one
  small pile (10.17.5, owner: set corner to corner "the coins look too seperated"), in Vampire's Fall's yellow gold a little
  tarnished (10.17.6, owner: 10.17.5's amber "says orange for my phone... around the same color as Vampire's Fall
  Origins, if not slightly more tarnished"), dark in the hollow round the fish and pale only where the rim is rubbed;
  **gold is judged on a phone: a red over green above about 1.45 reads as orange**, and **a sum is
  the figure and then the mark** (10.17.4, owner: "Coin after number", as Vampire's Fall sets it; js/coinmark.js takes
  the "$" from before a figure and stands the coin after it), **never the word Coins beside them** (owner: "never say coins and then the coin symbol and
  then the number"): the bag's plate, the pearl store's offers and the journal's row carry no such word. Never Cash. **An item's worth is on its card**, the figure and the coin at
  the picture's lower right (what a shop pays, items.js sellValue); a shop's wells keep their price bottom right;
  locker slots stay clean.
- **Money and pearls are seen to move, and heard** (10.26.0, owner: "gaining or spending money should also have a
  sound, gaining money would animate a bunch of coins on screen going to the top left corner... same with pearls";
  js/moneyfx.js, called once a frame from main.js; audio.js coinClink, pearlTick, coinSpent, pearlSpent): **one place
  does it**, watching the profile's cash and pearls, so every sale, claim, chest, level and purchase has it with
  nothing to call. A gain throws 3 to 14 of the money's own coins (1 to 12 pearls) from where the finger last was to
  the counter (the screen's middle if there was no tap); **they hang where they began for about a second, rocking,
  then go gradually to the counter** (10.26.1, owner), each with a soft clink of old heavy coins (a pearl: one glassy
  tick), over the old coins' run played quietly; a spending drops a few away from the counter with two dull clinks.
  They land on the plate's belly, or in a room on that room's own money box. Nothing waits for them.
  `audio.sale()` does nothing now (its callers are left). `tools/tests/moneyclip.cjs` records it.
- **What the chests give and the Old One takes is a fossil** (10.10.0, owner: "fossil of a hatchetfish"; it was the
  old coin): a chip of pale bedded limestone with the loading screen's hatchetfish in it as a fossil (outline, skull
  and eye socket, spine, ribs, tail rays), baked (tools/bake_fossil.py, assets/ui/fossil/fossil.png); an uneven slab,
  so it is never taken for a round coin or a pearl. Still `P.gold` and picture kind 'gold' in the code; the coin's
  painter is kind 'coin'. Everything else about it is as the old coins were (chests.js coinsOf, 3 an exotic and 10 a
  legendary at the table, stacks of ten in the locker).
- **Pearls** are spent every day: daily gift (10, 100 at the week's end), legendary catches, Log quests, first depths,
  packs. **Prices** (8.11.0, owner: "the inflation with the pearls is a bit intense"): packs 200 for $0.99, 1,200 for
  $4.99, 3,000 for $9.99 (were 1,000 and 5,000); helmets exotic 250, legendary 1,000; pets 300, 500, 1,000; the scroll
  shelf rare 50, exotic 300, legendary 1,000, every scroll of a rarity the same (a pure family's no longer 1.6 times),
  sold back in a shop for a quarter (a mythical 500); a revive 50 to 150 by what is at stake; travel 10. The coin offers (pearls
  for cash) stay fixed in cash on purpose: tempting early, poor value deep down. The shop's tabs: Chests, Scrolls (a shelf of three on 12-hour clocks), Pets, Coins, Pearls; and Test while the
  game is in testing (purchases.js `TEST_STORE = true`; **false for the App Store build**, see docs/RELEASE.md).
- **Shops are places** (9.9.0, owner: "you buy from Margaret's Hut, you buy from Finn's Station, you buy from Dave's
  Haul... the people's profiles show on the corner"; the websites and their terminal housing are gone): Margaret's Hut
  at the round door of her pod under the boat (and he breathes from her pod's air while at its door: the shop is 30 m
  down and the first tank holds 20 s), Finn's Station at the Station's collar, Dave's Haul through his door talk. One
  shop screen in the kit (catalog.js Catalog; css #catalog.shopplace): no keeper's portrait (10.0.14, owner: "like vfo we dont hightlight the characters zoomed in the shop": as tall as
  the screen a face showed every too-clean feature; faces are seen only on the talk plate, small), the stock four wells across, the shop's name on its plate, the same four tabs in every shop (9.10.1, owner:
  For you, Gear with the cameras at its end, Nets, Supplies; For you never holds supplies; a kind a shop does not sell
  shows its tab empty; while a lesson's line is up the name plate steps aside for it; Dave buys is on his Sell
  side), the stock in sunken wells (every thing's name inside its own well at the top, in its rarity's colour, two lines
  for a long one, never cut short; the price at the foot; 9.9.2, owner), the chosen thing on the right (10.0.15-10.0.16, owner, after VFO: name in its rarity, kind, picture, then every figure it has
  as a row, the figure straight after its name and always bone, and what it gains or loses against what he has on in
  brackets after it, bright with a small rising sliver when better, dim grey with a falling one when worse (never red:
  a worse net is not danger; never green: that is Rare; a suit's depth is "Safe depth"), then what else it does (Warm, Quiet, Gives off light) and his own skills when selling, and
  its description quieter at the foot, in ordinary letters) with the red Buy, and Buy / Sell beside the money. A camera's film is
  **Space**, the count and one small frame of film in the row's bone (10.2.3, owner; it was "Holds 18 exposures"). **Gear is sold only in a shop's Sell tab;
  the bag only throws away** (its Throw away button); selling or throwing away asks first only for exotic and above and
  for chests. Scrolls are sold there too, for pearls (10.14.0; always asked first). The tutorial's buying lesson is at Margaret's Hut.
- **The shop's plates are fixed to its frame** (10.0.13, owner: "less things rectangles... look part of the design and
  intentional"; css/kit2.css): the shop's name is a signboard standing on the stock frame, on two lengths of the
  frame's own bar running up behind the tabs, each lashed with the frame's own rope; Buy, Sell and the money hang from
  the frame's bottom bar the same way. In the steel kit, a loose plate is joined to its frame by the frame's own
  bar and rope (the talk plate's family grows by its rim instead). Nothing floats beside a frame.
- **The kit** (9.9.0; docs/STYLE_GUIDE.md section 10): the owner's steel pieces baked by tools/bake_kit.py into
  assets/ui/kit (buttons, tabs, well, slot, money box, close, divider from his sheet, kept as cut pieces in
  tools/ui_src/kit; his frame's four corners, bar lengths and a rope lashing from owner_984_frame). Any element with
  the class kit-panel gets the frame painted behind it at its size by js/kitframe.js (bars tiled from uneven starts,
  ropes at uneven heights; kit-leg the legendary corner with coral). Plates are CSS border-images of the pieces.
  **The kit is on every screen** (9.20.0, the pass's step 2; css/kit2.css, loaded after olive.css): js/kitframe.js
  autoKit watches the page, so any `.kit-panel` gets its frame without the screen asking. The item card is laid out as
  VFO's (kc-card: name, rarity's kind, the picture in a well, figures, a divider, the description, the red button; its
  figures are the shop card's rows with the change against the worn piece in brackets, catalog.js figRow, so the
  Compare tab of 9.19 is gone, 10.0.17; a row with nothing to say is left out, as a tank's Speed when it costs none, and
  the divider runs from the frame's one side to the other, 10.0.18; the bag's two tabs stand on the frame's bottom bar and its cash plate on the
  stage's well on two lashed lengths of the frame's bar); the bag, settings, pause, confirm, the pearl store, the
  daily gift, revive, the chest card, the creator, the trap screen, the sub page (a full room, its close inside the
  frame), the aquarium (its lights the kit's tabs) and the Sell door are all the kit: wells, steel tabs (the one on is
  the red tab), plain grey buttons, the red "press me" for buying and selling, the money box, the forged close. The
  title's save lockers are warm grey steel (tools/grade_locker.py; the olive original in tools/ui_src).
- **Item names** (9.13.0, owner: "Platelegs of dawn", "northern greatsword": Vampire's Fall's pattern; js/item_names.js,
  applied by id after the build): a plain thing a player knows at once plus one word of character, and the kind of word
  says the rarity: common worn or plain (Old Fins, Rusty Tank), Rare a quality or material (Fine Drysuit, Waxed Bag),
  Unique a person or a place of this world (Hunter's Net, Western Satchel, Dave's Hoop), exotic something of the deep
  (Drowned Carapace, Hadal Lens), legendary "of" a short word or its own name (Mantle of Dusk, Eye of Ra; the Black Lung,
  Iron Lung, Forgotten Armour kept). Things stay plain nouns (Net, Scoop, Fins, Blades, Tank, Side Tanks, Satchel,
  Pouch, Lens); Carapace, Lungs, Mantle, Armour only at the top; never Wings for fins, jargon (seine) or history (canopic
  jar); a chest model's word names its tier (MODEL_V9), an exotic's word its expedition (Phantom the frogmen, Hadal the
  Trieste...), the exotic sets Drowned, Sunken, Pale, Silent. A material in a name must match the picture (a "Steel" net
  had a wooden pole). Every name fits the shop's well in two lines at 667 x 375 and none repeats
  (`node tools/tests/namefit.cjs 667 375`). **The painter reads `baseName`** (the name before 9.10): an exotic's era,
  paint and plate come from it (gear_art.js eraOf), the looks in designs.js from the first name. The owner's sheet:
  docs/v9_record/item_names_v9.pdf (tools/workbook/name_sheet.cjs). A shop is a room: the HUD is hidden under it.
- **Margaret's hut**: he trades at its door; "the inside is off limits" (story.js, 9.11.0; her first talk had made the
  whole hut off limits, which the shop at its door contradicted).
- **Traps**: wire pot, fish trap, deep trap; real time, the game open or closed; three set at a time.
- **Pets**: only from pearls, never items, never sold; fed once a day with a live catch; levels by points.
- **Chests**: as locker items, opened with their reveal; Siren's casket 15/80/5 (rare/exotic/legendary). **Fossils (the old coins until 10.10.0) are
  the pity system** (9.6.0, owner): every chest gives a few (chests.js coinsOf: one in a crate, one or two in an exotic
  chest, three to six in a legendary), spent on **the Old One's things laid on its stone table** in its cave, each
  observed where it lies (a tap or the hand over it: its card, its time, its price, 3 coins an exotic, 10 a legendary);
  exotic and up ask first (9.12.0, owner).
  (The old coin's face with its cartouche, 9.13.3, is gone since 10.10.0: docs/HISTORY.md.)
  The Old One is never a shop: its lure opens no list of wares (the 6.1.8 shop card is gone).

### Performance
- **The code's structure, and the tests that hold it (10.8.0, owner: "a highly intensive, structural overhaul of the
  game with tests to make sure it doesn't break anything"; "that comes down to structure").** Three things, and every
  change from now on goes through them.
  **The picture tests**: `?frozen` loads tools/tests/frozen.js, which holds the clock, the dice and every timer, so
  the game moves only when a test steps it, on one fixed sea; tools/tests/scenes.cjs is 41 named scenes (reef, shore,
  island, hut, slope, Academy, Station, wall, canyon, Dave's, the door, the plain, vents, brine, whale fall, cave,
  temple, tunnel, hall, trench, open water); `tools/tests/shotall.sh <port> <dir>` saves the world's canvas for each,
  and `python3 tools/tests/shotcmp.py <dirA> <dirB> [sheet.png]` compares two builds pixel for pixel. **Before a
  change of structure, shoot the old build (a git worktree served on another port); after it, shoot the new one: every
  scene must read "same"** (the tunnel's and hall's fires read "near": they differ between two runs of one build). A
  change that is meant to be seen shows as the scenes that differ, with a sheet to look at. A new scene goes at the
  list's end (a scene's number is its dice). Limits: it compares the world's canvas only (not the HUD, not the page's
  panels, not the canvas's own slide: a broken CSS transform does not show), and its fish are four set beside him
  (main.js frozenFish), not the sea's own.
  **The renderer is stages in files**: `Renderer.render` (js/render.js, 927 lines; it was 5,400) runs eleven named
  stages in order (frameSetup, drawBackdrop, drawSeaLife, drawMarks, drawVessels, drawDiver, drawWater, drawLight,
  drawAfterDark, drawSkills, drawScreen); what one stage makes and a later one needs is carried on `F`. The stages
  and their helpers live in js/render_sky.js, render_far.js, render_floor.js, render_life.js, render_places.js,
  render_water.js, render_craft.js, render_light.js, render_skills.js, render_screen.js, each an object of methods put
  back on the Renderer at render.js's foot (so `this.drawFar(...)` is as it was). js/main.js (2,100 lines; it was
  4,280) keeps the game's state, input and frame loop; `update` is stages too (js/main_update.js: updateBegin,
  updatePlay with its seven play stages, updateDying, updateMood, updateLife), and skills in play, the tutorial, the
  story's hooks and trade are js/main_skills.js, main_tutor.js, main_story.js, main_trade.js. The tools that did it
  are kept (tools/split_render.cjs cuts a long function into stages, tools/move_methods.cjs and
  tools/move_functions.cjs move them to a file and work out every import; they need acorn, acorn-walk and
  eslint-scope: `NODE_MODULES=<dir>/node_modules`). **A new piece of drawing goes in the file of its stage, never back
  into one long function.** A file that a stage file imports from render.js or main.js is named in the export list at
  that file's foot.
  **Places, by construction**: js/view.js is the one place a layer's spot on the screen is worked out: `layerView(cam,
  ppm, W, H, pace)` gives a layer at its own pace one whole-pixel offset, its range in view and its share of the
  picture's slide; `alongWorld(cam, ppm, W, step, fn)` walks a line of the world (the surface, the floor) at places of
  the world's own. The reef's four layers, the tunnel's heaps, the far seabed, far kelp, far animals and far lights,
  and the sea surface's three drawings go through it. `node tools/tests/places.cjs` counts, per file, direct reads of
  the camera and walks of the screen's columns, against tools/tests/places.json: **the count may only fall** (it
  fails if a file's count rises; `save` after lowering it). At 10.18.1: 183 reads and 9 walks (223 at 10.8.0, 244 before): a place on the screen is `viewX` / `viewY` and the
  view's edges `viewLeft`, `viewRight`, `viewTop`, `viewBottom` (js/view.js; tools/view_codemod.cjs moved 40 by the syntax tree).
- **The rule of places (10.7.0, owner: "we need to make the game structured so that these things don't keep
  happening"; "the more things we calculate based off of camera positions... the less resistant").** The world is
  made of things that each have a place and a size of their own, and the view only slides over them. **Nothing may
  ask where the view is to decide what it looks like.** The fault has five forms, and every new piece of drawing is
  checked against them: (1) *sampled at the screen*: a loop over the screen's columns or rows that reads the world
  (sample at places in the world instead, every so many metres); (2) *a fraction of a pixel that follows the view*: a
  layer at its own pace takes one whole-pixel offset for the whole layer, and a small hard thing's place may change
  by fractions only with its own motion, never with the view's; (3) *pinned to the screen*: a place worked out from
  the view's edges or the canvas's size, or particles wrapped at the screen's edge where it can be seen; (4) *made
  again from a different start*: a kept picture whose contents depend on where the view was when it was made (count
  from the world, never from the picture's corner); (5) *stepped*: a thing that changes fewer than about 24 times a
  second, appears at full strength, or is picked by its order among what is in view (ease it, fade it in and out,
  key it by a number of its own). The sweeps that found these are docs/AUDIT_10_6.md and docs/SWEEP_10_7.md.
- **No animal is painted on the phone** (10.7.0, owner: "baking the animals, yes, go ahead"; tools/bake_animals.cjs,
  tools/bake_seq.cjs, assets/seq, js/a3d.js model): all 572 painted kinds have their picture, relief and heights in
  files (469 with one picture, 103 posed), fetched the first time a kind is wanted and let go with its body when
  another kind takes its place (up to 64 kinds and about 150 MB of pictures are held, the least lately used going
  first, 10.7.1: at 28 a reef's kinds were thrown away and built again all the time). While a kind's files are on their way it is not there yet (`hold`);
  kinds are asked for before they come into view. **Re-run the bake after changing a painter** (`node
  tools/bake_animals.cjs [ids]`, or bake_seq.cjs for a posed one), with the game served. A page's still picture is
  still painted when asked for. `?nobake` paints everything as before. In the profile the painting is gone.
- **One pose melts into the next** (10.7.0, owner: animations "literally look like 6 FPS or 10 FPS"; a3d.js seqFrame,
  frameAdd, frameBlit): a posed animal (turtles, jellies, octopus, squid, crabs: 6 to 10 poses a second, 3 to 5 at
  rest) is drawn as the pose it is in and the one it is going to, laid over each other by how far between them its
  clock is. Clip, steps above and melted below: docs/v9_record/v10/clip_poses_10_7_0.mp4.
  Thin fast parts show a faint double where two poses differ most: those kinds are to get more poses.
- **Reading the profile** (10.7.1; docs/SWEEP_10_7.md): `PROFILE=callers node tools/tests/pass.cjs ...` charges the
  browser's own calls to the game's function that made them, but the browser draws late, so a cost often lands on the
  call after its cause: switch things off one at a time to find it. The test browser draws with the processor and a
  phone with its graphics chip, so the profile ranks the code's own work well and the weight of laying pictures down
  badly. The far kelp's bend is 24 leaned bands a layer (it was 330 two-pixel strips: render.js drawKelpBackdrop).
- **Why things shimmer, and the rule** (10.4.1, owner: "a specific issue... related to camera positions and calculations
  and rounding which pixel glitches things... try to find everywhere in the game this is an issue"): on a phone the
  world canvas is 0.85 of a point across (717 px over an 844-point screen: three or more of the phone's pixels to one
  of the picture's), and the view's place is never a whole pixel, so anything hard-edged that is set down at a
  fraction of a pixel is redrawn a little differently every frame as the view drifts. **Words drawn in the world are
  always on whole pixels** (render.js patches the world canvas's fillText and strokeText: upright words only; a sign
  painted on a hull turns with it). (The trials `?camsnap`, `?sharp`, `?nosnap` and `?noblend` are gone since 10.8.0: the view is always on whole pixels and poses always melt.) Never snap one thing and not the rest (7.34.1: the barge alone on whole pixels
  jumped against the sea).
- **The view is on whole pixels and its zoom holds still** (10.5.0, owner: "the pixel glitches remain and are very
  obvious... coral zoom in and out shift left and right as if its rendered"; render.js updateCamera, camF): the view's
  true place is eased as before and kept apart; what everything draws from is that place rounded to the world canvas's
  pixels (not while the zoom is changing). The swimming view is 19 m above about 80 m and 22 m
  below, changed once and eased (it widened gradually from 40 to 120 m, rescaling every picture every frame of a
  dive). **Nothing may be sized or sampled from where it is on the screen**: the reef's foreground pieces were scaled
  by the room over them on screen and its ground line sampled every 16 screen px, so both changed as the view moved
  (js/reef.js: one size per piece for good, the line sampled at fixed places of its own layer). Measured on the slow
  swim past the hut: 1.26 before, 0.95 now. **The part of a pixel the rounding leaves is given back by sliding the
  canvas element itself** (10.5.2, owner: "still micro jittery... moving not in FPS 60... calculated by pixels"; a
  CSS transform, the canvas shown 3 px larger so no edge shows): on whole pixels alone the world moved a canvas pixel
  at a time, three or more of the phone's, in visible steps. **The reef's foreground is a place** (10.5.2, owner: "the
  bottom should stay there... based off of the bottom of your screen... the parallax looks wrong"; js/reef.js NEAR_D): a
  bank 0.35 m under the floor's line at its own spot in its own layer, passing at 1.5 times the world's pace both ways
  (it had been held a tenth up from the screen's foot and took its line from the floor behind each screen column).
  **The surface's bright line is sampled in the world** (every quarter metre; it was every 12 px of the screen and
  crawled) and thins away over the last half metre of depth at a shore (it stopped dead at 15 cm: a darker block of
  sea with an upright edge by the beach). **A zoom is the finished picture enlarged** (10.5.3, owner: "for zooms and
  unzooms it still jitters"; render.js drawV, zoomCss): through a zoom the world is drawn at one width (the wider of
  its two ends) and the compositor enlarges it; it is drawn at its own width again when the view arrives. `cam.w` and
  `cam.h` are what is seen. What is laid out on the screen and not in the world (the sky) is laid out for the part
  seen (drawSkyCached). **A layer that passes at its own pace** (the reef's foreground) takes one whole-pixel offset
  for the whole layer, is painted on its own canvas, and is laid on the scene moved by the fraction its pace leaves
  (`cam.rx`, `cam.ry`): pieces rounded one by one jittered a pixel against each other. **What matters is loaded before
  it is seen** (owner: "if something takes time to load and it's important or needs to look good, give it time. a full
  black screen is better than a half one or visible loading"): the home reef's pictures behind the loading screen
  (reef.js preload), the other waters' straight after.
- **The reef has four depths** (10.6.0, owner: "all coral seem to be a perfect distance away from main seabed... allow
  2.5d dynamics like the player going behind things... parts that go beyond the real floor"; js/reef.js drawLayer,
  BACK, FRONT): a back stand a little behind the play (0.88 of the world's pace, hazier, smaller, drawn before the
  floor so its feet are behind the floor's line), the pieces on the floor (each sunk a different depth), a front row
  of small tufts (1.2, in shade, drawn after him: **he swims behind them**; none is tall enough to lose him), and the
  foreground bank (1.5, now close under the floor's line, now well below it; it still opens round him). Every layer
  stands in clumps with bare stretches between, every piece its own size. This replaces 7.33.0's "the foreground
  never hides him" for the small front tufts only.
- **What the profile and the audit of 10.6.0 found** (`PROFILE=1 node tools/tests/pass.cjs ...` runs a batch under
  Chrome's profiler with the processor slowed four times; docs/AUDIT_10_6.md is the full list). Fixed: phones fell
  to 30 frames a second at 14 ms of work and came back only after 8 s under 9 ms, and the title always ran at 30
  (main.js phoneCap, noteWork: it holds 60 until the work no longer fits a frame; `?fps` says "held at 30"); the
  seabed's picture was painted again every 3 m sideways and 1.5 m up or down, and drawn a fraction of a pixel off its
  own size (drawFloorCached: wider margins, whole-pixel corners); its outline and beds were counted from the picture's
  edge, so they changed with every new picture; the sky was painted every other frame; the boat and barge were
  repainted through a zoom. (The deep floor's lit edge gives litAt metres where it reads the screen, so it has never
  answered a lamp; made right in 10.6.0 it drew a beaded white line along the floor under every lamp, and was put
  back in 10.6.2: the owner's call.) **Not fixed, and the biggest stutter left: each kind of animal's picture is painted in the
  browser the first time it is wanted** (a3d_paint.js; 364 kinds live in the first 70 m and 28 are held at once).
  The kinds nearest him are now made in the first moments of play and while he is out of the water (main.js
  nearKinds, a3d.js prewarm); the cure is the pictures baked to files (assets/seq already does it for 61 kinds).
- Phones always run lite mode (no rim light, no film grain); Battery saver caps at 30 fps. **The light is drawn on the
  graphics chip** (9.14.0, owner: "making the lighting, on the GPU"; docs/PLAN_GPU_LIGHT.md; js/gl_light.js): a small
  WebGL painter speaks the few 2D canvas operations the light map uses (gradients, arcs, wedges, rectangles, the
  surface polygon, one picture), so render.js buildLightmap is unchanged and every light keeps its shape; at the world
  canvas's full size, gathered in a half-float buffer, written out with a dither under one 8-bit step (faded out at
  black), then multiplied over the world as before. In its first seconds of play the phone times the GPU light against
  the 2D one in turns and keeps the GPU light unless it is more than 10 % slower (renderer.lightTrialFeed; `?fps` shows
  "light gpu" or "light 2d"); `?light2d` forces the old one, which is also the fallback without WebGL (half the canvas's
  size since 9.13.8, when a quarter showed as boxes and stepped lines). tools/tests/lightcmp.cjs draws the same frame
  both ways for eight kinds of light: they differ by under one level in 255 on average. The world canvas itself is
  about 0.85 of the CSS size (the next sharpness step).
  Image caches are bounded. Nothing behind a panel is drawn at a lower rate; paused, the still world is held. The owner
  has said lag is not the concern for now (7.27.0); `?fps` shows where a frame's time goes.

### The story: Origins (8.2.0; docs/ORIGINS_SCRIPT.md, docs/ORIGINS_VOICE.md)
- **Version 10's Origins** (10.0.0, owner; docs/V10_ANSWERS.md; the words are js/story_script.js, the only script:
  the 8.2 script is in docs/history and `?story2` is gone): 48 steps, written in plain conversational American, "explain
  before you allude". **Nobody leaves this sea**: boats sail in by accident and none sail out; the way out is past the
  island's beach to the Second Sea, which is named and never described (Part 2). It opens **shipwrecked on the beach**
  (main.js beachStart, beachOpen, beachTick; SCENES.beach, beachAfter): he lies washed up at the island's western
  waterline, Margaret sits on the sand above him in her dive suit, he gets up as she talks, she gives him the net and
  the first lesson is opening the bag and putting it on; then the tutorial as before (tests skip it under `?noshell`
  unless `&beach`; `node tools/tests/beach.cjs W H out` plays it by taps). **He gets up in poses and walks** (10.5.0, owner:
  "no readying animation where he crawls up", "no walking animation for the beach"; earl_draw.js risePose, RISE): prone
  to the sand's slope, pushed up on straight arms, a knee drawn under, up on one knee with a hand on the other, standing,
  over 3.4 s; ashore his stride is the walk's own count as on deck (it was never handed over, so he slid). The
  opening's black is up before the game is shown (ui.js openingHold: the bright beach flashed first). **Out of the water everybody
  wears soft dive bootees** (10.5.1, owner: the "green boots... dont seem to fit", the same on Margaret; "bootees for
  him and everyone, just varied"; earl_draw.js): a foot's own shape in the dark of that person's suit, the cuff's
  height, its trim and a strap or a zip taken from the suit's own colours, so no two people's match; the olive deck
  boots (a box for a shaft, one pair for all) are gone, on deck and in the cabin too. Margaret teaches "wakeling" once, plainly,
  after Ossie dies; June is a retired one and it runs in families; Kade wants out of this sea and needs a wakeling;
  only Parker calls him Victor in speech, and the name tab reads "Victor Kade" (owner, 30 December: kept). Dave wants a live hatchetfish for bait (o_bait); the Listeners are deciphering a voice
  on the radio (o_sounds, o_voice, o_answer). Selling the word pays $5,000,000; Margaret's old way costs $100,000 or the
  three stones. A step that finishes where it happens plays its `outro` there (his thought, saying where to go next).
  **There is no narration** (10.0.28, owner: "all narration has to go"): nothing describes what the screen shows.
  The few lines left (14) are a sound or a thing handed over that the scene cannot show, a few words in Alegreya's
  italic between stars, a little dimmer, as in Vampire's Fall ("*A new mark on your chart.*"): never where or how
  (owner: "to the east, up on the water, that's extra text"; the Log has the details). His thoughts stay. `node tools/tests/storywalk.cjs` walks every step on three paths; talkfit measures every line.
- **Two locks: the word and the stone** (10.0.4, owner: "Margaret is the only one that knows the word"; the Old One
  "is trained to listen for the word, and that's it... not a human being with moral compasses"): the word works for
  anybody who says it right; the Old One is an anglerfish that sees outlines, judges nobody, hears the word and
  points. Only Margaret knows the word, and Kade never knew who kept it until his crew watched her door. **The
  hearstone is dead in any hand but a wakeling's**: that is what Kade needs one for, and why he let the diver work.
  June has no part in the word (10.0.0 had Kade make her say it). On the "Kade sent me." path Margaret says it in
  the cage, Kade's men say it to the Old One, and they bring the dead stone to his cage and put it in his cuffed
  hands: "It hums." (SCENES.betrayed, betrayedStone; origins.js `st.betStone`). June and Finn are the same age, young.
- **The blockade** (10.0.0, owner; js/blockade.js, tools/tests/blockade.cjs): on o_blocked, west of the Station
  (origins.js BLOCK_X), Kade is among ten of his crew, each in different real gear, with his seven boats lit round
  them, wherever the diver meets the line (owner, 10.0.6: "make them teleport wherever the player is"). **Nobody
  stands in a ring** (10.0.6, owner: "less perfect than a circle... swimming around... more workers... hauling up a
  rope... always doing something so it looks natural. It doesn't look like it's just part of the story"): four are
  round Kade having it out, one hangs back, two talk apart, one works at a boat's hatch, one swims a watch round the
  boats, one goes between Kade and the work; beside them eight more haul a hemp line up from the dark under a boat,
  hand over hand, heaving together (SPOT, WATCH, ERRAND, drawBlockade; origins.js person `n.haul`). **The same care
  goes to every important scene of the story**: people there are busy at something, never posed for the player. Within 36 m the world holds and the view leaves him for the ring
  (`g.camPan.free`: a story view that may go any distance; render.js); he overhears them, the view comes back to him
  ("..."), Kade has turned; a short talk ends on "Get him." and six of them come, fast at first and then at nine tenths
  of the best pace he has shown: caught, it fades and he is thrown back east of the line; 125 m clear, he has got away.
  Either way `story.blockSeen` is set and the step ends. Afterwards, coming within 13 m of the line starts the chase
  again without a word. The two guards and "Not past us." of 9.15 are gone.
- **The Old One never speaks and never writes** (10.0.0, owner; origins.js caveGood, render.js `g.oldAct`): in its
  scene the view goes to its face in the rock; its eye brightens on him, one plate reads "*unintelligible*", its lure
  lifts, swings east and goes still, his thought says what that means, its eye closes and the chart takes its mark.
  The hieroglyph lines of 9.12.1 are no longer used in the story.
- **Finn's death is seen** (10.0.0, owner; origins.js `g.finnFall`): at the lip after him, the view drops over the edge
  to a small lamp falling into the trench, turning over; something crosses it and there is no lamp. **A crewman leaves
  the Listener's tent** as he comes up the beach for the door (npc `crewT`, `walkTo`). **The temple is the one safe
  place** (templeTick): inside the tunnel the thing loses him and after 8 s the mark washes off; the first time in the
  hall two plates say so (SCENES.templeEnter, `profile.templeSeen`).
- **"Origins" as first built** (8.2.0) replaced "Margaret's Lost Friend" after the tutorial: two endings, about
  17-20 hours with the grind between. The words are js/story.js (STORY, SCENES, PEOPLE), written to the voice rules in
  docs/ORIGINS_VOICE.md (real spoken sentences, coherent first, figures for money and depths, no jargon, a
  ten-year-old can follow it; "he died", never "taken"). The world's own names: the Hunters, the Academy, the
  Listeners, the Station crew, wakelings, the hearstone.
- **The diver answers** in the story, shortly: one or two replies on the talk plate's own buttons ("...", "*say
  nothing*"); a reply that matters is kept on `profile.story` (this is the one exception to "Earl never speaks").
- **People are in the water** (js/origins.js): Margaret's hut in the kelp at 30 m, Ossie's barge, Finn on the Station's
  landing, Kade in the Station, Pryce on the Academy's deck (170 m, the shelf under the Shoals), the crab at 900 m, Dave
  at his Haul, June and the Listener's tent on the island. Who he is wanted by is shown as "No sign hangs over
  anybody" below says; the interact button talks. The Log names who to speak to and where. Places are found by floor depth
  (origins.js placesOf), so build anything that must be level on its own deck, never per-x on the slope.
- **Divers beside him** (origins.js npc, npcStep): his own body in real items, following a little late, making room.
  Set pieces run from a step's `event` in originsTick (Ossie's dive, the squid fights with the borrowed gun, counting in
  the dark, Finn at the lip, the ambush, the cave, the cage). Steps never wait on luck.
- **The tunnel chain** (9.15.0, owner; docs/PLAN_TUNNEL.md; story.js o_blocked to o_push, origins.js blockade): between
  holding the Haul and the trench's mouth. Dave sends him to the mouth; Kade's guards (Ellis speaks) hold the water west
  of the Station (origins.js BLOCK_X 3509, two crew at his depth, "Not past us.") until he is through the doorway;
  Margaret sells the old way for $300,000 or three carved stones from the old reef wall (70, 95, 118 m; a remembered
  choice, `wayHow`); the doorway in the seamount's east wall below the Haul (about 1,250 m) throws him back; Pryce
  reads the photograph (its guardian's leave); Margaret says it won't work; Kade refuses and threatens the old man; the
  old Listener will not say (pressing him is the red reply); Dave comes in his sub: "No permission needed. You just push
  harder."; three pushes and he is through, coming out at the temple under the trench's mouth (about 1,560 m). **The
  carved stones** (9.15.1; tools/bake_stones.py, assets/temple/stone0-2.png and `_held`, temple.js drawStones): broken
  limestone blocks about half a metre across with a few signs incised in columns (the game's own hieroglyphs, chosen for
  their meaning), each on a ledge of rock off the steep reef wall (the crab's ledge, its root faded into the wall; the wall
  is a metre down for under a metre across there, so nothing small can lie on it). Within 2.4 m the world holds, the
  view comes in on it and the stone is held up whole, "Carved stone, 1 of 3". **The doorway** (9.15.2;
  tools/bake_door.py, assets/temple/door.png, temple.js drawDoor and drawDoorLiving): the east wall below the Haul is
  sheer (50 m down a metre), so the door is cut in a buttress of columnar basalt standing out of it, its face to the
  viewer: dressed jambs with signs incised (protection, the cobra, the eye; the road, walking, the night), a torus and a
  fluted cavetto cornice with the winged sun and its two cobras, the opening dark. Across it a net of living light,
  drawn after the dark: uneven knots that are pinpricks, mostly dark, winking, runs of light travelling down the
  threads, threads seen only near a lit knot, one sign at a time rising in it; its light shows the carving. Swimming
  into the mouth (the stick left) the net holds him at a line that gives 0.7 m as it draws in round him, knots behind
  his body hidden (he is in front of it), then throws him back in a ripple; whatever the step (never locked, only
  closed). The third push on Dave's word tears it: every knot flares and goes off as a sliver over 1.5 s, the threads
  snapping back; no level-up shows during it. Open, swimming in fades him through to the temple's water at the west
  wall's face, 1,560 m. The door's code runs before originsTick's step check, so it works on a step not yet taken.
  **The tunnel** (9.15.3; 9.16.0, owner: it was "just a rectangle, it's just slanted, the rock around it is just a flat
  texture... the things above the light is just a black shadow"; "the best work you can try"; js/tunnel.js,
  tools/bake_tunnel.py, assets/temple/tunnel.webp and tunnel.json): the ground is one height a metre and holds no roof,
  so the passage is laid inside the seamount's rock under the Haul (from 14 m in from the cliff, 110 m west), and the
  world draws as always round it; in a room in the rock a dark fill goes down first, so the world's ground never shows.
  It is a cutaway of a rock-cut tomb passage (the Valley of the Kings' plan): stairs down from the door, a sloping
  gallery with two air pockets, a doorway, a tall chamber (its pocket, two stands), a stretch where the roof fell and he
  squeezes under it past the blocks, a well shaft 11 m deep with a lamp in a niche, a lower corridor. The bake writes
  its shape (floor and roof every 0.25 m, the fires, the stands) to tunnel.json; the game reads it, so the picture and
  the swimming agree. While g.tunnel is set he is held inside it (player.js tunnelHold in place of the ground), and a
  step he cannot clear by half a metre (a lintel, the shaft's walls) stops him as a wall. Its walls are plastered and
  carved, the plaster fallen away in a few ragged scars low down and round the fall; the seamount's rock round it in
  section as beds (tools/egypt_relief.py rock_beds), fading into the dark. The reef's near bank and the deep dangers are
  off inside. The open doorway fades him in at its east end; its west end into the hall, its east end back out at the
  door. A death, the sub or the boat ends it. The door, the tunnel, the hall and the gateway run in their own
  origins.js templeTick, every frame, story or no story (they had stopped once the story's steps ran out). **Sunken Sand** (9.15.4;
  tools/bake_sunken.py: hall.webp, column.png, facade.webp, facade_pts.json; tunnel.js HALL, drawFacade): the tunnel's
  west end opens into the inner hall, a room of the same kind behind the west wall at 1,560 m (34 m, 12 m high, two
  domes with old fires, the far wall in great sunk relief, two papyrus columns and three Osiris colossi as pillars, the
  red mist low in its middle, seen only where light falls); in it the view is a room's camera, level with its middle and
  a third wider, following him. Its great doorway at the west end fades him out in front of the temple's face, seen face
  on in the open water 15 m out from the wall (as the doorway below the Haul): a pylon of two battered towers with their
  great figures and signs, the gateway with its winged sun, on a broken terrace in the cliff's columnar rock, four Osiris
  colossi standing before it (the plan's seated Abu Simbel figures are not modelled; see docs/HISTORY.md). The
  guardian's living light lies in its carving (pinpricks winking, a slow run up the towers, after the dark) and lights
  the stone faintly, so the temple shows in the dark. At the gateway the hand takes him in (main.js, as at the hut's
  door; a push toward the wall caught divers swimming past). The tunnel chain is built. **Its stone and light** (9.16.0, owner: the cool blue-grey "looks cool... less cozy"; the
  gold of 9.15.5 is gone; "weird shadows above the lights", "this weird rainbow color towards the edges... greenish",
  "your textures look kind of flat", the carvings "not just an outline on the wall... a bit more faded... a bit of
  color"): cool pale limestone everywhere (tools/egypt_relief.py STONE), a faint blue water tint baked in (never green:
  warm light on a green tint made olive), lit by the fires as warm pools whose fill fades to near white, and a faint
  cold light along the way so the shape never goes black. The figures are raised relief after the painted reliefs of
  Seti I's temple at Abydos (egypt_relief.py Carver): the font draws many figures as line art, so each is filled into a
  solid body, rounded at its edge and domed, its own lines kept as fine carved detail, with flat fields of faded paint
  (red ochre, Egyptian blue, yellow, white, green) lost in patches. The temple is built of dressed blocks (courses, worn
  joints, a shade to each); the hall is in section with rock round it (hall.json); the pockets and domes are lit from
  inside with a smudge of soot and a carved rim, never a black hood. The stands, the columns and the front are seen
  through the same tint (they had stood out new and white). The temple's fires burn under water: its fires never go
  out. The Osiris statues stand sunk past their baked sand drift. The doorway below the Haul keeps only the guardian's
  blue. **Later the owner may ask for his reference images to be followed, or for pictures he makes with a generator
  (wall panels of scenes, the colossi) to be cut, fitted and baked in** ("I'll ask my generator to do that later"). **The painted walls**
  (9.17.0, owner; docs/v9_record/mural_pack, mural_back; tools/mural): eight walls painted by the owner with ChatGPT from
  layout mock-ups, finished alike by tools/mural/age.py (the game's own hieroglyphs written into the empty text columns,
  found by tools/mural/columns.py; ChatGPT's mottled plaster calmed; the paint faded and rubbed thin unevenly, dirt and damp
  rising from the floor, a few faint angular cracks, mould specks in a few patches; the water's cool tint) into
  assets/temple/murals, hung by tunnel.js drawMural floor to roof and following the floor's slope: the procession, the sun
  boat and the fields along the gallery and again in the lower corridor, Anubis leading the king to Osiris in the chamber,
  the weighing of the heart and the winged goddess in the hall, the god and the king on the front's two towers (the
  colossi moved to the gate and the terrace's ends so the paintings show; the guardian's blue only on bare stone).
  **Never draw holes in a painting** (owner: drawn losses "doesn't look realistic enough", then "it looks pasted on
  top"): the wall ages by fading, rubbing, grime and cracks, its painting unbroken. The temple has eight paintings and no more
  (owner, 9 December: "We don't need those last walls... make it only 8"); the two sea walls' packs stay in
  docs/v9_record/mural_pack (09, 10) unused. **A room, not a diagram** (9.17.1, owner: "too geometric... doesnt
  look very realistic"; "try really hard to improve it"): the light lies in pools round the fires (a stand's wide fill had
  reached 16 m and the pools ran into one wash; the cold fill is down to a faint 0.2) so the walls fall away into the dark
  between them; silt banked 0.3-1 m along every floor but the stairs, the shaft and the fall
  (tools/bake_temple_dressing.py drift, tiled along the floor's slope), and things lying in it, bedded: storage jars (an
  amphora's turned profile, one standing, one lying with its neck snapped), a fallen block with a strip of the frieze,
  broken pottery; low heaps of rubble out of focus in the foreground, passing a third faster than the wall, never over
  him (a lip of rock hanging from above read as black smoke and is out); and each painting's plaster breaks off raggedly
  into the rock at its sides and top, standing proud of it. **Its outline is worn, never ruled** (9.17.3, owner: "the
  rock beside it is just cut out... kind of blocky"; bake_tunnel.py, bake_sunken.py): the passage's and the hall's edges
  wander, their corners rounded and bitten, the roof most; the rock round them fades out raggedly; its beds roll,
  vary in thickness and tone and break along many fractures (egypt_relief.py rock_beds).
- **The endings** (8.6.0, owner): every path ends in the cage at 666 m, under the flood Kade's people hang over it.
  *Refuse* at the ambush and Ellis lets him go ("He said to let you go"); Margaret gives the real word; the Old One, in
  its cave, alone and quiet, says the stone is not kept there: it hangs under the old buoy nobody ties to, at the
  surface over the cage's water. He takes it, a few seconds of nothing, "It hums.", a noise, the view turns to Kade's
  six boats and twelve divers closing from both sides; Kade climbs out onto his boat and speaks; the ring closes; dark;
  he wakes in the cage, Kade speaks through the bars and leaves, and the flood's light brings the thing. *Sell* and the
  word does nothing: Kade sends him back to Margaret, where a lie or a plain question gets the real word (then the same
  cave, buoy and fleet, with Kade collecting what he paid for), and "Kade sent me." (the red reply) gets her taken:
  the cage with both of them, her word, her cage let go, and he is put in another. Both end on the island's radio and
  the card for part 2, "The Hunt for Kade". Nothing important happens in the cave.
- **The fleet at the old buoy is a crew at work** (10.0.10, after the owner's word on the blockade; origins.js
  FLEET_CREW): the twelve no longer close in a ring from nowhere. Each leaves his own boat when he is ready, to an
  uneven place round the diver; two hang on No. 7's skids under Kade; two bring a knotted hemp net in from below
  and draw it up under him as the others close (the capture is the net, not a ring); two stay back by the boats.
  The view during Kade's talk is a little wider and lower, so the crew under him are in the picture. At the ambush (10.0.11) one of Ellis's two swims on past the diver and waits behind him: the way back is shut, and they are not a row facing him.
- **Important scenes bring their own light** (8.6.0, owner): the flood over the cage (origins_art.js floodArt: four
  lamp heads on a tube frame on the cage's chain) and the fights' hand floods. **A story beam is his lamp's beam**
  (8.7.0, owner: "clearly different wedges of light... I like the light a lot better from the flashlight or the sub"):
  it goes through the light map and the water's haze by the same routines (origins.js `beam`, render.js cone and
  coneHaze), with four to six times the layers, because a wide long beam shows the ten fan edges a narrow lamp hides.
  Never draw a beam as shapes on the picture. At the surface by day nothing is lit.
- **A scene is eased into, never snapped** (10.2.1, owner: a cutscene "immediately jumps to brightness... make it
  gradual... gradual slow down, oxygen pauses and everything, dangerous fish swims away etc including the thing"):
  when a talk or a story scene takes the sea, the animals slow to stillness over about 1.4 s (main.js `g.holdK`), and
  in that time whatever hunts breaks off and leaves (`g.sceneWard` in hunters.js and squids.js) and the thing draws
  away (entity goAway); his air stops at once. Letting go takes 0.6 s. The tutorial's one frozen lesson stays instant.
  The story's lamps never arrive all at once: when their sum rises it is let up over about two seconds (render.js
  elSeen).
- The story may turn the view (`g.camPan`, eased), put the screen to black and back (`A.fade`), and hold a level-up
  until its set piece is over (`g.storyScene`, `g.fight`, `g.fading`).
- **Check modules as modules** (`node --input-type=module --check < file.js`), never `node --check file.js`: on a .js file it passes module
  syntax errors silently here (a leftover line stopped the game loading and four checks had said nothing).
- **The hearstone is a fish's ear stone, grown huge** (8.6.1, the owner's photograph of two otoliths on a palm;
  origins_art.js stoneArt): porcelain white, a long leaf with knobs and a notch at its upper end, lobes down one side,
  growth rings and one long groove, hung by a turn of tarred cord. It is held up as itself when he takes it (ui.js found
  `paint: 'stone'`). It is never his to keep: Kade has it within the minute. (Two tries before the photograph, a net
  bag round a pebble, read as a paper lantern.)
- **The Old One's cave has its hoard** (8.6.1; origins_art.js hoardArt): a hanging mass of basalt columns with broken
  ends, and the things off the dead strung from it on cords (helmets, boots, a lamp, a float, a logbook), each turning a
  little; deep behind, the one pinprick of its lure. The Old One itself is not drawn there.
- **The crab's house** (8.6.1; helmets.js `h_crab`, exotic, 300 health, never sold): when the story is over the crab on
  its ledge gives him its helmet when he comes to it (main.js, `crabGave`); worn, its eyes come up behind the bonnet.
- **People's places are pencilled on his chart, and the map opens with the story** (10.1.0, owner: "yes chart
  marks"; main.js PEOPLE_MARKS, noteMark, chart.js pencil): the first time the story sends him to a place (Ossie's
  barge, the Academy, June, Dave's Haul, the cage, the Old One) it is written on the chart for good: a pencil cross,
  its name out on clear paper in the game's own small capitals, leaning, in pencil grey laid three times a hair apart
  (10.3.1, owner: the stroke-built handwriting "looks generic font... make it the same font as the game font"; ui.js
  HAND keeps its fuller alphabet for notes), close beside its cross with no line between (10.3.2, owner: the line
  "looks a bit out of place... just the name"); the
  chart wears its "!" until opened. Each name's place is set by hand so none meet; the Station and the hut have
  their pins already. Water he may not yet enter (js/westline.js) is bare paper: the engraving thins out toward it
  over a wandering edge, never a ruled line.
- **Kade's crew wear the Station's banded helmet** (10.2.0, owner: "i agree go ahead"; helmets.js `h_crew`, never
  sold; origins.js LOOKS.crew, blockade.js CREW): a commercial diver's hard hat in the Station's slate with a flat
  bolted port, the regulator at the chin, a handle on the crown and one bone band round the shell, so his people are
  known at a glance at the blockade, the ambush and the fleet (they had worn the shop's glass, copper and armet
  helmets, or none). Kade, Ellis and Parker keep glass: their faces matter. No hoses: the only crew in the water at
  the Station swim a watch round it, and a hose would wind round it. Painted from memory (Commons refused that day):
  to be checked against the owner's photograph of a commercial diver.
- **Not built yet** (docs/BACKLOG.md): rooms inside the Station
  and the Academy; bounties; Part 2, "The Hunt for Kade".
- A level-up never shows over a talk or a card. A speaker with no painting gets the empty plate, never the last face.
- **Margaret's hut is modelled and baked** (10.0.4, owner: "the feel should basically be Dave's Haul... obviously
  different designs"; tools/bake_hut.py with the Haul's ray-caster, assets/hut, js/hut.js): the owner's spherical pod in
  its cradle on skids (belt band, round door with a lever, bolted porthole, lamps on stalks) as one lit solid: old bone
  paint, slate belt and door, patched plates, hose and cable up to the boat, gas bottles, a plank porch with a crate of
  stock; her lath pots on a levelled staging down the sand, a drying line to a post with MARGARET'S brushed on it, her
  slate on the west lamp's arm; anemones, barnacles and kelp holdfasts in colonies; windows and lamps bone. **The
  ground there slopes and differs with every world**, so each piece is its own picture with its feet run on down,
  stood on the real sand and cut at it; the hut's ground is kept clear of rock (world.js HUT_X). Down on its bad leg
  the pod turns about the skid's east end on split cribbing; with the timber under it, it is level on a pale new
  baulk. The door's hot spot is the picture's door (hut.js hutDoorAt). The bake prints its numbers; js/hut.js HUT must
  match after a re-bake. `node tools/tests/hut.cjs W H out` checks the door, the air and the shop in both states.
  Lessons: barnacles as pale balls with a black dot read as eyes; a tube swept from spheres shows ribs. Its hardware
  was modelled from memory (Commons refused requests that day): to be checked against photographs.
- **The Station's landing and Kade's cage are modelled and baked** (10.0.8, owner: "the feel should basically be
  Dave's Haul"; tools/bake_bell_cage.py, assets/landing, assets/cage, js/landing.js, js/cage.js): the bell in a
  six-sided tube frame with its gas panel, bottle banks, repair sleeves at Finn's spots and the stage hung on chains;
  the cage of welded tube and round bar as a back picture and a near face (open, or shut with its chain and lock)
  drawn after whoever is inside; its chain a baked tile; the flood a truss with four lamp heads. Places, sizes, states
  and Finn's round are unchanged; the bake prints its numbers and BELL, CAGE and FLOOD must match after a re-bake.
  Finn's hose is pinned at the panel's fitting (BELL.hose). Lessons: the ray-caster's warp on thin bars reads as
  noodles (scale it by radius); a weld as a few big lumps reads as grapes (many small ones); nine bars a face was a
  thicket on a phone (seven, three cross-bars). The bell's tones are lifted to the Station's lightness on one curve at the bake's end (10.0.20:
  it was a third darker than the Station beside it). Its 7 is brushed lower on the shell, clear of the frame's post and the gauge panel's rust run, so it reads whole (10.0.31). Shortfall: the hardware is from memory (Commons refused that day), to be checked against photographs.
- **The Academy is modelled and baked** (10.0.9, owner: "the feel should basically be Dave's Haul... obviously
  different designs"; tools/bake_academy.py, assets/academy, js/academy.js): four domes of bone-painted glazing bars
  on slate plinths over a riveted, trussed deck, a room seen in each (specimen jars, a two-storey library with its
  globe, diving dresses hung by their corselets, bunks), the entry trunk turned to the viewer, a crown lantern on the
  library; and its ruin on the same footprint (the library crushed, bars torn, glass gone, furniture thrown, helmets
  floated under a roof, Dave's note baked on the hatch, straight). Baked in two layers split by depth, so the
  students are drawn between them, behind the glass and in front of their rooms (origins.js: far layer, insiders,
  near layer, then Pryce). Bone lamps, never amber; the ruin has only one faint cold light so it can be seen at all.
  Its legs are one long pile picture cut off by the rock, which is drawn after it. Place, size, door and where people
  stand are unchanged; js/academy.js ACADEMY must match the bake's printed numbers after a re-bake. Lessons: bars
  swept from spheres with a wander read as rope (straight lengths with joints); a drum seen end-on reads as a
  floating disc (turn it); canvas noise reads as fur; a thing thrown over must lie flat on the floor, never lean in
  mid-air. **It stands 14 m out from the slope** (10.0.22; origins.js acX): the ground climbs 19 m under its 34 m, so
  its two east domes had been inside the rock; its depth is unchanged, its east end beds into the slope, the rest is
  on its legs. The ruin has three pools of cold light at 0.42-0.46 (one at 0.2 left it unfindable). Shortfall: the
  hardware is from memory (Commons refused that day), to be checked against photographs.
- **The story's other places are painted pictures** (8.2.1; js/origins_art.js, each painted once and kept): Ossie's barge (rust
  plating dented between frames, tyre fenders, weed line, tin shed), its chain real links; the Station's landing is a
  diving bell in its tube frame with the stage hung under it, a teal lamp. Rules learnt: growth sits in colonies clipped
  to the thing it grows on, never sprinkled; rust in a few big flaked areas and many specks, never even dots; a frame is
  open members, never a filled silhouette; a thing on a slope is bedded in, never left hanging.
- **Everything else in the story is painted too** (8.2.2; origins_art.js): the Academy (four glass domes on a trussed
  deck, a different room in each seen through the panes: specimens, library, dive room, bunks; an entry trunk with its
  hatch; the ruin is the same frame snapped and bent, the rooms thrown over, Dave's note on the hatch); the cage (welded
  tube, floats, a chain bridle; its near bars are drawn after the divers so whoever is in it is behind them); the
  Station's sub No. 7; the island's three shacks and the Listener's tent; and the small things (lantern, recorder,
  marker, the crab's copper helmet, timber, logbook, boots, spanner, pot and float). No plain boxes are left.
- **Round the Station the ground is a cliff** (10-30 m down for a metre sideways): a thing left there stands on a shelf
  off the wall (a steel bracket for what divers put there, a ledge of rock for the crab and the marker), and the place
  itself moves out onto the shelf (origins.js placesOf `shelf`), so thing, mark and visitor are at one spot. Never place
  by `floorAt(x)` twice on a wall: half a metre sideways is nine metres of depth. Anything parked beside a wall goes on
  the open-water side (the sub by the cage was inside the rock).
- The story's deaths are named for what happened ("Pulled down", "Left for dead", "Robbed", "Eaten"), and any death in Kade's
  cage is the story's (8.3.2). A plate never opens with nobody on it: alone, he says his word beside himself.
- A story step that pays nothing shows no sum. What the story does to him (the robbery, the cage) is not billed
  (`die(c, 'story')`). Somebody's next line beside them replaces their last. The talk plate's line is fitted again when a
  first-seen face arrives.
- **Every story diver is their own person** (origins.js LOOKS): height, build, suit colours from the cast sheet, face in
  a glass helmet, own cylinders and fins; several of a kind differ; one who waits stands upright. Only Kade wears black.
- **No sign hangs over anybody** (8.7.0, owner; the "!" and "?" of 8.6.2 are gone: "the more unique we can get this game,
  the less AI generated it's going to feel"). The main story hands him its next step by itself, so nobody is "giving a
  quest". Who he is wanted by is shown from far to near: **the chart** marks the place with the story's compass (a ring,
  four long points, four short, a boss; the owner's picture) and **the radar** shows a bone lozenge inside 500 m
  (`g.storyGoal`); **every story diver breathes**, a burst of bubbles from the head every few seconds, and **wears a small
  lamp, always on**; and **whoever he is wanted by has a lit hand lantern** (`g.lanterns`; 8.7.2, owner: amber "looks a
  bit too cozy"): an advanced light stick in a wire guard with a bail (origins_art.js propArt 'stick'), blue, its light the advanced
  glow stick's (white, a little blue) at about a tenth of its power: 10 m of light for a job, 5.5 m for somebody only waiting, lifted and swung slowly when he is within 30 m; stood by the crab's
  helmet; hung at the Station's collar for Kade. Kept modest on purpose. Side jobs, when there are any, are to use
  something of the world too (a diver's slate was the owner's lean), never a sign or a float.
- **The talk plate is one piece** (10.0.7, owner: "It's just a rectangle for their name... rectangles for the
  replies... more ornate, organic, flowing to the box... less things rectangles in the game, less things geometric...
  not just organically randomly shaped, but look part of the design and intentional"; tools/bake_talk_flow.py,
  assets/ui/talk/name_flow, reply_flow, reply_flow_down; css/kit2.css): the plate's rim sweeps up out of its top edge,
  over the name and back down, and each reply hangs from the bottom edge the same way, the board running through
  with no line between. Each tab keeps the owner's own painted plate where the words are (its rim, its kelp-root
  corners); the sweep is the plate's own rim laid along the curve, and kelp roots leave the plate's rim beside each
  foot and follow the sweep into the tab. **The rule for every frame from now on: a part added to a panel grows out
  of the panel's own edge; it is never a second box laid on the first.** The pictures carry a short run of the
  plate's rim that must lie exactly on the real rim (the numbers are in the bake and the css). Lessons: roots drawn
  thin with a random width read as scribbled hairlines (thick where they leave the rim, drawn out to a point, and
  hugging the rim as his do); a stretched middle beside unstretched ends shows an upright seam (run the board level
  across the middle).
- **The talk plate's metal is warm grey** (10.0.12, owner: its rim and kelp-root veins "look kind of green... I don't
  think that matches"; tools/grade_talk_warm.py): the owner's plate picture was a faint grey-green (olive, retired in
  9.2.0); every such pixel of the talk pieces and of the deep kit's panel, well and buttons cut from it is moved to the
  kit's warm grey worn steel at the same lightness; board, bone and red untouched. Run it after any talk bake.
- **The story's talk plate** (8.3.0-8.3.1, owner; reference Vampire's Fall): a talk
  is a plate across the foot of the screen, **the owner's own painted plate** (9.0.0; his sheet tools/ui_src/talk_parts.webp,
  cut and toned by tools/bake_talk.py into assets/ui/talk): a worn warm-grey metal frame with kelp-root corners, the
  board deep blue-black and solid, its texture calm in the middle, the name tab and replies solid too, a soft shadow
  under it (9.12.3-9.12.4, owner); the name on its painted name plate
  standing on the top edge, which grows with the name; replies on the painted reply plates hung on the foot (pressed: the
  sunk one); the "more" mark the forged arrowhead. A threat is in deep red words on the same board (see "Red means
  danger" below). (It was painted in code before, ui.js talkFrame and talkTab, now gone: "random parts lit up".) The speaker's
  bust stands at its left end with the text starting at the bust's own edge and its foot falling away into the plate.
  **The plate tells the story** (9.12.1, owner, after VFO; story.js N, T, G): narration (rare since 10.0.28: starred
  italics, no bust, no name tab), the diver's own thoughts (the diver's name on the tab, the words dimmer, no quotation marks), and the
  Old One's line in hieroglyphs (assets/fonts/hiero.woff2, js/hiero.js: 65 signs cut from Noto Sans Egyptian
  Hieroglyphs by tools/bake_hiero.py, chosen by Gardiner code so each means what it says) with what the diver somehow
  understands under it. Red stays for danger only. The Old One is a fish and never speaks words.
  A tap anywhere goes on; replies show only when he has something
  to say or choose. **No name is written over a speaker in the water** (8.10.0, owner: it "looks a bit weird, and too
  high above her head"; the plate's name tab says who speaks, and the speaker turns to him); the stick, the action buttons and the bag's count fade away while it is open (`body.talking`). The screen is laid out
  700 px high on every phone (index.html), so sizes are chosen for that.
- **A found thing is shown as itself** over the water (ui.js found). Dave's note is painted from the owner's photograph
  (paintNote): an upright foxed sheet, dirty and nibbled at the edges, the knife driven in steeply so you look down its
  wooden handle, rust run down from the slit. **What a character wrote is written**, in pencil strokes from a small
  alphabet (ui.js HAND, handWrite), every letter a little different: the one exception to the one font. A handwriting
  font stays out.
- **The cast's portraits** are the owner's pictures, prepared per person (8.9.0, see "The cast's portraits" below;
  the sheets of 8.3.1 and their finishing are in docs/HISTORY.md). Never just darken a portrait: a strong grade read as
  static and killed the faces. **Dave is the owner's painting too**, his hair cleaned of the paper's pale flecks like the others' (9.9.2; he had been
  on the pale-haired list in tools/portraits/all.py, so the fleck pass skipped him) (9.9.1, owner: "are you sure we didn't decide on an
  improved dave design?"; assets/people/dave2.png, prepared in 8.9 and kept back until now): in talks, at his door
  (now the story's own talk plate, his old box with the drawn figure gone) and in his shop.
- **Story pictures are seen through the water** (8.3.1; origins.js sea): each underwater picture gets the reef's depth
  veil (render.js veilFor), a little thicker, kept per depth band; their lamps are at 85 %. Nothing in the story is drawn
  at full contrast at depth.
- **The talk player** (9.29.0; main.js converse, storyAt): a reply has its own answer (`y(['Reply', beat...])`, a `y!`
  entry's fifth item); a step's `visit` talk plays when he comes back before it is done; ['A', 'shop', key] and
  ['A', 'pay', [beats]] open a shop or take a payment from a talk; tools/tests/talkbranch.cjs plays them. Two replies
  or more at every reply point, each with its own answer. (The 9.29 script and its unbuilt interceptions were replaced
  by version 10's; docs/HISTORY.md.)
- **People talk in real sentences, coherence first** (9.7.0, owner: "you don't talk in sentences... Disregard all
  lines... relook at every single line and think about coherency"; docs/ORIGINS_VOICE.md): every line follows from the
  one before; whole sentences of mixed length joined as speech joins them; each person's way of talking felt now and
  then, never in every sentence (Dave may be abrasive). A plate is at most two rows of type on the smaller phone; a
  longer thought is two plates by the same speaker (tools/tests/talkfit.cjs measures every line on the real plate). The draft
  for the owner's own rewrite is docs/DIALOGUE_DRAFT.md, written from story.js by tools/dialogue_script.mjs (run it
  after changing a line). (The 8.3 rules, one clipped statement a plate, are in docs/HISTORY.md.)
- **Lines arrive word by word** (9.7.0, owner: "like how a natural person would say it... a bit faster", never letter
  by letter at one speed; ui.js wordsIn): each word fades in, about four to five words a second, a long word a little
  longer, pauses after commas, longer after full stops, longest after "..."; each person at their own pace (story.js
  PACE: Finn and Dave quick, Kade unhurried, the Old One slow). One tap shows the rest, the next goes on. Dave's door
  talk too. Written things (Dave's note) appear whole.
- **People who wait have something to do** (8.3.2, owner; origins.js ROUND, roundStep): Finn works round the bell
  (always outside its frame), Margaret at her pots and slate, Pryce along the deck's glass; a few metres at most, hands
  busy at the working spots (earl_draw.js takes `gear.armPose`). When he comes within 6.5 m they come back to their
  spot, turn to him and lift a hand. The mark goes about with them.
- **Nobody floats in one spot** (8.3.8, owner): Dave has a body and a round outside his airlock (never past his terrace's
  lip); Kade stands at the Station's big viewport, turns his head after the diver, walks off into the room and comes back
  (station_draw.js `who`, `g.kadeWin`); two of the crew swim a watch round the Station (`n.patrol`); the Academy's
  students work in its domes and walk between their spots (`n.round` about `n.home`, drawn a little faint for the
  glass); the crab now and then lifts its helmet and walks it a hand along the ledge, and pulls its eyes in if rushed.
- **A plate waits for its speaker's face** (10.2.2, owner: "for one frame i saw victor kade box coming in early and
  then his profile showed up pushing it to a different place"; ui.js storyTalk): the plate is not shown until a new
  speaker's picture is in (at most 0.6 s), and the cast's faces are fetched ahead a few seconds into the game.
- **A plate's page turn is its own timer** (8.3.8): two quick taps on a plate's second-to-last page let its last page
  land on the next speaker's plate and hide the replies (found by the replay, made likelier by two-plate lines).
- **A talk holds the sea** (8.3.2): animals, dangers and his air stand still (`g.frozen`, lessonHold) while people, water
  and snow go on; the view comes in an eighth and leans halfway to the speaker, the pair lifted clear of the plate
  (render.js talkK).
- **The talk plate's parts keep their places** (8.3.3, owner; reference Vampire's Fall): replies are tabs hung on the
  plate's foot in three fixed slots filled from the right (one, two or three, each the same size, long ones in smaller
  type); the name is on its own tab standing on the top edge beside the bust; the plate is one height for every line.
  **Red is in the words** (9.12.6, owner: "the text boxes will not be
  different... white text... deep, deep red", after VFO): every plate, name tab and reply looks the same whoever speaks
  (there are two sides in the story, but no side colours); a threat (a beat's `'r'`, or Kade's second face) is said in
  deep blood-red words (#c8222b), and a reply that cannot be taken back has deep red words (#d0242d) on the ordinary
  reply plate. Never orange or salmon. The busts are never tinted. (The oxblood board and red tab are retired.)
- **People change** (8.3.3, owner): Margaret, Finn and Kade are three clearly different people, each with a second face (`_b`): Finn grins until the lip at
  1,000 m and is frightened after; Kade's smile goes on his marked lines; Margaret's eyes drop on hers (a beat's second
  argument `'b'`, main.js converse). A change of face starts a new plate.
- **Death words** (8.3.3, owner): "Drowned at 4 m." whatever the pressure; the thing's kill is not named at all, only
  what was lost. Rebirth never fires on a story death or inside a set piece (`g.storyScene`).
- **Everything placed has the world drawn in front of its foot** (8.3.7, owner: the huts "protruding from the beach"):
  the island's huts stand on stilts that run below their ground line and the picture is cut off at the real sand, with
  each hut's shade and drifted sand against its feet (origins.js). The same for anything new: bedded, never set on top.
- **A person in the water looks like their portrait** (8.3.7, owner): hair colour is taken from the painting (LOOKS
  `hairCol`), never the nearest name in the hair list (Finn was blonde).
- **Finn's hose is a chain** (8.3.7, owner: "wiggly... attached to him"): twenty lengths pinned to the bell and to a
  fitting on his cylinder, stiff against kinking, moved by the swell and by him. His sparks are longer and fall a metre.
- **Finn is on an umbilical from the bell and welds** at his working spots (8.3.3, owner's three photographs; origins.js
  drawOrigins): one hard white point with a short star that changes eighteen times a second, sparks as slivers that fall
  and go out, gas straight up, the hose behind him. It burns in bursts with pauses, and stops when he turns to the diver.
- **June keeps the shipyard** (9.13.5, owner: "June keeps the shipyard from the start"; origins.js): she walks the yard barge's
  deck, riding its swell, and is at home on the island (the house with the blue door) only for Finn's favour, the news of
  him and the ending. The barge's hull below the waterline is veiled and the surface line skips it, as the Margaret's.
- **June has a body** on the island and Ossie on his deck, and both walk between their spots as the diver does on deck
  (8.3.7; origins.js npcStep `n.dry`: a steady pace, `n.step` the stride's phase, `n.walkK` its strength). The three repainted people's bodies match their faces (grey bun, sandy curls, short grey crop).
- **In the cage the bars are over him** (8.9.4, owner): with him inside, the door is shut (origins_art.js cageArt(2):
  every near bar, both rails whole) and the near bars are drawn after him (render.js `cageFront`); he may move about
  inside it and no further. Alone in it, the view holds the cage in the middle with the flood in the picture.
- **In the cage he is a prisoner** (8.9.5, owner; `g.prisoner`, set by originsTick): no fins (earl_draw.js
  `noFins`), hands cuffed in front (`cuffed`), an iron on his ankle chained to a cast weight on the cage's floor
  (origins.js PRISON, prisonChain: 1.25 m, it comes taut and throws him back), a third of his pace, no lamp
  (`e.noLamp`). The action buttons keep their places and are greyed and answer nothing; the big one shows the
  handcuffs (coins.js ART.cuffs). Greyed, never padlocked: nothing is locked behind anything. His gear only looks
  gone. Margaret in her cage is cuffed and finless too. **The cuffs are the owner's photograph of police handcuffs**
  (8.10.0; coins.js ART.cuffs, earl_draw.js `cuffed`): two rings standing apart, each a heavy riveted housing over the
  top with its lock box and keyhole and a thin bow underneath, a swivel on each box and two links between; dull
  salt-pitted steel, rust at the hinge and the keyholes; on his wrists, steel bands with their lock boxes and the chain.
  Never a padlock shape (the 8.9.5 square lock cases read as padlocks). **The weight is a ball and chain** (8.10.1, the
  owner's photograph; origins_art.js propArt 'ball', BALL_EYE): a cast-iron ball about 0.44 m across, mottled and
  pitted, rust in its lower creases, a forged lug low on its side with a U shackle, the chain from there to the iron on
  his ankle. Painted dark, because the depth's veil pales every story picture (pale, it read as a bubble); its shackle on
  the side, never a ring on top (that reads as a cartoon bomb).
- **A submarine is a wall to animals** (8.9.4, owner; fauna.js hullPush, `fauna.hulls` set by main.js from
  origins.js storyHulls and his own sub): they steer round a hull and are eased out of one; a fleet arriving clears
  the water for 55 m. While he drives his own sub only its hull counts, so its trawl still meets what it is after.
- **The cage hangs in open water** (8.3.3, owner): x 4100, 666 m, between the canyon's buoy and the cold seep's, no rock
  within 400 m and 1,700 m of water under it.
- The whole quest can be played by a test through `window.__earl` (main, claim, place, quest, gun, storyAt); the
  bench that did it was lost with a container and is to be written again in tools/tests when needed.
- **Status effects are on the health bar only** (hud_plate.js statusFx; no words or symbols): poison green with bubbles
  rising, bleeding dark with drops falling from it, stunned greyed with a dull band crossing it, dragged with streaks
  pulled along it.

### The cast's portraits (8.9.0, owner; tools/portraits, tools/people_src/cast4)
- **Every portrait is the owner's own picture, prepared one person at a time** (`python3 tools/portraits/all.py`
  writes assets/people; a recipe per person in all.py R, the head's outline drawn by hand in heads.py). It replaces the
  sheets of 8.3.1 and 8.3.3. The crab keeps the game's picture. What each recipe does: cuts the paper away (wisps of
  hair become thin dark wisps, never a pale rim), lifts the face to the old portraits' brightness (lit skin about half
  again brighter than the source) by scaling the light, never by a flat grade, takes the pink out of skin.
- **Each face is weathered its own way, in tone only** (10.0.16, owner: the faces "look ai generated still... too
  perfect", the grade "like a filter"; "tone down or increase some tone on some parts to make them look less
  conventionally the same"; tools/portraits/weather.py, run once after all.py and rim_lift.py): the grade is backed
  off a little, and each person's skin stops being one even colour: broad uneven blots, and what a life gives
  (windburn on Finn's, Dave's and Ossie's nose and cheek, tired eyes for June, Margaret and the mother, a sallow
  cast for Kade and Pryce, stubble shade, age blots on the old), each from an eye and a chin read off a sheet by
  hand; the jaw's clean line goes down into the neck's shade. Shapes are never moved (a warped nose did not read).
  June's forelock tips, gone orange, are hair again. Lessons: skin taken off red, or greyed to a neutral grey,
  reads green (grey toward warm, never lower red); pale hair must be kept out of the skin mask or it muddies; a
  face must keep its mean brightness (move tone about, do not take it away).
- **Each profile is moved a little, and marked** (10.1.1, owner: the fault "is their structure - perfect nose
  bridges, attractive lips... no blemishes"; "regenerating won't work... try your best"; tools/portraits/shape.py, the
  last pass, after weather.py): every portrait is a side view, so its structure is its front outline. The places on
  it (bridge, tip, under the nose, lips, chin, brow) are read off the outline between weather.py's eye and chin, and
  each person has a recipe of smooth local pushes of a few pixels (Dave's and the crewman's noses broken, Kade's
  hooked with thin lips, Ossie's and the Listener's bulbous, Pryce's long with a weak chin, the student's overbite,
  Margaret's and Parker's aquiline, Finn's a bump) and marks (moles, pocks, a faint old scar). A person's two faces
  get the same. It reads tools/people_src/pre_shape (the pictures as weather.py left them) and writes assets/people,
  so it can be run again; after re-running all.py and weather.py, copy assets/people there first. **Jaws are
  soft, mouths plain** (10.1.2, owner: "very sharp jawlines", June's lips "very defined and curvy"): the jaw's edge
  is found column by column (where skin falls fastest into the neck's shade) and blurred into a turn of flesh
  (JAW, strongest on the young); a mouth's paint is blurred and brought most of the way to the skin's colour (LIPS,
  June most); Finn's forelock had a pale patch in both faces, now his black hair (HAIRFIX). The faces painted smooth
  (the crewman, Ellis, the student) get a light unsharp mask on the head (CRISP, 10.1.3, owner: "some look very blurry"). Lessons: a scar as
  a pale pink line reads as drawn on (a broken thread a shade off the skin); a push must be 4-7 px to be seen at all.
- **Each person keeps the owner's colours, with variety inside each** (8.10.0, owner: "reintroduce more color and
  variety in each color"; tools/portraits/colour.py, the block at the end of all.py's recipes). A tint that pulled a
  garment to one fixed colour flattened its brushwork and changed who people were (Margaret navy, Ossie khaki, Sid's red
  cap brown, Ansel's auburn ash): now a garment keeps its own hue, a signature colour keeps its strength (Sid's cap and
  Ansel's hair matched to the picture's own hue), the head takes a painter's light (lit side a touch warm, shadow a touch
  cool), strength is added only where there is light to carry it (deep darks stay quiet, or they fill with rusty
  specks), and the brushwork is smoothed half as much. Margaret's coat is the owner's slate blue at two thirds of the
  navy; pale hair (the Listener, the mother) a warm grey, not paper white. Kade stays black and lab coats near bone, but
  Pryce keeps some tan so he is not Ellis's twin. Judge every face on the real talk plate, before beside after.
- Rules learnt: one curve for everybody washes somebody out (measure each person); a colour pulled on cloth leaks onto
  a neck unless flesh is kept out; local contrast on a coat reads as camouflage; **a person's hair keeps its colour**
  (Finn and June black, Finn's darker still (owner); Kade brown; Ansel auburn; Margaret warm cream grey) and the body in the water follows the portrait (origins.js LOOKS).
- **A cut figure's edge is settled, never trimmed** (8.9.2, owner: "the edges are still more lighted... it looks cut out";
  "the pass you need isn't to take away hair. It's to darken hair or desaturate them or transparency them"; all.py
  `edge`, EDGE per person): every strand stays; the rim is brought down to what lies just inside it, darkened, greyed
  and thinned, except on the side turned to the light (a face's front). (8.10.0, owner: the darkening was "a bit too
  intense", a dark fringe on the plate) it darkens about half as much and thins more: transparency before darkness. Pictures get 8 px of clear margin each side.
  Judge a portrait whole, never on a sheet that crops it. **No dark ring** (9.12.8, owner: "a dark outline around some of
  these characters"): tools/portraits/rim_lift.py, run after all.py, lifts any rim pixel darker than the colour just
  inside it (Ellis's rim was 38 % as bright as his hair); the bust casts no drop shadow on the plate.
- **Ellis's two faces are one pair** the owner sent on a dark ground (8.9.5; cast4/ellis_a, ellis_b): the paper
  Ellis was a different man from his second face.
- **Second faces** for Ellis (ashamed), June (told Finn is dead) and Pryce (after the glass) are the owner's pictures
  too (8.9.3; cast4/ellis_b, june_b, pryce_b on a dark ground, cut by all.py `second` and given the first face's
  recipe for the edge). Their lines are marked (`'b'`; `'rb'` is a threat said with the second face).
- **No pale flecks in dark hair** (8.9.3, owner: "remove the white spots"): the paper showing through a dark head as
  pale cold specks is painted over with the hair round it (all.py `edge`, skipped for the pale-haired, `PALE`).
  A `#` comment in the middle of a Python line there comments out the rest of the statement: own line only.
- **Margaret's two faces are the other way round**: her ordinary face is eyes down and tired, her second (`'b'`) the
  hard one, kept for the two lines where she is angry.
- **Parker** (story.js `q`; portraits parker, parker_b) is above Kade: old, white-haired, in brown, and says almost
  nothing. Kade names him in the Station; he stands further back at the glass, is last to leave the ambush, is with the
  fleet ("You talk too much, Victor.") and at the cage, where after Kade has gone he swims up and turns the flood from
  two thirds to full (`g.floodUp`, `g.floodK`) and says "Nothing personal."

### The story's submarines (8.9.2, owner; tools/cut_subs.py, tools/subs_src/sheet.webp, assets/fleet)
- **The Station's No. 7 and the boats of Kade's fleet are the owner's pictures**, cut from his sheet of submarines (the
  ones painted in code "were not really 3D looking"): No. 7, the banded cylinder, the bubble boat on its pontoon, the
  winged two-seater, the research vessel and the long-range explorer, one of each in the fleet. origins_art.js subPic
  lays each into a canvas once loaded (the old painting stands in until then). A mirrored No. 7 uses `sub7m`, whose 7
  is turned over beforehand so it reads true. More side views are on the sheet (attack sub 12, cargo, mining, support).
  The sheet is small (a boat about 40 px to the metre), so each crop is **enlarged three times by a trained enlarger**
  (8.9.3, owner; tools/subs_src/up, made by upscale.cjs there, kept so the cut can be re-run) and drawn at 118 px to
  the metre. Plain resampling was soft; never enlarge a picture by resampling alone when it is shown this big.
- **The view draws back when the fleet comes in** (`g.camPan.wide`, render.js): it showed one boat and slivers before.

- **A sub's stern lamp is bone** (10.0.31; render.js): it glowed amber, which reads as orange in the dark; every work lamp is bone.
- **The player's submarines are the owner's pictures too** (10.0.0, owner: "his sheet's unused boats";
  tools/cut_subs.py, assets/subs, earl_draw.js SUB_PICS and drawSubPic): one side view of his sheet for each sub the
  yard sells, enlarged by the trained enlarger and cut bow-right: the plain cylinder (Б-7), the grey two-window boat
  (Б-7М), the compact 12, the support boat with her derrick, the research vessel, the boring-head boat, the ochre cargo
  boat, the long-range explorer (the research vessel and the explorer are also in Kade's fleet). The painting in code is
  only the stand-in until a picture loads. Every place on a picture is in SUB_PICS in its own pixels: both lamp lenses
  (beams and glare start there), the claw's shoulder, the glass (lit with the lamps, fogged past her rating), the stern
  lamp, where her number or name is painted; the crane's cable and the trawl's cables find her back and keel from her
  outline; a hole is drawn where the game put it, moved only onto steel. Seen through the depth's veil. A picture with
  figures has a second with them turned over (attackm), so mirrored they read true. Rules learnt: the sheet's dark-blue
  shadow under each boat is keyed out by hue, or it shows as a blue fringe (the fleet's cuts too since 10.0.26, each kept
  in the frame it was first cut to, so the game's places on her hold); a boat
  shorter than about 8 m cannot carry the holes the game puts 4 m from her middle. **Mid-turn she is his end-on view of her** (10.0.26; SUB_PICS `fr`, drawSubBow,
  assets/subs/*_f.webp): the sheet's front view of each boat, enlarged the same way, sized so her hull is as broad as
  her side view is deep and stood on the same keel line; the plain cylinder uses its short three-quarter view, and
  the grey two-window boat, which has none on the sheet, has one made from her side view (10.1.3;
  tools/bake_grey2_front.py: his plating laid flat on the disc of her nose, her seams as rings, lit as a dome, her
  rail, skids, window rims and fin tips end-on). It is plainer than his own front views: a real one is asked of him.
  His paint wrapped round the axis smeared into marbling: never bend his paint. **Her propeller turns** where
  her picture shows one (the grey boat, the compact 12, the cargo boat; SUB_PICS `pr`): lifted off the picture when it
  loads and laid twice a third of a turn apart, each drawn in and out about the shaft's line, slow at rest and
  quicker under way (`look.way`). The refit fittings (bottles, hoppers, the quiet engine's shroud) stay off the pictures (10.0.28, owner: the small ones "shouldn't really make that much of a difference"); the claw is the one that shows. The subs' names in economy.js no longer all match their looks.

### The squid fights (8.5.0, owner; origins.js fight, FIGHTS)
- Never lost: a set piece on a hidden clock. **Thirty seconds with no air or health** (8.5.1-8.5.2, owner: both are held
  where they stood, and the whole of what is his leaves the screen: the plate with its portrait, bars and money, the
  menu's column, the marked eye; `g.fightCalm`; it all comes back when it turns serious; the pack thins as the clock
  runs). **For the whole fight the thing is unmarked and far off, and the open sea's hunters keep out** (`g.fight`),
  **the push** (the pack breaks, a shout, everybody goes 55 m on to new ground), then **a free-for-all** of 15 s on the
  ridge, 25 s at the Haul, 30 s at the trench's mouth with the great one: more squid, three striking at once, no help.
- If he goes down there the others fight on over him, speak (`ridgeLost`...), it dims, and he wakes where a death puts him:
  no bill, no Rebirth, the step done (`g.fightGuard` in main.js die). If he lasts he is in the talk (`ridgeWon`...).
- Eight or nine divers beside him (Hunters; three of the Academy's at the mouth), who shoot, are pulled down three
  metres and get free, and never die. They let go the game's ordinary glow sticks. **A fight brings its own light**:
  every diver's lamp, two big hand floods, far lamps and shot-flashes out in the dark. The lit ground is 40 m; he may go
  120 m (three squid at once past 40); the sub cannot be boarded until it is over; a squid drags him 3 m, not 20.

### The Squid Gun 2000 (8.4.0, owner; js/squidgun.js)
- An exotic thing in the net's slot (item `squidgun`, flag `gun`): it catches nothing. The big button aims it at the
  nearest squid within 18 m (or straight out), it shakes 0.3 s, throws its steel shaft on a line; the shaft sticks, the
  squid inks, lets go of him and leaves; the shaft tears free and is wound back. 3 s between shots, shown as the bone arc
  round the button. It harms only squid, wild ones too. A tap on a squid fires at that one. Sells for $166,666.
- Dave lends it at the first squid fight ("I want it back!") and gives it when he reports back after the third: "Call it a
  token. It's yours." (8.7.0, owner; `story.gun`; the net he had goes to the locker). It is not sold to Dave: any shop takes it.
- Painted from the owner's photograph of a wooden band gun: dull teak, black grip and guard, three rubbers with pale
  wishbones, one barb. One painter for the item's picture, the button's face and the gun in his hand (true size, 0.96 m).

### The legendaries' and exotics' finish (9.25.0-9.27.0; js/tier_fx.js; PLAN_V9_MASTER part 6)
- **Every legendary picture has hieroglyphs cut into it** where a maker would cut them (a net's grip, a fin's foot
  pocket, a tank's body between its straps, a bag's flap, a suit's chest plate, a camera's housing, a helmet's dome),
  placed by hand per item from its own picture (tier_fx.js LEG_MARKS: the 20 legendary pieces of gear and the three
  legendary helmets), chosen for what they mean for the thing. **Faint** (9.26.0, owner: "make heiroglyphs fainter, a
  faint blue glow"): the item's own surface sunk a shade, a hair-light lip, a faint sky-blue light at the groove's floor
  with a soft spill; never black or white paint (9.25.0's black grooves read as stamps). catalog.js pictureOf runs
  tierFinish on every picture as it is kept.
- **The aura** (9.26.0, owner: "and aura around the item itself"; tier_fx.js auraOf, innerEdge): the item's own
  silhouette blurred wide and close in sky blue, uneven round it and a little stronger at its signs, and a faint light
  seeping in at its own edges; never a ring or a halo shape. A legendary is painted alone on a clear canvas and its
  sweep held back, so the aura lies between them. Its sparks are four small faint sky-blue slivers on its own edges
  (tier_fx.js edgeSparks); the painters' own scattered sparks are gone (they floated in the empty picture like stars).
- **The item pass** (9.26.0, owner: "an effortfull pass of every item... disconnection... geometrical shapes or
  perfect horizontal or circles"): an item is one thing, its parts rooted in each other; no capsule, box, ellipse or
  ruled line standing for a made or grown shape; outlines wander as the material does; nothing in even rows; no inked
  outline (the edge darkens inside the shape). Shared tools in gear_art.js: `smoothPath`, `vessel`, `brassNeck`,
  `boneTube`, `wrapBand` (a band round a cylinder) and `mottle` (soft uneven blots, never round dots). The legendaries
  are done (docs/HISTORY.md 9.26.0); the shared painters the exotics and every other rarity use (tanks, bags, cameras,
  fins, the bubble and knight helmets) are done (9.27.0). Nets, suits and chests were already real.
- **Animals too** (9.28.0, owner: "every asset... fishes, items"): all 527 were looked at on sheets through the game's
  renderer and the obvious geometric faults and loose parts fixed painter by painter (docs/HISTORY.md 9.28.0 lists
  them; docs/v9_record/animals_before_after_9.28.png): a fin's drawn-out tip grows from the fin, markings follow scale
  rows and stay on the body, a light row is grouped and never reads as teeth, an arm or tentacle is thickest at its root
  where it joins. A painter with a posed sequence (jellies, octopus, crabs) needs tools/bake_seq.cjs re-run after.
- **Exotics have the aura too** (9.27.0, owner: "yes fainter cornflower aura for exotics"; tier_fx.js tierOf): in
  cornflower (#84a0ff), about half the legendary's strength, with one sign (10.19.0) and no sparks: the glow climbs with the
  rarity.
- **The tiers' finish moves on the one large picture** (10.1.0, owner: "yes on moving tier clip"; js/tier_live.js;
  the clip is docs/v9_record/clip_tier_effects.mp4): on the bag's item card, the shop's chosen thing and the Old One's
  card, a see-through canvas over the picture, blended as light, every effect read from the item's own pixels: Unique
  an oily sheen crossing it and resting, Exotic cornflower pinpricks on its edges one at a time, Legendary light
  running up its signs, light leaking from its own seams with a slow wave, slivers rising off its upper edge, all sky
  blue; never a ring. Small slots stay still. Worn gear only (catalog.js liveTier), never a scroll, chest or supply.
  A picture with this finish has no motes over its well (legendfx.js skips it: they floated in the empty picture).
  **Every exotic has one sign cut into it** (10.19.0, owner's go; js/exo_marks.js EXO_MARKS: the 111 exotic pieces of
  gear and the copper, armet and crab helmets; the glass bubble has none): placed by hand from sheets (`node
  tools/tests/signsheet.cjs <out> grid`; `snap` moves each a few pixels onto the thing itself), on a net's grip, the
  front fin between foot pocket and lettering, a cylinder clear of bands and plate, a crate's first door or a pouch's
  body, a suit's belly, a camera's housing; in cornflower, and on the large picture its light comes up and goes
  slowly (a legendary's runs). A sign never lies over a thing's lettering, plate, band or seam.
  **The motes fill the box, more with every rarity** (10.2.1, owner: "they should fill out more of the box...
  legendary items possibly basically the entire box with some form of particles"; tier_live.js drift): slivers and
  pinpricks leave the item's own edge and drift out and up through the whole well on slow clocks: a Unique a few close
  round it, an Exotic about half the box, a Legendary all of it. This replaces 9.26's "never floating in the picture's
  empty water" for the moving finish only: they are given off by the item and travel, never a still scatter of stars.
  The canvas is the whole well, in the picture's own pixels.
- **The bag's item card never squeezes** (10.1.0; css/kit2.css): a description and five skills had been pressed over
  each other (the column's children shrank); nothing shrinks, the column scrolls if it must, a thing with skills has a
  lower picture well, and the picture fills its well.

### Helmets (7.38.0; js/helmets.js)
- Sold in the shop's Helmets tab for pearls, never for cash, never sold back, cheapest first: glass bubble, copper
  dress, the drowned order's armet (exotic); the seraph helm, the abyssal skull and the Lamp helm (legendary; the Lamp
  helm was June's, from the story Origins replaced). The crab's house is the story's alone. **Helmets are standard by
  rarity, as pets are** (8.11.0, owner): exotic and above only, every exotic 300 health for 250 pearls, every legendary
  550 for 1,000 (about half a legendary suit), so which one is a matter of looks (the glass bubble shows the face). Each is
  drawn on his head in the water and on the bag's stand (some show the face, some cover it). Bag slot `helmet`.
- The diver wears the fins he has on: every fin's colours and blade length come from its item picture (gear_art.js
  finColours, main.js wornFinLook). On the bag's stand he stands at ease, legs a little apart (owner: only a little).
  The bag's figures are centred in their columns.

### Glow sticks (8.8.2, owner)
- **The ordinary stick is green and the advanced one blue** (the stick itself and its item picture); **the light either
  throws is mostly white with a little of its colour** ("their light is still mostly white"). Both were warmer or
  paler before (amber from 4.0.0; the advanced one bone white). The story's hand lantern is an advanced stick: blue.

### Sound
- Ambient on iOS (follows the silent switch, never "now playing"). No breathing or noise from Earl.

## Before release
docs/RELEASE.md: remove the test shop, connect real purchases, new redeem codes. **The app wrapper is set up** (9.14.1;
app/, Capacitor 9.1.1, iOS and Android, landscape only, the game's icons; tools/app/build_www.sh copies the game in;
RELEASE.md has the build steps: a Mac with Xcode for iOS, the Android SDK for Android, Node 24). The game is tested
as always by its link; the wrapper only packs the same files.
