# (9.29.2) Writes docs/PASS_REPORT_9.29.docx: the screenshot pass of 28 December 2026 and the reading of the ?story2
# script, as numbered points for the owner to answer one by one. Pictures: docs/v9_record/pass_9_29 (the pass's sheets,
# made with tools/tests/pass.cjs). Run: python3 tools/workbook/pass_report.py
import os
from docx import Document
from docx.shared import Pt, Cm

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PIC = os.path.join(ROOT, 'docs', 'v9_record', 'pass_9_29')

# a section: (title, picture names or [], [points]); a point is (kind, text): Q a question, C a comment, B a bug, R a recommendation
S = []
def sec(title, pics, pts): S.append((title, pics, pts))

sec('How this was done, and what I could not see', [], [
 ('C', 'About 150 screenshots at 844 x 390 and a room check at 667 x 375, the diver placed by script (tools/tests/pass.cjs), then the whole ?story2 script read line by line against the code.'),
 ('C', 'Not seen, so not judged: animals close up (my placing never got one in frame), the journal with animals in it, the thing alive (it killed him at once in my test), the squid fights, the fleet, the cage with him in it, the Old One\'s face, the chest reveal, Rebirth, the tutorial\'s middle steps, anything in motion, and sound. Every point below on those is from the code or the notes, and says so.'),
 ('C', 'Shots are from a headless browser. Three things below may be the browser\'s own doing and need your phone to settle: the grid in the water, the hard-edged light bands, the blue beam.'),
])

sec('Bugs and probable bugs (clear fixes, no design decision)', ['03_quests_settings_profile_chart', '06_deck_subpage', '05_pearls_gift_cabin_aquarium', '11_zoom_40m_900m'], [
 ('B', 'The chart says "Click the sea to set a marker (K)". A mouse and a keyboard key, in a phone-only game.'),
 ('B', 'The yellow banner ("The B-7M refit: $550", "A better sub is for sale...") is drawn over the sub page and over the aquarium\'s tabs. The rule is that banners wait while a room is open. Seen at both sizes.'),
 ('B', 'The cabin\'s desk computer still shows "Bayside Marine Supply" on its screen. The websites were removed in 9.9.0.'),
 ('B', 'Finn\'s shop loads its portrait from a file called tomas_b.png, and the shop is "Finn\'s Station" for the whole game although Finn is only a welder there and dies half way. After his death the portrait goes and the name stays.'),
 ('B', 'A faint regular grid (a diamond lattice) lies over the water at 40 m and in the lamp\'s beam deeper down. It is there with both light renderers, so it is not the GPU light. It may be the screenshot\'s scaling; please look at 40 m on your phone.'),
 ('B', 'In the kelp at 18 m the light shafts are vertical bands with ruled edges, like panes of glass.'),
 ('B', 'In every shot inside the sub, a faint second diver hangs in the water about 20 m ahead of it. Either a real bug or my placing; I will check with a real boarding.'),
 ('B', 'At 1,500 m the depth figure showed two digits on top of each other ("1502" with a 4 and a 2 overlapping) while it rolled.'),
 ('B', 'With the level-up moment open, the level number sits exactly on top of the diver, who shows through it.'),
 ('B', 'The scroll shelf cuts descriptions off with "..." ("For 30 s your suit holds to 1.5 times its rated...").'),
 ('B', 'Dave\'s Sell side prices scrolls in cash ($750 for Sprint, millions for a Heart). The rule says scrolls sell for pearls, from the bag. One of the two is wrong.'),
 ('B', 'Rules that contradict the screen: the rulebook says "red means danger and nothing else", but every main button is red (Dive, Resume, Claim, Buy, Set it, the tab that is on, the three Ability buttons). See the question on this below.'),
])

sec('The first minutes', ['01_title_creator', '02_deck_bag_journal'], [
 ('C', 'Good: the title, the loading gauge with the hatchetfish, the opening on black.'),
 ('Q', 'The creator\'s face and the HUD portrait are a smooth vector drawing. Every other face in the game is your painted portrait. The player\'s own face is now the weakest face in the game. Do you want to paint or generate a set of player busts (say 6 to 8 heads, both sexes) in the cast\'s style, replacing the mix-and-match face? That loses the hair and skin sliders. Or keep the sliders and I try to bring the vector head closer (grain, brushed edges, the cast\'s light)?'),
 ('Q', 'The opening says "diver wanted, gear provided". Two minutes later Margaret charges $1,000 for the gear. Nobody remarks on it. Should the player get a reply ("The notice said gear provided") so the con is noticed and enjoyed?'),
 ('C', 'The first welcome card is "Skip the tutorial? Are you sure?" with a red Skip. For a new player the first choice on screen is a way to skip.'),
 ('Q', 'At 12 m in open water the screen is a flat blue gradient with a diver in it. No floor, no fish, no far shapes. Should open water near the surface always carry something (far kelp, a school passing, the boat\'s hull above)?'),
])

