# (6 December 2026) Made the workbook docs/WORKBOOK.pdf from scratchpad paths; kept here so it can be re-run (paths at the top).
# Builds the workbook (HTML, then a PDF through Chromium): lore sheet, names, runes, inventory, dangers, assets, questions, plan.
import html, os, base64, io
from PIL import Image
S = '/tmp/claude-0/s/157212782715/scratchpad'
G = '/home/user/earldiver'
def img(p, w=None):
    im = Image.open(p).convert('RGB')
    if w and im.width > w: im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=88); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
F = '\n'.join(f"@font-face{{font-family:A;font-weight:{w};src:url(file://{G}/assets/fonts/alegreya-sc-latin-{w}-normal.woff2)}}" for w in (400, 500, 700))
CSS = F + '''@page{size:A4;margin:0}*{box-sizing:border-box}html,body{background:#0d1117;margin:0}
body{color:#d9d2c0;font-family:Georgia,serif;font-size:10.5pt;line-height:1.42;-webkit-print-color-adjust:exact}
.pg{padding:13mm 14mm;break-before:page}.pg:first-child{break-before:auto}
h1{font-family:A,serif;font-size:25pt;margin:0 0 2mm;color:#e8e0cc;font-weight:700}h2{font-family:A,serif;font-size:16pt;margin:0 0 3mm;color:#e2dac8;font-weight:700;border-bottom:1px solid #3a3a36;padding-bottom:1.5mm}
h3{font-family:A,serif;font-size:12pt;margin:4mm 0 1.5mm;color:#e2dac8}p{margin:0 0 2.4mm;color:#c8c1af}.lead{color:#9a9488;font-style:italic}
ul{margin:0 0 2.5mm 5mm;padding:0}li{margin:0 0 1.2mm;color:#c8c1af}b{color:#ece4d2}.q{color:#d47a6a;font-weight:bold}
.box{border:1px solid #3a3a36;background:#141a22;border-radius:2mm;padding:3mm 4mm;margin:2mm 0 3mm}.rec{border-left:3px solid #84a0ff}
table{border-collapse:collapse;width:100%;font-size:9.5pt;margin:1mm 0 3mm}td,th{border-bottom:1px solid #262a30;padding:1.2mm 2mm;text-align:left;vertical-align:top}th{color:#9a9488;font-weight:normal;font-family:A,serif}
.plate{width:100%;border-radius:1.5mm;margin:1mm 0}.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.cap{font-size:8.5pt;color:#8a8478;margin-top:-0.5mm}
.ex{color:#84a0ff}.un{color:#a987c6}.ra{color:#80b070}.le{color:#96d4f0}.co{color:#babcb8}'''
H = []
def pg(x): H.append(f'<div class="pg">{x}</div>')
qn = [0]
def Q(t): qn[0] += 1; return f'<p><span class="q">Q{qn[0]}.</span> {t}</p>'

