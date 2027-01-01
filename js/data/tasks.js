// Task (job) data. These are given by Broker Minato, desc in his voice; the jobs of the other traders are in jobs.js.
// Goal semantics (implemented by core profile.js):
//   extract       survive & extract n times            kill        kill n of `faction`
//   handover      hand n × `item` over from the stash  switch      flip `switch` during a raid
//   extract_via   extract through `extract` n times    loot_value  extract with ≥ n CR of loot found in ONE raid
//   unlock        open n locked containers             streak      extract n times in a row
//   trust         reach trust level n with `trader`    dex / sets  n kinds in the 図鑑 / n collections complete
// kill also takes wclass (class of the gun, 'throw' for throwables), head: true and from (at least so many metres away);
// handover takes `cat` (a kind of goods, CAT_NAMES) instead of an item: any n pieces of it. map: 'any' counts on every map.
// Tasks unlock when every id in `requires` is claimed and the player level ≥ minLevel.
import { fmt } from '../core/util.js';
import { CAT_NAMES, ITEMS } from './items.js';
import { TRADERS } from './traders.js';
import { WCLASS } from './gunsys.js';
import { TRADER_TASKS } from './jobs.js';
import { CAMPAIGN_TASKS } from './campaign.js';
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
/** Vehicle extracts read 「〜で脱出」, the rest 「〜から脱出」. */
const BY_VEHICLE = { port: ['pier', 'train', 'power_barge', 'redlight_boat'], refinery: ['tug', 'lifeboat', 'railcar'], shipyard: ['crane_barge', 'timber_raft', 'carrier'], cape: ['gondola', 'cove_boat', 'pilot_boat', 'signal_boat'], atoll: ['bell'] };
/** The particle after the name of a way out: 「渡し舟で」, 「給水塔から」. */
export const exitParticle = (map, id) => ((BY_VEHICLE[map] || []).includes(id) ? 'で' : 'から');
/** Faction display names. */
export const FACTION_NAMES = { stray: 'ストレイ', warden: 'ウォーデン', rival: 'ライバル', boss: '鉄面' };
/** Resolve a boss in the context of a raid. */
export function factionName(faction, map) {
  if (faction === 'boss' && map === 'atoll') return '環礁の頭目';
  return faction === 'boss' ? mapById(map).boss?.name || FACTION_NAMES.boss : FACTION_NAMES[faction];
}
/** How the runner died, in one line: by whom, and what gave out (raid.stats.how). Head or chest at 0 is death, however well the rest is. */
export function deathText(killer, map, how) {
  const by = factionName(killer, map), end = { thirst: '渇きで倒れた', hunger: '空腹で倒れた', gas: '催涙ガスで倒れた', fire: '炎に巻かれた' }[how];
  if (end) return (by ? by + 'の' : '') + end;
  if (how === 'bleed') return by ? by + 'に撃たれ、血を失った' : '血を失って倒れた';
  return !by ? '霧の中で倒れた' : by + 'に' + ({ head: '頭をやられた', chest: '胸をやられた' }[how] || '倒された');
}
const WCLASS_TEXT = Object.fromEntries(Object.entries(WCLASS).map(([k, c]) => [k, c.name || k]));
/** Valid goal types. */
export const GOAL_TYPES = ['extract', 'kill', 'handover', 'switch', 'extract_via', 'loot_value', 'unlock', 'streak', 'trust', 'dex', 'sets', 'visit', 'wanted', 'notices'];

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
    desc: '港湾管理事務所を当たって、封鎖前のデータドライブを2点持ってこい。一度に一つずつでいい。中身は聞くな。',
    goal: { type: 'handover', map: 'port', place: 'office', item: 'v_drive', n: 2 },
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
    desc: '制御盤を起動すれば、60秒で最終貨物便が来る。帰りはそいつに乗ってこい。',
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
    desc: '霧浜の診療所を当たり、白潮サンプルを1本持ってこい。客が何に使うかは、俺も知りたくない。',
    goal: { type: 'handover', map: 'port', place: 'clinic', item: 'v_fogvial', n: 1 },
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
    desc: 'よそのブローカーに雇われた同業者が、港を荒らして相場を崩してる。ライバルを3人、霧に沈めてこい。',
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

