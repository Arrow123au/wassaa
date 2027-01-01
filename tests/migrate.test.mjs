// node --test tests/migrate.test.mjs — saves of the released versions open without losing anything
import test from 'node:test';
import assert from 'node:assert';
import { Raid } from '../js/raid/raid.js';
import { RECORDINGS, archived, recordingsFor } from '../js/data/signals.js';
import { ALL_TASKS } from '../js/data/tasks.js';
import { TRADER_TASKS } from '../js/data/jobs.js';
import { CAMPAIGN_TASKS } from '../js/data/campaign.js';
import { inDex } from '../js/game/dex.js';
import { ECON } from '../js/config.js';
import { makeRng } from '../js/core/util.js';
import { allItems, autoPlace, canPlace, countItem } from '../js/game/inventory.js';
import { def, itemBadge, itemWeight, newItem } from '../js/game/itemutil.js';
import { bulkSale } from '../js/ui/invlist.js';
import { collectAll, craft, readyUpgrades } from '../js/game/hideout.js';
import { seedSkills } from '../js/game/skills.js';
import {
  newProfile, migrate, emptyLoadout, defaultSettings, recoverInterruptedRaid, beginRaid, applyRaidResult, ownedItems, netWorth,
  sell, sellPrice, hasIssued, offersFor, buy, claimTask, handover, handoverWarning, quickResupply, hotDemand, freeKitState,
  deployWarning, deployNotes,
} from '../js/game/profile.js';

/**
 * What localStorage held after a short career played with the code of each version (raids, purchases, jobs, hideout,
 * changed settings), not written by hand.
 * v05: alpha 0.5, level 5. A job waits for its reward, 支給品 pistol in use, a packed rig in the stash.
 * v06radio: alpha 0.6 with 霧中通信, level 6. Port records complete, the page died in the middle of a raid at 潮見.
 * v06yard: alpha 0.6 with 黒崎造船所, level 8. Its first jobs done, 金庫 Lv 1, music and ambience off.
 */
