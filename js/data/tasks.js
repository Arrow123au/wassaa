// Task (job) data (data agent). All tasks are given by Broker Minato; desc is written in his voice.
// Goal semantics (implemented by core profile.js):
//   extract       survive & extract n times            kill        kill n of `faction`
//   handover      hand n × `item` over from the stash  switch      flip `switch` during a raid
//   extract_via   extract through `extract` n times    loot_value  extract with ≥ n CR of loot found in ONE raid
// Tasks unlock when every id in `requires` is claimed and the player level ≥ minLevel.
import { ITEMS } from './items.js';
import { MAPS, mapById } from './maps.js';
import { STATIONS, recordingsFor } from './signals.js';

// The maps own these names. Retain the original port tables for callers with no map id.
function namesByMap(key) {
  return Object.fromEntries(Object.values(MAPS).map((m) => [m.id, Object.fromEntries(m[key].map((p) => [p.id, p.name]))]));
}
export const EXTRACT_NAMES_BY_MAP = namesByMap('extracts');
export const SWITCH_NAMES_BY_MAP = namesByMap('switches');
export const EXTRACT_NAMES = EXTRACT_NAMES_BY_MAP.port;
export const SWITCH_NAMES = SWITCH_NAMES_BY_MAP.port;
/** Vehicle extracts read 「〜で脱出する」, the rest 「〜から脱出する」. */
const BY_VEHICLE = { port: ['pier', 'train'], refinery: ['tug'] };
/** Faction display names. */
export const FACTION_NAMES = { stray: 'ストレイ', warden: 'ウォーデン', rival: 'ライバル', boss: '鉄面' };
/** Resolve a boss in the context of a raid. */
export function factionName(faction, map) {
  return faction === 'boss' ? mapById(map).boss?.name || FACTION_NAMES.boss : FACTION_NAMES[faction];
}
/** Valid goal types. */
export const GOAL_TYPES = ['extract', 'kill', 'handover', 'switch', 'extract_via', 'loot_value'];

/**
 * Original port campaign, in recommended order. A goal without a map id belongs to the port.
 * @type {{id: string, name: string, giver: string, desc: string,
 *   goal: {type: string, map?: string, faction?: string, item?: string, extract?: string, switch?: string, n: number},
 *   reward: {cr: number, xp: number, items: [string, number][]}, requires: string[], minLevel: number}[]}
 */
