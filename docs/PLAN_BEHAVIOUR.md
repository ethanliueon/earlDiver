# Animals: behaviour, glow, density, regions, routes, animations (owner, after 7.9.8): the plan

Agreed with the owner in conversation. Read CLAUDE.md's design philosophy first: made in advance (baked sheets,
scripted moments, hand-made routes), look before you draw (real reference photos first), real behaviour first.

## Fleeing and stealth
- A fish swims away at its own steady pace whenever the diver comes near, and never tires.
- With the lamp off he can sneak up on it.
- A missed swing sends it about 10 m away at twice its pace (was 5 m at 1.5x), then it swims on.
- Catching becomes a skill: approach in the dark, strike once. Reach and catch skills (Ambush, Cast, Snatch) matter more.

## Glow (bioluminescence)
- Light organs in their real places, smoothed for the size fish are drawn: a soft strip along the belly (lanternfish,
  hatchetfish: dim from the side), a small cheek lamp (dragonfish; the stoplight loosejaw a small red one under the eye
  and a small blue one behind it), a lure (anglerfish). Never the whole outline or skin.
- Each species its own pattern: some glow most of the time with irregular dark moments; some blink; some stay dark
  until startled; all get brighter when startled.
- Colour: muted, greyed sea-green and blue, dim; never bright cyan; red only where a species really has it.
- Painted into each fish's picture; only one brightness value per fish changes, smoothly and at random. Only a rare
  strong flash also lights the water.
- Found in 7.9.8 screenshots: dragonfish and loosejaw drawn as solid bright red bars; lanternfish and hatchetfish
  glowing cyan-white along the whole body. Wrong.

## Density by depth
- The twilight zone (about 200-1,000 m) is the busiest water (lanternfish, hatchetfish, krill, squid; it rises toward
  the surface at night). Below 1,500 m it thins; below 3,000 m it is sparse. Today it is inverted (200-800 m emptier
  than 1,500 m, because of the 7.3.8 deep-fill rules).
- After changing it: re-measure income (tools/econ/measure.cjs) and re-price, as the pricing rule says.

## Regions (from the map's profile)
- Home shelf (0-250 m) · home slope and canyon (to about 1,600 m) · seep basin (2,600-3,300 m) · the seamount (rising
  to about 300 m, Station 7 and Dave's on it) · the whale-fall plain (3,300-4,000 m) · the trench (4,800-5,100 m) · the
  west wall and the Old One's cave.
- Each species is more or less common in each region; none is banned. The home basin is not a friendly area: orcas
  and sharks pass through, big animals only less often. The seamount is the mid-game hunting ground. The deep plain
  and trench are empty and hostile.

## Route sections (signature animals)
- A route is a chain of short hand-made sections ("dive head-down to 1,200 m, 90 s", "hunt along the slope, 2 min").
  Dozens per species. A routed animal spawns like any other (by depth, place, chance) on a section that suits where he
  is. Followed, it carries on into the next section; left, it vanishes at the end of its current one once off screen.
- Rare trips outside the usual depths (2-5 %): a sperm whale shown as 200-2,000 m may turn up from 50 m to 3,000 m.
  Prices keep following the usual depths.
- **Sperm whales:** routes stay deep near home (run along the slope, do not come up); further out, deeper and longer;
  surfacing rare and only far from home. Docile at the surface (resting, even sleeping upright in a group);
  aggressive only when diving. The encounter: clicks speed into a buzz (the tell), the ram and click (500, stunned),
  it circles, a smaller chance it opens its jaw (800), then it leaves and will not come back for him for a good while.
- **Orcas:** a set loop round the sea (patrol the shelf, hunt over the wrecks, rest); meeting a diver they break off,
  attack, circle, then return to the route.
- **Elephant seals:** dive deep (to about 2,000 m) and come back up.
- **Humboldt squid:** spawning follows the time of day (shallower at night).

## Animals living their own lives (only among animals near him)
- Schools ball up and split round predators, then flow back. Small fish flee hunters, not only the diver.
- Swordfish slash sideways through a school, then turn back and swallow a stunned fish (no skewering).
- Humboldt squid hunt fish and turn on a wounded squid.
- Sharks follow blood: a bleeding diver draws them.
- Small deep hunters eat smaller fish nearby (an anglerfish taking a lanternfish): harmless to the diver.
- Rarely, deep: a sperm whale fighting a giant squid (from a real photo): the whale nearly upright, head down, the
  squid's body clamped in its long narrow lower jaw, its arms wrapped over the whale's head, coiling and slipping; a
  puff of ink; the whale swims off upward with it, or (rarely) the squid tears free missing an arm. About 20-30 s;
  photographing it is a rare reward; too close and the whale's clicks speed up.

## Animation sheets (made in advance)
- Each important species gets its actions drawn once into strips of frames (swim, turn, attack, eat, flee), played
  back, loaded by depth or region and dropped when far behind.
- Priorities: realistic mouths opening (jaw dropping, the gape, the snap shut); the Humboldt squid's six behaviours;
  the legendary anglerfish's jaw snap; the sperm whale (rest, dive, buzz, ram, jaw); the giant squid.
- Real reference photos first (now possible: image search works in this environment).

## Species to add
- Sea snakes (banded sea krait, yellow-bellied sea snake), the leopard seal (cold water), the elephant seal.
  No humpback or blue whales (they would fill the screen). The other 517 species stay.