sec('The HUD and controls', ['07_reef_kelp', '09_900m_to_3500m'], [
 ('C', 'Good: the anglerfish plate, the radar, the fanged action coins. They read as one family.'),
 ('C', 'The plate is small at 844 wide: the air and health figures and "Lv 1" are about 5 px tall. They are there but cannot be read at a glance.'),
 ('Q', 'The bag count ("0 / 5") floats at the bottom centre on nothing. Should it sit on the plate or by the net button?'),
 ('Q', 'The lamp\'s beam is white where it lands on rock but reads blue-violet in open water from about 300 m down. The rule says one colour at every depth. Is the blue haze wanted?'),
 ('C', '"Pressure x3.6" is in a pinkish red, small, under the radar. As the main warning that you are too deep it is easy to miss.'),
 ('C', 'Going too deep draws a jagged many-sided ring with straight cracks round the screen. It looks like a coded polygon, not glass or water.'),
 ('Q', 'The left menu column is one small "v" with a red dot. A new player has no idea the journal, quests and chart are behind it. Keep it folded, or show the three tiles for the first hour?'),
])

sec('Rooms and panels', ['04_shops_store', '20_legendary_kit_store', '22_item_card_scrolls_pets', '23_helmets_coins_test_sell', '26_overdepth_tank_trap', '27_small_phone'], [
 ('C', 'Good: the shop screen with the keeper\'s portrait is the best screen in the game. The tank room is close behind. The steel kit holds together at both sizes.'),
 ('Q', 'Red buttons. In Vampire\'s Fall the "do it" button is red too, so I think the screen is right and the rule is too strict. Proposed wording: "red is danger in the world and in words; on a button it means the one thing to press". Agree?'),
 ('C', 'The journal, quests and chart are still the old paper book with rounded pill tabs outside it. Next to the steel kit the pills look like a web page. The rule says the journal is the one book, so the book stays; the tabs could be the kit\'s steel tabs or leather page markers.'),
 ('C', 'The chart is small and coarse: one silhouette, four labels in tiny type, most of the page empty paper. For a game about going deeper it sells the world short.'),
 ('C', 'Bag: item pictures in the slots are about 30 px wide and dark on dark. Thirty skill scrolls in the locker are the same purple square. I cannot tell two apart without tapping.'),
 ('C', 'Item card for a skill: three red buttons in a row (Ability 1, 2, 3), a bright cream bar of charges that reads as gold, Load and Fill with pearl prices nobody has explained. It is the most crowded card in the game.'),
 ('Q', '"For you" in every shop shows a level 1 diver things for $292,000. Should "For you" only show what he could use and nearly afford?'),
 ('C', 'Item pictures in shop wells: suits are a horizontal tube with two short tubes for legs, in one flat colour each. They read as the same object recoloured. Several top items (Abyssal Hardsuit, Iron Lung, Ember Suit) are bright yellow-gold, which the palette forbids.'),
 ('C', 'The pearl store uses the same green bundle of notes four times for four cash offers, and three near-identical buckets for pearls. Bigger offers should look bigger.'),
 ('C', 'Helmets: the copper helmet is orange, the Seraph helm is white with wings and a halo. Both are outside the mood (no orange, nothing cheerful).'),
 ('C', 'Pets tab: "Unknown. Catch one to unlock" ten times. The rule says pets come only from pearls; the tab says they come from catching. A new player sees a wall of black squares.'),
 ('C', 'The Test tab is still in the shop (expected until release).'),
 ('C', 'The cabin is the oldest art left: flat wood planks, a flat green door, vector furniture. Beside the tank room it looks like a different game. Same for the aquarium\'s "open display" (a teal gradient with ruled rays and line grass).'),
 ('C', 'The sub page: the sub is olive green in a game that retired olive. All the subs on the page and in the water are the old painted-in-code hulls, while Kade\'s fleet are your pictures.'),
])