export const TASKS = [
  {
    id: 'first_run', name: '霧の向こうへ', giver: 'minato',
    desc: 'まずは一度、手ぶらでもいいから霧の中から生きて戻れ。帰ってくること自体が、この仕事の半分だ。',
    goal: { type: 'extract', n: 1 },
    reward: { cr: 4000, xp: 300, items: [['a9_fmj', 30], ['bandage', 2]] },
    requires: [], minLevel: 1,
  },
  {
    id: 'stray_cull', name: '野良の掃除', giver: 'minato',
    desc: '港で俺の運び屋を襲ってるストレイどもを5人片付けてこい。弾代くらいは持ってやる。',
    goal: { type: 'kill', faction: 'stray', n: 5 },
    reward: { cr: 7000, xp: 600, items: [['medkit', 1], ['a12_buck', 24]] },
    requires: ['first_run'], minLevel: 1,
  },
  {
    id: 'lost_data', name: '消えたデータ', giver: 'minato',
    desc: '港湾管理事務所の書類棚を当たって、封鎖前のデータドライブを2点持ってこい。中身は聞くな。',
    goal: { type: 'handover', item: 'v_drive', n: 2 },
    reward: { cr: 12000, xp: 800, items: [['rig_chest', 1]] },
    requires: ['first_run'], minLevel: 2,
  },
  {
    id: 'signal_on', name: '信号所に灯を', giver: 'minato',
    desc: '貨物ヤードの信号所にある制御盤を起動してこい。止まってた貨物線が動けば、霧から出る道が一本増える。',
    goal: { type: 'switch', switch: 'sw_signal', n: 1 },
    reward: { cr: 6000, xp: 600, items: [['adrenaline', 1]] },
    requires: ['lost_data'], minLevel: 2,
  },
  {
    id: 'last_train', name: '最終列車', giver: 'minato',
    desc: '制御盤を起動したら、最終貨物便で帰ってこい。乗り遅れたら歩きだぞ。',
    goal: { type: 'extract_via', extract: 'train', n: 1 },
    reward: { cr: 10000, xp: 900, items: [['bp_day', 1]] },
    requires: ['signal_on'], minLevel: 2,
  },
  {
    id: 'white_band', name: '白い腕章', giver: 'minato',
    desc: '白い腕章の連中——ウォーデンは、部隊が解散した今も港を自分の庭だと思ってる。4人黙らせてこい。',
    goal: { type: 'kill', faction: 'warden', n: 4 },
    reward: { cr: 15000, xp: 1200, items: [['helm_combat', 1], ['a556_fmj', 60]] },
    requires: ['stray_cull'], minLevel: 3,
  },
  {
    id: 'fog_sample', name: '白潮の標本', giver: 'minato',
    desc: '診療所の棚か本部の金庫を当たり、白潮サンプルを1本持ってこい。客が何に使うかは、俺も知りたくない。',
    goal: { type: 'handover', item: 'v_fogvial', n: 1 },
    reward: { cr: 20000, xp: 1000, items: [['surgkit', 1]] },
    requires: ['lost_data'], minLevel: 3,
  },
  {
    id: 'big_haul', name: '大口の荷', giver: 'minato',
    desc: 'そろそろ腕を見せてもらおう。一度の出撃で、合計60,000 CR分の戦利品を持ち帰ってこい。',
    goal: { type: 'loot_value', n: 60000 },
    reward: { cr: 15000, xp: 1200, items: [['bp_hiker', 1]] },
    requires: ['last_train'], minLevel: 3,
  },
  {
    id: 'rival_runners', name: '同業者の流儀', giver: 'minato',
    desc: 'よそのブローカーに雇われたランナーが、港を荒らして相場を崩してる。ライバルを3人、霧に沈めてこい。',
    goal: { type: 'kill', faction: 'rival', n: 3 },
    reward: { cr: 20000, xp: 1500, items: [['a556_ap', 30]] },
    requires: ['white_band'], minLevel: 4,
  },
  {
    id: 'iron_mask', name: '鉄面', giver: 'minato',
    desc: '旧検疫本部の奥に陣取るウォーデンの頭、鉄面。あの仮面の下を見た奴はいない。奴を倒せば港の空気が変わる。',
    goal: { type: 'kill', faction: 'boss', n: 1 },
    reward: { cr: 50000, xp: 3000, items: [['vest_heavy', 1]] },
    requires: ['white_band'], minLevel: 5,
  },
];

/** The power and tug jobs can be completed on the same trip. */
export const REFINERY_TASKS = [
  {
    id: 'power_on', name: '消えた誘導灯', giver: 'minato',
    desc: '潮見の桟橋に明かりがない。中央制御棟の南東の部屋で非常電源を入れてくれ。音を聞きつけた連中には気をつけろ。',
    goal: { map: 'refinery', type: 'switch', switch: 'sw_power', n: 1 },
    reward: { cr: 8500, xp: 650, items: [['medkit', 1], ['j_wires', 2]] },
    requires: [], minLevel: 3,
  },
  {
    id: 'tug_home', name: '二度目の汽笛', giver: 'minato',
    desc: '非常電源が入れば、45秒で連絡曳船が着く。東のタンカー桟橋だ。北の通路に見張りがいたら、南から回れ。',
    goal: { map: 'refinery', type: 'extract_via', extract: 'tug', n: 1 },
    reward: { cr: 13000, xp: 950, items: [['v_tools', 1]] },
    requires: ['power_on'], minLevel: 3,
  },
  {
    id: 'last_ember', name: '火の番人', giver: 'minato',
    desc: '中央制御棟を仕切る「残火」は、封鎖前からあそこで火の番をしていた。赤い防火帽が目印だ。奴を倒して、通り道を確保してくれ。',
    goal: { map: 'refinery', type: 'kill', faction: 'boss', n: 1 },
    reward: { cr: 30000, xp: 1800, items: [['surgkit', 1], ['a556_ap', 30]] },
    requires: [], minLevel: 3,
  },
];

