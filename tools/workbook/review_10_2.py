# (10.2.0) The owner's review of everything since 10.0.27: each change, its picture, and one question for him.
#   python3 tools/workbook/review_10_2.py  ->  docs/REVIEW_10_2.docx
from docx import Document
from docx.shared import Cm, Pt
V = 'docs/v9_record/v10/'
ITEMS = [
 ('Narration removed (10.0.28)', None, 'Every line that described what the screen shows is gone (58 lines). 14 short starred italic lines are left, such as "*A new mark on your chart.*". Not pictured: play any talk to see it.', 'Are 14 starred lines still too many, or about right?'),
 ('The doorway and the temple front as real rock (10.0.29)', 'rock_10_0_29.png', 'The door is cut in a basalt outcrop rooted in the cliff. The temple front is built of squared blocks, one tower\'s corner fallen.', 'Does the rock now read as rock, or is anything still smudged or blocky?'),
 ('The temple front in the game (checked now)', 'temple_front_10_2_0.png', 'Left and right halves of the front, lit by the diver\'s lamp, with your two paintings and the colossi.', 'Anything wrong with the front as it stands in the game?'),
 ('Lines at cliffs gone, boulders given faces (10.0.30, 10.0.32)', 'rock_10_0_32.png', 'Three ruled lines that stood at every cliff are gone. Big boulders wear the cliffs\' painted faces and are no longer black inside.', 'Do cliffs and boulders look natural now?'),
 ('The temple\'s silt and the grey sub\'s front view (10.1.3)', 'drift_sub_10_1_3.png', 'Top: the silt is a smooth bank with half-buried stone chips. Bottom: the grey sub\'s side view, my front view of her, and one of your own front views beside it.', 'Is my front view good enough for the moment she turns, or will you make one?'),
 ('The silt in the tunnel, and the shop\'s chosen item (checked now)', 'tunnel_shop_10_2_0.png', 'Left: the tunnel\'s chamber with the new silt along the floor. Right: Dave\'s shop with a Unique item chosen; its picture carries the moving sheen.', 'Is the silt too plain, or right?'),
 ('Chart marks and the map opening with the story (10.1.0)', 'chart_tiers_10_1_0.png', 'Left: every place people have told him of, pencilled in by hand. Right: the chart before the trench opens, the unknown water left as bare paper. Below: stills of the legendary finish.', 'Is the handwriting readable enough on your phone? Should the unknown water be blank, or faintly sketched?'),
 ('Moving tier effects (10.1.0)', None, 'See the clip clip_tier_live_10_1_0.mp4: the Black Lung and the Oarfish Crest (legendary), then an exotic suit, then a Unique tank, each on the bag\'s item card.', 'Are the effects too faint, too busy, or right? Should exotics also get lit signs?'),
 ('Faces: every portrait now (10.1.1 to 10.1.3)', 'faces_all_10_2_0.png', 'All portraits as they are in the game now: profiles pushed a little (noses, lips, chins), moles, pocks and faint scars, softer jaws, June\'s mouth plainer, Finn\'s pale hair patch gone, the three smooth faces sharpened.', 'Which faces still look too perfect? Name them and what is wrong.'),
 ('Faces: before and after', 'faces_shape_10_1_2.png', 'Pairs, before on the left: Finn (both faces), June (both faces), Kade, the crewman, Ellis, the student.', 'Should Finn and June be pushed further?'),
 ('June on the real talk plate, small phone', 'talk_june_10_2_0.png', 'How big a face really is in the game at 667 x 375.', 'At this size, do the faces bother you less?'),
 ('The crew\'s banded helmet (10.2.0)', 'crew_helmet_10_2_0.png', 'Top: the helmet large, beside the copper and glass ones. Bottom: the crew wearing it at the blockade. See also the clip clip_blockade_10_2_0.mp4.', 'Is the helmet right? Should the band be a stronger colour so it shows from far off?'),
]
d = Document(); st = d.styles['Normal']; st.font.name = 'Georgia'; st.font.size = Pt(11)
for s in d.sections: s.left_margin = s.right_margin = Cm(1.8); s.top_margin = s.bottom_margin = Cm(1.6)
d.add_heading('Hatchetfish: review of versions 10.0.28 to 10.2.0', 0)
d.add_paragraph('Everything built since the blockade clip, with a question on each. Answer by number; "fine" is a full answer. Two clips come with this document: the tier effects and the blockade with the new helmets.')
d.add_paragraph('Play link: https://raw.githack.com/ethanliueon/earlDiver/claude/fish-mobile/index.html')
for i, (t, img, what, q) in enumerate(ITEMS, 1):
    d.add_heading(f'{i}. {t}', 1); d.add_paragraph(what)
    if img: d.add_picture(V + img, width=Cm(17.2))
    p = d.add_paragraph(); r = p.add_run(f'Question {i}: '); r.bold = True; p.add_run(q)
d.add_heading('Not seen or not done', 1)
for x in ['The grey sub\'s front view mid-turn in the game: built, not yet seen in play.', 'The banded helmets up close (the ambush, the Station watch): only seen in the wide blockade view.', 'The hardware of the Haul, hut, yard, bell, cage, Academy and the crew helmet was modelled from memory; photographs from you would let me correct them.', 'No hoses on the crew.', 'Damage was never re-tuned after suits got their own health: a mid-game diver is two to three times harder to kill.']:
    d.add_paragraph(x, style='List Bullet')
d.save('docs/REVIEW_10_2.docx'); print('written', len(ITEMS))