sec('The world: surface, reef, mid-water', ['06_deck_subpage', '12_hut_barge', '07_reef_kelp', '11_zoom_40m_900m', '24_reef_whalefall_death'], [
 ('C', 'Good: Margaret\'s hut, Ossie\'s barge, the island\'s huts, the Academy\'s domes, the whale fall, the landing\'s bell. These look made.'),
 ('C', 'The surface is the weakest part of the world. The sea is one flat turquoise, the horizon a ruled line, the waterline on a hull a ruled white line, the clouds a blur. It is bright and cheerful, the opposite of the mood, and it is the first thing a player sees.'),
 ('C', 'The Margaret (boat) is flat vector shapes with a yellow "SELL" sign. It is the player\'s home and looks older than everything round it.'),
 ('C', 'Kelp: every blade is the same leaf at the same size, evenly spaced up the stalk, flat olive. It is the most repeated shape in the first hour.'),
 ('C', 'The seabed: a smooth polygon outline with a flat fill and a speckle. Boulders are low-polygon solids with flat faces. The brain coral is a ruled spiral pattern.'),
 ('C', 'Cliffs in the lamp at 900 m read as a brick wall: rectangular blocks in courses.'),
 ('C', 'From 150 m to 1,500 m nearly every shot is a black screen with a cone of light and nothing in it. I know it is meant to be dark, but in ten placings I never had an animal in the beam. I need to check spawn density properly before saying it is a problem.'),
 ('Q', 'The Station from below is plain grey slabs and cylinders. The docking collar was modelled and baked and looks real; the Station itself was not. Do you want the Station built the same way?'),
 ('C', 'Dave\'s Haul is a mustard-brass boiler with a flat "HAUL" board and a life ring. It is the old palette and the old flat style.'),
 ('C', 'The island: the palm\'s fronds are flat green combs, the sand a flat tan fill, the sun a soft blob.'),
 ('C', 'Kelp forest, Atlantic mackerel, Alaska pollock, a California garibaldi and a coconut island share one reef. Fine for a made-up sea, but see the realism questions.'),
])

sec('Sunken Sand (the temple)', ['17_temple_tunnel', '18_hall_cave', '19_zoom_temple'], [
 ('C', 'This is the part that most looks generated, and the part most out of the game\'s mood.'),
 ('C', 'The murals are bright, clean and evenly lit from the front: cream, orange, turquoise. At 1,250 m in a tomb lit by three fires they glow like a museum display. The lamp and the fires do not seem to light them; they are simply bright.'),
 ('C', 'The same panels repeat within a few metres (the procession and the sun boat twice in one corridor), with ruled joins between them. It reads as wallpaper.'),
 ('C', 'The colossi: the crossed hands read as breasts, the crown as a tall hat, the face is a smooth mask. They are not at the level of the hut or the collar.'),
 ('C', 'The flames are three-lobed cartoon flames on identical stands. Fires burning under 1,500 m of water are never explained by anyone.'),
 ('C', 'The black heaps along the foot of the screen in the tunnel read as smoke or blots, not rubble.'),
 ('C', 'The hall\'s columns are smooth blurred cylinders.'),
 ('Q', 'The bigger question: real Egyptian gods (Osiris, Anubis, the weighing of the heart) in a sea with no Egypt. It feels borrowed. The game already has its own signs, its own Old One and its own word. Would you rather the temple belong to an invented people of this sea, who carved the Old One, the thing, wakelings and hatchetfish in an Egyptian-like manner? Your eight walls would need repainting, so this is a real cost. Or is Egypt the point?'),
 ('Q', 'Nobody speaks a line in the temple, and after the door nothing in the story needs it. Ten steps lead to a place that is a shortcut past two guards. What is the temple for? (Part 2? The way "out"? The Drowned Order\'s home?)'),
])

sec('What looks generated, what looks geometric, what is good (ranked)', [], [
 ('C', 'Good, keep as the standard: the cast portraits and the talk plate; the shop screen; Margaret\'s hut; Ossie\'s barge; the tank room\'s hatches; the docking collar; the whale fall; the title; the radar and action coins; the Log\'s papyrus note.'),
 ('C', 'Looks generated: the temple murals (bright, flat, repeated); the colossi\'s faces; the three-lobed flames.'),
 ('C', 'Looks coded or geometric, worst first: the surface sea and sky; the kelp\'s identical leaves; the seabed outline and low-polygon boulders; the brick-like cliffs; the Station\'s slabs; the suit and tank pictures (tubes); the player\'s vector face; the cabin; the over-depth crack ring; the journal\'s pill tabs; the thing\'s teeth in the kill (a row of grey triangles); the palm; the light bands in the kelp.'),
 ('C', 'Out of palette: the yellow-gold suits and lungs; Dave\'s brass Haul; the orange copper helmet; the winged white Seraph helm; the yellow Sell sign; the cream charge bar; the cheerful turquoise sea.'),
])

