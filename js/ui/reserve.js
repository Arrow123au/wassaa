// Ammunition linked to one gun. Only carried stacks and the hub stash
// count. Rounds in a different weapon are never moved by this panel.
import { CALIBER_NAMES } from '../data/items.js';
import { ammoFor } from '../data/loot.js';
import { TRADERS } from '../data/traders.js';
import { offersFor } from '../game/profile.js';
import { traderBase } from '../game/shop.js';
import { G } from '../core/state.js';
import { fmt } from '../core/util.js';
import { nm, ph, tx } from './dialog.js';
import { def, magOf, newItem } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';
import { piercing } from '../game/gunscore.js';
import { gradeBadge } from './itemfacts.js';
import { h, button, setIcon } from './invgrid.js';
import { App } from '../core/app.js';

export function reserves(s, gun) {
  const cal = def(gun).caliber, rows = new Map();
  const read = (items, key) => {
    for (const it of items) {
      const d = def(it);
      if (d.type !== 'ammo' || d.caliber !== cal) continue;
      if (!rows.has(it.id)) rows.set(it.id, { id: it.id, bag: 0, stock: 0 });
      rows.get(it.id)[key] += it.n || 1;
    }
  };
  read(allItems(s.carriedGrids(true)), 'bag');
  if (s.mode === 'hub' && s.stash) read(s.stash.items.map(e => e.it), 'stock');
  return [...rows.values()].sort((a, b) => b.bag - a.bag || b.stock - a.stock || def(b.id).pen - def(a.id).pen);
}

// A signpost to the usual round. Do not draw rotating stock or commit a
// trader's trust level by simply inspecting a gun. Shop UI handles payment.
export function roundShop(p, caliber) {
  if (!p) return null;
  const id = ammoFor(caliber);
  const rows = [...offersFor(p), ...traderBase(p, 'yoichi')].filter(o => o.id === id);
  const rank = o => o.locked ? 2 : o.price > p.credits ? 1 : 0;
  return rows.sort((a, b) => rank(a) - rank(b) || a.price / a.n - b.price / b.n || a.price - b.price)[0] || null;
}

// Split only what fits. A free stack must never turn into a saleable one,
// even when we fill the last few places of an existing stack.
export function packReserve(s, gun, id) {
  if (s.mode !== 'hub' || !s.stash || !s.locate(gun) || def(gun).type !== 'weapon') return 0;
  const dest = s.carriedGrids(false), cap = magOf(gun);
  let taken = 0;
  const stacks = s.stash.items.map(e => e.it).filter(it => it.id === id && def(it).type === 'ammo' && def(it).caliber === def(gun).caliber);
  for (const it of stacks.sort((a, b) => +!!b.issued - +!!a.issued)) {
    const n = Math.min(it.n, cap - taken);
    if (!n) break;
    const put = n - s.storeNew(newItem(it.id, { n, issued: !!it.issued }), dest);
    if (!put) continue;
    taken += put;
    if (put === it.n) s.detach(s.locate(it), it);
    else { it.n -= put; s.touched.add(s.stash); }
  }
  return taken;
}

// Weapon instance, not weapon id. Two guns of the same model may use
// different rounds. Both the selection and the map die with this actor.
export function preferRound(s, gun, id) {
  const p = s.raid?.player;
  if (s.mode !== 'raid' || !p || p.dead || !gun || ![s.inv.primary, s.inv.secondary].includes(gun)) return false;
  if (!id) { p.roundChoice?.delete(gun); return true; }
  if (!reserves(s, gun).some(row => row.id === id && row.bag)) return false;
  (p.roundChoice ||= new WeakMap()).set(gun, id);
  return true;
}