const SAVES = {
  v05: '{"v":1,"savedAt":1781039040000,"credits":18052,"xp":8340,"level":5,"stash":{"w":10,"h":40,"k":"stash","items":[{"it":{"u":"h8","id":"helm_cap","d":25},"x":1,"y":0},{"it":{"u":"h1t","id":"j_bolts"},"x":7,"y":0},{"it":{"u":"h4m","id":"j_wires"},"x":0,"y":1},{"it":{"u":"hdd","id":"bandage"},"x":5,"y":1},{"it":{"u":"hde","id":"bandage"},"x":6,"y":1},{"it":{"u":"hdp","id":"v_board"},"x":0,"y":2},{"it":{"u":"hdw","id":"v_docs"},"x":2,"y":2},{"it":{"u":"he0","id":"v_battery"},"x":9,"y":1},{"it":{"u":"h1tu","id":"v_battery"},"x":7,"y":1},{"it":{"u":"h252","id":"a9_fmj","n":59},"x":4,"y":0},{"it":{"u":"h25h","id":"v_tools"},"x":3,"y":1},{"it":{"u":"h25o","id":"v_radio"},"x":6,"y":2},{"it":{"u":"h262","id":"v_drive"},"x":8,"y":2},{"it":{"u":"h2i8","id":"rig_chest","g":{"w":3,"h":2,"items":[{"it":{"u":"h30","id":"j_wires"},"x":0,"y":0},{"it":{"u":"h2vh","id":"v_watch"},"x":1,"y":0},{"it":{"u":"h9","id":"bandage"},"x":2,"y":0},{"it":{"u":"h359","id":"a9_fmj","n":1},"x":0,"y":1}]}},"x":0,"y":3},{"it":{"u":"h2iv","id":"v_tools"},"x":4,"y":2},{"it":{"u":"h2iu","id":"v_radio"},"x":2,"y":3},{"it":{"u":"h2vi","id":"v_drive"},"x":0,"y":0},{"it":{"u":"h2tx","id":"v_phone"},"x":5,"y":0},{"it":{"u":"h2tu","id":"v_whisky"},"x":8,"y":0},{"it":{"u":"h2ty","id":"v_whisky"},"x":3,"y":3},{"it":{"u":"h2w4","id":"v_ampoule"},"x":4,"y":3},{"it":{"u":"h2wy","id":"v_drive"},"x":5,"y":3}]},"loadout":{"primary":{"u":"h251","id":"smg_wasp","ld":{"a":"a9_ap","n":30}},"secondary":{"u":"h13i","id":"pistol_hound","ld":{"a":"a9_fmj","n":0},"issued":true},"armor":{"u":"h1t3","id":"vest_soft","d":33},"helmet":{"u":"h2tq","id":"helm_combat","d":35.75},"rig":{"u":"h1g9","id":"rig_chest","g":{"w":3,"h":2,"items":[{"it":{"u":"h7","id":"a9_fmj","n":20},"x":0,"y":0},{"it":{"u":"h2ih","id":"medkit","q":2},"x":2,"y":0},{"it":{"u":"h2if","id":"medkit","q":3},"x":0,"y":1},{"it":{"u":"h2ig","id":"adrenaline"},"x":1,"y":1}],"k":"rig"}},"backpack":{"u":"h1t2","id":"bp_day","g":{"w":4,"h":4,"items":[{"it":{"u":"h1td","id":"surgkit","q":2},"x":0,"y":0},{"it":{"u":"h1tb","id":"adrenaline"},"x":2,"y":0},{"it":{"u":"h1tc","id":"surgkit","q":1},"x":0,"y":1},{"it":{"u":"h1tr","id":"medkit","q":3},"x":0,"y":2},{"it":{"u":"h1ty","id":"medkit","q":3},"x":2,"y":2},{"it":{"u":"h2ii","id":"surgkit","q":2},"x":2,"y":1},{"it":{"u":"h2jn","id":"medkit","q":2},"x":2,"y":3}],"k":"bp"}},"pockets":{"w":4,"h":1,"k":"pockets","items":[{"it":{"u":"h13j","id":"a9_fmj","n":60},"x":0,"y":0},{"it":{"u":"h13k","id":"bandage"},"x":1,"y":0},{"it":{"u":"h254","id":"a9_fmj","n":10},"x":2,"y":0}]},"pouch":{"w":2,"h":2,"k":"pouch","items":[{"it":{"u":"hj","id":"v_board"},"x":0,"y":0},{"it":{"u":"hm","id":"v_camera"},"x":0,"y":1}]}},"tasks":{"first_run":{"state":"claimed","progress":1},"stray_cull":{"state":"done","progress":5},"lost_data":{"state":"claimed","progress":2},"signal_on":{"state":"active","progress":0},"last_train":{"state":"locked","progress":0},"white_band":{"state":"locked","progress":0},"fog_sample":{"state":"active","progress":0},"big_haul":{"state":"locked","progress":0},"rival_runners":{"state":"locked","progress":0},"iron_mask":{"state":"locked","progress":0},"power_on":{"state":"active","progress":0},"tug_home":{"state":"locked","progress":0},"last_ember":{"state":"active","progress":0}},"stats":{"raids":9,"survived":8,"kia":1,"mia":0,"kills":{"stray":16,"warden":0,"rival":0,"boss":0},"bestHaul":50700,"totalEarned":36740,"streak":6,"bestStreak":6},"settings":{"vol":0.35,"sfx":0.9,"amb":0.25,"music":0.15,"haptics":false,"aimAssist":true,"leftHanded":true,"quality":"high","showFps":true,"voice":false,"controlScale":1.15,"controlOpacity":0.8,"silentAudio":false,"shake":true,"fullscreen":true},"flags":{"tutorial":false,"freeKitAt":3,"map":"refinery","tips":{"reload":1,"bleed":1}},"inRaid":null,"fresh":false,"hideout":{"bench":1,"net":1,"med":0,"safe":0,"tray":[{"u":"h13h","id":"j_wires"},{"u":"h1g8","id":"j_wires"},{"u":"h1t1","id":"j_bolts"}]},"rev":66,"wid":"wolder1","sync":{"cloud":null}}',
  v06radio: '{"v":1,"savedAt":1781039040000,"credits":95250,"xp":11191,"level":6,"stash":{"w":10,"h":40,"k":"stash","items":[{"it":{"u":"r7","id":"a9_fmj","n":60},"x":0,"y":0},{"it":{"u":"r8","id":"helm_cap","d":25},"x":1,"y":0},{"it":{"u":"r9","id":"bandage"},"x":3,"y":0},{"it":{"u":"rn","id":"j_bolts"},"x":5,"y":0},{"it":{"u":"rdl","id":"bandage"},"x":0,"y":1},{"it":{"u":"rdm","id":"bandage"},"x":3,"y":1},{"it":{"u":"rdn","id":"medkit","q":3},"x":4,"y":1},{"it":{"u":"rdo","id":"a9_ap","n":60},"x":4,"y":0},{"it":{"u":"rqq","id":"v_spool"},"x":9,"y":0},{"it":{"u":"rdp","id":"v_radio","r":1},"x":7,"y":1},{"it":{"u":"rqt","id":"rig_chest","g":{"w":3,"h":2,"items":[]}},"x":5,"y":1},{"it":{"u":"r13f","id":"v_spool"},"x":7,"y":0},{"it":{"u":"rrn","id":"v_board"},"x":0,"y":2},{"it":{"u":"r13j","id":"adrenaline"},"x":9,"y":1},{"it":{"u":"r2","id":"bp_sling","g":{"w":3,"h":3,"items":[]}},"x":2,"y":2},{"it":{"u":"r1ff","id":"medkit","q":3},"x":8,"y":0},{"it":{"u":"r1fg","id":"j_wires"},"x":4,"y":2},{"it":{"u":"r1fl","id":"bp_day","g":{"w":4,"h":4,"items":[]}},"x":4,"y":3},{"it":{"u":"r1rd","id":"v_prism"},"x":9,"y":2},{"it":{"u":"r1g6","id":"v_battery"},"x":8,"y":3},{"it":{"u":"r1ha","id":"v_drive"},"x":6,"y":4},{"it":{"u":"r1rf","id":"adrenaline"},"x":7,"y":4},{"it":{"u":"r1rg","id":"a556_ap","n":16},"x":8,"y":2},{"it":{"u":"r22y","id":"v_tools"},"x":0,"y":6}]},"loadout":{"primary":{"u":"r1fi","id":"ar_kestrel","ld":{"a":"a556_fmj","n":30}},"secondary":{"u":"r1fm","id":"pistol_hound","ld":{"a":null,"n":0}},"armor":null,"helmet":null,"rig":null,"backpack":{"u":"r13n","id":"bp_day","g":{"w":4,"h":4,"items":[{"it":{"u":"r1gy","id":"medkit","q":3},"x":1,"y":3},{"it":{"u":"r1s2","id":"medkit","q":3},"x":3,"y":1},{"it":{"u":"r1so","id":"medkit","q":3},"x":2,"y":2}],"k":"bp"}},"pockets":{"w":4,"h":1,"k":"pockets","items":[{"it":{"u":"r1fj","id":"a556_fmj","n":12},"x":0,"y":0},{"it":{"u":"r1rb","id":"bandage"},"x":2,"y":0},{"it":{"u":"r1rc","id":"a556_ap","n":12},"x":3,"y":0}]},"pouch":{"w":2,"h":2,"k":"pouch","items":[{"it":{"u":"rh","id":"v_battery"},"x":0,"y":0},{"it":{"u":"rl","id":"v_battery"},"x":1,"y":0}]}},"tasks":{"first_run":{"state":"claimed","progress":1},"stray_cull":{"state":"active","progress":2},"lost_data":{"state":"claimed","progress":2},"signal_on":{"state":"claimed","progress":1},"last_train":{"state":"claimed","progress":1},"white_band":{"state":"locked","progress":0},"fog_sample":{"state":"active","progress":0},"big_haul":{"state":"active","progress":0},"rival_runners":{"state":"locked","progress":0},"iron_mask":{"state":"locked","progress":0},"power_on":{"state":"claimed","progress":1},"tug_home":{"state":"claimed","progress":1},"last_ember":{"state":"active","progress":0},"port_call":{"state":"claimed","progress":1},"port_spool":{"state":"claimed","progress":1},"port_watch":{"state":"claimed","progress":3},"tide_call":{"state":"claimed","progress":1},"tide_relay":{"state":"claimed","progress":1},"tide_watch":{"state":"active","progress":1}},"stats":{"raids":7,"survived":5,"kia":0,"mia":1,"kills":{"stray":11,"warden":1,"rival":0,"boss":0},"bestHaul":68680,"totalEarned":45375,"streak":2,"bestStreak":3},"settings":{"vol":0.6,"sfx":0.55,"amb":0.45,"music":0.3,"haptics":true,"aimAssist":false,"leftHanded":false,"quality":"low","showFps":false,"voice":true,"controlScale":0.9,"controlOpacity":1,"silentAudio":false,"shake":false,"fullscreen":false},"flags":{"tutorial":false,"freeKitAt":-1,"map":"refinery","recordings":["roll","knock","lantern","berth"],"trackSignal":true},"inRaid":{"at":1781039040000,"backup":{"primary":{"u":"r1fi","id":"ar_kestrel","ld":{"a":"a556_fmj","n":30}},"secondary":{"u":"r1fm","id":"pistol_hound","ld":{"a":null,"n":0}},"armor":null,"helmet":null,"rig":null,"backpack":{"u":"r13n","id":"bp_day","g":{"w":4,"h":4,"items":[{"it":{"u":"r1gy","id":"medkit","q":3},"x":1,"y":3},{"it":{"u":"r1s2","id":"medkit","q":3},"x":3,"y":1},{"it":{"u":"r1so","id":"medkit","q":3},"x":2,"y":2}],"k":"bp"}},"pockets":{"w":4,"h":1,"k":"pockets","items":[{"it":{"u":"r1fj","id":"a556_fmj","n":12},"x":0,"y":0},{"it":{"u":"r1rb","id":"bandage"},"x":2,"y":0},{"it":{"u":"r1rc","id":"a556_ap","n":12},"x":3,"y":0}]},"pouch":{"w":2,"h":2,"k":"pouch","items":[{"it":{"u":"rh","id":"v_battery"},"x":0,"y":0},{"it":{"u":"rl","id":"v_battery"},"x":1,"y":0}]}},"credits":95250},"fresh":false,"hideout":{"bench":0,"net":1,"med":0,"safe":0,"tray":[{"u":"r13i","id":"j_tape"},{"u":"r1fe","id":"j_wires"},{"u":"r1re","id":"j_fuel"}]},"rev":52,"wid":"wolder1","sync":{"cloud":null}}',
  v06yard: '{"v":1,"savedAt":1781039040000,"credits":168996,"xp":21580,"level":8,"stash":{"w":10,"h":40,"k":"stash","items":[{"it":{"u":"y7","id":"a9_fmj","n":60},"x":0,"y":0},{"it":{"u":"y8","id":"helm_cap","d":25},"x":1,"y":0},{"it":{"u":"y9","id":"bandage"},"x":3,"y":0},{"it":{"u":"y2q","id":"j_wires"},"x":8,"y":0},{"it":{"u":"ya","id":"v_battery","r":1},"x":3,"y":1},{"it":{"u":"ycu","id":"bandage"},"x":5,"y":1},{"it":{"u":"ycv","id":"bandage"},"x":6,"y":1},{"it":{"u":"ydl","id":"v_drive"},"x":7,"y":1},{"it":{"u":"yf0","id":"j_tape"},"x":8,"y":1},{"it":{"u":"yq1","id":"rig_chest","g":{"w":3,"h":2,"items":[]}},"x":6,"y":2},{"it":{"u":"y2","id":"bp_sling","g":{"w":3,"h":3,"items":[]}},"x":3,"y":2},{"it":{"u":"yqi","id":"v_radio"},"x":5,"y":2},{"it":{"u":"y12w","id":"adrenaline"},"x":3,"y":4},{"it":{"u":"y12x","id":"bp_day","g":{"w":4,"h":4,"items":[]}},"x":4,"y":4},{"it":{"u":"y141","id":"j_fuel"},"x":8,"y":3},{"it":{"u":"y132","id":"v_board"},"x":6,"y":0},{"it":{"u":"y13d","id":"v_docs"},"x":6,"y":4},{"it":{"u":"y1es","id":"medkit","q":3},"x":2,"y":4},{"it":{"u":"y1ev","id":"v_tools"},"x":2,"y":5},{"it":{"u":"y1ew","id":"rig_assault","g":{"w":4,"h":2,"items":[]}},"x":6,"y":5},{"it":{"u":"y1hj","id":"v_gauge"},"x":2,"y":3},{"it":{"u":"y21x","id":"surgkit","q":2},"x":8,"y":7},{"it":{"u":"y21y","id":"a556_ap","n":60},"x":5,"y":7},{"it":{"u":"y2rs","id":"antidote","q":2},"x":5,"y":8},{"it":{"u":"y2ru","id":"hemostat","q":2},"x":6,"y":8},{"it":{"u":"y2rv","id":"hemostat","q":2},"x":7,"y":8},{"it":{"u":"y2rw","id":"a762_fmj","n":40},"x":8,"y":8},{"it":{"u":"y3h5","id":"a762_ap","n":5},"x":0,"y":3}]},"loadout":{"primary":{"u":"y2rx","id":"dmr_heron","ld":{"a":"a762_ap","n":10}},"secondary":{"u":"y1","id":"pistol_hound","ld":{"a":"a9_fmj","n":15}},"armor":{"u":"y21z","id":"vest_plate","d":35.75},"helmet":{"u":"y220","id":"helm_combat","d":10.75},"rig":null,"backpack":{"u":"yq2","id":"bp_day","g":{"w":4,"h":4,"items":[{"it":{"u":"y6","id":"medkit","q":3},"x":0,"y":0},{"it":{"u":"ys9","id":"medkit","q":3},"x":3,"y":3},{"it":{"u":"y13a","id":"medkit","q":3},"x":0,"y":1},{"it":{"u":"y1f7","id":"adrenaline"},"x":2,"y":2},{"it":{"u":"y1fm","id":"medkit","q":3},"x":1,"y":3},{"it":{"u":"y1qq","id":"adrenaline"},"x":2,"y":0},{"it":{"u":"y1r0","id":"medkit","q":2},"x":0,"y":2},{"it":{"u":"y1qz","id":"medkit","q":3},"x":1,"y":2},{"it":{"u":"y2fc","id":"adrenaline"},"x":3,"y":0},{"it":{"u":"y2s5","id":"surgkit","q":2,"r":1},"x":3,"y":1},{"it":{"u":"y2sh","id":"medkit","q":3},"x":2,"y":3},{"it":{"u":"y34a","id":"medkit","q":3},"x":1,"y":0},{"it":{"u":"y34g","id":"medkit","q":3},"x":0,"y":3},{"it":{"u":"y3h2","id":"a762_ap","n":20},"x":1,"y":1}],"k":"bp"}},"pockets":{"w":4,"h":1,"k":"pockets","items":[{"it":{"u":"y3","id":"a9_fmj","n":30},"x":0,"y":0},{"it":{"u":"y4","id":"bandage"},"x":1,"y":0},{"it":{"u":"y5","id":"bandage"},"x":2,"y":0},{"it":{"u":"y2s6","id":"adrenaline"},"x":3,"y":0}]},"pouch":{"w":3,"h":2,"k":"pouch","items":[{"it":{"u":"yf","id":"v_battery"},"x":0,"y":0},{"it":{"u":"ym","id":"hemostat","q":2},"x":1,"y":0},{"it":{"u":"ydn","id":"v_lighter"},"x":1,"y":1},{"it":{"u":"y2sa","id":"v_goldbar","r":1},"x":2,"y":0}]}},"tasks":{"first_run":{"state":"claimed","progress":1},"stray_cull":{"state":"active","progress":3},"lost_data":{"state":"claimed","progress":2},"signal_on":{"state":"claimed","progress":1},"last_train":{"state":"claimed","progress":1},"white_band":{"state":"locked","progress":0},"fog_sample":{"state":"active","progress":0},"big_haul":{"state":"active","progress":0},"rival_runners":{"state":"locked","progress":0},"iron_mask":{"state":"locked","progress":0},"power_on":{"state":"claimed","progress":1},"tug_home":{"state":"claimed","progress":1},"pipe_sweep":{"state":"active","progress":4},"pressure_check":{"state":"claimed","progress":2},"last_ember":{"state":"claimed","progress":1},"catalyst_hunt":{"state":"claimed","progress":1},"black_gold":{"state":"locked","progress":0},"flood_gate":{"state":"claimed","progress":1},"barge_out":{"state":"done","progress":1},"lost_manifest":{"state":"active","progress":1},"keel_breaker":{"state":"locked","progress":0}},"stats":{"raids":10,"survived":10,"kia":0,"mia":0,"kills":{"stray":15,"warden":5,"rival":0,"boss":1},"bestHaul":79300,"totalEarned":138496,"streak":10,"bestStreak":10},"settings":{"vol":1,"sfx":0.7,"amb":0,"music":0,"haptics":false,"aimAssist":true,"leftHanded":false,"quality":"high","showFps":false,"voice":false,"controlScale":1,"controlOpacity":0.65,"silentAudio":true,"shake":true,"fullscreen":true},"flags":{"tutorial":false,"freeKitAt":-1,"map":"shipyard","tips":{"heavy":1}},"inRaid":null,"fresh":false,"hideout":{"bench":1,"net":1,"med":0,"safe":1,"tray":[{"u":"y1er","id":"j_tape"},{"u":"y1qg","id":"j_tape"},{"u":"y21w","id":"j_tape"}]},"rev":73,"wid":"wolder1","sync":{"cloud":null}}',
};
const load = (name) => JSON.parse(SAVES[name]);
const again = (p) => JSON.parse(JSON.stringify(p));

