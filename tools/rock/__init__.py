# (10.0.0, owner: the temple's rock edges, niche hoods, dark heaps and wall ends looked "like you got a finger and just
# smudge it on a white window"; "make your own game engine, even"; one standard for how walls end) THE ROCK BUILDER.
# Rock is modelled as solids and lit, so every edge is a real broken edge with its own shade.
#
# THE STANDARD: a wall ends in one of two ways only. It BREAKS (a real fractured edge: broken_wall, passage, niche),
# or THE LIGHT STOPS reaching it and it goes to black (opaque stone, darker and darker). Never soft, never see-through:
# no piece here has an alpha between stone and nothing, beyond the one pixel of its drawn edge.
#
# The plan it was built to:
#   1 solid.py     convex solids (cut planes), a depth-buffer renderer, light: sun, cast shadow, recess shade, a
#                  surface per rock (grain, pits, runnels, hackle steps), weathering that takes arrises off
#   2 fracture.py  how stone breaks: beds and joints (jointed), courses (masonry), columns (columns), a fallen piece
#                  (fragment), cracks (split, shatter), knocked corners, and hewing an opening out of blocks (hew)
#   3 pieces.py    what the game asks for: talus, boulder, broken_wall, niche, passage (+ settle, silt_bank)
#   4 sheet.py     the test sheet on the game's own dark ground (docs/v9_record/v10/rock_builder_tests.png)
#   5 first use    tools/bake_tunnel.py, tools/bake_sunken.py (the hall), tools/bake_temple_dressing.py (near_heap)
#
# References (Wikimedia Commons, looked at before building; kept out of the repository): "Jointed limestone (Columbus
# Limestone, Middle Devonian; lakeshore outcrop near Marblehead Lighthouse, Ottawa County, Ohio) 2" and "5"; "East
# face of Kirtlington quarry"; "Warton Crag Quarry, Sept 2015"; "Islande Jokulsargljufur orgues 2" and "Le Serre de
# Pal" (columnar basalt and its talus); "Rockfall - Oceanographer Canyon" (a fall under water, silted);
# "Blockhalde Kahleberg, Erzgebirge" and "Blockhalde Sonnwendstein, Semmering" (block fields); "Foot of a rockfall,
# Soay"; "Selseleh (Silsilis). Vue des grottes taillees a l'entree des anciennes carrieres" and "El Kab (Elethyia). Vue
# de l'interieur de la grotte principale" (rock-cut openings, Description de l'Egypte); "Snake door".
#
# Usage (from the repository's root):
#   import sys; sys.path.insert(0, 'tools'); import rock
#   rgba = rock.talus(w=6, h=2.4, kind='basalt', seed=3)             # numpy (h, w, 4) uint8, hard alpha
#   rgba = rock.boulder(size=1.6, kind='limestone', seed=2)
#   rgba = rock.broken_wall(w=7, h=5, kind='masonry', seed=4)        # mirror it for a wall ending to the left
#   rgba = rock.niche(w=4, h=3.6, nw=1.5, nh=1.9, kind='limestone', seed=1)
#   res  = rock.passage(inside_mask, x0, y0, ppm, kind='basalt', seed=57)   # res['rgb'], ['a'], ['shade'], ['sd']
#   rgb, a = rock.recess(mask, x0, y0, ppm, kind='limestone')         # only the cut, to lay over a painted wall
#   python3 tools/rock/sheet.py                                      # the test sheet
from .solid import Scene, Poly, box, rot, unit, noise, LIGHT, ROCKS
from .fracture import jointed, masonry, columns, fragment, split, shatter, knock_corners, hew
from .pieces import talus, boulder, broken_wall, niche, passage, recess, settle, silt_bank, BACKLIGHT