/** A spare magazine in port, a preference for the next empty magazine in the field. */
export function reservePane(s, gun) {
  const field = s.mode === 'raid', d = def(gun), el = h('div', 'rs-body'), cap = magOf(gun);
  const shop = field ? null : roundShop(G.profile, d.caliber);
  const choice = () => field && s.raid.player.roundChoice?.get(gun);
  const here = () => {
    const loc = s.locate(gun);
    return loc && (field ? loc.kind === 'slot' && !s.raid.player.dead : s.ownerOf(loc) !== 'loot');
  };
  const action = (id, key, label, title, chosen = false) => {
    const b = button('btn rs-b' + (chosen ? ' primary' : ''), label, 'p-' + key);
    b.dataset.round = id;
    b.setAttribute('aria-label', title + '　' + label);
    return b;
  };
  let seen = '', elapsed = 0;
  function refresh() {
    if (!here()) { s.closePane(); return; }
    const sel = choice(), rounds = reserves(s, gun), load = gun.ld?.n || 0, type = load && gun.ld.a;
    const key = [sel, type, load, ...rounds.map(r => [r.id, r.bag, r.stock].join('/'))].join('|');
    if (key === seen) return;
    seen = key;
    const top = h('div', 'rs-top'), gunName = h('strong', '');
    gunName.innerHTML = nm(d.name);
    top.append(gunName, h('b', 'num', load + ' / ' + cap + '発'));
    const note = h('div', 'rs-current', load ? '装填中　' + def(type).name : '弾倉は空');
    const reset = field && sel ? action('', 'prefer', '自動に戻す', '優先弾') : null;
    if (field) {
      const left = rounds.find(r => r.id === sel)?.bag;
      note.append(h('div', 'rs-next', '優先弾　' + (sel ? def(sel).name + (left ? '' : '（残りなし）') : '自動')));
    }
    const hint = field ? '弾倉が空か、入っている弾の予備がないとき、優先弾を使う。手持ちになければ自動で選ぶ。指定はこの出撃だけ。'
      : '「持つ」で倉庫から弾倉1つ分まで移す。セーフポーチには入れない。';
    const guide = h('p', 'rs-hint');
    guide.innerHTML = tx(hint);
    el.replaceChildren(top, note, guide);
    if (reset) el.appendChild(reset);
    if (!rounds.length) el.appendChild(h('p', 'rs-empty', 'この口径の予備弾がない'));
    for (const { id, bag, stock } of rounds) {
      const a = def(id), line = h('div', 'rs-row' + (sel === id ? ' chosen' : '')), icon = h('img', 'rs-img');
      icon.alt = ''; icon.draggable = false; setIcon(icon, a, 0, 42, true);
      const info = h('div', 'rs-info');
      const power = a.dmg + (a.pellets > 1 ? '×' + a.pellets : '');
      const name = h('strong', '');
      name.innerHTML = nm(a.name);
      const fact = h('small', '');
      fact.innerHTML = '<span class="nb">威力 ' + power + '</span>　<span class="nb">' + (piercing(a) ? '防具' + piercing(a) + 'まで抜く' : '防具に弱い') + '</span>　<span class="nb">この銃で ' + gradeBadge(gun, { n: 1, ammo: id }) + '</span>';
      const held = h('span', '');
      held.innerHTML = ph('手持ち ' + bag + '発' + (field ? '' : '　|倉庫 ' + stock + '発'));
      info.append(name, fact, held);
      line.append(icon, info);
      const ops = h('div', 'rs-ops');
      if (field && sel !== id) ops.appendChild(action(id, 'prefer', '優先する', a.name));
      if (field && sel === id) ops.appendChild(h('b', 'rs-on', '優先中'));
      if (!field && load < cap && (!type || type === id)) ops.appendChild(action(id, 'fill', '込める', a.name));
      if (!field && stock) ops.appendChild(action(id, 'pack', Math.min(stock, cap) + '発持つ', a.name));
      if (ops.childElementCount) line.appendChild(ops);
      el.appendChild(line);
    }
    if (shop) {
      const line = h('div', 'rs-shop'), info = h('div', 'rs-info'), title = h('strong', '');
      const name = TRADERS[shop.trader].name;
      title.innerHTML = ph(name + '　|') + nm(shop.def.name);
      const offer = shop.locked ? (shop.minLevel ? 'レベル ' + shop.minLevel : '信頼 ' + shop.lv) + ' で解放'
        : shop.n + '発　' + fmt(shop.price) + ' CR';
      info.append(title, h('small', '', offer));
      line.append(info, action(shop.id, 'shelf', '店で見る', name + '　' + shop.def.name));
      el.appendChild(line);
    }
  }
  refresh();
  return {
    kind: 'reserve', title: CALIBER_NAMES[d.caliber] + 'の対応弾', el,
    update(dt) { if (field && (elapsed += dt) > 0.2) { elapsed = 0; refresh(); } },
    act(a, b) {
      const id = b.dataset.round;
      if (!here() || !el.contains(b)) { s.closePane(); return; }
      if (a === 'shelf' && shop && id === shop.id) {
        s.closePane(); App.sfx('ui.tab');
        App.show('hub', { tab: 'trade', trader: shop.trader, view: 'goods', kind: 'ammo', item: shop.id });
      } else if (a === 'prefer' && field) {
        if (!preferRound(s, gun, id)) { refresh(); return; }
        s.closePane(); App.sfx('ui.equip');
        s.msg(id ? '空になったら' + def(id).name + 'を優先' : '弾の選択を自動に戻した', 'good');
      } else if (a === 'fill' && !field && id) {
        s.closePane(); s.load(gun, id);
      } else if (a === 'pack' && !field && id) {
        const asked = Math.min(cap, reserves(s, gun).find(r => r.id === id)?.stock || 0);
        const taken = packReserve(s, gun, id);
        s.closePane();
        if (!taken) { App.sfx('ui_error'); s.msg('手持ちに空きがない', 'warn'); return; }
        App.sfx('pickup', { kind: 'ammo' }); s.changed();
        s.msg(taken + '発持った' + (taken < asked ? '。残りは倉庫にある' : ''), taken < asked ? 'warn' : 'good');
      }
    },
  };
}