/** Every value of the old save that the new one lacks or changed. */
function changed(old, now, at = '') {
  if (!old || typeof old !== 'object') return Object.is(old, now) ? [] : [at + ': ' + JSON.stringify(old) + ' → ' + JSON.stringify(now)];
  if (!now || typeof now !== 'object') return [at + ' is gone'];
  return Object.keys(old).flatMap((k) => changed(old[k], now[k], at + '.' + k));
}
/** Every value that only the new one has, as { path: value }. */
function added(old, now, at = '', out = {}) {
  for (const k of Object.keys(now)) {
    if (!(k in old)) out[at + k] = now[k];
    else if (old[k] && typeof old[k] === 'object' && now[k]) added(old[k], now[k], at + k + '.', out);
  }
  return out;
}

const NEW_ACTIVE = {   // new jobs a runner of that level and progress can start at once
  v05: ['flood_gate', 'port_call', 'tide_call', 'yard_call'],
  v06radio: ['pipe_sweep', 'pressure_check', 'catalyst_hunt', 'flood_gate', 'yard_call'],
  v06yard: ['port_call', 'tide_call', 'yard_call', 'cape_winch', 'cape_call'],
};
const BY_TRADER = new Set([...TRADER_TASKS, ...CAMPAIGN_TASKS].map((t) => t.id));   // BETA 0.8: the jobs of the six traders; 霧が晴れる日: the story
for (const name of Object.keys(SAVES)) test(name + ': nothing is lost or reset, new fields get their defaults', () => {
  const old = load(name), p = migrate(load(name));
  assert.deepEqual(changed(old, p), []);
  assert.equal(p.level, old.level);
  const plus = added(old, p), jobs = Object.keys(plus).filter((k) => k.startsWith('tasks.'));
  for (const k of jobs) {
    if (BY_TRADER.has(k.slice(6))) assert.deepEqual([['active', 'locked'].includes(plus[k].state), Number.isInteger(plus[k].progress)], [true, true], k);
    else assert.deepEqual(plus[k], { state: NEW_ACTIVE[name].includes(k.slice(6)) ? 'active' : 'locked', progress: 0 }, k);
  }
  assert.deepEqual(Object.keys(p.tasks).sort(), ALL_TASKS.map((t) => t.id).sort());
  assert.ok(NEW_ACTIVE[name].every((id) => jobs.includes('tasks.' + id)));
  const rest = Object.fromEntries(Object.entries(plus).filter(([k]) => !jobs.includes(k)));
  // BETA 0.8: a stock of his own for everybody (a random number), and the things he owns are known to the 図鑑
  assert.ok(Number.isInteger(rest['flags.shop']) && rest['flags.shop'] >= 0); delete rest['flags.shop'];
  assert.ok(rest.dex.length > 0 && ownedItems(p).every((it) => inDex(p, it.id))); delete rest.dex;
  // 霧が晴れる日: the notice board is hung with its first three notices
  assert.deepEqual([rest['board'].slots.length, rest['board'].special, rest['board'].done, rest['board'].slots.every((s) => s.state === 'active' && s.progress === 0)], [3, [], 0, true]); delete rest['board'];
  // BETA 0.9: the controller
  for (const [k, v] of Object.entries({ padSwap: false, padRumble: true, padAwake: true, padDead: 0.15, padSticks: false, padSigns: 'auto', padMap: null, keyMap: null, keySigns: true, uiScale: 1 })) { assert.deepEqual(rest['settings.' + k], v, k); delete rest['settings.' + k]; }
  assert.deepEqual(rest, {
    'flags.marks': '',   // No search marks exist before a player adds one.
    'settings.tune': defaultSettings().tune, 'settings.opening': false, 'settings.lootList': false, 'flags.demand': 0, ...(name !== 'v06radio' && { 'flags.recordings': [], 'flags.trackSignal': false }),
    'loadout.aux': null, 'hideout.store': 0, 'hideout.comms': 0, 'flags.ins': false, 'flags.callsign': '', 'stats.unlocked': 0, 'stats.heads': 0, 'stats.far': 0, 'stats.time': 0, 'stats.guns': {}, 'stats.party': { raids: 0, helped: 0, out: 0 }, ...(old.inRaid && { 'inRaid.backup.aux': null }),
    trust: {}, shop: { round: 0, sold: {}, lv: {} }, body: null, returns: [], sets: {}, rumor: null,
    'flags.relay': { id: null, done: [] },   // No route is booked or completed on an old save.
    skills: seedSkills(p), skillRound: [0, 0, 0],   // 腕前: what the career so far has taught
    slips: { laid: '', read: [], gifts: 0, used: 0, dug: 0, opened: 0 },   // FOGLINE 2.0: no 霧札 on the table, no sheet of the 日誌 read
  });
  assert.ok(p.skills.search > 0 && p.skills.search <= 330);
  // the fixtures are worth something as a test only while the player's settings differ from the defaults
  for (const k of ['vol', 'sfx', 'amb', 'music']) assert.notEqual(old.settings[k], defaultSettings()[k], k);
  assert.deepEqual(again(migrate(again(p))), again(p), 'opening it a second time changes nothing');
  const { map, ...flags } = again(p).flags;
  assert.equal(migrate({ ...again(p), flags }).flags.map, 'port', 'no destination yet: the port');
});