/** Shiomi Refinery campaign (Lv 3–4). The power and tug jobs can be completed on the same trip. */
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
    desc: '非常電源が入れば、45秒で連絡曳船が着く。場所はタンカー桟橋だ。北の通路に見張りがいたら、南から回れ。',
    goal: { map: 'refinery', type: 'extract_via', extract: 'tug', n: 1 },
    reward: { cr: 13000, xp: 950, items: [['v_tools', 1]] },
    requires: ['power_on'], minLevel: 3,
  },
  {
    id: 'pipe_sweep', name: '配管回廊の掃除', giver: 'minato',
    desc: '製油所の配管回廊にストレイが棲みついて、バルブや銅線を手当たり次第に剥がしてる。6人追い払ってこい。',
    goal: { map: 'refinery', type: 'kill', faction: 'stray', n: 6 },
    reward: { cr: 11000, xp: 750, items: [['hemostat', 2], ['a12_slug', 12]] },
    requires: ['power_on'], minLevel: 3,
  },
  {
    id: 'pressure_check', name: '生きた計器', giver: 'minato',
    desc: '外の発電屋が圧力計を探してる。製油所の工具箱か木箱を漁って、針が動く奴を2点持ってきてくれ。',
    goal: { map: 'refinery', type: 'handover', item: 'v_gauge', n: 2 },
    reward: { cr: 14000, xp: 850, items: [['rig_assault', 1]] },
    requires: ['power_on'], minLevel: 3,
  },
  {
    id: 'last_ember', name: '火の番人', giver: 'minato',
    desc: '中央制御棟を仕切る「残火」は、封鎖前からあそこで火の番をしていた。赤い防火帽が目印だ。奴を倒して、通り道を確保してくれ。',
    goal: { map: 'refinery', type: 'kill', faction: 'boss', n: 1 },
    reward: { cr: 30000, xp: 1800, items: [['surgkit', 1], ['a556_ap', 30]] },
    requires: [], minLevel: 3,
  },
  {
    id: 'catalyst_hunt', name: '冷えた反応塔', giver: 'minato',
    desc: '潮見の反応塔で使われてた精製触媒コアには白金が詰まってる。1点抜いてこい。金庫か制御棟の奥にあるはずだ。',
    goal: { map: 'refinery', type: 'handover', item: 'v_catalyst', n: 1 },
    reward: { cr: 24000, xp: 1300, items: [['antidote', 1], ['a556_ap', 30]] },
    requires: ['tug_home'], minLevel: 4,
  },
  {
    id: 'black_gold', name: '油と霧の稼ぎ', giver: 'minato',
    desc: '潮見の歩き方はもう掴んだろ。一度の出撃で75,000 CR分の戦利品を製油所から持ち帰ってこい。',
    goal: { map: 'refinery', type: 'loot_value', n: 75000 },
    reward: { cr: 22000, xp: 1500, items: [['vest_plate', 1]] },
    requires: ['pipe_sweep'], minLevel: 4,
  },
];

