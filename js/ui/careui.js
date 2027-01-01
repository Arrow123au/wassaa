// What each trader does besides selling (the third view of 取引): ミナト insures, ヨイチ and カンナ mend, ナギ treats, トウジ looks
// after tools, parts and keys, ユラ listens around. The rules are in js/game/care.js and dex.js, here is only what the player sees.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt } from '../core/util.js';
import { def, wear } from '../game/itemutil.js';
import { ownedItems } from '../game/profile.js';
import { LOW, backTitle, bodyReport, clinicOffer, collectReturns, insurable, insuranceCost, mender, mendWith, repair, repairOffer, returnsReady, toolFits, treat } from '../game/care.js';
import { shopRound } from '../game/shop.js';
import { DEED, skillSet, train } from '../game/skills.js';
import { partsOf, sockets } from '../game/gun.js';
import { SETS, dexCount, inDex, setStates } from '../game/dex.js';
import { VAULT_BY_ID } from '../data/vaults.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { MAPS } from '../data/maps.js';
import { RARITY_NAMES } from '../data/items.js';
import { TRADERS } from '../data/traders.js';
import { bodyFigure, partsOfReport } from './bodyview.js';
import { gradeBadge } from './itemfacts.js';
import { itemCard } from './itemui.js';
import { ph } from './dialog.js';
import { foldHTML, hintHTML, itemImg, itemName, safe, svg } from './kitui.js';

/** The name of the view on the tab. */
export const SERVICES = { minato: '保険', yoichi: '修理', nagi: '診療', kanna: '修理', toji: '手入れ', yura: '噂と図鑑' };

const LOADOUT = [['primary', 'メイン'], ['secondary', 'サブ'], ['armor', 'アーマー'], ['helmet', 'ヘルメット'], ['aux', '補助'], ['rig', 'リグ'], ['backpack', 'バッグ']];
const MANY = 10;                                   // rows of a list before the rest is folded away
export const careOpen = Object.create(null);       // which folded groups are open
const sv = { open: careOpen, tool: null };

const slotOf = (p, it) => LOADOUT.find(([k]) => p.loadout[k] === it);
const sec = (title, note = '') => '<h4 class="tr-sec">' + title + (note ? '<small>' + note + '</small>' : '') + '</h4>';
const none = (text) => '<p class="sv-none">' + ph(text) + '</p>';
const link = (act, icon, text, data = '') => '<button class="btn small sv-link" type="button" data-act="' + act + '"' + data + '>' + svg(icon) + '<span>' + text + '</span></button>';
/** 「装備中」 for what is on the body, 「倉庫」 for the rest. */
const placeTag = (p, it) => (slotOf(p, it) ? '<span class="tag good">装備中</span>' : p.stash.items.some((e) => e.it === it) ? '<span class="tag">倉庫</span>' : '<span class="tag">バッグの中</span>');

/** How worn a thing is: what is left, what a repair (to: [d, m]) brings back, and what is lost for good. */
function wearBar(it, to) {
  const [now, top, max] = wear(it), pc = (v) => Math.round(v / max * 1000) / 10;
  return '<span class="wear" role="img" aria-label="耐久 ' + Math.ceil(now) + ' / ' + Math.floor(top) + '"><i class="w-now' + (now / max < 0.35 ? ' low' : '') + '" data-w="' + pc(now) + '"></i>' +
    (to ? '<i class="w-add" data-x="' + pc(now) + '" data-w="' + pc(Math.max(0, to[0] - now)) + '"></i>' : '') + '<i class="w-lost" data-x="' + pc(to ? to[1] : top) + '" data-w="' + pc(max - (to ? to[1] : top)) + '"></i></span>';
}
const wearText = (it, to, lost) => '<span class="sv-dur num">' + Math.ceil(wear(it)[0]) + '<i>→</i><b>' + Math.floor(to) + '</b></span>' + (lost >= 0.5 ? '<span class="sv-loss">最大 −' + Math.max(1, Math.round(lost)) + '</span>' : '');
const row = (it, act, meta, right, cls = '') => {
  const d = def(it);
  return '<div class="of sv r' + d.rarity + (cls ? ' ' + cls : '') + '" data-item="' + esc(d.id) + '"><button class="of-open" type="button" data-act="' + act + '" data-u="' + esc(it.u) + '"><span class="of-ic">' + itemImg(d) + gradeBadge(it) + '</span><span class="of-tx"><span class="of-name">' + itemName(d) +
    '</span>' + meta + '</span></button>' + right + '</div>';
};
const price = (cr, p, act, label, u, name) => '<button class="btn of-buy" type="button" data-act="' + act + '"' + (u ? ' data-u="' + esc(u) + '"' : '') + (cr > p.credits ? ' aria-disabled="true"' : '') + (name ? ' aria-label="' + esc(name) + 'を ' + fmt(cr) + ' CR で' + label + '"' : '') +
  '><small>' + label + '</small><b class="num">' + fmt(cr) + '</b></button>';