# ---- cover and decisions
pg(f'''<h1>Hatchetfish: the workbook</h1><p class="lead">6 December 2026, after your answers to the Q&amp;A. Everything ahead in one place: the lore sheet, names from the lore,
the rune references, inventory, the deep's dangers, the pictures I need from you, the questions, and the plan in order. Questions are numbered
in red; answer by number.</p>
<h2>What your answers settled</h2><table>
<tr><th>Point</th><th>Settled</th></tr>
<tr><td>Talk replies</td><td>Grey; red only for danger (a reply that cannot be taken back).</td></tr>
<tr><td>Joystick</td><td>Hidden until a thumb lands.</td></tr>
<tr><td>Subs</td><td>No rarity: they are not items.</td></tr>
<tr><td>The Old One's stone</td><td>An "are you sure?" for its exotics and legendaries.</td></tr>
<tr><td>Pearls a level above 10</td><td>10.</td></tr>
<tr><td>Skill names, helmets, legendaries</td><td>Kept. The crab's house stays exotic.</td></tr>
<tr><td>Dialogue</td><td>The diver is he or she by the creator; no dates at all; no oddly exact figures ("a long time", not "six years");
animals may be he or she; the window joke goes; Margaret answers "Attacked?" on the second path; the word is written on brown cloth
(misspelled), with a yes / no (leave) choice to open it; more small choices like that through the story.</td></tr>
<tr><td>Names</td><td>Not dictionary words and not the real world: tied to the game's own lore, "x of x" where it fits (Vampire's Fall's
"Bloodmoon Axe"). Bikini goes.</td></tr>
<tr><td>Runes</td><td>Archaic Greek for sure, Linear A too; references below, with your other ideas (Egyptian, Norse).</td></tr>
<tr><td>Earned power</td><td>Stays. But the deep should be more dangerous: predators below a depth, and other ways, fantasy ones too.</td></tr>
<tr><td>The world</td><td>New places: sunken Greek structures and temples. No gore: where something fed, red mist in the water.</td></tr>
<tr><td>Parchment</td><td>Yours (owner_980_3 and owner_980_4 hold two versions; see the assets page).</td></tr>
<tr><td>Bounties, the drowned order</td><td>Later. A bounty is a kind of animal more common in one place, not one named animal. The drowned
order belongs to the one main quest, which changes with your choices; they always fail, or succeed at the obvious: fate is written.</td></tr>
<tr><td>Release, tools</td><td>Far off. Rebuild the lost test benches inside the repository when next needed.</td></tr>
</table>
<div class="box"><b>A correction from me.</b> In Q20 I wrote "the bag, else the locker". That was wrong: in the game every piece of gear lives in
the <b>locker</b> (100 spaces, opened from the bag page anywhere); the bag on a dive holds only animals. The inventory proposal below starts
from what is really there.</div>''')

# ---- lore
pg(f'''<h2>1. The lore sheet (a draft for you to change)</h2>
<p class="lead">Everything already in the game, given one root. Nothing here contradicts a line that plays now. The name and every detail are
yours to change; this is a draft to react to.</p>
<h3>The short version</h3>
<p>Long before the reef had a name there was an island where the trench is now: <b>Halia</b> (from the old word for the sea, <i>hals</i>,
salt). Its people dived deeper than anybody since, and they listened. In the deepest water there is a sound, the one the Listeners still
sit and hear as static, the one on Kade's recorder. The Halians believed it was the voice of what lies on the other side of the sea:
a place that is not dark. They built temples down the island's flanks to hear it better, and they cut their words into stone and bronze
in two scripts: the <b>old marks</b> (Linear A), from before anybody remembers, and the later <b>letters</b> (archaic Greek), on their tools.</p>
<p>Some of their divers died and came back. The sea could not keep them. The Halians called them chosen; we call them <b>wakelings</b>.
With the <b>hearstone</b>, the ear stone of a fish bigger than any living, a wakeling could hear the way through. One night they opened it.
The island went down into the trench in a single night ("the night the sea stood up"), and something came the other way:
<b>the thing</b> that marks divers and turns the water red. It has been in the deep ever since.</p>
<h3>How what is already in the game fits</h3><table>
<tr><td style="width:30%">The word <b>Hatchetfish</b></td><td>The Halians' own name for themselves in our tongue. Their emblem was the hatchetfish: silver, at home in
the dark, lighting its belly so nothing below can see it. Cut on their coins (the Old One's old coins).</td></tr>
<tr><td>The <b>Old One</b></td><td>The last Halian. A wakeling who never went home and stayed down too long, and became what lives in the cave. It keeps
things off the dead, as the temples kept offerings. This is also what the diver could become: never said, only there to be noticed.</td></tr>
<tr><td>The <b>hearstone</b></td><td>The temple's ear, hung under the old buoy where nobody ties a boat. Kade takes it and goes through.</td></tr>
<tr><td>The <b>Listeners</b></td><td>The islanders who came from Halia's survivors. They listened before there were radios, with conch shells and
stone ears; the radios came later.</td></tr>
<tr><td>The <b>drowned order</b></td><td>Halia's priests, ghosts in a sunken ship. They believe they steer fate. They never do: whatever they ask for happens
anyway, for another reason, and they take the credit. Fate is written; it is the oldest Greek idea there is.</td></tr>
<tr><td>The <b>temples</b></td><td>Down the trench walls and the far wall: columns, stairs, a fallen pediment, the old marks cut in them. Red mist where
something has fed.</td></tr>
<tr><td><b>Margaret</b></td><td>Was rich, from Halian salvage: thirty years ago she found the cave and brought up gold. The $100,000,000 is real (see
section 6).</td></tr>
<tr><td><b>Kade</b></td><td>Twelve years trying to become what the diver is. Goes through at the end; part 2, "The Hunt for Kade", is the other side.</td></tr>
</table>
{Q('Is Halia right, or another name? Other ideas: <b>Thessa</b>, <b>Kerys</b>, <b>the Salt Kingdom</b>. And does the thing coming through the door the night the island fell fit what you have in mind for it?')}
{Q('The Old One as the last Halian (a wakeling who stayed down): yes, or keep it a creature with no past?')}''')