/** Kurosaki Shipyard campaign (Lv 5–6). */
export const SHIPYARD_TASKS = [
  {
    id: 'flood_gate', name: '錆びた水門', giver: 'minato',
    desc: '黒崎造船所の船体組立棟に水門制御盤がある。そいつを起動すれば外海側の水路が開く。ウォーデンの見張りに気をつけろ。',
    goal: { map: 'shipyard', type: 'switch', switch: 'sw_flood', n: 1 },
    reward: { cr: 14000, xp: 1100, items: [['hemostat', 2], ['a762_fmj', 40]] },
    requires: [], minLevel: 5,
  },
  {
    id: 'barge_out', name: '重い迎え', giver: 'minato',
    desc: '水門が開けば50秒で、艤装岸壁に起重機船が接岸する。岸壁で待てば霧の外まで運んでくれる。一度使って戻ってこい。',
    goal: { map: 'shipyard', type: 'extract_via', extract: 'crane_barge', n: 1 },
    reward: { cr: 20000, xp: 1400, items: [['antidote', 1], ['v_tools', 1]] },
    requires: ['flood_gate'], minLevel: 5,
  },
  {
    id: 'lost_manifest', name: '乾ドックの船籍', giver: 'minato',
    desc: '封鎖の夜に黒崎へ入渠してた船の名を知りたがってる客がいる。組立棟や艤装岸壁の書類棚から、船渠台帳を2点拾ってきてくれ。',
    goal: { map: 'shipyard', type: 'handover', item: 'v_manifest', n: 2 },
    reward: { cr: 25000, xp: 1500, items: [['a762_ap', 20]] },
    requires: ['flood_gate'], minLevel: 5,
  },
  {
    id: 'keel_breaker', name: '鯨の墓場', giver: 'minato',
    desc: '船体組立棟を占拠してる「鯨骨」は、元は船大工の棟梁だった男だ。真鍮の溶接面を被ってる。奴を沈めて造船所を開けてくれ。',
    goal: { map: 'shipyard', type: 'kill', faction: 'boss', n: 1 },
    reward: { cr: 60000, xp: 3500, items: [['dmr_heron', 1], ['a762_ap', 40]] },
    requires: ['barge_out'], minLevel: 6,
  },
];

export const CAPE_TASKS = [
  {
    id: 'cape_winch', name: '断崖の巻揚機', giver: 'minato',
    desc: '鴎崎の断崖索道駅にある巻揚機制御盤を起動してこい。荷揚げ籠が動けば、崖下へ抜ける道が開く。',
    goal: { map: 'cape', type: 'switch', switch: 'sw_winch', n: 1 },
    reward: { cr: 18000, xp: 1400, items: [['surgkit', 1], ['a762_ap', 20]] },
    requires: [], minLevel: 7,
  },
  {
    id: 'cape_gondola', name: '霧を越える籠', giver: 'minato',
    desc: '巻揚機を回せば、55秒で荷揚げ籠が上がってくる。人を乗せる物じゃないが、そいつで断崖から帰ってこい。',
    goal: { map: 'cape', type: 'extract_via', extract: 'gondola', n: 1 },
    reward: { cr: 26000, xp: 1700, items: [['antidote', 1], ['bp_hiker', 1]] },
    requires: ['cape_winch'], minLevel: 7,
  },
  {
    id: 'cape_logbook', name: '検疫の夜', giver: 'minato',
    desc: '鴎崎で検疫停泊日誌を2点集めてこい。旧検疫病棟あたりの棚に残ってるはずだ。あの夜に着岸した船を調べたい。',
    goal: { map: 'cape', type: 'handover', item: 'v_logbook', n: 2 },
    reward: { cr: 32000, xp: 2000, items: [['vest_heavy', 1]] },
    requires: ['cape_winch'], minLevel: 7,
  },
  {
    id: 'cape_keeper', name: '消えた霧笛番', giver: 'minato',
    desc: '鴎崎灯台に立てこもってる「霧角」は、元は霧笛番だ。三つと二つの霧笛を最後に、岬を閉ざした。真鍮の角笛を背負ってる。奴を倒してくれ。',
    goal: { map: 'cape', type: 'kill', faction: 'boss', n: 1 },
    reward: { cr: 80000, xp: 4500, items: [['tac_l_todaimori', 1], ['a762_ap', 40]] },
    requires: ['cape_gondola', 'cape_logbook'], minLevel: 8,
  },
];