sec('What I can do, and what I cannot', [], [
 ('C', 'I can do well: hard objects modelled as solids, lit and baked (the Station, the Haul, the boat, subs, boulders and rock from a height field, a new diving helmet, the cabin as a baked room); cutting, grading and fitting your pictures; layout; fixing every bug above; lighting the murals properly from the fires and the lamp so they sit in the dark; ageing them further; breaking up repeats; rewriting dialogue; balance passes with numbers.'),
 ('C', 'I can do passably with references: water surfaces and skies as baked pictures; kelp with varied blades; cliffs from your rock photographs.'),
 ('C', 'I cannot do well from nothing: faces, statues with faces, painterly organic things, animals at the level of a painted portrait. For those I need your pictures (or pictures from your image tool) to cut and fit.'),
 ('Q', 'For the surface, kelp and seabed, would you send reference pictures of the look you want (a painted sea, a kelp forest, a reef floor), or shall I find photographs and show you a test of each before changing anything?'),
])

sec('3D assets and pictures not made yet', [], [
 ('C', 'Rooms the story already talks inside but the game never shows: Kade\'s room in the Station ("warm and dry, smells of coffee", the shelf of helmets, the big window), the Haul full of people in lab coats, the Listener\'s tent and its radio, June\'s blue door. Today the diver floats outside in the water while the text says he is indoors.'),
 ('C', 'For the five interceptions: the old wreck with the ship\'s bell and the ring of lanterns, the Academy\'s little sub and the logbooks, Dave\'s battered sub that noses up the beach, Nell (a face), the Drowned Order (a face or a figure), the things they give.'),
 ('C', 'Small story things: the brown cloth with the word, the photograph of the door\'s signs, the carved stones held up (done), the recorder (done), the hearstone (done).'),
 ('C', 'Promised in notes: a young Margaret for the torn photograph, the Station crew\'s banded helmets, seated colossi for the temple front, the moving effects for exotic and legendary items.'),
 ('C', 'My own list from this pass: the Station as a baked solid, Dave\'s Haul, the Margaret, the player\'s subs to match the fleet\'s pictures, the cabin, boulders and seabed, player busts, suits and tanks as real objects, a surface sea and sky.'),
])