# ---- names
pg(f'''<h2>2. Names from the lore</h2>
<p>A rule by rarity, so a name tells you how deep and how old a thing is. The kind word stays (net, fins, tank...).</p><table>
<tr><th>Rarity</th><th>Named after</th><th>Examples</th></tr>
<tr><td class="co">Common</td><td>Plain words</td><td>Hire wetsuit, Old rubber fins, Hoop net</td></tr>
<tr><td class="ra">Rare</td><td>Who makes it now: the world's people</td><td>Hunter's pole net, Academy specimen bag, Station drysuit, Islander's blades,
Listener's compact, Dave's steel 100</td></tr>
<tr><td class="un">Unique</td><td>The places of the deep now</td><td>Shoals seine, Ridge drysuit, Haul jet fins, Trench-iron tank, Far Wall seine, Cage-bar
pole net</td></tr>
<tr><td class="ex">Exotic</td><td>Halia: "x of x"</td><td>Seine of the Tide Priests, Fins of the First Diver, Coat of the Listening Choir, Lamp of the Sunken
Stair, Satchel of the Temple Divers, Helm of the Ninth Wakeling, Net of the Salt King, Flask of the Long Breath</td></tr>
<tr><td class="le">Legendary</td><td>The deep's creatures and myth (kept)</td><td>Gulper's Throat, Jonah's Seine, Forgotten Armour, Leviathan's Pinions</td></tr>
</table>
<p>The sets (Unique) could become Halia's orders: <b>the Divers' Guild</b>, <b>the Lamplighters</b>, <b>the Tide Priests</b>, <b>the Choir</b>, each five pieces.</p>
<div class="box"><b>What it costs:</b> about 180 names and every exotic's description (each now tells a real expedition's story; each would tell a piece of
Halia's instead). The exotic pictures also carry their expeditions: an engraved brass plate with a name and a year (CHALLENGER 1872). Those
plates would be replaced by the runes in the repaint, so the names and the repaint belong together.</div>
{Q('This rule by rarity, or a different one? Should Rare stay plainer than "Hunter’s" (the people), and Unique be the places?')}
{Q('Should I write all ~180 names and descriptions in one go for you to strike, or 20 at a time?')}''')