const { port, refinery, shipyard, cape } = STATIONS;
// A signal extraction requires a distinct recording, credited even before the job unlocks.
// The physical cargo is optional for the recording but has to be handed in separately.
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
    desc: 'あの夜、あの船に何があったのか、潮見の記録で確かめてくれ。礼にミズナギを渡す。もう一丁欲しければ店に来い。',
    goal: { map: 'refinery', type: 'extract', signal: true, n: recordingsFor('refinery').length },
    reward: { cr: 6500, xp: 800, items: [[refinery.weapon, 1], [refinery.ammo, 32]] },
    requires: ['tide_relay'], minLevel: 3, unlock: refinery.weapon,
  },
  {
    id: 'yard_call', name: '数に入れるな', giver: 'minato',
    desc: '黒崎で古い無線が鳴り出した。港の点呼より前、乾ドックからの声だ。ウォーデンに持っていかれる前に、拾って帰ってこい。',
    goal: { map: 'shipyard', type: 'extract', signal: true, n: 1 },
    reward: { cr: 5000, xp: 500, items: [['antidote', 1]] },
    requires: [], minLevel: 5,
  },
  {
    id: 'yard_mallet', name: '三つと二つ', giver: 'minato',
    desc: '港の記録に、船べりを叩く音が残ってる。三つ、二つ。あれは黒崎の船大工の合図らしい。通信箱の木槌を持ってきてくれ。',
    goal: { map: 'shipyard', type: 'handover', item: shipyard.cargo, n: 1 },
    reward: { cr: 7000, xp: 600, items: [['a12_slug', 24]] },
    requires: ['yard_call'], minLevel: 5,
  },
  {
    id: 'yard_watch', name: '名簿にない男', giver: 'minato',
    desc: '水門を最後まで押さえてた奴がいる。どの名簿にも載ってない男だ。黒崎の記録をそろえてくれ。礼はウミウだ。店にも並べる。',
    goal: { map: 'shipyard', type: 'extract', signal: true, n: recordingsFor('shipyard').length },
    reward: { cr: 9000, xp: 1100, items: [[shipyard.weapon, 1], [shipyard.ammo, 36]] },
    requires: ['yard_mallet'], minLevel: 5, unlock: shipyard.weapon,
  },
  {
    id: 'cape_call', name: '伏せられた灯', giver: 'minato',
    desc: '鴎崎の古い灯台無線が、68.4 MHzで鳴り出した。岬の受信機で声を拾い、通信箱を開けて生きて帰れ。',
    goal: { map: 'cape', type: 'extract', signal: true, n: 1 },
    reward: { cr: 6500, xp: 700, items: [['surgkit', 1]] },
    requires: [], minLevel: 7,
  },
  {
    id: 'cape_lens', name: '暗礁の硝子', giver: 'minato',
    desc: '封鎖艇の目を盗み、暗礁の水路だけを照らした予備灯がある。その替えの硝子が鴎崎の通信箱に入ってる。持ってきてくれ。',
    goal: { map: 'cape', type: 'handover', item: cape.cargo, n: 1 },
    reward: { cr: 9500, xp: 900, items: [['a762_ap', 24]] },
    requires: ['cape_call'], minLevel: 7,
  },
  {
    id: 'cape_watch', name: '夜明けの霧笛', giver: 'minato',
    desc: '検疫桟橋で生まれた命と、岬に残った霧笛番。鴎崎の記録をすべてそろえてくれ。礼はウトウだ。店にも並べる。',
    goal: { map: 'cape', type: 'extract', signal: true, n: recordingsFor('cape').length },
    reward: { cr: 13000, xp: 1500, items: [[cape.weapon, 1], [cape.ammo, 40]] },
    requires: ['cape_lens'], minLevel: 7, unlock: cape.weapon,
  },
];

/** All campaigns, sharing a single id namespace for saves and rewards. */
export const ALL_TASKS = [...TASKS, ...REFINERY_TASKS, ...SHIPYARD_TASKS, ...CAPE_TASKS, ...SIGNAL_TASKS, ...TRADER_TASKS, ...CAMPAIGN_TASKS];
export const TASK_BY_ID = Object.fromEntries(ALL_TASKS.map((t) => [t.id, t]));

/** Where a goal is worked on: the name of a map, 「どの場所でも」, or '' when it is not done in raids. */
export function goalPlace(goal) {
  if (!goal || ['trust', 'dex', 'sets', 'notices'].includes(goal.type) || (goal.type === 'handover' && !goal.map)) return '';
  return goal.map === 'any' || goal.type === 'streak' ? 'どの場所でも' : mapById(goal.map).name;
}