const folded = (rows, key, title) => rows.slice(0, MANY).join('') + (rows.length > MANY ? foldHTML(sv.open, key, '<b>' + title + '</b><span class="fold-n num">' + (rows.length - MANY) + '</span>', '', '<div class="fold-b">' + rows.slice(MANY).join('') + '</div>') : '');

// ------------------------------------------------------------------ ヨイチ, カンナ: repairs
/** What this trader can mend, the things in use first, then the most worn: [{ it, o (offer), on }] */
function worn(p, id) {
  const out = [];
  for (const it of ownedItems(p)) if (mender(it) === id) { const o = repairOffer(it, p); if (o) out.push({ it, o, on: !!slotOf(p, it), share: wear(it)[0] / o.max }); }
  return out.sort((a, b) => b.on - a.on || a.share - b.share);
}
function repairHTML(p, id) {
  const list = worn(p, id), on = list.filter((r) => r.on), all = on.reduce((s, r) => s + r.o.cr, 0), gun = id === 'yoichi';
  if (!list.length) return none(gun ? '傷んだ銃はない。|撃つほど汚れ、汚れた銃は弾が詰まる' : '傷んだ防具はない。|弾を受けるほど薄くなり、止められなくなる');
  const rows = list.map(({ it, o }) => row(it, 'mendsee', '<span class="of-meta">' + placeTag(p, it) + wearText(it, o.d, o.loss) + '</span>' + wearBar(it, [o.d, o.m]), price(o.cr, p, 'mend', '直す', it.u, def(it).name)));
  return hintHTML('repair', ph('直すたびに|耐久の上限が|少し下がる。|' + (gun ? '傷んだ銃ほど弾が詰まりやすい' : 'セラミックは下がりやすく、鋼は下がりにくい'))) +
    (on.length > 1 ? '<div class="sv-bar"><span>装備中の' + on.length + '点</span><button class="btn primary" type="button" data-act="mendall"' + (all > p.credits ? ' aria-disabled="true"' : '') + '>すべて直す <b class="num">' + fmt(all) + '</b></button></div>' : '') +
    folded(rows, 'worn', 'ほかの傷んだ品');
}

// ------------------------------------------------------------------ ナギ: the clinic
export const hours = (min) => (min >= 90 ? '約' + Math.round(min / 60) + '時間' : '約' + min + '分');
/** What the wounds mean outside, in a few words (js/raid/body.js condition()). */
export function woundText(r) {
  const at = (ids, f) => r.parts.filter((q) => ids.includes(q.id) && f(q)), LEGS = ['legL', 'legR'], ARMS = ['armL', 'armR'], out = [];
  const broken = (q) => q.frac || q.gone;
  if (at(LEGS, broken).length) out.push('足を引きずる'); if (at(ARMS, broken).length) out.push('銃がぶれる');
  if (at(['head', 'chest'], (q) => q.share < 0.5).length) out.push('頭か胸への一発で|終わりかねない');
  if (r.w < LOW) out.push('喉が渇いている'); if (r.e < LOW) out.push('腹が減っている');
  return out.slice(0, 2).join('。|');
}
function clinicHTML(p) {
  const r = bodyReport(p), o = clinicOffer(p), need = (k, v) => '<div class="cl-need' + (v < LOW ? ' low' : '') + '"><span>' + svg(k === '水分' ? 'drop' : 'meal') + k + '</span><b class="num">' + v + '</b><span class="bar" data-p="' + v / 100 + '"><i></i></span></div>';
  const body = '<div class="cl-body"><div class="cl-fig">' + bodyFigure(partsOfReport(r)) + '</div><div class="cl-st"><p class="cl-w ' + r.worst + '"><b>' + r.label + '</b><span class="num">HP ' + r.hp + ' / ' + r.max + '</span></p>' + need('水分', r.w) + need('栄養', r.e) + '</div></div>';
  if (!o) return '<div class="clinic ok">' + body + '<div class="cl-do">' + none('どこも悪くない。|そのまま出撃できる') + '</div></div>';
  const short = p.credits < o.cr;     // who cannot pay finds the free treatment first
  const pay = '<button class="btn' + (short ? '' : ' primary') + ' cl-go" type="button" data-act="treat"' + (short ? ' aria-disabled="true"' : '') + '>すべて治す <b class="num">' + fmt(o.cr) + '</b> CR</button>';
  const gratis = o.free ? '<button class="btn' + (short ? ' primary' : '') + ' cl-go" type="button" data-act="treatfree">お代なしで診てもらう</button><p class="sv-note">' + ph('手持ちの少ない客は無料。|骨折を固定し、各部を HP 55% まで戻す') + '</p>' : '';
  return '<div class="clinic">' + body + '<div class="cl-do"><dl class="cl-rows">' + o.rows.map((x) => '<div><dt>' + ph(x.label) + '</dt><dd class="num">' + fmt(x.cr) + '</dd></div>').join('') + '</dl>' +
    (short ? gratis + pay : pay + gratis) +
    (r.minutes ? '<p class="sv-note">' + ph('休むだけでも治る。|全快まで' + hours(r.minutes)) + '</p>' : '') + '</div></div>';
}