# ---- runes
pl = {k: img(f'{S}/fonts/plate_{k}.png', 900) for k in ['greek', 'lineara', 'egypt', 'runic']}
pll = {k: img(f'{S}/fonts/plate_{k}_lit.png', 900) for k in ['greek', 'lineara', 'egypt', 'runic']}
pg(f'''<h2>3. The runes: four references</h2>
<p>Each set cut into worn steel as the plan describes: a groove with a dark inner wall and one lit edge, chipped, grime in it. Under each, the
first six lit from inside the groove, as an exotic or legendary would be. These are reference plates, not final art.</p>
<h3>Archaic Greek (7th and 6th century BC letter forms, drawn by hand)</h3><img class="plate" src="{pl['greek']}"><img class="plate" src="{pll['greek']}">
<p class="cap">Tilted alpha with a sloping bar, closed heta, hooked gamma, digamma, koppa, san, four-bar sigma, crossed theta, barred xi, long-legged mu, phi, archaic epsilon.</p>
''')
pg(f'''<h3>Linear A (the Minoan script, never read)</h3><img class="plate" src="{pl['lineara']}"><img class="plate" src="{pll['lineara']}">
<div class="box rec"><b>My recommendation:</b> both of the Greek-world scripts, by age. <b>Exotic items carry archaic Greek letters</b> (Halia's later
writing, short words cut on a tool); <b>legendary items carry Linear A marks</b> (the old marks, older than anybody remembers). The deeper and
rarer, the older the writing: detail as a reward. Egyptian reads at once as Egypt (the eye, the ankh, the desert), and Norse as Vikings and
the cold north: both pull the game toward somebody else's world. Linear A is the strongest single choice: it comes from the island tied to
the Atlantis story, and nobody has ever read it, so it is a mystery in itself.</div>
{Q('Archaic Greek for exotic and Linear A for legendary, or one script for both? Any of these signs you dislike?')}''')
pg(f'''<h3>Egyptian hieroglyphs (your idea)</h3><img class="plate" src="{pl['egypt']}"><img class="plate" src="{pll['egypt']}">
<h3>Norse runes, Elder Futhark (your idea)</h3><img class="plate" src="{pl['runic']}"><img class="plate" src="{pll['runic']}">''')

# ---- inventory
pg(f'''<h2>4. Inventory: what Vampire's Fall does, and what I propose</h2>
<p>From your screenshots: buying with no room, the shop refuses ("Not enough space in inventory!", OK). Loot that does not fit goes into a row of
<b>overflow slots</b> under the inventory, marked "Items in these slots will be dropped when closing inventory". While over, the world says in
red "Carrying too many items! Enter inventory and drop something." and he cannot go on.</p>
<div class="box rec"><b>Proposal for Hatchetfish</b> (gear lives in the locker, 100 spaces; the catch bag holds animals and is not changed):
<ul><li><b>Buying</b> with a full locker: the shop refuses, a small card "No room in the locker" with one button, OK. Today it is a passing toast.</li>
<li><b>Gear coming to him</b> (a chest's contents, a quest reward, the Old One's thing) with a full locker: it goes into a row of <b>overflow slots</b>
under the locker. While anything is in them the bag page stays open and the world stays paused. He puts it on, throws something else away
to make room, or leaves it. Closing the page throws away what is still in the overflow; it asks first for exotic and above.</li>
<li>Nothing is ever lost silently. Today a chest opened with a full locker can drop its find.</li></ul></div>
{Q('This, or something closer to VFO (he can close the page but cannot swim or travel until the overflow is empty)?')}
<h2>5. The deep's dangers (Q28)</h2>
<p>Earned power stays; the deep catches up. Real behaviour first, fantasy on top; every one capped and readable.</p><table>
<tr><th>Depth</th><th>Danger</th><th>How it reads</th></tr>
<tr><td>800 m and below</td><td>Siphonophore curtains: long stinging colonies, nearly invisible without the lamp</td><td>Poison on the health bar; the lamp shows them, but draws squid</td></tr>
<tr><td>1,500 m and below</td><td>Ambush predators on the floor, only a lure showing</td><td>A lit point that is not a fish; a bite and bleeding</td></tr>
<tr><td>Vents</td><td>Heat: water too hot near the chimneys</td><td>Shimmer in the water; burns while close</td></tr>
<tr><td>2,000 m and below</td><td>Temple wardens (fantasy): Halian guardians, slow, not to be fought, keeping the temples</td><td>They push and stun; red mist where they have fed</td></tr>
<tr><td>3,000 m and below</td><td>Cold: a slow drain unless the suit is rated for it</td><td>The health bar frosts; a better suit stops it</td></tr>
<tr><td>Trench and far wall</td><td>The voices (fantasy): the static grows, and the stick drifts as if something were pulling</td><td>The radar fills with noise; the lamp flickers</td></tr></table>
{Q('Which of these, and do the temple wardens and the voices fit the thing staying the one horror that cannot be fought?')}''')

