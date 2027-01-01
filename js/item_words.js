// (7.3.0) every item's words (owner: every item has a description, not figures). [card, description]: the card is the
// short line under its name in a shop, in place of figures like "Speed 1.18, sprint 1.5" (those stay on the item's own
// page and in the inventory, worked out as before); the description is the text on its page. null keeps what the item
// already had. Exotics and Legendaries get a longer description. Plain and factual, as a catalogue or a museum label
// would put it: no character voices (owner). Applied last in items.js, after every pass that writes a card from figures.

// chest items and set pieces are built from a design (their arch): one card and one description per design
export const ARCH_WORDS = {
  net: {
    everyday: ['A general-purpose net', 'A round hoop and a medium mesh. It handles most small and mid-sized fish adequately.'],
    big: ['For large fish', 'A heavy hoop with a coarse mesh. Large fish are held securely; small ones pass through the mesh.'],
    gentle: ['Fish arrive unmarked', 'Knotless mesh on a light frame. Animals caught in it lose fewer scales and are worth more on landing.'],
    school: ['Several from a school at once', 'A wide, shallow net for schooling fish. One sweep can take more than one fish.'],
    reach: ['Reaches fish further off', 'A long pole and a narrow bag. It reaches fish before they bolt, at the cost of a slower swing.'],
    sure: ['Fewer misses', 'A rigid hoop that does not flex in the water, so fewer fish escape the swing.'],
    quick: ['A fast swing', 'A short, stiff handle and a small hoop. It swings quickly, but its reach is short.']
  },
  fins: {
    rubber: ['Plain, all-round blades', 'Soft rubber blades of ordinary length. They suit general swimming.'],
    split: ['Efficient at a cruise', 'Each blade is split down the middle, which lowers resistance on every kick. Good for steady swimming.'],
    long: ['Strong at a steady pace', 'Long, stiff blades. They move more water per kick and hold their speed over distance.'],
    jet: ['Built for short bursts', 'Heavy blades with vents near the foot pocket. They give little at a cruise and a great deal in a sprint.'],
    free: ['Long and efficient', 'Very long, thin blades of the kind freedivers use. A slow kick covers a lot of water.']
  },
  tank: {
    al: ['A small cylinder', 'An aluminium cylinder. Light, and limited in how much air it holds.'],
    steel: ['More air than aluminium', 'A steel cylinder. Steel holds a higher pressure than aluminium for its size.'],
    big: ['A large cylinder', 'A long high-pressure cylinder. It holds a lot of air and is heavy out of the water.'],
    twin: ['Two cylinders, more air', 'Two cylinders joined by a manifold, breathed from as one supply.'],
    side: [
      'Air carried along the sides',
      'Two slim cylinders worn under the arms instead of on the back. Common in cave diving, where a narrow profile matters.'
    ],
    rebreather: [
      'Long dives, no bubbles',
      'A closed-circuit rebreather. It removes carbon dioxide from each breath and reuses the rest, so nothing is released into the water.'
    ]
  },
  bag: {
    mesh: ['A simple catch bag', 'A plain mesh pouch worn on the belt.'],
    large: ['Holds a larger catch', 'A deep bag with a spring-loaded mouth that closes behind each animal.'],
    divided: ['A pocket for each animal', 'A bag divided into separate pockets, so animals do not crush or injure one another.'],
    light: ['Hardly any drag', 'Thin mesh that lets water through freely, so a full bag adds little drag.']
  },
  suit: {
    wet: ['An everyday suit', 'A neoprene wetsuit. It keeps a diver warm in shallow water and gives little protection below that.'],
    skin: ['Light, for shallow water', 'A thin freediving skin. It offers little against pressure or cold.'],
    dry: ['Warm and dry', 'A sealed drysuit worn over insulating layers. It keeps the diver dry and warm in cold water.'],
    chain: ['Turns a bite', 'Stainless steel mesh over a suit, of the type worn by shark researchers. Teeth do not go through it.'],
    rebreather: [
      'Deep, quiet and long',
      'A suit with a closed-circuit rebreather built in. It releases no bubbles and makes the air last much longer.'
    ],
    hard: [
      'Keeps the pressure out',
      'An atmospheric diving suit: a rigid shell that holds one atmosphere inside at any depth. Bites and cold do not get through.'
    ]
  },
  cam: {
    compact: ['A small camera with a flash', 'A compact camera in a sealed plastic body, with a built-in flash.'],
    macro: ['Close-ups of small animals', 'A camera with a close-focus lens. Photographs of small animals are worth more.'],
    housed: ['Many shots, long range', 'A full camera in a pressure housing, with strobes on arms.'],
    lowlight: ['Works without a flash', 'A sensitive camera that needs no flash. Animals are not disturbed by the picture.']
  }
};