// ------------------------------------------------------------------ ミナト: insurance
function insuranceHTML(p) {
  const back = returnsReady(p), on = !!p.flags.ins, list = insurable(p), cr = insuranceCost(p), by = new Map(list.map((e) => [e.slot, e]));
  const got = back.items.length ? '<section class="sv-back"><h4>' + svg('box') + backTitle(back.items) + '<b class="num">' + back.items.length + '</b></h4><div class="sv-pics">' + back.items.slice(0, 8).map((it) => '<span class="r' + def(it).rarity + '" title="' + esc(def(it).name) + '">' + itemImg(def(it), false, '', 44) + '</span>').join('') +
    '</div><button class="btn primary" type="button" data-act="fetch">倉庫へ入れる</button></section>' : '';
  const wait = back.waiting ? '<p class="sv-note wait">' + svg('clock') + ph((back.items.length ? 'ほかに' : '') + back.waiting + '点が見つかった。|次の出撃のあとに届く') + '</p>' : '';
  const rows = LOADOUT.filter(([k]) => p.loadout[k]).map(([k, name]) => {
    const it = p.loadout[k], d = def(it), e = by.get(k);
    return '<div class="ins-r r' + d.rarity + (e ? '' : ' off') + '"><span class="of-ic">' + itemImg(d, false, '', 40) + '</span><span class="ins-n"><small>' + name + '</small>' + itemName(d) + '</span>' +
      (e ? '<span class="ins-c">見込み<b class="num">' + Math.round(e.chance * 100) + '%</b></span><b class="num ins-p">' + fmt(e.cr) + '</b>' : '<span class="ins-x">' + (it.issued ? '支給品は対象外' : d.rarity >= 7 ? RARITY_NAMES[d.rarity] + 'は対象外' : '幻の品は対象外') + '</span>') + '</div>';
  });
  return got + wait + '<button class="sv-sw' + (on ? ' on' : '') + '" type="button" role="switch" aria-checked="' + on + '" data-act="ins"><span class="sw-tx"><b>出撃のたびに保険をかける</b><small>' + ph(on ? '次の出撃で ' + fmt(cr) + ' CR を払う' : '倒れて失くした装備を|手下が探して持ち帰る') + '</small></span><i class="sw" aria-hidden="true"></i></button>' +
    (on && cr > p.credits ? '<p class="sv-note bad">' + ph('クレジットが足りない。|このままだと保険なしで出る') + '</p>' : '') +
    (rows.length ? sec('いまの装備', '戻る見込みと掛け金・合計 <b class="num">' + fmt(cr) + '</b> CR') + '<div class="ins">' + rows.join('') + '</div>' : none('装備を整えると|掛け金が決まる')) +
    '<p class="sv-note">' + ph('珍しい品ほど戻りにくい。|バッグの中身は保険の対象外') + '</p>';
}