const WEATHER_DAYS = { light: '薄霧の日', heavy: '濃霧の日', rain: '雨の日', night: '夜' };
/** The name of a district: 「煉瓦倉庫街」 */
export const zoneName = (map, id) => mapById(map).zones.find((z) => z.id === id)?.name || id || '';
/** 「雨の日か夜に、」, or '' for a goal that does not ask for a weather. */
export const whenText = (goal) => (goal?.when ? goal.when.map((w) => WEATHER_DAYS[w]).join('か') + 'に、' : '');
/** What has to hold on the way: 「一発も撃たずに」 … */
const howText = (g) => (g.hush ? '一発も撃たずに' : '') + (g.peace ? '誰も倒さずに' : '') + (g.whole !== undefined ? '傷を合計' + g.whole + 'までに抑えて' : '') + (g.under ? g.under + '分以内に' : '');
/** The way somebody has to go down: 「拳銃で」「15m以上離れて」 */
const killText = (g) => (g.wclass ? (g.wclass === 'throw' ? '投げ物' : WCLASS_TEXT[g.wclass]) + 'で' : '') + (g.from ? g.from + 'm以上離れて' : '');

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
  const exName = (id) => (names.extractName && names.extractName(id)) || (EXTRACT_NAMES_BY_MAP[map] && EXTRACT_NAMES_BY_MAP[map][id]) || id || '';
  const swName = (id) => (names.switchName && names.switchName(id)) || (SWITCH_NAMES_BY_MAP[map] && SWITCH_NAMES_BY_MAP[map][id]) || id || '';
  switch (goal.type) {
    case 'extract':
      if (goal.signal) return '無線記録を' + n + '件持ち帰る';
      if (goal.when || howText(goal)) return whenText(goal).replace('、', '') + howText(goal) + (n > 1 ? n + '回' : '') + '脱出する';
      return n > 1 ? `${n}回脱出する` : '霧の中から脱出する';
    case 'kill': {
      if (goal.faction === 'boss') return goal.map === 'any' ? `各地の頭目を${n}人倒す` : factionName('boss', map) + 'を倒す';
      const how = (goal.wclass ? (goal.wclass === 'throw' ? '投げ物' : WCLASS_TEXT[goal.wclass]) + 'で' : '') + (goal.from ? goal.from + 'm以上離れた' : '');
      return `${whenText(goal)}${how}${FACTION_NAMES[goal.faction] || '敵'}${goal.head ? 'の頭を撃って' : 'を'}${n}人倒す`;
    }
    case 'handover': return `${goal.place ? zoneName(map, goal.place) + 'にある' : ''}${goal.cat ? CAT_NAMES[goal.cat] : (ITEMS[goal.item] && ITEMS[goal.item].name) || goal.item || '品'}を${n}点納品する`;
    case 'unlock': return `鍵のかかった箱を${n}個開ける`;
    case 'streak': return `${n}回続けて生還する`;
    case 'trust': return `${TRADERS[goal.trader] ? TRADERS[goal.trader].name : ''}の信頼を${n}に上げる`;
    case 'dex': return `図鑑に${n}種を載せる`;
    case 'sets': return `収集品を${n}組そろえる`;
    case 'notices': return `張り紙を${n}件片付ける`;
    case 'visit': {
      const at = goal.zones.map((z) => zoneName(map, z)).join('と'), many = goal.zones.length > 1;
      if (goal.stay) return `${whenText(goal)}${howText(goal)}${at}で${goal.stay}秒持ちこたえ、生きて帰る`;
      return whenText(goal) + howText(goal) + at + (goal.home ? (many ? 'を一度に回って' : 'まで行って') + '、生きて帰る' : many ? 'を一度に回る' : 'まで行く');
    }
    case 'wanted': { const way = killText(goal); return `${whenText(goal)}${zoneName(map, goal.zone)}の「${goal.name}」${goal.head ? (way ? `を、${way}頭を狙って` : 'の頭を撃って') : `を${way}`}倒す`; }
    case 'switch': return `${swName(goal.switch)}を起動する`;
    case 'extract_via': return `${whenText(goal)}${howText(goal)}${exName(goal.extract)}${exitParticle(map, goal.extract)}脱出する` + (n > 1 ? `（${n}回）` : '');
    case 'loot_value': return `1回の出撃で${fmt(n)} CR分の戦利品を持ち帰る`;
    default: return '';
  }
}