# ---- Margaret, yard, places, looks
pg(f'''<h2>6. Margaret and the $100,000,000</h2>
<p>You said the lines need improving and perhaps she does not know the diver. Three ways; my recommendation is A.</p><table>
<tr><td style="width:7%"><b>A</b></td><td><b>She does not know the diver; the debt is real but not the diver's.</b> Her fortune was Halian salvage, and she staked it on the last
wakeling she trusted to find the stone, one of the four before. He never came back. "It's what I'm owed. Not by you." She lets it go because it
is not this diver's to pay, and the slate keeps the figure. It sets up the four before and the stone in the first five minutes.</td></tr>
<tr><td><b>B</b></td><td><b>She knew the diver's parents.</b> They owed her and never paid; she will not make their child pay. Strong, but it gives the diver a
past and parents the story then has to answer for.</td></tr>
<tr><td><b>C</b></td><td><b>B, found out later.</b> She does not know at first; halfway through she works out whose child this is. The best scene, and the most to write.</td></tr></table>
{Q('A, B or C?')}
<h2>7. The shipyard's seller</h2>
<p>Ossie dying early is a reason to put him there, not against it: he sells you your subs while he lives, and when he dies the yard keeps trading with
his frame empty, as Margaret's Hut does after the bad ending. Every visit then remembers him. After that, <b>June</b> could take it on: she gave up
diving to "get on with a Tuesday", and a yard on the surface is exactly that, and it brings her back after Finn. Or a new face, kept for part 2.</p>
{Q('Ossie, then his empty frame, then June? Or a new face?')}
<h2>8. New places and looks (mock-ups to come)</h2>
<ul><li><b>Sunken Halian temples.</b> Columns, stairs, a fallen pediment, a broken statue, the old marks cut in them. Hard shapes I can model, light and
bake (as the Station's collar); the statue is organic and needs references. First on the trench walls at 2,000 to 3,000 m and on the far wall
near the Old One's cave.</li>
<li><b>Red mist</b> where something fed: a thin, slow cloud that hangs and fades. No bones or pools.</li>
<li><b>Mythical look</b>, three directions I will mock up: (A) constellations, pinpricks of starlight joined by faint lines turning slowly over the
thing; (B) seen through deep water, light bending across it; (C) the runes alive, writing themselves along it.</li>
<li><b>The nostalgic sky</b>, three directions: (A) a pale grey veil over the blue, a softer sun; (B) a high thin film of cloud, flatter light;
(C) a film photograph's grade: less colour, a warm grey, a little grain.</li></ul>
{Q('Anything to add to these directions before I make the mock-ups?')}''')