// ------------------------------------------------------------------ トウジ: tools, parts, keys
const grids = (p) => [p.stash, p.loadout.pockets, p.loadout.pouch, p.loadout.rig?.g, p.loadout.backpack?.g].filter(Boolean);
const gridOf = (p, it) => grids(p).find((g) => g.items.some((e) => e.it === it));
const usesLeft = (it) => it.q ?? def(it).uses ?? 1;
/** The condition after one use of the tool: worked out on copies. */
function afterTool(p, tool, it) {
  const t = JSON.parse(JSON.stringify(tool)), x = JSON.parse(JSON.stringify(it)), r = mendWith(t, x, { w: 1, h: 1, items: [{ it: t, x: 0, y: 0 }] }, skillSet(p));
  return r.ok ? [wear(x)[0], wear(x)[1]] : null;
}
function toolsHTML(p) {
  const all = ownedItems(p), tools = all.filter((it) => def(it).type === 'tool' && def(it).fix && gridOf(p, it)).sort((a, b) => def(a).fix.localeCompare(def(b).fix) || def(a).value - def(b).value);
  const tool = tools.find((t) => t.u === sv.tool) || tools.find((t) => all.some((it) => toolFits(t, it))) || tools[0];
  sv.tool = tool ? tool.u : null;
  let mend;
  if (!tool) mend = none('手入れの道具を持っていない。|道具があれば、代金なしで自分で直せる') + link('togoods', 'wrench', '整備用品を見る', ' data-v="tool"');
  else {
    const fits = all.filter((it) => toolFits(tool, it)).sort((a, b) => !!slotOf(p, b) - !!slotOf(p, a) || wear(a)[0] / wear(a)[2] - wear(b)[0] / wear(b)[2]);
    const rows = fits.map((it) => { const to = safe(() => afterTool(p, tool, it)); return to ? row(it, 'mendsee', '<span class="of-meta">' + placeTag(p, it) + wearText(it, to[0], wear(it)[1] - to[1]) + '</span>' + wearBar(it, to), '<button class="btn of-buy one" type="button" data-act="usetool" data-u="' + esc(it.u) + '" aria-label="' + esc(def(it).name) + 'を手入れする">手入れ</button>') : ''; }).filter(Boolean);
    mend = '<div class="sv-tools" role="radiogroup" aria-label="使う道具">' + tools.slice(0, 12).map((t) => { const d = def(t); return '<button class="sv-tool r' + d.rarity + '" type="button" role="radio" aria-checked="' + (t === tool) + '" data-act="tool" data-u="' + esc(t.u) + '"><span class="of-ic">' + itemImg(d, false, '', 40) + '</span><span><b>' + itemName(d) + '</b><small>' + (d.fix === 'gun' ? '銃' : '防具') + '・あと' + usesLeft(t) + '回</small></span></button>'; }).join('') + '</div>' +
      (rows.length ? folded(rows, 'tooled', 'ほかの傷んだ品') : none(def(tool).fix === 'gun' ? 'この道具で直せる銃はない' : 'この道具で直せる防具はない'));
  }
  const guns = ['primary', 'secondary'].map((k) => p.loadout[k]).filter(Boolean);
  const parts = guns.map((g) => { const n = Object.keys(sockets(g)).length, have = partsOf(g).length; return row(g, 'mendsee', '<span class="of-meta">部品 <b class="num">' + have + '/' + n + '</b>' + (have < n ? '<span>空き ' + (n - have) + '</span>' : '') + '</span>', '<button class="btn of-buy one" type="button" data-act="tostash">付け替え</button>'); }).join('');
  const keys = all.filter((it) => def(it).type === 'key').sort((a, b) => def(a).id.localeCompare(def(b).id));
  const keyRows = keys.map((it) => { const d = def(it), v = VAULT_BY_ID[d.vault], l = LOCK_BY_ID[d.lock]; return '<div class="key-r r' + d.rarity + '"><span class="of-ic">' + itemImg(d, false, '', 34) + '</span><span class="key-n">' + itemName(d) + '<small>' + ph(d.entry ? '遠凪環礁への渡航・|1枚で1回' : v ? MAPS[v.map].name + '・|' + v.zone + 'の水際・|' + v.mark + 'の保管庫' : l ? MAPS[l.map].name + '・' + l.zone + 'の' + l.box : d.lock === 'any' ? '陸の保管庫と箱を開く' : '陸の保管庫を開く') + '</small></span>' + ((l || v || d.lock === 'any') && d.uses ? '<span class="key-q">あと<b class="num">' + usesLeft(it) + '</b>回</span>' : '') + '</div>'; });
  return hintHTML('tools', ph('道具があれば自分で直せる。|店に頼むより上限が下がりにくい')) + sec('自分で手入れ') + mend + (parts ? sec('銃の部品') + parts + link('togoods', 'wrench', '部品を見る', ' data-v="part"') : '') +
    sec('手持ちの鍵', keys.length ? keys.length + '本' : '') + (keys.length ? '<div class="keys">' + folded(keyRows, 'keys', 'ほかの鍵') + '</div>' : none('鍵がなくても箱は壊せるが、|音が遠くまで響く。鍵はユラが扱う'));
}