sec('The story (?story2): things that do not add up', ['21_talk_plates'], [
 ('Q', 'What is "the way out of here"? The whole ending rests on it: the hearstone lets you hear "the way out of this sea", Kade "goes through", Finn wakes somewhere that "isn\'t dark". But the game opens on a harbour wall, so the player sailed in. Nothing says anyone is trapped. Who cannot leave, and why? One clear statement early (boats that sail out come back; nobody who arrives leaves) would give the ending its stakes.'),
 ('Q', 'What does Kade actually want? He says "I have waited twelve years to be what you are" (a wakeling). How does going through make him one? Or does he want to leave? The script gives both.'),
 ('Q', 'Kade has "looked for one of us for twelve years". June is a wakeling who died eleven times, keeps the shipyard in plain sight, and is the sister of Kade\'s own diver. Margaret knows, the Listener knows. How has Kade never known? Did June hide it, and from when?'),
 ('Q', 'Wakelings wake on the Margaret\'s deck. Finn dies at 1,000 m and wakes on "the other side". Why there? Because the thing took him? Because the door was open? The player has been taken by the thing many times and always woke on deck.'),
 ('Q', '"He\'ll kill him. You know he will." Finn cannot stay dead; that is the whole point of him. What can Kade do to a wakeling that the sea cannot?'),
 ('Q', 'If the player sells the misspelt word, he is paid $10,000,000 in real game cash (I checked the code). That buys everything in the game at once. Intended? If not: paid in something he loses in the cage, or a far smaller sum.'),
 ('Q', 'Margaret has known the word and the cave for thirty years and wants the way out. Why did she never use it? (She is not a wakeling and cannot reach 1,800 m? She is afraid? She was waiting for someone the sea gives back?) One line would close it.'),
 ('Q', 'The word is not needed for the stone: it hangs under a buoy at the surface where anyone could take it. The Old One only says where. Is that the joke (everyone looked down), and is it enough of a payoff for the word?'),
 ('Q', '$300,000 or three stones lying at 70 to 120 m near her hut. Nobody will pay. Should the stones be hard (deep, guarded, timed), or the price small, so it is a real choice?'),
 ('C', 'The blockade: two guards stop a diver who has fought a hundred squid, while Dave has a gang with guns and subs. Then for the fight at the trench\'s mouth "every Hunter" is suddenly there, west of the guards, with no word of how they got past. Did they all push through the door?'),
 ('C', 'Margaret sends him to Kade to ask about a door whose only use is getting past Kade\'s own guards, and Kade does not notice or care why he is asking.'),
 ('C', 'Kade threatens the old Listener ("I\'ll take care of him"). Nothing comes of it. The Listener is fine at the end.'),
 ('C', 'Dave went through the door "forty years ago", Pryce has fed squid "forty years", the Order has kept the door "a thousand years", Pryce reads "guardian\'s leave", and the answer is "push harder". Funny once, but it makes Pryce, Margaret, Kade and the Listener all wrong for five steps. Is the anticlimax what you want from the longest chain in the story?'),
 ('C', 'Branch errors. If the player did not follow Ossie into the water: Finn still says "the one who went down after the old man", Kade "my crew watched you go into the water after that old man... climb out an hour later", and Margaret "I\'ve seen you go under and not come up, more than once" even if he has never died. Kade says "an hour later", Margaret "the next morning".'),
 ('C', 'Branch error. "$500?" answered by "I heard you the first time, and the second time" only makes sense if he said "Make it $500" a step earlier.'),
 ('C', 'Branch error. At the end Margaret says "I told you not to let him go alone". She only says that in the cage scene, on the path where she is taken and is not at the tent.'),
 ('C', 'Finn\'s death has no moment. Kade says he sent him, the step says "go to Finn on the landing", and the next step is "Tell June". The player is never shown or told that he is dead; he just knows.'),
 ('Q', 'Why do the Hunters hunt squid? Nobody says what a squid is worth or to whom. Dave\'s motive is "I\'m not a complicated man".'),
 ('C', 'Ansel\'s discovery (the squid are not attacking, they are fleeing the trench) is the best idea in the script and only exists on an optional path that is not built. On the main path the player helps kill "the big one" and nobody ever learns it was wrong.'),
 ('C', '"Reach 3,000 m... the bottom of it." The trench in the game is 5,100 m and the chart says abyss at 4,000 m.'),
 ('C', 'Rescued scientists are taken from the Academy at 170 m down to the Haul at 1,200 m, half drowned.'),
 ('C', 'Ellis wears a white lab coat in his portrait. The Academy\'s people are "people in lab coats". He reads as one of Pryce\'s, not Kade\'s.'),
 ('C', 'Lanterns mean two opposite things: a lit hand lantern marks whoever wants you (the quest sign), and Margaret says of lanterns "you don\'t follow them".'),
 ('C', 'Too many unexplained powers for one sea: the thing, the Old One, the squid\'s big one, the Drowned Order, the door\'s guardian, the Egyptian gods, the sound in the radio. The Listener ties two of them together (the radio\'s sound is the thing). Which of the others are the same thing?'),
 ('Q', 'Why "hatchetfish"? It is the title and the word, and the Old One is an anglerfish. Is there an answer you know and are holding for part 2?'),
 ('C', 'Parker is introduced as someone who "doesn\'t like new people" and then gives Kade orders. Who he is can wait for part 2, but Kade\'s introduction undersells him to the point of contradiction.'),
])

sec('The story (?story2): the voice', [], [
 ('C', 'Better than the old script. People answer what was said, the replies each get their own answer, Kade\'s "[name]" tic is noticed by Finn, Dave is funny, June\'s door scene and Finn\'s "would you stay for a bit" are the best pages in the game.'),
 ('C', 'Margaret switches dialect. "Gonna", "wanna", "ACTUALLY", "YES, YES!!!" sit beside "Mind the wall", "Course you will", "I\'d as soon it was me". The first are from your own notes; the rest of her, and everybody else, is British. Which is she?'),
 ('C', '"Oh, and one more thing" twice in a row in her first talk, and again in the next step. Once is a habit, three times is a mistake.'),
 ('C', 'The debt runs $1,000, another $1,000, $750, $600, $500, then $100,000,000. The haggling is five steps of one joke before the story starts. I would cut one (the pot or the timber).'),
 ('C', 'Nearly every reply point offers "..." or "*say nothing*". After twenty of them it stops being a choice.'),
 ('C', 'Narration says he is inside rooms the screen does not show (see the assets list). Until the rooms exist, narration could say what the screen shows: he talks to Kade at the big window from outside.'),
 ('C', 'Small capitals for every line of this. It is 673 plates. I still think dialogue should be in ordinary letters, as the style guide says.'),
 ('Q', 'Do you want ?story2 made the default now, with the fixes above, and the old script removed? Two scripts in the code will drift.'),
])