export const WORDS = {
  squidgun: [
    'Drives off squid',
    'A band-powered speargun with a teak barrel, three rubbers and a steel shaft on 18 m of line. A squid it hits lets go and leaves. It takes about 3 s to wind in and load again, and it catches nothing.'
  ],
  // ---- the first kit ----
  hand: ['Small fish only', null],
  al80: ['Enough for a short dive', null],
  mesh: ['Room for a few small fish', null],
  wet: ['For shallow water', 'Black neoprene, stiff with salt at the seams. Adequate near the surface; it does little against pressure.'],

  // ---- Bayside Marine Supply ----
  coarse: ['For large fish', 'A heavy hoop with a coarse mesh. Fish smaller than the mesh pass straight through.'],
  split: ['Efficient at a cruise', 'Each blade is split down the middle, which lowers resistance on every kick. Good for steady swimming.'],
  longfin: ['Strong at a steady pace', 'Long, stiff blades. They take more effort per kick and move more water.'],
  jet: ['Built for short bursts', 'Heavy rubber with vents near the foot pocket. Little gain at a cruise, a large one in a sprint.'],
  travelfin: ['Light, and packs flat', null],
  freefin: ['Long and efficient', null],
  powerfin: ['Strong at any pace', null],
  tecfin: ['Built for short bursts', 'A lighter version of the jet fin, with a spring heel strap.'],
  reeffin: ['Quiet over the reef', null],
  large: ['Holds a larger catch', null],
  divided: ['A pocket for each animal', 'Separate pockets, so animals do not crush one another on the way up.'],
  clipbag: ['A simple catch bag', null],
  hauler: ['Holds a large catch', 'A deep bag with a drawstring and a carrying handle.'],
  cooler: ['Keeps animals calm', null],
  reefbag: ['For awkward shapes', null],
  baybag: ['Padded, with a window', "The shop's own specimen case. Padded inside, with a window for checking on the catch without opening it."],
  s100: ['More air than aluminium', 'A steel cylinder. It holds more air than the aluminium 80 and is heavier.'],
  s130: ['A large cylinder', 'A long high-pressure steel cylinder.'],
  twin: ['Two cylinders, more air', 'Two cylinders joined by a manifold, breathed from as one supply.'],
  side: ['Air carried along the sides', null],
  skin: ['Light, for shallow water', null],
  dry: ['Warm and dry', null],
  chain: ['Turns a bite', null],

  macro: [
    'Close-ups of small animals',
    'A close-focus lens and a ring light. Photographs of animals under 15 cm are worth one and a half times as much.'
  ],

  // ---- Dave's ----
  lowlight: [
    null,
    'A low-light camera built for naval use in 1971. Its large sensor needs no flash, so animals that live in darkness are not disturbed when photographed. It is heavy, and the best camera sold here.'
  ],
  carbon: [null, 'Carbon fibre blades. Lighter than rubber, and they spring back faster after each kick.'],
  ccr: [
    'Long dives, no bubbles',
    'A closed-circuit rebreather. It removes carbon dioxide from each breath and reuses the rest, so it releases no bubbles to startle shy animals.'
  ],
  rebreather: [
    'Deep, quiet and long',
    'A suit of the kind used by navy clearance divers, whose work is approaching mines. A closed-circuit rebreather is built into it, so it releases no bubbles and has nothing loose to snag. It is rated deeper than any suit short of a hardsuit, and it makes the air last far longer.'
  ],
  heated: ['Warm at depth', null],
  dv_ccr2: [
    null,
    'A prototype naval rebreather with its serial number removed. Its origin is not recorded. It gives more air than any other rebreather sold here, and like all closed-circuit sets it releases no bubbles.'
  ],
  dv_hard1: [
    'Keeps the pressure out',
    'An atmospheric diving suit from an oilfield in the Gulf of Mexico. The rigid shell holds one atmosphere inside at any depth, so pressure does not reach the diver; bites and cold do not get through either. Dented from use, and fully sealed.'
  ],
  dv_deepdry: ['Warm in deep, cold water', 'A thick trilaminate drysuit for the cold water below the reach of sunlight.'],
  dv_armour: ['Turns a bite', null],
  dv_crushdry: ['Holds its warmth at depth', null],
  dv_quietsuit: [
    'Warm, deep and silent',
    'A drysuit with a rebreather built in, of the kind made for combat swimmers. It releases no bubbles, keeps the diver warm, and makes the air last much longer than an open cylinder.'
  ],
  dv_skin: ['Light, for shallow water', null],
  dv_hot: [
    'Warm in the coldest water',
    'A heated suit from North Sea commercial diving. Wires in the lining run to a battery worn on the hip. It keeps the diver warm at depths where the cold usually limits a dive.'
  ],
  dv_iron: [
    'Keeps the pressure out',
    'An early atmospheric diving suit, built for an oil company. Jointed steel limbs and a small viewport; inside, the pressure stays at one atmosphere whatever the depth. Bites do not get through it.'
  ],
  dv_monster: [
    null,
    'A net cut from the wing of a deep-water trawl and laced onto a hoop. The mesh is as thick as a finger. It holds the largest fish of any net, and it is slow to swing.'
  ],
  dv_cam2: ['Good range, and cheap', null],
  dv_fins2: ['Built for short bursts', 'Heavy rubber jet fins. A strong kick and a fast sprint.'],
  dv_fins3: ['Ordinary spare fins', 'A spare pair of split fins, used.'],
  dv_bag2: ['A pocket for each animal', null],

  // ---- the station ----
  st_lander: [
    null,
    'The camera of an autonomous deep-sea lander that was lost in 1985 and later recovered from the seamount. It is built for total darkness: it needs no flash, holds plenty of exposures, and sees further than any camera the station issues.'
  ],
  st_shell: ['Warm and dry', null],
  st_neodry: ['Warm and dry', null],
  st_thermal: ['Warm for long dives', null],
  st_ice: ['For very cold water', null],
  st_vulc: ['Warm at depth', null],
  st_warmskin: ['Light, for shallow water', null],
  st_hotwater: ['Warm at depth', null],
  st_survival: ['Warm, and easy to see', null],
  st_chainwarm: ['Turns a bite', null],
  st_bathy: [
    'Warm at great depth',
    'A prototype suit built to keep a diver warm at four degrees for six hours, which it did in trials. Only one was made. It is rated far deeper than any drysuit in normal service, and makes the air last longer.'
  ],
  st_flipper: ['Efficient at a cruise', null],
  st_longfin: ['Strong at a steady pace', 'Long blades for survey work over long distances.'],
  st_jetfin: ['Built for short bursts', 'Stiff, vented blades. A fast sprint.'],

  // ---- exotics: equipment from expeditions ----
  x_net_0: [
    'For large fish',
    'A dredge bag from HMS Challenger, whose 1872 to 1876 voyage sounded the oceans and showed that life exists at great depth. The mesh is hemp and still sound. Like every big-game net, it holds large fish well and lets small ones through.'
  ],
  x_net_1: [
    'Reaches fish further off',
    'A sampling net lowered on a line beside the bathysphere in 1934, when William Beebe and Otis Barton descended to 923 metres off Bermuda. It has a long reach and a narrow bag.'
  ],
  x_net_2: [
    'Fewer misses',
    'A collecting scoop made for the bathyscaphe Trieste, which reached the bottom of the Challenger Deep in 1960. It was never used on that dive. The hoop is rigid, so few fish escape it.'
  ],
  x_net_3: [
    'Several from a school at once',
    'A hand seine used by US Navy aquanauts on the Sealab programme of the 1960s, when divers lived for weeks in habitats on the sea floor. It can take several fish from a school in one sweep.'
  ],
  x_net_4: [
    'Fish arrive unmarked',
    'A plankton net of silk gauze from the Swedish Deep-Sea Expedition of 1947 and 1948 aboard the Albatross, which took sediment cores from the floors of every ocean. It is gentle enough that fish arrive almost unmarked.'
  ],
  x_net_5: [
    'For large fish',
    'A trawl purse from the Danish Galathea expedition of 1950 to 1952, which brought up living animals from more than ten thousand metres in the Philippine Trench. It holds large fish; small ones pass through.'
  ],
  x_net_6: [
    'A general-purpose net',
    'A hoop net from the German Meteor expedition of 1925 to 1927, which mapped the floor of the South Atlantic by echo sounding. A well-made all-round net.'
  ],
  x_net_7: [
    'Reaches fish further off',
    "A ring net from the Discovery Investigations of the 1920s and 1930s, a British survey of whales and the waters they fed in around Antarctica. Brass ring, long handle; the owner's name has been scratched off."
  ],
  x_net_8: [
    'Fewer misses',
    'A deep-sea net from the German Valdivia expedition of 1898 and 1899. The vampire squid was described from animals that expedition brought up. The bag is stained black.'
  ],
  x_net_9: [
    'Fish arrive unmarked',
    'A reef scoop from the Dutch Siboga expedition to the East Indies in 1899 and 1900. Teak handle, fine knotless mesh.'
  ],
  x_net_10: [
    'For large fish',
    'A bottom net from the Soviet research ship Vitiaz, which sounded the Mariana Trench in 1957 and trawled its floor. It is very heavy.'
  ],
  x_net_11: [
    'A fast swing',
    'A fishing net from the Hirondelle, the yacht Prince Albert I of Monaco used for oceanographic research in the 1880s. Light and quick to swing.'
  ],
  x_net_12: [
    'A general-purpose net',
    "A survey net from the Carnegie, a research ship that was destroyed by an explosion in Apia harbour, Samoa, in 1929. This net was in the ship's boat and survived."
  ],
  x_net_13: [
    'Several from a school at once',
    'A net of the type used on the Danish Dana expeditions, which traced the larvae of the European eel back to the Sargasso Sea. It takes several fish from a school at once.'
  ],
  x_net_14: [
    'A fast swing',
    'A net from the Atlantis, the first research ship of the Woods Hole Oceanographic Institution, launched in 1931. Light and quick.'
  ],
  x_fins_0: [
    'Built for short bursts',
    'Black rubber fins issued to navy frogmen in 1944 for swimming into harbours at night. Heavy, with a very fast sprint.'
  ],
  x_fins_1: [
    'Strong at a steady pace',
    'Rubber blades from the late 1930s, among the first swim fins made for sale. The rubber has aged; the blade shape still works well.'
  ],
  x_fins_2: [
    'Long and efficient',
    'Fins worn by aquanauts of Sealab II, who lived at 62 metres off La Jolla, California, in 1965. Long blades, very efficient at a steady pace.'
  ],
  x_fins_3: [
    'Efficient at a cruise',
    "Split fins from Jacques Cousteau's Conshelf habitats of the early 1960s, the first undersea living experiments. A starfish has been painted on one strap."
  ],
  x_fins_4: [
    'Strong at a steady pace',
    'Fins from the Tektite habitat in the US Virgin Islands, where scientists lived on the sea floor for up to two months in 1969 and 1970.'
  ],
  x_fins_5: [
    'Plain, all-round blades',
    'Hand-cut rubber blades from the early 1930s, when spearfishing with goggles and fins began on the French Riviera.'
  ],
  x_fins_6: ['Strong at a steady pace', 'Long blades made for survey work in water just above freezing. The straps are lined with fur.'],
  x_fins_7: ['Efficient at a cruise', 'Worn by the swimmers who inspected the bathyscaphe Trieste at the surface before each dive.'],
  x_fins_8: ['Built for short bursts', 'Navy fins from mine clearance work. Stiff, heavy and very fast in a sprint.'],
  x_fins_9: [
    'Long and efficient',
    'Fins from the survey divers at Bikini Atoll in 1946, sent down to examine the lagoon around the atomic tests. They have been checked for radiation.'
  ],
  x_fins_10: [
    'Efficient at a cruise',
    'Fins from Hydrolab, an underwater habitat used for research in the Bahamas and the Virgin Islands from 1966 to 1985.'
  ],
  x_fins_11: [
    'Strong at a steady pace',
    'Paddles made by a pearling crew in the Torres Strait, between Australia and New Guinea, from rubber salvaged off a pearling lugger.'
  ],
  x_fins_12: ['Long and efficient', 'Blades from Kalymnos, a Greek island where sponge diving was the main trade for centuries.'],
  x_fins_13: ['Plain, all-round blades', 'Deck fins from the Galathea expedition, carried round the world on the ship from 1950 to 1952.'],
  x_fins_14: [
    'Built for short bursts',
    'Fins from the diving surveys of the submarine canyons off La Jolla, California. The yellow paint has mostly worn off.'
  ],
  x_tank_0: ['A large cylinder', 'A heavy navy cylinder. Its reserve valve is still wired shut, as it was in service. It holds a great deal of air.'],
  x_tank_1: [
    'Long dives, no bubbles',
    'A mixed-gas breathing pack from Sealab II, where aquanauts lived at 62 metres for up to a month. Closed circuit: no bubbles.'
  ],
  x_tank_2: ['Two cylinders, more air', 'Two of the oxygen flasks that supplied the bathysphere in 1934, refitted as a twin set.'],
  x_tank_3: [
    'More air than aluminium',
    'An early cylinder and demand regulator from 1943, the year Jacques Cousteau and Emile Gagnan made the Aqua-Lung. It supplies air only when the diver breathes in, which made free-swimming scuba diving practical.'
  ],
  x_tank_4: ['Two cylinders, more air', "The twin set used at Cousteau's Conshelf habitat in 1962. It still holds pressure."],
  x_tank_5: ['Long dives, no bubbles', 'A closed-circuit rebreather from the Tektite habitat. It releases no bubbles and lasts a long time.'],
  x_tank_6: [
    'Long dives, no bubbles',
    'A wartime oxygen rebreather from 1940. It releases no bubbles, so a diver using it could not be seen from the surface.'
  ],
  x_tank_7: ['Air carried along the sides', 'A long, slim cylinder from the Hydrolab habitat, worn along the side of the body.'],
  x_tank_8: ['A large cylinder', "A frogman's breathing pack, worn on the chest rather than the back."],
  x_tank_9: ['Two cylinders, more air', 'A spare gas sphere from the bathyscaphe Trieste, fitted with harness straps after it left service.'],
  x_tank_10: ['Air carried along the sides', 'The emergency gas supply from Deep Quest, a research submersible built in 1967.'],
  x_tank_11: ['A large cylinder', 'A cylinder from a diving bell used in North Sea oilfield work for twenty years.'],
  x_tank_12: [
    'Long dives, no bubbles',
    'A mixed-gas rig from the record dives of the early 1960s, when the Swiss mathematician Hannes Keller worked out gas mixtures that let divers go far deeper than on air.'
  ],
  x_tank_13: ['More air than aluminium', 'The emergency bottle carried by a helmet salvage diver in case the air hose from the surface failed.'],
  x_tank_14: ['Two cylinders, more air', 'Twin cylinders from a polar survey, painted orange to be seen on the ice.'],
  x_bag_0: [
    'A pocket for each animal',
    'A specimen satchel of waxed canvas with brass rings, from HMS Challenger. The voyage of 1872 to 1876 described more than four thousand species new to science.'
  ],
  x_bag_1: ['A pocket for each animal', 'A padded case of glass sample jars from the Galathea expedition of 1950 to 1952.'],
  x_bag_2: ['Hardly any drag', 'A light pouch from the Dana expeditions, made to carry eel larvae. A full pouch adds almost no drag.'],
  x_bag_3: ['Holds a large catch', 'A deep string bag from the pearling grounds of northern Australia.'],
  x_bag_4: ['Holds a large catch', "A sponge diver's sack from Kalymnos, Greece."],
  x_bag_5: ['A pocket for each animal', 'A woven basket with compartments, from the Dutch Siboga expedition of 1899.'],
  x_bag_6: ['Holds a large catch', 'A navy collection bag from the Sealab habitats.'],
  x_bag_7: ['A pocket for each animal', 'A steel sample box with a glass lid. It was hung outside the bathysphere on its deep dives in 1934.'],
  x_bag_8: ['Hardly any drag', 'A pouch made to carry sediment cores on the Albatross expedition of 1947 and 1948.'],
  x_bag_9: [
    'Holds a large catch',
    'A specimen crate from the Valdivia expedition of 1898. The label reads "do not open in daylight", an instruction for animals from the dark.'
  ],
  x_bag_10: ['Hardly any drag', 'A canvas tool roll from the bathyscaphe Trieste. It rolls up small.'],
  x_bag_11: ['Holds a large catch', 'A haversack from the German Meteor expedition of 1925 to 1927.'],
  x_bag_12: ['A pocket for each animal', 'The aquanauts at Conshelf kept an undersea garden. This bag was used to collect for it.'],
  x_bag_13: ['Hardly any drag', "A wicker creel from the Hirondelle, Prince Albert I of Monaco's research yacht."],
  x_bag_14: ['Holds a large catch', 'A pouch from the Vitiaz, the ship that trawled the floor of the Mariana Trench.'],
  x_suit_0: [
    'Warm at great depth',
    'The wool clothing worn inside the bathysphere in 1934, when the steel sphere reached 923 metres and the inside grew very cold. It keeps the cold out, and is rated very deep.'
  ],
  x_suit_1: [
    'Keeps the pressure out',
    "Standard diving dress: a canvas suit, a copper helmet and weighted boots. It was the commercial diver's equipment for about a hundred years. Pressure, cold and bites do not get through."
  ],
  x_suit_2: ['Warm at great depth', 'A suit from Sealab, warmed by hot water pumped through it from the habitat. It still has the inlet tap.'],
  x_suit_3: ['Deep, and air lasts longer', 'Worn at Conshelf Two in the Red Sea in 1963, where aquanauts lived under the sea for a month.'],
  x_suit_4: [
    'Deep, and air lasts longer',
    'A suit from the Tektite habitat programme of 1969 and 1970. Tektite II included the first all-women team of aquanauts.'
  ],
  x_suit_5: ['Warm at great depth', 'A rubberised cloth drysuit worn by wartime frogmen in 1944.'],
  x_suit_6: ['Turns a bite', 'A navy mine clearance suit of tough cloth with a mesh lining.'],
  x_suit_7: ['Turns a bite', 'Stainless steel mesh from the first researchers to study sharks at close range. It shows many bite marks.'],
  x_suit_8: ['Warm at great depth', 'A drysuit made for diving under polar ice.'],
  x_suit_9: [
    'Deep, quiet and long',
    'The coveralls worn inside the bathyscaphe Trieste on its 1960 dive to the bottom of the Challenger Deep, refitted with a rebreather.'
  ],
  x_suit_10: ['Keeps the pressure out', 'A helmet suit used by pearl divers in northern Australia. Pressure, cold and bites do not get through.'],
  x_suit_11: [
    'Keeps the pressure out',
    'The skafandro, the heavy helmet suit worn by the sponge divers of Kalymnos from the late nineteenth century onward.'
  ],
  x_suit_12: ['Deep, quiet and long', 'A suit made to be worn for weeks at a time by saturation divers at the Hydrolab habitat.'],
  x_suit_13: ['Warm at great depth', "A submersible pilot's suit from the late 1960s, when pilots still swam out to inspect the hull."],
  x_suit_14: ['Deep, and air lasts longer', "A wetsuit worn on the Galathea expedition's voyage round the world."],
  x_cam_0: [
    'Many shots, long range',
    'A camera pressed to the quartz window of the bathysphere in 1934. Most of its photographs from depth came out black; the camera itself is excellent.'
  ],
  x_cam_1: ['Works without a flash', "A porthole camera from the bathyscaphe Trieste's 1960 dive to the Challenger Deep. It needs no flash."],
  x_cam_2: ['Many shots, long range', 'A camera with two flashes on long arms, used at the Sealab habitats.'],
  x_cam_3: [
    'Close-ups of small animals',
    'A glass-plate camera with a brass shutter, used on the Galathea expedition to photograph specimens from the trenches.'
  ],
  x_cam_4: [
    'Works without a flash',
    'One of the first cameras lowered into the deep sea on a cable, in the 1950s. Its photographs showed that the deep sea floor is inhabited.'
  ],

  // ---- legendaries: things from the deep ----
  gulper: [
    'Draws rare fish to you',
    'The jaw skin of a gulper eel, stretched over a ring of its own bone. Gulper eels can open their mouths far wider than their bodies to take prey larger than themselves. Exotic and legendary fish within fifty metres slowly swim toward whoever carries it. It holds the largest fish of any net.'
  ],
  choirveil: [
    'Calms what it catches',
    'A net made from a siphonophore, a colonial animal related to jellyfish whose members live joined as one body. The tissue is still faintly alive. Animals caught in it stop struggling and do not suffer in the bag.'
  ],
  lanternmesh: [
    'Shows legendary animals',
    'Woven from the lure filaments of deep-sea anglerfish, which carry light-producing bacteria. While it is carried, legendary animals glow and can be picked out in the dark.'
  ],
  hagnet: [
    'Refills your air once',
    'A net of hagfish slime, dried hard on a whalebone pole. A hagfish can release enough slime to clog the gills of a predator. Once per dive, when the air runs out, it refills. It has the longest reach of any net.'
  ],
  stillwater: [
    'Sometimes returns you',
    'A black mesh that stays cold to the touch. It is named after Jonah, who was swallowed by a fish and came out alive. Occasionally, a diver who dies while carrying it is returned.'
  ],
  oldnet: [
    'Animals cannot hurt you',
    'A net found left in the cave in the west wall. Animals do not attack whoever carries it, and the thing in the deep hunts more slowly. It can take several fish from a school at once.'
  ],
  oarcrest: [
    'Faster than any made fin',
    'Fins cut from the red dorsal crest of an eleven-metre oarfish. The oarfish is the longest bony fish known, and swims by rippling that crest. Faster at a steady pace than any fin made by hand.'
  ],
  pinions: ['The fastest sprint', 'The flipper bones of an unidentified animal, joined with silver wire. They give the fastest sprint of any fins.'],
  glasswing: [
    'Fast, and nearly invisible',
    'Fins cut from the fins of a deep-sea glass squid, whose body is almost entirely transparent. They are hard to see underwater, and the fastest of all at a steady pace.'
  ],
  blacklung: [
    'The most air, no bubbles',
    "A fish swim bladder grown to the size of a diver's back. A swim bladder is the gas-filled organ fish use to control their buoyancy. This one supplies air for longer than any cylinder or rebreather, and releases no bubbles."
  ],
  whalefall: [
    'A very large supply of air',
    'Two cylinders carved from whale bone, holding air. When a whale dies and sinks, its body supports a community of deep-sea animals for decades; this is called a whale fall.'
  ],
  ventheart: [
    'A very large supply of air',
    'A cylinder that stays warm, as if it came from a hydrothermal vent, where water heated by volcanic rock pours from the sea floor. It holds a very large supply of air.'
  ],
  broodpouch: [
    'Holds a very large catch',
    'A pouch modelled on the brood pouch of a male seahorse, which carries the young until they hatch, but the size of a sack. It holds far more than any made bag.'
  ],
  stomach: [
    'Holds the most of all',
    'The stomach of a large deep-sea animal, cured and fitted with a drawstring. Its origin is unknown. It holds more than any other bag.'
  ],
  eelpurse: ['Holds a lot, and no drag', 'A purse of dark, very old eel skin. It holds a great deal, and adds no drag when full.'],
  oldskin: [
    'The deepest suit',
    'A hardsuit made from a skin shed in the cave in the west wall; who made it is not known. It is rated deeper than any other suit, keeps out the cold, turns bites, and makes the air last much longer.'
  ],
  abyssalhide: [
    'Deep, silent, and air lasts',
    'A soft black hide from the trench floor. It is rated far deeper than any made suit, releases no bubbles, and makes the air last twice as long.'
  ],
  hagmantle: [
    'Deep, and air lasts',
    'A mantle of hagfish skin that never fully dries. It is rated far deeper than any made suit and makes the air last nearly twice as long.'
  ],
  barreleye: [
    'The best camera',
    'A lens shaped like the head of a barreleye fish, whose head is a transparent dome with its green, tube-shaped eyes inside, looking upward. It sees in the dark with no flash and takes the most valuable photographs of any camera.'
  ],
  flashlightfish: [
    'The most shots, long range',
    'Two living light organs in place of strobes, taken from flashlight fish, which carry light-producing bacteria in pouches under their eyes and can cover them like eyelids. It holds more exposures than any other camera.'
  ]
};
