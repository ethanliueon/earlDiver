# Who you meet, and what it pays (planned with the owner after 7.33.2; not built)

The real ocean decides **who** is met and in what proportions; the game decides **how many** and **what each pays**.
Income = animals met per minute x caught x price. Value per animal is the engine of progression; realism shapes the mix.

## Decided
1. **The journal's depth range is the rule** (fauna.js `usualDepth`, what the journal shows):
   - inside it: common, busiest through its middle and lower part;
   - above it: a rare stray, falling away fast (about a tenth as likely halfway from its top to half its top's depth,
     almost never above that); night migrators keep rising at night as now (MIGRATORS, NIGHT);
   - below its deepest depth: **never** (today animals reach their deepest *record*, `sp.dmax`, far below the journal).
   - Bulk animals get ranges long enough downward to fill the water, set from real records (e.g. Veiled Anglemouth
     800-2,500 m, Abyssal Red Prawn 2,000-5,100 m).
2. **Schooling animals are never exotic.** Rare instead: Veiled Anglemouth 525, Greater Argentine 519, Splendid
   Alfonsino 545, Black Cardinalfish 546, Stout and Goiter Blacksmelt 516 518, Baird's Slickhead 520. The Atlantic Bluefin
   39 stays exotic but always alone; Risso's Dolphin 281 exotic, alone, camera only. An exotic or legend always appears
   alone (code rule).
3. **How crowded:** unchanged (7 groups at 60-1,000 m and two schools, 4 to 1,800 m, 3 to 3,000 m, 2 below: a quarter
   or less of the twilight's life at 4,000 m). No schools below 1,000 m (real: no light to school by); deep bulk comes
   singly or in twos and threes (a loose gathering of prawns, never ten of one kind round him).
4. **The deep's crowd is many kinds, each a modest share** (targets near each one's peak; exotics 3 %, legends 0.05 %):
   - 1,000-2,500 m: Veiled Anglemouth ~15 %, Deep-sea Red Shrimp ~10 %, Crested Bigscale ~8 %, Goiter Blacksmelt ~7 %,
     Threadfin Dragonfish ~7 %, Ghostly Seadevil ~6 % (the "common" dragonfish and angler: their x4 boost, MID_HUNTERS,
     lowered to land here), Atolla ~6 %, Helmet Jellyfish ~6 %, Glacier Lanternfish ~5 %.
   - 2,500-4,000 m: Abyssal Red Prawn ~14 %, Stout Blacksmelt ~10 %, Abyssal Cusk-eel ~10 % (stays an open-water
     swimmer: the map has little floor at its depths), Veiled Anglemouth ~8 %, Crested Bigscale ~7 %, Whiplash Squid
     ~5 %, Glowing Sucker Octopus ~5 %, the two common hunters ~5 % each.
   - 4,000 m and below, open water: prawn, cusk-eel, Stout Blacksmelt, thin and solitary.
   - Helmet Jellyfish's deepest depth about 3,000 m (it led the open water at 4,500 m).
   - The Bristlemouth's special cut below 1,000 m (depthBoost, 7.3.8) is removed once the Veiled Anglemouth carries that
     water; the swimming sea cucumber 383 stays near the floor (real: it rises a few hundred metres at most).
5. **Each depth has its natives.** Among the non-bulk animals at a depth, most of the share goes to kinds that live only
   from about there down; price follows an animal's own depths (not where it is caught), so the natives pay more and the
   payoff climbs with every step down while the bulk stays the same price. The 3 % exotics deep down are nearly all
   natives: a deep exotic is always a new, large jackpot.
6. **Oases, subtle:** within 60 m of a vent, the seep or the whale fall, +1 group and its residents (scavengers priced as
   anything there): worth a detour, not a camp.
7. **Prices:** ordinary income keeps rising **x3 per 1,000 m** (depthCurve), made steady (no flat stretches or jumps:
   ORD_INCOME today jumps x2 from 3,000 to 3,300 m and barely moves from 3,900 to 4,500 m). After the changes: re-measure
   with tools/econ/measure.cjs, smooth ORD_INCOME, exotics and legends follow it (hours of local income), and check every
   sub against its 1-5 hours of the previous sub's income.

## How it will be checked
The game's own spawn code run thousands of times per depth (scratchpad lab/spawnsim2.cjs, counting **individual animals**,
not groups), in open water and near the floor; the journal's range against where each animal is really met; income
measured per sub before and after.