sec('Realism (small things a player may notice)', [], [
 ('C', 'People talk under water with no word on how (helmets with radios would do it in one line).'),
 ('C', 'A free diver in a suit works at 1,300 m; people live at one atmosphere at 300 m and 1,200 m and step in and out. Fine as fantasy if the game never pretends otherwise; the "Pressure x3.6" warning does pretend.'),
 ('C', 'A lamp left at 300 m "a while back" is still burning; a tape recorder from "a few years ago" at 700 m still plays.'),
 ('C', 'Margaret keeps shop from a hut at 30 m and is never seen on the boat that carries her name and buys the fish. Who is at the Sell door?'),
 ('C', 'Ossie died where the Station "watched on the scope", 1.2 km away.'),
 ('C', 'A crab writes in the sand. (I like it. It is the one piece of pure whimsy and it works because nobody explains it.)'),
 ('C', 'Cold-water kelp, a tropical coconut island and species from three oceans in one bay.'),
])

sec('Systems and balance (from the code and notes, not from play)', [], [
 ('C', 'Health: a legendary suit (about 1,000) plus a legendary helmet (550) plus 10 a level against damage that was never re-tuned. The new dangers (cold, nicks, the voices at 200) are small against that. A geared diver is probably very hard to kill by anything but the thing and his air.'),
 ('C', 'Pearls: 10 for travel, 50 to 150 a revive, 250 a helmet, charges for skills, restocks at 50. Daily income is about 10 plus levels. I have not checked whether a free player can use skills at all after the first week.'),
 ('C', 'Three currencies of progress in the shops (cash, pearls, old coins) plus charges, loads and fills on skills. The skill card is where a new player will get lost.'),
 ('Q', 'Would you like a measured pass: I play the numbers for a free player and a paying one over the first ten hours and show you where each runs dry?'),
])

sec('Direction', [], [
 ('Q', 'The rulebook says the game is "being small and alone in water bigger than you". The story is now a busy sea: five factions, a dozen named people, shops at three depths, guards, fleets, a temple. Both can be good, but they pull apart. Is the loneliness still the heart, with the people as rare lights in the dark, or is this now a populated RPG under water? The answer decides how much of the next work goes to the open water and how much to rooms and scenes.'),
 ('Q', 'If you could only have three of these before release, which: (a) the surface, boat and cabin repainted; (b) the story\'s rooms; (c) the temple brought to standard; (d) the interceptions built; (e) item and animal art; (f) balance and economy; (g) the kelp, seabed and cliffs?'),
 ('Q', 'Is there a release date or a state you would call ready? The wrapper is set up and the test shop is still on.'),
])

doc = Document()
st = doc.styles['Normal']; st.font.name = 'Georgia'; st.font.size = Pt(10.5)
for s in doc.sections: s.left_margin = s.right_margin = Cm(1.8); s.top_margin = s.bottom_margin = Cm(1.6)
doc.add_heading('Hatchetfish 9.29: the screenshot pass and the story, point by point', 0)
doc.add_paragraph('28 December 2026. Numbered so each can be answered by its number. Q is a question for you, B a bug, C a comment. Nothing here has been changed in the game.')
n = 0; counts = {'Q': 0, 'B': 0, 'C': 0, 'R': 0}
for title, pics, pts in S:
    doc.add_heading(title, 1)
    for pk in pics:
        f = os.path.join(PIC, pk + '.jpg')
        if os.path.exists(f): doc.add_picture(f, width=Cm(17.2))
    for kind, text in pts:
        n += 1; counts[kind] += 1
        p = doc.add_paragraph(); r = p.add_run(f'{n}. [{kind}] '); r.bold = True; p.add_run(text)
out = os.path.join(ROOT, 'docs', 'PASS_REPORT_9.29.docx'); doc.save(out); print(out, n, counts)