test('a migrated save plays on: rewards, unlocked stock, free-issue goods, the new map', () => {
  const p = migrate(load('v05')), cr = p.credits;
  assert.equal(claimTask(p, 'stray_cull').ok, true);
  assert.equal(p.credits, cr + 7000);
  const kit = p.loadout.secondary;
  assert.deepEqual([kit.issued, hasIssued(kit), sellPrice(kit, p)], [true, true, 0]);
  const r = quickResupply(p);
  assert.ok(r.ok, r.msg);
  assert.deepEqual([kit.ld.n, kit.issued, deployWarning(p), deployNotes(p)], [15, true, '', []]);
  assert.ok(craft(p, 'r_a9').ok, 'the bench is still there');
  assert.equal(collectAll(p).n, 3);

  const q = migrate(load('v06radio')), offer = offersFor(q).find((o) => o.id === 'smg_tern');
  assert.equal(offer.locked, false);
  assert.ok(buy(q, offer).ok, 'the reward of the port records is still for sale');
  recoverInterruptedRaid(q);
  beginRaid(q);
  assert.equal(applyRaidResult(q, { map: 'refinery', recordingId: 'match', state: 'extracted' }).recording.id, 'match');
  assert.deepEqual([q.tasks.tide_watch.progress, archived(q).length], [2, 5]);

  const y = migrate(load('v06yard'));
  assert.equal(claimTask(y, 'barge_out').ok, true);
  assert.equal(y.tasks.keel_breaker.state, 'active');
  const raid = new Raid({ mapDef: y.flags.map, inv: beginRaid(y), profile: y, seed: 3 });
  assert.equal(raid.map.id, 'shipyard');
  assert.equal(raid.signal.recording.id, 'dock', 'its radio starts with the first record');
  assert.deepEqual(applyRaidResult(y, { map: 'shipyard', recordingId: 'dock', state: 'extracted' }).tasksDone, ['yard_call']);
});