// ------------------------------------------------------------------ ユラ: papers, rumours, the 図鑑
function rumorHTML(p) {
  const r = p.rumor, now = shopRound(p), l = r && LOCK_BY_ID[r.lock];
  if (!l || now >= r.until) return '<div class="rumor none">' + svg('ear') + '<p>' + ph((p.level || 1) < 3 ? 'Lv 3 になるころ、|幻の品の噂が耳に入りはじめる' : 'いまは噂がない。|出撃から戻ると、ときどき新しい噂が届く') + '</p></div>';
  const d = def(r.id), left = r.until - now, seen = inDex(p, r.id);
  return '<div class="rumor"><button class="rumor-pic" type="button" data-act="rumor" aria-label="' + esc(d.name) + 'の説明">' + itemImg(d, false, '', 96, !seen) + '</button><div><b class="rumor-n">' + itemName(d) + '</b><p>' + ph(MAPS[l.map].name + 'の|' + l.zone + '、|鍵のかかった|' + l.box + 'の中だって') + '</p><small>' + ph('あと' + left + '回の出撃まで') + '</small></div></div>';
}
function yuraHTML(p) {
  const gauge = (name, c, icon) => '<div class="gauge"><span>' + svg(icon) + name + '</span><b class="num">' + fmt(c.have) + '<small>/' + fmt(c.of) + '</small></b><span class="bar" data-p="' + (c.have / Math.max(1, c.of)).toFixed(3) + '"><i></i></span></div>';
  const states = setStates(p), ready = states.filter((s) => s.ready), done = states.filter((s) => s.done).length;
  return sec('幻の品の噂') + rumorHTML(p) +
    sec('図鑑', '見つけた品を書き留める') + '<div class="gauges">' + gauge('すべて', dexCount(p), 'book') + gauge('書類', dexCount(p, (d) => d.cat === 'doc'), 'records') + gauge('幻の品', dexCount(p, (d) => d.rarity === 6), 'eye') + '</div>' + link('todex', 'book', '図鑑を開く') +
    sec('収集', done + ' / ' + SETS.length + ' 組') + (ready.length ? ready.slice(0, 6).map((s) => '<button class="set-r" type="button" data-act="toset" data-id="' + esc(s.set.id) + '"><span><b>' + esc(s.set.name) + '</b><small>' + TRADERS[s.set.by].name + '・納めた品 ' + s.given + ' / ' + s.items.length + '</small></span><span class="tag set">納められる ' + s.items.filter((i) => i.have).length + '点</span>' + svg('chevron') + '</button>').join('') : none('いま納められる品はない。|「収集」の印が付いた品は売らずに残す')) + link('todex', 'shelf', '収集を見る', ' data-v="sets"');
}

// ------------------------------------------------------------------ for shopui.js
export function serviceHTML(p, id) {
  const html = id === 'nagi' ? clinicHTML(p) : id === 'minato' ? insuranceHTML(p) : id === 'toji' ? toolsHTML(p) : id === 'yura' ? yuraHTML(p) : repairHTML(p, id);
  return '<div class="serv">' + html + '</div>';
}
/** A dot on the face when something waits there: 'good' to fetch, 'red' badly needed, '' nothing. */
export function serviceMark(p, id) {
  if (id === 'minato') return returnsReady(p).items.length ? 'good' : '';
  if (id === 'nagi') return bodyReport(p).worst === 'bad' ? 'red' : '';
  if (id === 'yoichi' || id === 'kanna') return LOADOUT.some(([k]) => { const it = p.loadout[k]; return it && mender(it) === id && wear(it)[0] / wear(it)[2] < 0.5 && repairOffer(it, p); }) ? 'red' : '';
  if (id === 'yura') return p.rumor && shopRound(p) < p.rumor.until ? 'good' : '';
  return '';
}

