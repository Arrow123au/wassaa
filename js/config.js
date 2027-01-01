// Tuning constants (core). Gameplay numbers live here so balance passes touch one file.

/** What the title and the settings say; people of different versions cannot walk together (js/net/lobby.js), so any change of the raid, the items or js/net needs a new one. */
export const VERSION = '2.0';

export const TILE = 32;
export const PX_PER_M = TILE;  // world scale: 1 m = 1 tile (the HUD distance readout uses the same)

export const RAID = {
  timeLimit: 10 * 60,        // seconds; at 0:00 the white tide (白潮) rolls in. A wide map sets its own, as with the next ones marked (map)
  tide: { base: 8, ramp: 4, every: 10 }, // tide damage HP/s of 300: base, +ramp every `every` seconds
  extractTime: 7,            // seconds standing in an open extract zone
  interactRange: 46,         // px from player center to interactable
  strayCap: 14,              // (map) max strays alive at once (initial + reinforcements)
  reinforceFirst: [105, 140],// seconds until the first wave of reinforcements: before the supply crate lands ...
  reinforceEvery: [110, 160],// ... and between the later ones: strays, and a new rival if none is left
  threat: { port: 2.6, refinery: 1.4, shipyard: 3, cape: 3.2, atoll: 3.8 },   // how much surer and faster everybody but the boss and his guards shoots at the player once he has settled his aim, by map (ai.js edge)
  groundLoot: [26, 34],      // (map) loose items per raid
};

export const PLAYER = {
  radius: 12,
  speed: { sneak: 55, walk: 115, sprint: 185 },
  accel: 900,                // px/s^2
  turnRate: 14,              // rad/s body turn when not aiming
  stamina: { max: 100, sprintDrain: 22, regen: 14, regenDelay: 1.0, minToSprint: 12 },
  // kg: free up to soft, then slower and slower down to `slow` at hard; above it no running and `min` at the least.
  // drain: the breath a run costs grows with every kilo, by this much at `hard`
  weight: { soft: 20, hard: 40, slow: 0.74, min: 0.42, drain: 0.7 },
  clearJam: 1.1,             // s to clear a stoppage
};

/**
 * Weather and time of day. The only place that says how far people see: visRange (px) goes for the runner and for the enemies
 * (raid.cond), and VISION.range below is taken from it. noiseMul: how far steps and shots carry, for the enemies' ears and for
 * the player's; lampMul: how long the cone of a gun lamp is drawn; heatMul: reach of a thermal sight, above 1 it also shows
 * warm bodies beyond the end of the usual sight (raid.updateView). note: the line of the radio room.
 */
export const WEATHER = {
  light: { id: 'light', label: '薄霧', visRange: 560, noiseMul: 1, lampMul: 1, heatMul: 1, note: '視界良好・敵からもよく見える' },
  heavy: { id: 'heavy', label: '濃霧', visRange: 400, noiseMul: 1, lampMul: 0.92, heatMul: 1.1, note: '視界不良・熱画像が有効' },
  rain:  { id: 'rain',  label: '雨',   visRange: 470, noiseMul: 0.72, lampMul: 1, heatMul: 1, note: '雨音で足音と銃声が届きにくい' },
  night: { id: 'night', label: '夜',   visRange: 340, noiseMul: 1.05, lampMul: 1.45, heatMul: 1.25, note: '暗闇・敵も遠くは見えない' },
};

export const VISION = {
  coneDeg: 115,
  peripheral: 90,
  scopeDeg: 34,              // the wedge a scope opens beyond the usual range (÷ its magnification)
  range: { light: WEATHER.light.visRange, heavy: WEATHER.heavy.visRange },   // the clearest and the thickest fog
};

/**
 * Gun lamps at night by their strength, lamp=1, 2, 3 in the catalogue (index = strength).
 * nv: % more sight, the same measure as nv= of night-vision gear, and the better of the two counts;
 * shows: px from which others notice the light itself, farther than anybody sees at night (ai.js glow).
 */
export const LAMP = { nv: [0, 12, 18, 25], shows: [0, 400, 470, 540] };

export const COMBAT = {
  zones: { head: 0.12, torso: 0.58, limbs: 0.30 },
  mul: { head: 2.0, torso: 1.0, limbs: 0.7 },
  bleedChance: 0.35,
  bleedMax: 3,
  bleedDps: 0.8,             // HP/s per stack
  bluntMul: 0.25,
  penDmgMul: 0.9,
  lowCoverReach: 56,         // shooter within this distance of low cover shoots over it
  whizRadius: 42,
  // Recoil: while a gun is firing its spread settles at `settle` of bloomRecover, and at full speed from the usual gap to the
  // next shot (at most gap[0] s) + gap[1] s on. So a burst grows wider, the more the harder the gun kicks, and a short pause mends it.
  settle: 0.35, gap: [0.25, 0.05],
  // Range: a round is worth all its damage up to `from` of the gun's range, then less and less, `left` of it at the end.
  // Shot has falloff numbers of its own; a gun that reaches further than a shotgun usually does (`shot` px) holds them longer. A slug loses nothing.
  reach: { from: 0.42, left: 0.55, shot: 430 },
  bulletLife: 1.2,           // seconds max
};