// A signal extraction requires a distinct recording, credited even before the job unlocks.
// The physical cargo is optional for the recording but has to be handed in separately.
const port = STATIONS.port, refinery = STATIONS.refinery;
export const SIGNAL_TASKS = [
  {
    id: 'port_call', name: '途切れた点呼', giver: 'minato',
    desc: '港務局の古い無線が鳴ってる。受信機のそばで音を拾え。通信箱の場所が分かったら、箱を開けて生きて帰れ。',
    goal: { map: 'port', type: 'extract', signal: true, n: 1 },
    reward: { cr: 2500, xp: 250, items: [['medkit', 1]] },
    requires: [], minLevel: 1,
  },
  {
    id: 'port_spool', name: '巻き戻す夜', giver: 'minato',
    desc: '声の裏に別の音が入ってる。霧浜の通信箱にある録音テープを持ってきてくれ。こっちに再生機がある。',
    goal: { map: 'port', type: 'handover', item: port.cargo, n: 1 },
    reward: { cr: 4500, xp: 300, items: [['a9_ap', 20]] },
    requires: ['port_call'], minLevel: 1,
  },
  {
    id: 'port_watch', name: '十三番の札', giver: 'minato',
    desc: '点呼の続きを聞かせてくれ。港の記録がそろったら、巡視艇のウミツバメを譲ろう。その後は店にも並べる。',
    goal: { map: 'port', type: 'extract', signal: true, n: recordingsFor('port').length },
    reward: { cr: 5000, xp: 600, items: [[port.weapon, 1], [port.ammo, 40]] },
    requires: ['port_spool'], minLevel: 1, unlock: port.weapon,
  },
  {
    id: 'tide_call', name: '向こう岸から', giver: 'minato',
    desc: 'あの夜、消防隊が対岸で誰かと話していたらしい。潮見の受信機を探せ。音が響くから、身を隠せる場所もな。',
    goal: { map: 'refinery', type: 'extract', signal: true, n: 1 },
    reward: { cr: 3500, xp: 350, items: [['adrenaline', 1]] },
    requires: [], minLevel: 3,
  },
  {
    id: 'tide_relay', name: '燃え残り', giver: 'minato',
    desc: '消防隊の中継器は熱に強い。焼けた回路も、あれなら直せる。潮見の通信箱から一つ持ってきてくれ。',
    goal: { map: 'refinery', type: 'handover', item: refinery.cargo, n: 1 },
    reward: { cr: 5600, xp: 400, items: [['a556_ap', 16]] },
    requires: ['tide_call'], minLevel: 3,
  },
  {
    id: 'tide_watch', name: '夜明けの名簿', giver: 'minato',
    desc: 'あの船がどこへ着いたのか、潮見の記録で確かめてくれ。礼にミズナギを渡す。もう一丁欲しければ店に来い。',
    goal: { map: 'refinery', type: 'extract', signal: true, n: recordingsFor('refinery').length },
    reward: { cr: 6500, xp: 800, items: [[refinery.weapon, 1], [refinery.ammo, 32]] },
    requires: ['tide_relay'], minLevel: 3, unlock: refinery.weapon,
  },
];

/** All campaigns, sharing a single id namespace for saves and rewards. */
export const ALL_TASKS = [...TASKS, ...REFINERY_TASKS, ...SIGNAL_TASKS];
export const TASK_BY_ID = Object.fromEntries(ALL_TASKS.map((t) => [t.id, t]));

/**
 * Short Japanese objective line for a goal, e.g. 'ストレイを5人倒す'. Never throws.
 * @param {object} goal task.goal
 * @param {{extractName?: (id: string) => string, switchName?: (id: string) => string}} [names] optional overrides
 * @returns {string}
 */
export function goalText(goal, names) {
  if (!goal || typeof goal !== 'object') return '';
  if (!names || typeof names !== 'object') names = {};
  const n = Math.max(1, Math.round(Number(goal.n) || 1));
  const map = mapById(goal.map).id;
  const exName = (id) => (names.extractName && names.extractName(id)) || EXTRACT_NAMES_BY_MAP[map][id] || id || '';
  const swName = (id) => (names.switchName && names.switchName(id)) || SWITCH_NAMES_BY_MAP[map][id] || id || '';
  switch (goal.type) {
    case 'extract':
      if (goal.signal) return '無線記録を' + n + '件持ち帰る';
      return n > 1 ? `${n}回脱出する` : '霧の中から脱出する';
    case 'kill':
      if (goal.faction === 'boss') return factionName('boss', map) + 'を倒す';
      return `${FACTION_NAMES[goal.faction] || '敵'}を${n}人倒す`;
    case 'handover': return `${(ITEMS[goal.item] && ITEMS[goal.item].name) || goal.item || '品'}を${n}点納品する`;
    case 'switch': return `${swName(goal.switch)}を起動する`;
    case 'extract_via': return `${exName(goal.extract)}${BY_VEHICLE[map].includes(goal.extract) ? 'で' : 'から'}脱出する` + (n > 1 ? `（${n}回）` : '');
    case 'loot_value': return `1回の出撃で${n.toLocaleString('ja-JP')} CR分の戦利品を持ち帰る`;
    default: return '';
  }
}