# ---- assets
pg(f'''<h2>9. Pictures I need from you</h2>
<p class="lead">What I cannot make well myself, and what would decide a question faster.</p><table>
<tr><th style="width:4%">#</th><th style="width:30%">Picture</th><th>What for</th></tr>
<tr><td>1</td><td>2 or 3 skies you call "nostalgic"</td><td>The surface's daylight: to match a feeling, not guess it.</td></tr>
<tr><td>2</td><td>Which parchment: left (cooler, greener stains) or right (lighter) in your sheet</td><td>Quest notes and found notes.
<img class="plate" style="margin-top:2mm;width:60%" src="{img(G + '/docs/v9_record/owner_980_3.webp', 420)}"></td></tr>
<tr><td>3</td><td>A statue or two for the temples (Greek, broken, sea-worn), if you have a look in mind</td><td>The organic part of the temples; I will find
real underwater ruins myself (Baiae, Pavlopetri) for the stone.</td></tr>
<tr><td>4</td><td>The drowned order's look: one ghost, one ship</td><td>Their part of the main quest.</td></tr>
<tr><td>5</td><td>A portrait for a shipwright, only if you choose a new face (Q9)</td><td>The yard's keeper, in the cast's style.</td></tr>
<tr><td>6</td><td>Kit pieces not on your sheet: a toggle, a slider, a check box, a scroll bar, a portrait frame</td><td>Settings, pause and the profile, for the
kit on every screen.</td></tr>
<tr><td>7</td><td>VFO screenshots of its settings, profile and a level-up or reward card</td><td>References for the screens the kit goes onto next.</td></tr>
<tr><td>8</td><td>Concept pictures, if you want temple wardens</td><td>A fantasy creature I would otherwise have to invent from nothing.</td></tr>
</table>
<h2>10. More questions</h2>
{Q('Does the drowned order speak in the talk plate like everybody else, or should ghosts have their own look (a fainter plate, words that drift)?')}
{Q('Should the "yes / no (leave)" choices be marked somehow, or look exactly like other replies?')}
{Q('Is there a Halian character still alive in the story (a Listener elder who knows the old marks), or only the dead and the Old One?')}
{Q('When the main quest changes with your choices: should the Log show the branch you are on, or only the next step?')}
{Q('Should the old coins show the hatchetfish (the Halian emblem) from now on?')}
''')

# ---- plan
pg(f'''<h2>11. The plan, in order</h2><table>
<tr><th style="width:5%">#</th><th style="width:38%">Step</th><th>What it is</th><th style="width:13%">Waits on</th></tr>
<tr><td>1</td><td>Agreed fixes, one version</td><td>He or she in every line; no dates or exact years; "Attacked?"; the window joke gone; the Old One's confirm; the joystick hidden
until touched; the empty-slot outline; the locker's "no room" card</td><td>Nothing</td></tr>
<tr><td>2</td><td>Rebuild the test benches in the repository</td><td>The story play-through and the talk-plate fit check, so a container can never lose them</td><td>Nothing</td></tr>
<tr><td>3</td><td>Lore sheet, final</td><td>This draft with your changes, into docs</td><td>Q1, Q2</td></tr>
<tr><td>4</td><td>The dialogue, pass two</td><td>Your answers: Margaret's debt, the cloth and its choice, small choices, no figures that sound odd; then you look it over</td><td>Q8</td></tr>
<tr><td>5</td><td>All item names and descriptions from the lore</td><td>About 180, in batches for you to strike</td><td>Q3, Q4</td></tr>
<tr><td>6</td><td>Overflow slots</td><td>The inventory proposal</td><td>Q6</td></tr>
<tr><td>7</td><td>Mock-ups</td><td>Mythical (three), the sky (three), a temple piece</td><td>Pictures 1, 3</td></tr>
<tr><td>8</td><td>The kit on every screen, the HUD's small parts</td><td>The version 9 plan's next part</td><td>Pictures 6, 7</td></tr>
<tr><td>9</td><td>Places</td><td>The Old One's stone table, the sub's two rooms, then the temples and red mist</td><td>Step 7</td></tr>
<tr><td>10</td><td>The runes and the repaint</td><td>Every exotic and legendary item by hand, with its script</td><td>Q5, step 5</td></tr>
<tr><td>11</td><td>The deep's dangers</td><td>The ones you keep from section 5</td><td>Q7</td></tr>
<tr><td>12</td><td>The yard's keeper</td><td>Ossie, his empty frame, June</td><td>Q9</td></tr></table>
<div class="box"><b>On main (Q30):</b> main lags because the rule was to move it only when you call a version good. If you prefer, every version goes to
both, so the two links always match. {Q('Push every version to main as well?')}</div>''')
open(f'{S}/wb/wb.html', 'w').write(f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body>' + '\n'.join(H) + '</body></html>')
print('questions', qn[0])
