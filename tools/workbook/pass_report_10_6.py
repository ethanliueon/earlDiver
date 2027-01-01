# (10.6.2) The pass of 1 January 2027 for the owner: what the screenshot pass and the code audit found, and what to
# do next. python3 tools/workbook/pass_report_10_6.py -> docs/PASS_REPORT_10_6.docx (sheets in docs/v9_record/v10/pass_10_6)
from docx import Document
from docx.shared import Inches, Pt
D = 'docs/v9_record/v10/pass_10_6/'
doc = Document(); st = doc.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(10.5)
for s in doc.sections: s.left_margin = s.right_margin = Inches(0.7); s.top_margin = s.bottom_margin = Inches(0.7)
def H(t, l=1): doc.add_heading(t, l)
def P(t): doc.add_paragraph(t)
def B(items):
    for t in items: doc.add_paragraph(t, style='List Bullet')
def N(items):
    for t in items: doc.add_paragraph(t, style='List Number')
def pic(f, cap): doc.add_picture(D + f, width=Inches(7.0)); c = doc.add_paragraph(cap); c.runs[0].italic = True; c.runs[0].font.size = Pt(9)

doc.add_heading('Hatchetfish: the pass of 1 January 2027', 0)
P('Version 10.6.2. Three things are in here: what a screenshot pass of the whole game found, what a read through the drawing code found, and a ranked list of what to do next. Nothing in the two lists of findings has been changed in the game; they are for you to react to.')
P('How it was done: two passes of about 70 and 110 screenshots at 844 x 390, the crowded ones again at 667 x 375, each judged against the philosophy. I then looked at the worst of them myself. A still cannot show jitter or wrong motion, so nothing here judges movement.')

H('1. What I would do next, in order')
N([
 'Bake every animal\'s picture to files. Each kind is painted in the browser the first time it is wanted, which stalls a frame; 364 kinds live in the first 70 m and only 28 are held at once. This is the largest stutter left and the clearest break of "made in advance". 61 kinds are already done this way.',
 'The seabed as fixed tiles of the world. Its picture is still painted again in one frame whenever the view nears its edge, and a zoom repaints it and all the scenery at once.',
 'The deep plain by the vents: the orange wash, the flat polygon boulders with ruled edges, the outline stroke (world finding 1). It is the worst-looking place in the game.',
 'The home reef\'s coral pieces themselves: lime and vector-patterned pieces, the same piece twice side by side, pieces standing on the sand\'s edge like stickers (world finding 4). The four depths are in; the pieces now need the care.',
 'The item card and the shop\'s Sell side cutting words off (screen findings 2 and 3), and the Scrolls page\'s fourth card (4). Small, clear faults on screens used constantly.',
 'The sub page and Refit (screen finding 5): yellow padlocks over blurred boxes, green arrows, capitals, olive margins, a row cut off. It has not had the pass the other rooms had.',
 'The creator\'s diver (screen finding 1): flat vector beside painted portraits, and the first thing a new player sees. This one needs a picture from you, or a decision to model him.',
 'Blend the posed animals\' frames: turtles and jellies step at 6 a second, octopus and squid at 9.',
 'Gold, brass and orange left on items (screen finding 6), the orange buoy, the huts\' yellow window and olive boards.',
 'The Old One\'s cave: the hoard\'s columns read as a bar chart, the teeth as flat shards (world finding 2).',
 'The rest of the audit\'s list (docs/AUDIT_10_6.md): the far kelp\'s pace, marine snow, the sea surface\'s three samplings, things drawn live that never move.',
])
P('Waiting on you from earlier: the strongbox in the brine pool (keep, or something else); a circled screenshot of the darker chunk at the screen\'s foot; the paused review (faces, the crew helmet\'s band, signs on exotics); reference photographs for the hardware modelled from memory; whether damage should be re-tuned to the suits\' health; whether the deep floor\'s lit edge should answer a lamp (it never has; made right, it drew a beaded white line, so I put it back).')

