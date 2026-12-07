// (9.13.0, owner: "Platelegs of dawn", "northern greatsword": "These are the types of words that were used in Vampire
// Fall Origins") Every item's name is a plain thing a player knows at once, plus one word of character, and the kind of
// word says the rarity: a common is worn or plain (Old Fins), a Rare has a quality or a material (Fine Drysuit), a
// Unique a person or a place of this world (Hunter's Net), an exotic something of the deep (Drowned Carapace), a
// legendary "of" a short word or a name of its own (Mantle of Dusk; the Black Lung and Forgotten Armour kept). The
// things stay plain nouns; Carapace, Lungs, Mantle and Armour are kept for the top. Never Wings for fins (wings are
// arms), never jargon (seine, snare, hold) or a history lesson (canopic jar). Applied by id after every item is built
// (items.js); the painter still reads `baseName`, the old name, for an exotic's era and plate.
// An exotic's word follows the expedition it came from, so its pieces read as kin without being a set: Phantom for
// the frogmen, Fathom for Sealab, Sunless for Conshelf, Glass for Tektite, Rime for the polar surveys, Hadal for the
// Trieste, Weeping for the pearl luggers, Breathless for the sponge divers of Kalymnos, Restless for the Galathea...
// The exotic sets keep one word each: Drowned (Challenger), Sunken (Bathysphere), Pale (Sealab), Silent (Trieste).

// a chest item's model word, by the name it had after 9.10 (the second word of the factory name)
export const MODEL_V9 = {
  // Rare: a quality
  Sport: 'Tough', Coastal: 'Fine', Field: 'Sturdy', Tide: 'Trusty', Reef: 'Solid',
  // Unique: a person or a place of this world
  Spindrift: "Hunter's", Halyard: "Listener's", Tern: 'Academy', Mariner: 'Western', Gannet: 'Canyon', Voyager: 'Ridge',
  Petrel: 'Shelf', Bosun: 'Island', Shearwater: "Salvager's", Lodestar: "Pilot's", Wayfarer: "Captain's",
  Meridian: "Keeper's", Sentinel: 'Northern', Sounding: 'Trench', Corsair: "Sailor's",
};
// the plain thing, by kind and design
export const THING = {
  net: { everyday: 'Hoop Net', gentle: 'Dip Net', reach: 'Pole Net', quick: 'Flick Net', big: 'Net', school: 'Wide Net', sure: 'Scoop' },
  fins: { rubber: 'Fins', split: 'Split Fins', long: 'Blades', jet: 'Jet Fins', free: 'Long Fins' },
  tank: { al: 'Tank', steel: 'Steel Tank', big: 'Big Tank', twin: 'Twin Tank', side: 'Side Tanks', rebreather: 'Rebreather' },
  bag: { mesh: 'Pouch', large: 'Bag', divided: 'Satchel', light: 'Light Bag' },
  suit: { wet: 'Wetsuit', skin: 'Skin', dry: 'Drysuit', chain: 'Mesh Suit', rebreather: 'Rebreather Suit', hard: 'Hardsuit' },
  cam: { compact: 'Compact', macro: 'Lens', housed: 'Camera', lowlight: 'Night Camera' },
};
// the sets: one word, then the thing (the exotic sets take the top's nouns)
export const SET_V9 = { harbour: 'Harbour', kelp: "Gatherer's", reef: "Islander's", night: "Lamplighter's",
  challenger: 'Drowned', bathysphere: 'Sunken', sealab: 'Pale', trieste: 'Silent' };
export const SET_THING = { plain: { bag: 'Bag', fins: 'Fins', net: 'Net', suit: 'Suit', tank: 'Tank' },
  top: { bag: 'Satchel', fins: 'Fins', net: 'Net', suit: 'Carapace', tank: 'Lungs' } };