test('a raid the older version did not finish: the kit comes back, or in danger the pouch', () => {
  const old = load('v06radio');
  const calm = migrate(load('v06radio'));
  assert.equal(recoverInterruptedRaid(calm), 'restored');
  assert.deepEqual(changed(old.inRaid.backup, calm.loadout), []);
  assert.deepEqual([calm.inRaid, calm.stats.raids, calm.credits], [null, old.stats.raids - 1, old.credits]);
  const hot = migrate(load('v06radio'));
  assert.equal(recoverInterruptedRaid(hot, { danger: true }), 'mia');
  assert.deepEqual(again(hot.loadout), again(emptyLoadout(old.loadout.pouch)));
  assert.deepEqual([changed(old.stash, hot.stash), hot.stats.mia, hot.stats.raids], [[], old.stats.mia + 1, old.stats.raids]);
});

test('a save that was opened on a device with BETA 0.8 in between: the records of the cape, which that version drops, come back', () => {
  const cape = recordingsFor('cape').map((r) => r.id);
  for (let n = 0; n <= cape.length; n++) for (const claimed of n === cape.length ? [false, true] : [false]) {
    const p = migrate(load('v06yard'));
    for (const id of ['dock', ...cape.slice(0, n)]) { beginRaid(p); applyRaidResult(p, { map: RECORDINGS.find((r) => r.id === id).map, recordingId: id, state: 'extracted' }); }
    for (const id of claimed ? ['cape_call', 'cape_lens', 'cape_watch'] : []) p.tasks[id].state = 'claimed';
    const had = again(migrate(again(p)));
    assert.deepEqual(had.flags.recordings, RECORDINGS.map((r) => r.id).filter((id) => id === 'dock' || cape.slice(0, n).includes(id)));
    // 0.8 keeps the records it knows and leaves alone what it does not: the jobs of the cape, the count of the raids handed out
    const old = again(had);
    old.flags.recordings = ['dock'];
    const now = again(migrate(old)), at = n + ' of the cape' + (claimed ? ', job paid' : '');
    assert.deepEqual([now.flags.recordings, now.tasks.cape_watch, now.tasks.cape_call, now.flags.outs], [had.flags.recordings, had.tasks.cape_watch, had.tasks.cape_call, n + 1], at);
    assert.deepEqual(changed(again(had), now), [], at + ': nothing else is different');
  }
});