/** A tap on something of this view. news(id, level): tells when the trust rose. */
export async function serviceClick(act, btn, ctx, p, news) {
  const it = btn.dataset.u ? ownedItems(p).find((x) => x.u === btn.dataset.u) : null;
  const end = (r, sound, opts) => {
    if (r.ok) { App.sfx(sound, opts); App.save(); } else App.sfx('ui_error');
    if (r.msg) App.toast(r.msg, r.ok ? 'good' : 'warn');
    ctx.header(); ctx.rerender();
  };
  switch (act) {
    case 'mend': {
      if (!it) return;
      const by = mender(it), r = repair(p, it);
      end(r, 'ui.repair');
      news(by, r.trust);
      return;
    }
    case 'mendall': {
      const list = worn(p, btn.closest('.tr').querySelector('.tr-f.on').dataset.id).filter((r) => r.on), all = list.reduce((s, r) => s + r.o.cr, 0);
      if (!list.length) return;
      if (all > p.credits) { end({ ok: false, msg: 'クレジットが足りない' }); return; }
      let trust = 0;
      for (const r of list) trust = repair(p, r.it).trust || trust;
      end({ ok: true, msg: '装備中の' + list.length + '点を直した（−' + fmt(all) + ' CR）' }, 'ui.repair');
      news(list[0].o.by, trust);
      return;
    }
    case 'mendsee': {
      if (!it) return;
      App.sfx('ui_click');
      const o = btn.closest('.of').querySelector('[data-act="mend"]') ? repairOffer(it, p) : null;
      const r = await itemCard(it, ctx, o ? { note: '<p>' + ph('耐久 ' + Math.ceil(wear(it)[0]) + ' → ' + Math.floor(o.d) + '。|直した分だけ上限が下がる（最大 −' + (Math.round(o.loss * 10) / 10) + '）') + '</p>', acts: [{ act: 'mend', label: '直す', primary: true, off: o.cr > p.credits }], total: () => '<b class="num">' + fmt(o.cr) + '</b> CR' } : {});
      if (r && r.act === 'mend' && G.profile === p) { const x = repair(p, it); end(x, 'ui.repair'); news(o.by, x.trust); }
      return;
    }
    case 'treat': { const r = treat(p); end(r, 'heal', { kind: 'kit' }); news('nagi', r.trust); return; }
    case 'treatfree': end(treat(p, true), 'heal', { kind: 'bandage' }); return;
    case 'ins':
      p.flags.ins = !p.flags.ins; p.flags.insTold = true;
      App.sfx('ui_click'); App.save();
      App.toast(p.flags.ins ? '出撃のたびに保険をかける' : '保険をやめた', 'info');
      ctx.rerender();
      return;
    case 'fetch': { const r = collectReturns(p); end({ ...r, msg: r.msg }, 'pickup', { kind: 'cloth' }); return; }
    case 'tool': sv.tool = btn.dataset.u; App.sfx('ui_click'); ctx.rerender(); return;
    case 'usetool': {
      const tool = ownedItems(p).find((x) => x.u === sv.tool), grid = tool && gridOf(p, tool);
      if (!it || !grid) return;
      const last = usesLeft(tool) <= 1, r = mendWith(tool, it, grid, skillSet(p));
      if (r.ok) train(p, 'craft', DEED.mend);
      end({ ok: r.ok, msg: r.ok && last && !r.kept ? r.msg + '。' + def(tool).name + 'を使い切った' : r.msg }, 'ui.repair');
      return;
    }
    case 'togoods': ctx.goTab('trade', { trader: 'toji', view: 'goods', kind: btn.dataset.v }); return;
    case 'tostash': ctx.goTab('stash'); return;
    case 'todex': ctx.goTab('records', { view: btn.dataset.v || 'dex' }); return;
    case 'toset': ctx.goTab('records', { view: 'sets', set: btn.dataset.id }); return;
    case 'rumor': if (p.rumor) { App.sfx('ui_click'); itemCard(p.rumor.id, ctx); } return;
    default:
  }
}
export function resetCare() { sv.tool = null; for (const k in careOpen) delete careOpen[k]; }
