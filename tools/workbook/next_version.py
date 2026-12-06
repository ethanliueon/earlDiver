# docs/NEXT_VERSION.pdf: what is done, what is decided, what the next version builds, what follows, and the owner's work.
G = '/home/user/earldiver'
F = '\n'.join(f"@font-face{{font-family:A;font-weight:{w};src:url(file://{G}/assets/fonts/alegreya-sc-latin-{w}-normal.woff2)}}" for w in (400, 500, 700))
CSS = F + '''@page{size:A4;margin:0}*{box-sizing:border-box}html,body{background:#0d1117;margin:0}
body{color:#d9d2c0;font-family:Georgia,serif;font-size:10.3pt;line-height:1.42;-webkit-print-color-adjust:exact}
.pg{padding:13mm 14mm;break-before:page}.pg:first-child{break-before:auto}
h1{font-family:A,serif;font-size:24pt;margin:0 0 2mm;color:#e8e0cc}h2{font-family:A,serif;font-size:15pt;margin:4mm 0 2.5mm;color:#e2dac8;border-bottom:1px solid #3a3a36;padding-bottom:1.5mm}
h3{font-family:A,serif;font-size:11.5pt;margin:3mm 0 1mm;color:#e2dac8}p{margin:0 0 2.2mm;color:#c8c1af}.lead{color:#9a9488;font-style:italic}
ul{margin:0 0 2mm 5mm;padding:0}li{margin:0 0 1mm;color:#c8c1af}b{color:#ece4d2}.q{color:#d47a6a;font-weight:bold}
table{border-collapse:collapse;width:100%;font-size:9.3pt;margin:1mm 0 3mm}td,th{border-bottom:1px solid #262a30;padding:1.1mm 2mm;text-align:left;vertical-align:top}th{color:#9a9488;font-weight:normal;font-family:A,serif}
.box{border:1px solid #3a3a36;background:#141a22;border-radius:2mm;padding:3mm 4mm;margin:2mm 0 3mm}'''
H = []
def pg(x): H.append(f'<div class="pg">{x}</div>')
def ul(items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
qs = []
def Q(t, why=''): qs.append((t, why))

pg('''<h1>Hatchetfish: where everything stands</h1><p class="lead">6 December 2026. What is done, what we decided, what the next version builds, what
comes after, and everything waiting on you: the questions (numbered, answer by number) and the pictures I need.</p>
<h2>1. Done</h2><table><tr><th style="width:16%">Version</th><th>What</th></tr>
<tr><td>9.10.0</td><td>Item names shortened where they had to be: no years, no website-era companies; every name fits the shop in two lines on the small phone.</td></tr>
<tr><td>9.10.1</td><td>Four shop tabs in every shop (For you, Gear with cameras, Nets, Supplies); the tutorial's line no longer covers the shop's name plate; the phone test walks to Margaret's Hut again.</td></tr>
<tr><td>9.11.0</td><td>First invented names (to be replaced by the new pattern); the painter keeps every item's first name, so the engraved plates kept their years; Margaret's hut line fits the shop at its door.</td></tr>
<tr><td>Documents</td><td>QA_AND_DIALOGUE.docx (33 questions and the whole dialogue); WORKBOOK.pdf (lore draft, four carved rune plates); your answers, your VFO screenshots and every message, word for word, in the record; the plan updated (PLAN_V9_MASTER part 8).</td></tr></table>
<p>Links: https://raw.githack.com/ethanliueon/earlDiver/claude/fish-mobile/index.html (the latest).</p>
<h2>2. Decided since</h2><table>
<tr><td style="width:22%"><b>Lore</b></td><td>Ancient Egypt, one language: sunken temples, corridors, a pyramid in the dark, all silted stone, never gold. Root: the old tale
<i>The Shipwrecked Sailor</i>, the Island of the Ka that sank. The sea is "the Great Green"; a wakeling is "one who repeats life". The Academy studies the hieroglyphs. Red mist where something fed, no gore.</td></tr>
<tr><td><b>Hieroglyphs on items</b></td><td>Found in the deep (chests, the Old One's stone, temples): yes. Made by people now (the shops): no. Every legendary: yes.</td></tr>
<tr><td><b>The Old One</b></td><td>A giant of the game's own Anglerfish legend, redrawn at its size with great care; face and eyes out of the rock, the body hidden. Just a fish: it speaks only in hieroglyphs, which the diver somehow understands. Its caught kin: never mentioned.</td></tr>
<tr><td><b>The talk plate</b></td><td>Tells the story as VFO's does: speech, narration in the second person, the diver's thoughts, red rarely for danger; replies can be actions and thoughts; more small yes / no (leave) choices. Every line written from what the player sees and knows.</td></tr>
<tr><td><b>Dialogue fixes</b></td><td>He or she by the creator; no dates or oddly exact figures; "Attacked?"; the window joke gone; the word written, misspelled, on brown cloth, opened by choice; Margaret's debt honest, not a joke.</td></tr>
<tr><td><b>Names</b></td><td>A plain thing and one word of character, rarer means stranger: Old Fins, Fine Drysuit, Hunter's Net, Western Twin Tank, Drowned Carapace, Sunken Lens, Mantle of Dawn. Black Lung, Iron Lung and the good names kept. Egyptian names rarely (Eye of Ra).</td></tr>
<tr><td><b>Skills cast</b></td><td>Tap: the button shakes, the screen darkens softly, the family's hieroglyph pulses and breaks into the burst, then it works; richer by tier. The sign climbs grey, bone, pale steel blue, sky blue, starlight: never the rarity colours.</td></tr>
<tr><td><b>Part 2 opens with a tunnel</b></td><td>Kade's guards hold the water past the Station; Margaret sends you to Dave ($300,000 or an errand for placed quest items); a door of blue living light carved with hieroglyphs; Pryce reads it from your photograph; a corridor of waking lights. The main way is taken back later in the one main quest.</td></tr>
<tr><td><b>Small things</b></td><td>Replies grey, red for danger. The joystick hidden until a thumb lands. Subs have no rarity. The Old One's stone asks first for exotic and up. 10 pearls a level past 10. Skill names and helmets kept; the crab's house exotic. Animals may be he or she. Earned power stays; the deep grows more dangerous. Release is far off.</td></tr></table>''')

pg('''<h2>3. The next version (9.12): needs nothing more from you</h2><table><tr><th style="width:4%">#</th><th style="width:34%">Change</th><th>What you will see</th></tr>
<tr><td>1</td><td>He or she in every line</td><td>A woman diver is "she" and "her" in every line the story says about the diver.</td></tr>
<tr><td>2</td><td>No dates, no oddly exact figures</td><td>No Thursdays, no "eleven days", no "six years"; "a long time", "I don't remember the last time".</td></tr>
<tr><td>3</td><td>Two lines fixed</td><td>Margaret: "Attacked? Ossie doesn't go in the water."; the window joke in the cage gone.</td></tr>
<tr><td>4</td><td>The Old One's stone asks first</td><td>"Are you sure?" before an exotic or legendary is taken for old coins.</td></tr>
<tr><td>5</td><td>The joystick hidden</td><td>Nothing on screen until the left thumb lands; it fades away after.</td></tr>
<tr><td>6</td><td>No room, and the overflow</td><td>Buying with a full locker: a small card, "No room in the locker". Gear arriving with a full locker (a chest, a reward): overflow slots under the locker, the world paused until you put it on, make room or leave it; closing throws it away, asking first for exotic and up. Nothing lost silently any more (today a chest can lose its find). Built as proposed unless Q13 says otherwise.</td></tr>
<tr><td>7</td><td>Test benches rebuilt</td><td>The story play-through and the talk-plate fit check inside the repository, so a new container can never lose them again.</td></tr></table>
<p>Built, tested at both phone sizes, shown with screenshots, both links given.</p>
<h2>4. After it, in order</h2><table><tr><th style="width:4%">#</th><th style="width:34%">Step</th><th>What it is</th><th style="width:17%">Waits on</th></tr>
<tr><td>1</td><td>The talk plate's kinds</td><td>A mock-up on the real plate at phone size: speech, narration, a thought, danger, the Old One's hieroglyph line with its understanding</td><td>Nothing (mock first)</td></tr>
<tr><td>2</td><td>The lore sheet, final</td><td>Egypt, the Island of the Ka, the Old One, the wakelings, the hearstone, the Listeners, Margaret's fortune; real inscriptions with their meanings</td><td>Q1, Q2</td></tr>
<tr><td>3</td><td>The dialogue, second pass</td><td>Narration and thoughts added, actions as replies, small choices, Margaret's debt, the cloth, the clarity rule on every line; then yours to go over</td><td>Q3, Q4, Q5</td></tr>
<tr><td>4</td><td>The name list</td><td>Every item in the new pattern, with its picture, as a sheet for you to strike; then into the game</td><td>Nothing</td></tr>
<tr><td>5</td><td>The skill cast</td><td>A short clip of one legendary cast first; then every family's sign, the cast, the signs on scrolls and buttons</td><td>Q6, Q7</td></tr>
<tr><td>6</td><td>The Old One</td><td>Redrawn at its size from your Anglerfish, set in modelled rock, its eyes and lure moving in prepared frames</td><td>Nothing</td></tr>
<tr><td>7</td><td>The hieroglyph repaint</td><td>Found exotics and every legendary, by hand, batch by batch; the engraved expedition plates replaced</td><td>Step 4</td></tr>
<tr><td>8</td><td>Temples and red mist</td><td>Temples, corridors, the pyramid: modelled, lit, baked; the red mist</td><td>Picture 3</td></tr>
<tr><td>9</td><td>The deep's dangers</td><td>The ones you keep</td><td>Q8</td></tr>
<tr><td>10</td><td>The kit on every screen, the HUD's small parts</td><td>Bag and locker, item card, Log, settings, pause, gift, chest reveal, death, revive, creator, Sell door, pearl store, loading, title, the yard's sub page</td><td>Pictures 6, 7</td></tr>
<tr><td>11</td><td>Mythical look, the sky</td><td>Three mock-ups each</td><td>Picture 1</td></tr>
<tr><td>12</td><td>The yard's keeper</td><td>Ossie, his empty frame, then June</td><td>Q9</td></tr>
<tr><td>13</td><td>Part 2: the blockade and the tunnel</td><td>The chain as agreed</td><td>Q10, Q11, Q12</td></tr></table>''')

Q('The lost island\'s name. With Egypt the Greek "Halia" goes. The tale\'s own name, <b>the Island of the Ka</b>, or a name of ours?')
Q('Field of Reeds and the serpent: the second sea (part 2) as the bright land past the dark water, and the thing shown, unnamed, in the carvings as the serpent of that water. Yes, or too much?')
Q('Margaret\'s $100,000,000: <b>A</b> she does not know the diver, the debt is real but not the diver\'s (my lean); <b>B</b> she knew the diver\'s parents; <b>C</b> B, found out later.')
Q('The Rebirth thought ("What happened? I\'m still here."): onto the talk plate with the other thoughts, or kept beside him in the water?')
Q('The crab talks today. Silent like every animal, or understood like the Old One?')
Q('During a skill\'s cast, does the world hold (no risk, all weight; my lean) or keep running?')
Q('The family\'s hieroglyph: on the scroll pictures and skill buttons too, replacing today\'s emblems, or only in the cast?')
Q('The deep\'s dangers: which of stinging curtains, floor ambushers, vent heat, temple wardens, cold, the voices?')
Q('The yard: Ossie, then his empty frame, then June? Or a new face?')
Q('The tunnel: the opening of part 2 (after Kade goes through; my lean), or inside Origins?')
Q('The man who wants $300,000: Dave, or a new face?')
Q('The door\'s inscription: "Only one who repeats life may pass" (it was always meant for a wakeling), or something else?')
Q('Inventory: the overflow as proposed (the page stays open, the world paused), or closer to VFO (you can close it but not swim or travel until it is empty)?')
Q('Empty slots in the bag: you wrote "yes I agree"; that is the engraved outline of what goes there?')
Q('Should the drowned order\'s ghosts speak on their own kind of plate (fainter, words that drift)?')
Q('Should the small yes / no (leave) choices look like other replies, or be marked?')
Q('When your choices change the main quest, should the Log show which branch you are on, or only the next step?')
Q('Old coins with a hatchetfish in a royal name-ring, the island\'s emblem: yes?')
Q('Push every version to main as well, so both links always match?')
qh = ''.join(f'<p><span class="q">Q{i}.</span> {t}</p>' for i, (t, _) in enumerate(qs, 1))
pg(f'''<h2>5. Your work: questions</h2><p class="lead">Every question still open, from the Q&amp;A, the workbook and our talk since. Answer by number.</p>{qh}''')
pg('''<h2>6. Your work: pictures I need</h2><table><tr><th style="width:4%">#</th><th style="width:36%">Picture</th><th>For</th></tr>
<tr><td>1</td><td>2 or 3 skies you would call nostalgic</td><td>The surface's daylight, and the sky mock-ups</td></tr>
<tr><td>2</td><td>Which parchment from your sheet (owner_980_3 left, cooler and greener, or right, lighter)</td><td>Quest notes and found notes</td></tr>
<tr><td>3</td><td>A look for the temples' statues, if you have one in mind (the stone I can find myself)</td><td>The temples</td></tr>
<tr><td>4</td><td>The drowned order: one ghost, one ship</td><td>Their part of the main quest</td></tr>
<tr><td>5</td><td>A portrait, only if the yard or the $300,000 man is a new face</td><td>A keeper, in the cast's style</td></tr>
<tr><td>6</td><td>Kit pieces your sheet lacks: a toggle, a slider, a check box, a scroll bar, a portrait frame</td><td>Settings, pause, the profile</td></tr>
<tr><td>7</td><td>VFO's settings and profile screens</td><td>References for the kit on every screen</td></tr>
<tr><td>8</td><td>Concept pictures for temple wardens, if you want them</td><td>A creature I would otherwise invent from nothing</td></tr></table>
<h2>7. Your work: reading</h2>''' + ul(['<b>docs/WORKBOOK.pdf</b>: the lore draft (now to be rewritten around Egypt), the deep\'s dangers, the inventory proposal.',
 '<b>docs/QA_AND_DIALOGUE.docx</b>: the dialogue as it plays now, for your own pass after mine.',
 '<b>docs/v9_record/item_names_new.pdf</b>: the 9.11 names, all to be replaced by the new pattern\'s sheet.']) + '''
<div class="box"><b>How I will work through it:</b> the next version first (it needs nothing from you), then the list in order, showing each step with
screenshots or a clip and going on to the next without stopping, as agreed. Anything that needs your answer waits for it; anything new waits for your go.</div>''')
open('/tmp/claude-0/s/157212782715/scratchpad/wb/next.html', 'w').write(f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body>' + '\n'.join(H) + '</body></html>')
print(len(qs))