/** Everything the 出撃, 取引 and 依頼 tabs and the bag ask about a profile. */
function useHub(p) {
  quickResupply(p, true); deployWarning(p); deployNotes(p); freeKitState(p); readyUpgrades(p); hotDemand(p);
  for (const o of offersFor(p)) assert.ok(o.price > 0);
  for (const it of ownedItems(p)) { handoverWarning(p, it); itemBadge(it); assert.ok(itemWeight(it) >= 0 && sellPrice(it, p) >= 0, it.id); }
  for (const t of ALL_TASKS) assert.ok(['locked', 'active', 'done', 'claimed'].includes(p.tasks[t.id].state), t.id);
  assert.ok(Number.isFinite(netWorth(p)) && Number.isFinite(p.credits) && p.level >= 1);
}

test('goods, jobs and records of a version this one does not know: kept or ignored, worth nothing, no crash', () => {
  const p = load('v06yard'), known = migrate(load('v06yard'));
  const thing = (id, o) => ({ u: 'zz' + id, id, ...o });
  const gun = thing('ar_future', { ld: { a: 'a9_future', n: 20 } }), bag = thing('bp_future', { g: { w: 6, h: 2, k: 'bp', items: [{ it: thing('v_watch'), x: 0, y: 0 }] } });
  p.stash.items.push({ it: thing('v_future', { n: 40 }), x: 0, y: 30 }, { it: bag, x: 1, y: 30 });
  p.loadout.pouch.items.push({ it: thing('med_future', { q: 2 }), x: 0, y: 1 });
  p.loadout.secondary = gun; p.loadout.rig = thing('rig_future', { g: { w: 2, h: 1, items: [] } }); p.loadout.helmet = thing('helm_future', { d: 9 });
  p.loadout.primary.ld = { a: 'a762_future', n: 3 };
  p.tasks.future_job = { state: 'done', progress: 1 };
  p.tasks.constructor = { state: 'claimed', progress: 1 };
  p.flags.recordings = ['future', 'constructor', null, 7];
  p.hideout.tray.push(thing('j_future')); p.hideout.roof = 2;
  const q = migrate(again(p));
  assert.deepEqual(changed({ ...p, flags: { ...p.flags, recordings: [] } }, q).filter((s) => !s.startsWith('.loadout.rig.g.k')), []);
  assert.deepEqual([archived(q), q.tasks.port_call.state, q.tasks.port_watch.state], [[], 'active', 'locked'], 'unknown records count for no job');
  useHub(q);
  const extra = q.stash.items.at(-2).it;
  for (const it of [extra, gun, q.loadout.rig, q.loadout.helmet]) assert.equal(sellPrice(it, q), 0, it.id);
  assert.equal(sellPrice(bag, q), sellPrice(thing('v_watch'), q), 'only what it holds is worth something');
  assert.ok([extra, gun, bag].every((it) => def(it).missing && def(it).rarity > 1), 'not common junk: the one-tap junk sale leaves them alone');
  assert.deepEqual(claimTask(q, 'future_job'), { ok: false, msg: '' });
  assert.deepEqual(handover(q, 'constructor'), { ok: false, msg: '' });
  assert.deepEqual(offersFor(q).map((o) => [o.id, o.locked]), offersFor(known).map((o) => [o.id, o.locked]));
  const cr = q.credits;
  assert.deepEqual([sell(q, extra, q.stash).price, q.credits], [0, cr]);
  // … and it can be taken into a raid
  const raid = new Raid({ mapDef: 'port', inv: beginRaid(q), profile: q, seed: 9 });
  for (let i = 0; i < 300; i++) raid.update(1 / 30, { state: { move: { x: 1, y: 0 }, aim: { x: 1, y: 0 }, fire: true, touch: true }, pressed: (k) => i % 50 === 0 && ['reload', 'swap', 'heal'].includes(k) });
  assert.ok(Number.isFinite(raid.player.x) && Number.isFinite(raid.player.hp));
  raid.end('extracted', raid.extracts[0]);
  applyRaidResult(q, raid.result);
  assert.ok(Number.isFinite(q.credits) && Number.isFinite(q.xp));
  assert.ok(ownedItems(q).some((it) => it.id === 'v_future') === false && ownedItems(q).some((it) => it.id === 'ar_future'));
});