export const NOISE = {
  shot: { pistol: 700, smg: 750, shotgun: 900, rifle: 1050, dmr: 1100, sniper: 1300, lmg: 1150 },
  step: { sneak: 45, walk: 190, sprint: 340 },
  search: 110, reload: 90, heal: 60, switch: 1500, door: 200, voice: 320,
  force: 720,                // breaking a lock open, per blow (a tool is quieter)
};

export const SEARCH = { open: 0.5, base: 0.35, perCell: 0.12,
  bag: { pockets: 0.35, rig: 0.5, backpack: 0.7 }, cloth: 0.6 };   // a fallen enemy (js/raid/frisk.js): seconds to open each of his bags; cloth is quieter than a lid

export const SIGNAL = { duration: 12, radius: 3 * TILE, pulse: 4, noise: 18 * TILE };

/** The mid-raid supply crate under a red hand flare (supply.js). Seconds and tiles unless noted. */
export const SUPPLY = {
  at: [180, 230],            // it lands this far into the raid ...
  minLeft: 150,              // ... unless less time than this is left to walk there, fight and get out
  walk: [22, 60], apart: 15, // walking distance from the player, and the least distance as the crow flies
  tries: 16, visitors: 2,    // of so many random spots, the first that at least two others would come to
  exitGap: 8, bossGap: 18,   // kept clear around the exits and the boss's post
  burn: 90,                  // light, smoke, callers and the HUD marker last this long; the crate stays
  noise: 40 * TILE,          // px: AI within this look up when it lands (a glance, it moves nobody)
  callers: [1, 3],           // this many of the nearest strays, wardens and rivals come to look, one after another
  callFirst: 4, callEvery: 10, callRange: 48,
  rummage: [8, 11],          // a rival takes this long to pick out one piece
  flare: [26, 3],            // px from the crate's centre to the burning tip (sprite, light, smoke)
};

export const XP = {
  kill: { stray: 100, warden: 250, rival: 350, boss: 1200 },
  extract: 400,
  perCR: 1 / 100,
  levels: [0, 1000, 2500, 4500, 7000, 10000, 14000, 19000, 25000, 32000, 41000, 52000, 65000, 80000, 98000, 120000, 146000, 176000, 210000, 250000],
};

export const ECON = { startCredits: 25000, buyMul: 1.25, sellMul: 0.5 };   // sellMul: the best rate of a trader (payRate in js/data/traders.js)

export const FACTION = {
  runner: { hp: 300, r: 12 },     // the player: the sum of the body parts (raid/body.js)
  stray:  { hp: 85,  r: 12, name: 'ストレイ' },
  warden: { hp: 110, r: 12, name: 'ウォーデン' },
  rival:  { hp: 100, r: 12, name: 'ライバル' },
  boss:   { hp: 240, r: 14, name: '鉄面' },
};

/**
 * A real raid of several people (raid.co; docs/SYSTEMS.md §18). The rows go by how many set out, 2, 3 or 4; 0 and 1 are the raid of one, and stay that.
 * There are more enemies, not tougher ones: only who has a name, and his guards, hold more.
 */
export const COOP = {
  strays: [0, 0, 2, 4, 6],   // so many more are there from the start, and so many more may be alive at once
  rivals: [0, 0, 0, 1, 1],   // ... and so many more rivals, now and later
  wave: [1, 1, 0.8, 0.65, 0.55],                               // x the time between two waves of reinforcements
  // So many wardens come with every wave, to where the people are: by how many of them are still in the raid, and by map. Alone the port is easier than the yard, and that is how it stays
  patrol: { port: [0, 0, 1, 2, 4], refinery: [0, 0, 2, 3, 4], shipyard: [0, 0, 4, 7, 8], cape: [0, 0, 3, 4, 6] },
  boss: [1, 1, 1.6, 2.2, 2.8], guard: [1, 1, 1.25, 1.5, 1.75], // x their hit points
  chief: [1, 1, 2, 4, 6],                                      // ... but the chiefs of the atoll have more than the whole of it for everybody, or that crossing gets easy with friends (SYSTEMS §23.4)
  watch: [0, 0, 2, 3, 4], posts: [0, 0, 1, 1, 2],              // so many men more beside every chief there, and at every other post
  // Down instead of dead as long as somebody else is up (raid/down.js): s until it is over, how often in a raid, px/s of whoever crawls, s of help, and how much of head and chest is back then;
  // alone: how much if there is nobody left to help because of the line
  down: { s: 45, times: 2, speed: 30, help: 5, up: 0.35, alone: 0.2 },
  // An enemy one of us has finished: who took this part of his hit points has helped (of a boss' less will do), and who stood within so many metres was there; their part of the experience.
  // home: what everybody who is out as well, or on his way out, adds to all of it
  part: 0.25, bossPart: 0.1, help: 0.6, metres: 40, near: 0.3, home: 0.1,
};

// Hostility matrix: everyone hostile to the player; strays vs wardens vs rivals also fight each other.
export const HOSTILE = {
  runner: { stray: 1, warden: 1, rival: 1, boss: 1 },
  stray:  { runner: 1, warden: 1, rival: 1, boss: 1 },
  warden: { runner: 1, stray: 1, rival: 1 },
  boss:   { runner: 1, stray: 1, rival: 1 },
  rival:  { runner: 1, stray: 1, warden: 1, boss: 1 },
};

export const GRIDS = { stash: [10, 40], pockets: [4, 1], pouch: [2, 2], corpse: [8, 8], ground: [6, 4] };
