# Who you meet, and what it pays (planned with the owner after 7.33.2; built in 7.34.0, see CLAUDE.md for what changed in the money)

The real ocean decides **who** is met and in what proportions; the game decides **how many** and **what each pays**.
Income = animals met per minute x caught x price. Value per animal is the engine of progression; realism shapes the mix.

## 1. Ranges: one squeezed range per animal, and it is the rule
- Every animal has **one range**, its journal range, used for the journal, for where it is met and for its price. A range
  that runs below the map's floor (5,100 m) is squeezed in proportion to end there (as prices already are: gameBand).
- Inside it: common, busiest through its middle and lower part. Above it: a rare stray, falling away fast (about a tenth
  as likely halfway from its top to half its top's depth, almost never higher). Below it: **never**.
- Night migrators keep rising at night as now (MIGRATORS, NIGHT); nothing rare or above ever comes above 100 m.
- Moving an animal deeper raises its price (price follows its own range): intended, deeper is harder to reach.

## 2. Near-floor swimmers rise off the floor
Grenadiers, cusk-eels, snailfish, amphipods, cirrate octopuses and the like swim up to **500 m above the floor**: full
strength in the lowest 250 m, fading to nothing at 500 m; always within their own range. (Today: within 25 m.) On this map
that matters on the home slopes (1,000-2,300 m, mostly walls), over the basin and ledges (floor 3,000-3,700 m) and over the
western plain and pit (floor 4,850-5,100 m, so from about 4,350 m down).

## 3. Rarity fixes
- **Schooling animals are never exotic; exotics, legends and undocumented always appear alone.** To rare: Veiled
  Anglemouth 525, Greater Argentine 519, Splendid Alfonsino 545, Black Cardinalfish 546, Stout and Goiter Blacksmelt
  516 518, Baird's Slickhead 520. Atlantic Bluefin 39: exotic, alone. Risso's Dolphin 281: exotic, alone, camera only.
- **Exotics that are common in real life become rare:** Pacific Viperfish 319, Common Fangtooth 510, Sawtooth Eel 523,
  Snipe Eel 329, Vampire Squid 150, Triplewart Seadevil 323; and three priced like ordinary fish though labelled exotic:
  Giant Grenadier 109, Atlantic Halibut 63, Patagonian Toothfish 75. About 60 deep exotics remain.
- **The common hunters** (~8 % each where they peak): Pacific Viperfish and Triplewart Seadevil. Threadfin Dragonfish
  447 and Ghostly Seadevil 453 stay rare but lose their x4 boost (MID_HUNTERS) and become background animals.
- Rarity labels otherwise stay as they are (set by price, which follows depth).

## 4. How crowded
Unchanged (7 groups at 60-1,000 m plus two schools, 4 to 1,800 m, 3 to 3,000 m, 2 below; a quarter or less of the
twilight's life at 4,000 m). No schools below 1,000 m; deep animals come singly or in twos and threes.

## 5. The depth picture (who is met where)
| Water | Open water: carries on | Open water: new | Fading out | Near-floor swimmers | Exotic natives (the 3 %) |
|---|---|---|---|---|---|
| 200-1,000 m | | Bristlemouth, both lanternfish, hatchetfish, firefly squid, red shrimp (from 500 m) | krill, shallow fish | Roundnose Grenadier, Sablefish | Barreleye, Glass Octopus, Dealfish and ~30 more |
| 1,000-2,000 m | Glacier Lanternfish (tail), red shrimp, Atolla, Helmet Jellyfish | Veiled Anglemouth, Crested Bigscale, Pacific Viperfish, Triplewart Seadevil, Sawtooth Eel, Snipe Eel, Vampire Squid | Bristlemouth, hatchetfish, Spotted Lanternfish | Pacific Grenadier, Cutthroat Eel, Halosaur | Telescopefish, Footballfish, Hairy Angler, Pelican Eel and ~20 more |
| 2,000-3,000 m | anglemouth, bigscale, viperfish, sawtooth eel | Stout Blacksmelt, Glowing Sucker Octopus | red shrimp, Atolla, Helmet, Triplewart, Snipe Eel, Vampire Squid | Rattail Cusk, Pacific Grenadier (over the basin) | Black Swallower, Whiptail Gulper, Whipnose Angler, Bony-eared Assfish, Humpback Anglerfish, Stoplight Loosejaw |
| 3,000-4,000 m | blacksmelt, octopus, viperfish (tail), anglemouth (tail) | Abyssal Red Prawn, Common Fangtooth | anglemouth, bigscale, sawtooth eel | Abyssal Grenadier, Rattail Cusk, Blind Cirrate Octopus, Giant Scavenging Amphipod, Swimming Sea Cucumber | Dumbo Octopus, Giant Cusk-eel, Highfin Lizardfish, Whipnose, Bobtail Snipe Eel, Bony-eared Assfish |
| 4,000-5,100 m | prawn, fangtooth, blacksmelt | Abyssal Cusk-eel; from ~4,350 m over the plain the near-floor swimmers | octopus, viperfish | Abyssal Grenadier, Abyssal Snailfish, Supergiant Amphipod | Faceless Cusk, Highfin Lizardfish, Whipnose, Bobtail Snipe Eel |

- Stout Blacksmelt becomes an open-water swimmer (real blacksmelts are). Helmet Jellyfish's range ends about 3,000 m.
  The Bristlemouth's special cut below 1,000 m (depthBoost) goes. The Swimming Sea Cucumber stays a near-floor swimmer.
- **Deep exotics get their real deeper ranges** (the old cap of every deep hunter's range at 2,900 m goes), squeezed to
  the floor: Whipnose Angler ~2,500-4,800, Bobtail Snipe Eel ~2,500-4,600, Humpback Anglerfish ~2,000-4,200, Stoplight
  Loosejaw ~2,000-3,800, Dumbo Octopus ~2,500-4,000, Bony-eared Assfish ~2,500-4,300. Below 3,000 m: about a dozen exotics,
  below 4,000 m about eight (today five and three).
- No new species: the game has what it needs.

## 6. The undocumented live in the abyss
"Undocumented" means no one has been deep enough to describe them: they are the abyss's own jackpots (one to two hours of
the income where they live: hundreds of thousands to millions there), each in its place, always alone.
| Depth | Undocumented | Where |
|---|---|---|
| 3,000-3,500 m | Vent Skate 503, Brine-shore Cusk-eel 505, Crowned Hagfish 504 | vents, brine pool, whale fall (as now) |
| 3,000-4,000 m | Falling-star Squid 506 | open water (from 2,200-3,400) |
| 3,500-4,500 m | Steadylight Dragonfish 508, Banded Glow Eel 499 | open water (from 1,400-2,500) |
| about 4,000 m | Canyon Ember-lure Angler 500 | the trench walls by the cave (from the 1,000 m canyon; name kept) |
| 4,000-5,000 m | Glassbone Hatchetfish 501, Silvered Mirrorfish 498 | open water (from 700-1,500); journal: a mirror where no light reaches, no one knows why |
| 4,500-5,000 m | Nodule-armoured Crab 502, Silt-walking Tripodfish 507 | the plain's nodule fields (the crab from 3,500-4,000) |
| 5,100 m | Great Pale Snailfish 509 | the pit's floor |
| 3,700-5,000 m | Abyssal Sleeper Shark 188 | camera only |

## 7. Oases, subtle
Within 60 m of a vent, the seep or the whale fall: +1 group and its residents, priced as anything there. A detour, not a camp.

## 8. Money
Ordinary income keeps rising **x3 per 1,000 m**, made steady (ORD_INCOME today jumps x2 from 3,000 to 3,300 m and barely
moves from 3,900 to 4,500 m). After the changes: re-measure with tools/econ/measure.cjs, smooth ORD_INCOME, exotics and
legends follow it (hours of local income), and check every sub against 1-5 hours of the previous sub's income.

## 9. Build order and checks (one pass)
1. Data: ranges (squeezed, from real records), rarity relabels (price overrides), habitats, crowd factors.
2. Code: the range rule (fauna.js depthPref), near-floor swimmers to 500 m (habitatOk), exotics/legends/undocumented
   always alone, the journal showing the one range, MID_HUNTERS and the Bristlemouth cut removed, the 2,900 m cap removed.
3. Measure: the game's own spawn code thousands of times at ten depths, counting individual animals, in open water and
   near the floor (scratchpad lab/spawnsim2.cjs): each band's crowd and new arrivals as in section 5, the common hunters
   near 8 %, exotics 3 % and spread over many kinds, nothing met outside its range.
4. Economy: measure, smooth, re-price; legends checked against their ordinary kinds' new ranges; quests that name a
   species still reachable.
5. Tests: phone tutorial at both sizes, every panel, sea shots at eight depths, the journal's ranges; version, notes, push.