test('a stash an older version sorted (every thing it did not know took one cell): each thing gets its own place back, nothing is lost', () => {
  const p = newProfile(), put = (id, x, y, o) => { const it = newItem(id, o); p.stash.items.push({ it, x, y }); return it; };
  p.stash.items = [];
  const gun = put('ar_kestrel', 0, 0), pack = put('bp_raid', 9, 39);
  put('vest_plate', 1, 0); put('a9_fmj', 2, 0, { n: 7 });
  pack.g.items.push({ it: newItem('bandage'), x: 0, y: 0 }, { it: newItem('medkit'), x: 0, y: 0 });
  p.loadout.pouch.items = [{ it: newItem('ar_kestrel'), x: 1, y: 1 }];                                 // never fits in there again: it stays where it is
  const had = ownedItems(p).map((it) => it.u + '/' + (it.n || 1)).sort(), q = migrate(again(p));
  assert.deepEqual(ownedItems(q).map((it) => it.u + '/' + (it.n || 1)).sort(), had);
  for (const g of [q.stash, q.stash.items.find((e) => e.it.u === pack.u).it.g]) for (const e of g.items) {
    const lone = { ...g, items: g.items.filter((o) => o !== e) };
    assert.ok(canPlace(lone, e.it, e.x, e.y), e.it.id + ' has a place of its own');
  }
  const at = q.stash.items.find((e) => e.it.u === gun.u);
  assert.deepEqual([at.x, at.y, q.loadout.pouch.items[0].x], [0, 0, 1], 'what lay right does not move');
  assert.deepEqual(changed(again(q), migrate(again(q))), [], 'and it stays that way');
  const torn = again(p), n = torn.stash.items.length;
  Object.assign(torn.stash, { w: -1, h: 1e99 });
  const whole = migrate(torn).stash;
  assert.deepEqual([whole.w, whole.h, whole.items.length], [10, 40, n], 'a size no grid can have is put right');
  // goods of a newer version are no part of a bulk sale
  const odd = { u: 'zz1', id: 'v_future', n: 3 };
  assert.deepEqual([bulkSale(q, [odd]).sell, bulkSale(q, [odd]).keep], [[], [odd]]);
});