H('2. The world: what the screenshots showed')
pic('world_worst.jpg', 'Left to right, top to bottom: the deep plain by the vents; the Old One\'s cave; the cage\'s flood; home reef at 40 m; Dave\'s Haul; Sunken Sand\'s front; the shore; the wreck on the slope.')
N([
 'Deep plain by sub, about 3,310 m near the vents: the whole frame washed rust-orange; boulders are huge flat polygons with ruled facets and a white ruled lip; a thin zig-zag outline stroke; blocks in the beam\'s haze.',
 'The Old One\'s cave: the hoard\'s basalt columns are flat teal rectangles hanging in a row; the teeth are flat pale shards; no rock wall shows round the face.',
 'The cage\'s flood: the lit water shows a regular grid of dots, like a halftone screen.',
 'Home reef coral, 7-40 m: lime-yellow flat tube sponges, brain corals with a vector maze, identical pieces side by side, pieces in a row on the sand\'s hard edge, big dark foreground pieces under the bag\'s count, low-poly boulders with drawn cracks.',
 'A ruled line along the ground: dead straight under the whale fall; a bright stroke down a boulder\'s steep side in the trench. (The beaded white line at Dave\'s in the picture was my change of this morning and is already taken back out.) Dave\'s terrace ends in a square block; a round lilac disc of light sits round his airlock.',
 'The sun\'s glare is drawn over the island\'s sand, in front of the beach.',
 'Sunken Sand\'s front is lit as bright as day: salmon plaster, orange and yellow bands; the profile plate and the depth are nearly lost against it.',
 'The shore: bright tropical turquoise water; the sand one flat fill with a ruled edge; the back coral stands on a pale bank that ends in open water, so it floats.',
 'The wreck on the slope at 126 m: a flat black silhouette with ruled windows, like cut paper.',
 'A canyon boulder in the lamp at 1,226 m: one flat blown-white slab with ruled edges.',
 'Buoy B-01: a clean bright orange-red cylinder, the only saturated orange at the surface.',
 'The slope at 52 m: a big smooth dome of ground with ruled parallel bed lines and nothing on it.',
 'The island\'s huts: a yellow lit window by day, khaki-olive boards, ruled rectangles beside the well-painted palm.',
 '"Hull leaking" is written across the New Area card\'s underline.',
])
pic('world_more.jpg', 'The island\'s glare and huts; the canyon boulder; the buoy; the bare dome at 52 m; the line under the whale fall; "Hull leaking" over the area card.')
H('Looked right: leave alone', 2)
pic('world_good.jpg', 'The Margaret and the yard; Margaret\'s hut; the Academy; the Station; the whale fall; kelp and the shafts of light.')
B(['The Margaret and the shipyard barge; Margaret\'s hut and staging; the Academy\'s domes and rooms; the Station\'s tower and landing bell; the whale\'s skeleton; kelp and the shafts of light; the palm; Dave\'s hull, squid and sign; the Osiris figures and the temple terrace\'s stonework.'])
H('Not reached or not judged', 2)
B(['The trench floor (the lamps showed almost nothing); inside the brine pool (the crust and the strongbox never showed); Station 7\'s modules; the painted cliff faces at 300-1,000 m (only slivers in frame); the doorway below the Haul (too dark); the Academy\'s ruin. The new silt in a lamp\'s light: two tries of mine put the sub in the wrong place, so it is still unseen.'])