// every other item by id
export const NAMES_V9 = {
  // ---- common: worn or plain. The free starting kit is the oldest of all
  hand: 'Old Net', rubber: 'Old Fins', wet: 'Old Wetsuit', al80: 'Old Tank', mesh: 'Old Pouch',
  large: 'Catch Bag', lightbag: 'Mesh Pouch', clipbag: 'Clip Pouch', compact: 'Pocket Camera',
  split: 'Split Fins', longfin: 'Blades', shortfin: 'Short Fins',
  dip: 'Dip Net', shrimpnet: 'Shrimp Scoop', bait: 'Bait Net', long: 'Pole Net', flicknet: 'Flick Net', sturdy: 'Hoop Net',
  skin: 'Thin Skin', s100: 'Plain Tank', s130: 'Big Tank',
  c_net_0: 'Old Hoop Net', c_net_1: 'Frayed Net', c_net_2: 'Torn Dip Net', c_net_3: 'Patched Wide Net', c_net_4: 'Worn Pole Net',
  c_cam_0: 'Scratched Compact', c_cam_1: 'Cracked Compact',
  c_suit_0: 'Hire Wetsuit', c_suit_1: 'Worn Rebreather Suit', c_suit_2: 'Patched Drysuit', c_suit_3: 'Faded Wetsuit', c_suit_4: 'Leaky Rebreather Suit',
  c_fins_0: 'Cracked Fins', c_fins_1: 'Worn Long Fins', c_fins_2: 'Hire Jet Fins', c_fins_3: 'Plastic Blades', c_fins_4: 'Scuffed Split Fins',
  c_tank_0: 'Hire Tank', c_tank_1: 'Small Side Tanks', c_tank_2: 'Dented Big Tank', c_tank_3: 'Rusty Tank', c_tank_4: 'Spare Side Tanks',
  c_bag_0: 'Canvas Pouch', c_bag_1: 'Frayed Pouch', c_bag_2: 'Belt Pouch', c_bag_3: 'Leaky Pouch', c_bag_4: 'Mended Pouch',
  // ---- Rare: a quality or a material
  divided: 'Divided Bag', hauler: 'Heavy Bag', cooler: 'Lined Bag', dragbag: 'Smooth Bag', reefbag: 'Waxed Bag',
  dv_bag3: 'Light Bag', st_samplebag: 'Sample Bag', st_cooler: 'Insulated Bag',
  macro: 'Glass Lens', housedlite: 'Sealed Compact', st_survey: 'Survey Camera', st_fieldmacro: 'Field Lens',
  st_quadrat: 'Grid Camera', st_strobe: 'Twin-Flash Camera', st_drop: 'Drop Camera',
  jet: 'Jet Fins', travelfin: 'Travel Fins', freefin: 'Long Blades', powerfin: 'Power Blades', tecfin: 'Vented Jet Fins',
  dv_fins3: 'Spare Fins', st_flipper: 'Stiff Fins', st_longfin: 'Survey Fins',
  coarse: 'Coarse Net', finemesh: 'Fine-Mesh Net', reefpole: 'Long Pole Net', schooner: 'Wide Net', dv_reach: 'Weighted Pole Net',
  st_samplenet: 'Sample Net', st_trawlhoop: 'Ring Net',
  dry: 'Drysuit', dv_skin: 'Smooth Skin', st_shell: 'Shell Drysuit', st_warmskin: 'Warm Skin', st_survival: 'Survival Suit',
  twin: 'Twin Tank', side: 'Side Tanks', dv_steel: 'Heavy Tank', dv_big: 'Thick Tank', st_steel: 'Steel Tank', st_bigsteel: 'Long Tank',
  // ---- Unique: a person or a place
  prospbag: "Prospector's Pouch", baybag: "Collector's Satchel", expedition: "Dave's Bag", dv_bag2: "Sorter's Bag", st_mesh: 'Station Pouch',
  housed: "Diver's Camera", dv_cam2: "Dave's Camera", st_nightcam: "Watchman's Camera", st_specimen: "Scientist's Camera",
  st_transect: "Surveyor's Camera", st_cold: 'Station Lens', st_census: "Counter's Camera",
  reeffin: "Reef Runner's Fins", bayfin: "Swimmer's Blades", carbon: "Dave's Fins", dv_fins2: 'Deepwater Jet Fins', st_jetfin: 'Station Jet Fins',
  prohoop: "Margaret's Hoop", pronet: "Diver's Net", deepnet: 'Deepwater Net', dv_bignet: "Whaler's Net", dv_dframe: "Dredger's Net",
  dv_longbig: "Boatman's Net", dv_gentlebig: "Aquarist's Net", dv_quickbig: "Spearman's Net", dv_sure: "Dave's Hoop", st_polenet: 'Station Pole Net',
  chain: "Shark Diver's Mesh", heated: 'Polar Drysuit', dv_deepdry: 'Deepwater Drysuit', dv_armour: "Shark Hunter's Suit",
  dv_crushdry: "Dave's Drysuit", st_neodry: 'Station Drysuit', st_thermal: "Surveyor's Drysuit", st_ice: "Ice Diver's Suit",
  st_vulc: "Welder's Drysuit", st_hotwater: "Rig Diver's Suit", st_chainwarm: 'Station Mesh Suit',
  ccr: "Diver's Rebreather", deeptwin: 'Deepwater Twin Tank', dv_side: "Dave's Side Tanks", dv_bigsteel: "Dave's Big Tank",
  dv_twin2: "Dave's Twin Tank", dv_scr: "Dave's Rebreather", dv_heliox: 'Gulf Twin Tank', dv_bailout: "Rescuer's Tank", st_side: 'Station Side Tanks',
  // ---- exotic: something of the deep
  x_net_0: 'Salt Net', x_net_1: 'Lightless Pole Net', x_net_2: 'Hadal Scoop', x_net_3: 'Ghost Net', x_net_4: 'Mist Net',
  x_net_5: 'Leviathan Net', x_net_6: 'Starless Net', x_net_7: 'Frozen Pole Net', x_net_8: 'Blind Scoop', x_net_9: 'Hollow Dip Net',
  x_net_10: 'Bottomless Net', x_net_11: 'Shadow Flick Net', x_net_12: 'Ashen Net', x_net_13: 'Tangled Wide Net', x_net_14: 'Lost Flick Net',
  dv_monster: 'Kraken Net',
  x_fins_0: 'Phantom Jet Fins', x_fins_1: 'Elder Blades', x_fins_2: 'Fathom Fins', x_fins_3: 'Sunless Split Fins', x_fins_4: 'Glass Blades',
  x_fins_5: 'Feral Fins', x_fins_6: 'Rime Blades', x_fins_7: 'Plunging Split Fins', x_fins_8: 'Dread Jet Fins', x_fins_9: 'Blighted Fins',
  x_fins_10: 'Wraith Split Fins', x_fins_11: 'Weeping Paddles', x_fins_12: 'Breathless Fins', x_fins_13: 'Restless Fins', x_fins_14: 'Chasm Jet Fins',
  x_tank_0: 'Sealed Tank', x_tank_1: 'Fathom Lungs', x_tank_2: 'Lightless Twin Tank', x_tank_3: 'Ancient Bottle', x_tank_4: 'Sunless Twin Tank',
  x_tank_5: 'Glass Lungs', x_tank_6: 'Veiled Lungs', x_tank_7: 'Wraith Side Tanks', x_tank_8: 'Phantom Tank', x_tank_9: 'Depthless Twin Tank',
  x_tank_10: 'Dire Side Tanks', x_tank_11: 'Grave Tank', x_tank_12: 'Cold Lungs', x_tank_13: 'Wreck Bottle', x_tank_14: 'Rime Twin Tank',
  dv_ccr2: 'Nameless Lungs',
  x_bag_0: 'Salt Satchel', x_bag_1: 'Restless Satchel', x_bag_2: 'Tangled Pouch', x_bag_3: 'Weeping Bag', x_bag_4: 'Breathless Bag',
  x_bag_5: 'Hollow Satchel', x_bag_6: 'Fathom Bag', x_bag_7: 'Lightless Satchel', x_bag_8: 'Mist Pouch', x_bag_9: 'Gloaming Bag',
  x_bag_10: 'Pitch Pouch', x_bag_11: 'Starless Bag', x_bag_12: 'Sunless Satchel', x_bag_13: 'Shadow Pouch', x_bag_14: 'Bottomless Bag',
  x_suit_0: 'Lightless Woollens', x_suit_1: 'Elder Carapace', x_suit_2: 'Fathom Drysuit', x_suit_3: 'Sunless Skin', x_suit_4: 'Glass Wetsuit',
  x_suit_5: 'Phantom Drysuit', x_suit_6: 'Dread Mail', x_suit_7: 'Bitten Mail', x_suit_8: 'Rime Drysuit', x_suit_9: 'Hadal Coveralls',
  x_suit_10: 'Weeping Carapace', x_suit_11: 'Breathless Carapace', x_suit_12: 'Wraith Suit', x_suit_13: 'Dire Drysuit', x_suit_14: 'Restless Wetsuit',
  rebreather: 'Dread Suit', dv_hard1: 'Abyssal Hardsuit', dv_quietsuit: 'Shadow Suit', dv_hot: 'Ember Suit', dv_iron: 'Iron Lung', st_bathy: 'Cold Shroud',
  x_cam_0: 'Lightless Camera', x_cam_1: 'Hadal Lens', x_cam_2: 'Fathom Camera', x_cam_3: 'Restless Lens', x_cam_4: 'Abyssal Lens',
  lowlight: 'Moonless Lens', st_lander: 'Lost Lens',
  // ---- legendary: "of" a short word, or a name of its own
  gulper: "Gulper's Throat", choirveil: 'Veil of Song', lanternmesh: 'Lanternmesh', hagnet: 'Hagfish Knot', stillwater: 'Net of Jonah',
  oldnet: 'Net of Ages', oarcrest: 'Oarfish Crest', pinions: 'Fins of Old', glasswing: 'Fins of Glass',
  blacklung: 'The Black Lung', whalefall: 'Lungs of Bone', ventheart: 'Lungs of Fire',
  broodpouch: 'Brood Pouch', stomach: 'The Stomach', eelpurse: 'Eel-skin Purse',
  oldskin: 'Forgotten Armour', abyssalhide: 'Abyssal Hide', hagmantle: 'Mantle of Dusk',
  barreleye: 'Barreleye Lens', flashlightfish: 'Eye of Ra',
};

// the name an item takes: by id, else by its set, else by its chest model (the word the 9.10 name starts with)
export function nameV9(it, name910) {
  if (NAMES_V9[it.id]) return NAMES_V9[it.id];
  if (it.set && SET_V9[it.set]) return SET_V9[it.set] + ' ' + SET_THING[it.rarity === 'exotic' ? 'top' : 'plain'][it.kind];
  if (it.id.startsWith('c_')) { const w = MODEL_V9[name910.split(' ')[0]]; const t = THING[it.kind] && THING[it.kind][it.arch]; if (w && t) return w + ' ' + t; }
  return null;
}