test('the new numbers of BETA 0.9: fewer uses, smaller magazines, wider bags; nothing is lost, nothing is there twice', () => {
  // uses
  const p = newProfile(), cutter = newItem('tool_lock_cutter', { q: 10 }), pills = newItem('med_vitamin', { q: 1 }), once = newItem('bandage'), odd = { u: 'zz1', id: 'v_future', q: 40 };
  once.q = 2;
  for (const it of [cutter, pills, once]) autoPlace(p.stash, it);
  p.stash.items.push({ it: odd, x: 0, y: 30 });
  p.hideout.tray = [newItem('tool_lock_cutter', { q: 10 })];
  const q = migrate(again(p)), now = (u) => q.stash.items.find((e) => e.it.u === u).it;
  assert.equal(now(cutter.u).q, def('tool_lock_cutter').uses, 'never more uses than a new one');
  assert.deepEqual([now(pills.u).q, now(once.u).q, now(odd.u).q], [1, undefined, 40], 'less stays less, one use needs no count, unknown goods are left alone');
  assert.equal(q.hideout.tray[0].q, def('tool_lock_cutter').uses);
  // rounds above the magazine
  const rounds = (r) => ownedItems(r).reduce((n, it) => n + (it.id === 'a9_fmj' ? it.n : it.ld?.a === 'a9_fmj' ? it.ld.n : 0), 0);
  const full = () => { const r = newProfile(); r.flags.tutorial = false; r.loadout.secondary = newItem('pistol_terrier', { ld: { a: 'a9_fmj', n: def('pistol_terrier').mag + 4 } }); return r; };
  const calm = full(), had = rounds(calm), after = migrate(again(calm));
  assert.deepEqual([rounds(after), after.loadout.secondary.ld.n], [had, def('pistol_terrier').mag], 'the surplus goes to the stash');
  const cut = full(); beginRaid(cut);
  const back = migrate(again(cut)); recoverInterruptedRaid(back);
  assert.deepEqual([rounds(back), rounds(migrate(again(back))), back.loadout.secondary.ld.n], [had, had, def('pistol_terrier').mag], 'a raid the update cut off: not twice');
  const stash = (r) => countItem([r.stash], 'a9_fmj'), lost = migrate(again(cut)); recoverInterruptedRaid(lost, { danger: true });
  assert.equal(stash(lost), stash(cut), 'and none of a gun that was lost');
  // a full stash with a bag that became wider: the stash gets the rows it needs
  const f = newProfile(); f.stash.items = [];
  const bag = newItem('bp_kissling');
  f.stash.items.push({ it: bag, x: 0, y: 0 });
  const [w, h] = [def('bp_kissling').w - 1, def('bp_kissling').h];                                   // so wide it was
  for (let y = 0; y < f.stash.h; y++) for (let x = 0; x < f.stash.w; x++) if (x >= w || y >= h) f.stash.items.push({ it: newItem('j_bolts'), x, y });
  const g = migrate(again(f)).stash;
  assert.equal(g.items.length, f.stash.items.length);
  assert.ok(g.h > f.stash.h && g.h <= f.stash.h + Math.max(...def('bp_kissling').w > h ? [def('bp_kissling').w] : [h]), 'some rows more: ' + g.h);
  for (const e of g.items) assert.ok(canPlace({ ...g, items: g.items.filter((o) => o !== e) }, e.it, e.x, e.y), e.it.id + ' has a place of its own');
});

test('a damaged save always opens: the broken part is repaired or gets its default, the rest stays', () => {
  const part = (f) => { const p = load('v06yard'); f(p); return migrate(p); };
  assert.deepEqual([part((p) => { p.credits = null; }).credits, part((p) => { p.settings.vol = null; }).settings.vol, part((p) => { p.settings.vol = null; }).settings.sfx], [ECON.startCredits, 0.8, 0.7]);
  const old = load('v06yard');
  let p = part((q) => { delete q.loadout.pockets; });
  assert.deepEqual([p.loadout.pockets.items, p.loadout.primary.id, p.loadout.pouch.items.length], [[], 'dmr_heron', 4], 'no pockets: the rest of the kit stays on');
  p = part((q) => { q.stash.items[3] = null; delete q.stash.items[7].x; q.stash.items[9].it = 'x'; delete q.loadout.primary.ld; });
  assert.equal(p.stash.items.length, old.stash.items.length - 2);
  assert.equal(countItem([p.stash], old.stash.items[7].it.id), 1, 'goods without a place are put where there is room');
  assert.deepEqual(p.loadout.primary.ld, { a: null, n: 0 });
  assert.deepEqual(part((q) => { delete q.stash.items; }).stash, { w: 10, h: 40, k: 'stash', items: [] }, 'an empty stash, not the starter goods');
  // the copy of the kit taken along into an interrupted raid
  p = part((q) => { q.flags.tutorial = true; q.inRaid = { at: 1, backup: { ...again(q.loadout), pockets: { w: 4, h: 1, items: [null, ...q.loadout.pockets.items] }, helmet: 'x' } }; q.loadout.primary = null; });
  assert.deepEqual([recoverInterruptedRaid(p, { danger: true }), p.loadout.primary.id, p.loadout.helmet, p.loadout.pockets.items.length], ['protected', 'dmr_heron', null, old.loadout.pockets.items.length]);
  p = part((q) => { q.inRaid = { at: 1, backup: 'x', credits: 5 }; });
  assert.deepEqual([recoverInterruptedRaid(p), p.credits, changed(old.loadout, p.loadout)], ['restored', 5, []], 'without the copy the kit stays what it is');
  for (const bad of [null, undefined, 7, 'x', [], {}]) assert.deepEqual(Object.keys(migrate(bad)).sort(), Object.keys(newProfile()).sort());
  // random damage: whatever is missing or of the wrong kind, the hub opens and a second start changes nothing
  const BAD = [undefined, null, 0, 1e12, 3.7, 'x', '', true, [], {}, [null], { items: null }, { items: [null, {}] }, 'constructor', 'v_future'];
  for (let seed = 1; seed <= 600; seed++) {
    const R = makeRng(seed), q = load(R.pick(Object.keys(SAVES))), spots = [];
    const walk = (o) => { for (const k of Object.keys(o)) { spots.push([o, k]); if (o[k] && typeof o[k] === 'object') walk(o[k]); } };
    walk(q);
    for (let i = R.int(1, 3); i > 0; i--) { const [o, k] = R.pick(spots), v = R.pick(BAD); if (v === undefined) delete o[k]; else o[k] = structuredClone(v); }
    const text = JSON.stringify(q), where = 'seed ' + seed;
    assert.doesNotThrow(() => { const now = migrate(JSON.parse(text)); useHub(now); assert.deepEqual(again(migrate(again(now))), again(now)); }, where);
    for (const danger of [false, true]) assert.doesNotThrow(() => useHub((() => { const now = migrate(JSON.parse(text)); recoverInterruptedRaid(now, { danger }); return now; })()), where);
  }
});