H('3. Screens and panels: what the screenshots showed')
pic('screens_worst.jpg', 'The creator; an item card; the shop\'s Sell side; the store\'s Scrolls; the sub page; Refit; the journal; the talk plate with three replies.')
N([
 'Creator: the diver is flat vector art with a blue halo round the head, beside painted portraits; the bust runs over the frame\'s bottom bar and ends in a hard upright cut.',
 'Item card in the bag: the description is cut mid-sentence with nothing to say there is more, at both sizes.',
 'Shop, Sell side, a legendary chosen: the skill lines are tiny and the last is sliced by the Sell button at 667.',
 'Pearl store, Scrolls: the fourth card (Restock) is narrower than its own price button and is cut by the board\'s edge.',
 'Sub page and Refit: yellow padlocks over blurred boxes; green "better" arrows; pictures in flat boxes with ruled light stripes; a bright yellow line and boxed tag on the depth strip; a generic magnifier; "IN SERVICE" in capitals; the $550 button loose under a card; the title "The Margaret" on a list of subs; olive-black side margins; the Refits row cut off at the screen\'s foot.',
 'Gold, brass and orange on items: the Abyssal Hardsuit and Forgotten Armour are the same bright brass figure; the Copper Dress helmet is plain orange; the Seraph Helm has a gold halo; the bag\'s diver wears mustard yellow.',
 'Journal: descriptions in small capitals, not ordinary letters; a grey boxed "New" chip on every cell; the picture a bright cartoon tank in a wood frame; silhouettes in grey boxes on the All page.',
 'Talk plate with three replies: two shrink to very small type while the third stays large.',
 'Chest reveal: the close cross sits on the dimmed depth figure; the finds are small boxed tiles; the crate is bright pine with a green glow.',
 'Revive card: a red broken-heart symbol; "Give up" has a tiny second line.',
 'Shop grid: the chosen cell\'s name goes white and loses its rarity colour; prices overlap sparks; the last row is sliced; "Beginner trawl net" in lower case with a far larger, brighter picture than the other nets.',
 'Bag: Glow and Pet are two smaller slots inside the scene, so the columns do not match; the stage\'s coral fan and grass are flat orange-brown; the locker\'s last row is sliced; "(Old Wetsuit back on)" on Unequip is unreadable.',
 'Quests: the Log\'s note is a bright orange-yellow papyrus, the warmest thing in the game; Achievements has a plain grey bar and small black square "i" buttons.',
 'Aquarium: flat vector tank dressing; "Room for 7 $200" too dim to read; the right column mostly empty.',
 'Cabin: "Out on deck" floats mid-screen, far from the door; the room is lit amber-orange.',
 'Half a HUD behind rooms: the depth and radar stay lit beside pause, the pearl store and the level-up while the plate is hidden.',
 'Death: the red "Drowned" lies over the wheelhouse\'s stack.',
 '"Version ... is out: tap to load it" sits over the Inventory frame\'s top bar.',
 'Smaller: ruled rings behind the hearstone; coloured square bullets on the rates card; a pale slider with a yellow thumb on the trap card; padlocks on a scroll\'s Load and Fill; capitals differ between item names.',
])
pic('screens_more.jpg', 'The chest reveal; revive; the bag; the Log; the aquarium; the cabin; pause; death.')
H('Looked right: leave alone', 2)
B(['Title and loading; the HUD by day, in the dark, at low air and in the sub; the talk plate with one and two replies and a threat in red; settings; the pause panel; the welcome and skip cards; the new-area moment and the level-up; the daily gift; the Pearls page; the shop\'s frame, signboard, tabs and plates; the tank room; the chart; the torn photograph.'])
H('Not reached', 2)
B(['The save lockers; the Old One\'s table card; Rebirth; the sub page, pause, journal, chart and settings at 667 x 375.'])

H('4. The code: what reading it found')
P('The full list with line numbers is docs/AUDIT_10_6.md. The profile\'s figures are from a desktop browser slowed four times, not from a phone, so they rank things; they do not time them.')
H('Changed today', 2)
B([
 'Phones dropped to 30 frames a second at 14 ms of work and only came back after 8 s under 9 ms; the title always ran at 30. It now holds 60 until the work no longer fits a frame. This is probably what "not 60" was.',
 'The seabed\'s picture was painted again every 3 m sideways and 1.5 m up or down, and drawn a fraction of a pixel off its own size. Wider margins and whole-pixel corners.',
 'The sky was painted every other frame; the boat and barge were repainted through every zoom; the far seabed\'s shapes were cut at columns of the screen; the tunnel\'s foreground heaps were pinned to the foot of the screen; the reef\'s foreground took one tint for the whole layer.',
])
H('Not changed: the main ones', 2)
B([
 'Animals painted in the browser on first sight (next-steps item 1).',
 'The seabed as one big repaint, and everything repainted at a zoom\'s ends (item 2).',
 'Posed animals stepping at 6-10 frames a second with no blending (item 8).',
 'The far kelp passes sideways at about half the world\'s pace but up and down at the world\'s own: it may be meant to hang from the waterline. Your call.',
 'Drawn live every frame though it never moves: the deep floor\'s lit edge (about 320 strokes), the floor\'s pebbles and shells, the brine pool (about 200 fills), the seep, the east cliff, the radar\'s face. The diver is drawn in full twice a frame in dim water.',
 'One lamp\'s light is walked through the rock four times a frame where once would do.',
])
doc.save('docs/PASS_REPORT_10_6.docx'); print('saved')
