# Health, danger and levels (owner, after 7.9.8): the plan

Agreed with the owner in conversation. Read CLAUDE.md first (the design philosophy: made in advance, look before you
draw, progress through skill and gear, real behaviour first, readable on a phone, numbers that work).

## Health
- **Two dangers, two rules.** Air is the clock (how long you can stay; refilled only at the surface). Health is the
  danger (what can kill you while the clock is fine). The thing in the deep stays apart: its jaws kill outright.
- **Maximum health = 100 (base) + 10 per level + the suit's health (+ later the helmet's).** The starter wetsuit +20,
  the best legendary suit about +1,030. A new diver has about 120; level 25 with an exotic suit about 650; level 50 with
  the best suit about 1,620 (more in the alien world, with its own gear).
- **Recovery:** 1.5 % of maximum every 2 s once 30 s have passed without being hurt. Full at the boat.
- **Healing items** (used from the bag, each with a cooldown and a carry limit by rarity): bandage (stops bleeding,
  small fixed heal), field kit (a share of maximum health), surgeon's case (full health, no bleeding for a while).
  Field medicine, not potions. Health can be restored at depth; air only at the surface.
- **Blood stays** as it is now (the cloud in the water): bleeding drains a little health until it stops or is bandaged.
- **The sub:** its hull is its health, as now.
- **Display, for now:** a plain placeholder bar in the middle of the screen with "HP" beside it; the HUD is decided
  later (the owner keeps today's HUD; mock-ups A-I were all turned down). Nothing in today's HUD moves.

## Helmets (a future update)
- A helmet slot in the bag. No helmet: the wetsuit's hood covers his head and face (as today). A hard helmet encloses
  his head instead of the hood. A glass bubble helmet shows his face (the creator's face, later the painted heads).
- Helmets carry their own health, added to the total. Until then the suit carries all of it.

## Status effects (four)
- **Bleeding** (exists): a slow drain; sharks follow blood.
- **Poison:** jellies, lionfish, stonefish, cone snail; a slow drain, the bar turns sickly green.
- **Dragged:** a squid's arms, a downward current; pulled deeper while he kicks against it.
- **Stunned:** electric rays, a sperm whale's click; the controls go dead for a second or two.
- The marked eye stays where it is today (the owner: as a status it was not striking enough).

## Damage (every repeated effect capped per attacker per second; a few creatures per zone at first)
| Where | Danger | Damage |
|---|---|---|
| Reef, 0-50 m | Jellyfish sting | 5, then poison (2/s for 5 s) |
| | Lionfish spines | 8, plus poison |
| | Stonefish (stepped on or touched) | poison 30/s for 10 s (300), fixed, no antivenom |
| | Moray eel | 15 |
| | Fire coral, fireworm, long-spined urchin | small stings on touch |
| 50-200 m | Barracuda | 20 |
| | Reef shark | 40 + bleeding |
| | Titan triggerfish (near its nest) | 15 |
| 200-700 m | Humboldt squid | 25 a cut while held, a bite now and then about 40 + bleeding |
| | Swordfish / billfish charge | 200, the bill lodges a moment, then bleeding |
| 700-1,500 m | Sixgill shark | 120 + bleeding |
| | Giant squid | grab 300, arm scrapes small (capped), bite about 250 |
| 1,500-3,000 m | Siphonophore (seen only in the lamp) | 40 + poison |
| | Colossal squid | hooked arms (hard to escape), beak 500 |
| 3,000 m and deeper | Abyssal sleeper shark | 400 |
| Open water | Sperm whale ram and click | 500 + stunned |
| | Sperm whale bite (smaller chance, after the ram) | 800 |
| Anywhere | Slamming into rock at speed (sprint, dash, jet) | 5-30; gentle touches never hurt |
| Vents / brine pools | Scalding / poison | as health now, not the old variable |
| Anywhere | The thing | instant death |

The deep below about 3,000 m has few hunters: there the place itself is the danger (pressure, cold, vents, brine
pools, the dark) and the thing.

## Temperaments (per species, written by hand in its data; never a size rule)
- **Gentle:** sunfish, whale shark, basking shark, mantas, oarfish, most small fish.
- **Skittish:** most fish; flee (see PLAN_BEHAVIOUR.md).
- **Defensive:** big fish (and oversized legendaries) bite back when swung at; a miss makes them angrier.
- **Territorial:** morays, titan triggerfish: strike if you come too close.
- **Drawn to light:** Humboldt squid (and schools of them).
- **Drawn to the dark:** giant and colossal squid avoid bright light; they come for a diver whose lamp is off.
- **Hunter:** sharks, orcas, sperm whales (diving only), the sleeper shark.
- Small deep hunters (viperfish, dragonfish, fangtooth) never attack a diver: only big animals and legendaries do.
- **Noticing is a roll:** a hunter near you rolls whether it cares (hungry, curious); often it does not.
- **Every hunter shows a tell** before it strikes (a squid flashing red and white, a shark arching, a whale's clicks
  speeding into a buzz). Jellies, stonefish, coral and urchins have none: touch them and it is on you.

## The lamp, at the centre
- Lamp on: see stingers and fish; draws Humboldt squid and the thing.
- Lamp off: hidden from the light-drawn; swim blind into tentacles; giant and colossal squid come.

## The Humboldt squid
- Packs of 4-8, 200-700 m (and into the shallows at night, following their real daily rise), drawn to light and schools.
- Behaviours (each its own baked animation): inspect, circle flashing red and white, strike arms first, grab and drag,
  bite, give up (only when he is inside something: the sub, a cave or a gap too small; a wall does not save him).
- **The drag:** grabbed, he is *Dragged* down; the first 15 m cannot be escaped; after that the grip weakens the further
  he is dragged. He tears free when his upward speed beats its pull for a moment (fins, Sprint, Gust and every speed
  skill count), sometimes helped by its grip slipping. Siphon, Dash, a Heart's burst or a light burst break it off;
  Shoal's school is a decoy; Ironskin blocks the cuts. While one holds him the pack circles and darts in to bite.
- Readable without new screens: its arms round him, the depth climbing, his kicks straining.

## Levels and experience
- Levels 1-50; each level +10 health and a few pearls; a rank every ten levels: Apprentice Diver (1-9), Adept Diver
  (10-19), Master Diver (20-29), Legendary Diver (30-39), Abyssal Diver (40-50).
- Experience: catches by rarity times depth (common 10, uncommon 25, rare 60, exotic 250, legendary 2,000; times
  1 + depth / 1,000), a first-time species 5x, photos half a catch, quests 200-5,000, depth achievements (they also give
  pearls). The same for a fish whatever your level; each level needs more than the last. The 10-hour story ends about
  level 25-30; level 50 is the long goal (60-80 hours).
- The 5,000 m achievement gives a diver's first mythical skill: Hadal Heart (the one exception to "mythicals only by
  combining three legendaries").
- Level-up: the game's own gain effect. Shown for now beside the placeholder health bar.

## Health skills (a new family) and hybrids
- Heal over time (rare), more maximum health while it runs (exotic), double health (legendary), a Heart that doubles
  health, heals and stops bleeding (mythical).
- Only some hybrids heal: every Heart gives health back in its first 10 s (as they give air back), Ironskin, Breath.
  Sprint, Lighthouse, Echo and the rest stay pure.

## Order of building
Health core and the placeholder bar; statuses; levels; temperaments and tells; hazards; the Humboldt squid; healing
items, suit health and health skills. Re-measure income after anything that changes deaths or catches.
