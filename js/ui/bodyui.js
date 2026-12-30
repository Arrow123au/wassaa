// The body in the inventory, in a raid and at home: the figure, every part with its points and wounds, water, energy and pain, what
// the wounds do to the runner, how long medicine works, and below or beside it what would help, the best first. One tap uses it.
//   selfOf(session)            the actor to look at: the player of the raid, or the runner as he is at home (care.js)
//   homeNeeds(a)               what is worth doing before the next raid (nothing hurries there): as body.js needs()
//   helpers(a, stocks, home, wanted)  { want, use: [{ it, d, n, where, does, score }], rest: [...], lack: [text] }; stocks: [{ grid, where }]
//                              in a raid use[0].it is what the quick button would take (player.js healPick)
//   bodyPane(session)          a pane for Session.showPane (invui.js), kept up to date by update()
import { G } from '../core/state.js';
import { def } from '../game/itemutil.js';
import { LOW, bodyNow, bodyReport } from '../game/care.js';
import { skillSet, skilledUse } from '../game/skills.js';
import { BODY, FX_NAMES, PARTS, bleeds, condition, destroyed, embody, firstAid, heavyBleeds, mendable, needs, useScore } from '../raid/body.js';
import { LACK } from '../raid/player.js';
import { bodyWords, liveFigure, partClass, partsOfBody } from './bodyview.js';
import { UNIT, factLine, hands } from './itemfacts.js';
import { useWord } from './invcard.js';
import { button, h, setIcon } from './invgrid.js';
import { ph, tx } from './dialog.js';

const FULL = 90;            // water and energy above this need nothing, at home
const REFRESH = 0.25;       // s between two looks at the body in a raid
const HOME_MAX = 16;        // so many kinds at home, the rest is in the stash anyway
const sign = (v) => (v > 0 ? '+' : '−') + Math.abs(Math.round(v * 10) / 10);
const clock = (s) => { const n = Math.max(0, Math.ceil(s)); return n >= 60 ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') : n + '秒'; };

// ------------------------------------------------------------------ logic
/** The runner whose body is shown. At home an actor of its own, because nothing there has one. */
export function selfOf(s) {
  if (s.mode === 'raid') return s.raid && s.raid.player && s.raid.player.body ? s.raid.player : null;
  if (!G.profile) return null;
  const a = { stamina: 100, bleed: 0, sk: skillSet(G.profile) };
  embody(a, bodyNow(G.profile), 0);
  return a;
}

export function homeNeeds(a) {
  const b = a.body, out = [], add = (id, w, label) => out.push({ id, w, label }), lack = mendable(b);
  if (PARTS.some((k) => destroyed(b, k))) add('surgery', 90, '要手術');
  if (PARTS.some((k) => b.frac[k])) add('frac', 80, '骨折');
  if (lack >= 3) add('heal', Math.min(70, 26 + lack * 0.3), '負傷');
  if (b.water < FULL) add('water', 20 + (100 - b.water) * 0.6, '渇き');
  if (b.energy < FULL) add('energy', 18 + (100 - b.energy) * 0.6, '空腹');
  return out.sort((x, y) => y.w - x.w);
}

/** What one use does for this body, in a few words: only what it does here and now. */
export function doesFor(a, d, home) {
  const b = a.body, u = skilledUse(d.use, b.sk), out = [], hv = heavyBleeds(b), c = condition(b);
  const stop = u.bl || (u.stopBleed ? 1 : 0);
  if (stop >= 2 && hv) out.push('大出血を止める'); else if (stop && bleeds(b) - hv) out.push('出血を止める');
  if (u.sg && PARTS.some((k) => destroyed(b, k))) out.push('動かない部位を戻す');
  if (u.fr && PARTS.some((k) => b.frac[k])) out.push('骨折を固定');
  const lack = Math.round(mendable(b));
  if (u.heal && lack > 0) out.push('HP +' + Math.min(Math.round(u.heal), lack));
  if (u.pk && !home && (c.pain > 0 || c.legs || c.arms)) out.push('痛み止め ' + clock(u.pk));
  if (u.w && (u.w < 0 || b.water < 99)) out.push('水分 ' + sign(u.w > 0 ? Math.min(Math.round(u.w), Math.ceil(100 - b.water)) : u.w));
  if (u.e && (u.e < 0 || b.energy < 99)) out.push('栄養 ' + sign(u.e > 0 ? Math.min(Math.round(u.e), Math.ceil(100 - b.energy)) : u.e));
  if (!home && u.stamina && a.stamina < 60) out.push('息が戻る');
  if (!home) for (const f of (u.b || []).slice(0, 2)) out.push(FX_NAMES[f.id] + ' ' + sign(f.v) + (UNIT[f.id] || '%'));
  return out;
}

/** At home there is time: the cheap things come first, what somebody asks for last, and a 幻 thing is never proposed. */
const homeCost = (d, cost) => (d.rarity >= 6 ? 1e6 : Math.min(60, cost / 300));

export function helpers(a, stocks, home = false, wanted = null) {
  const want = home ? homeNeeds(a) : needs(a), by = new Map();
  for (const { grid, where } of stocks) for (const e of grid.items) {
    const it = e.it, d = def(it);
    if (!d.use || (d.type !== 'med' && d.type !== 'food')) continue;
    const r = by.get(it.id);
    if (r) {
      r.n += it.n || 1;
      // At home prefer the opened one. In a raid, show the exact same
      // dose as the quick button even when another bag holds a duplicate.
      if (home ? r.where === where && (it.q ?? 99) < (r.it.q ?? 99) : firstAid(a, it, d, want)) Object.assign(r, { it, grid, where });
      continue;
    }
    const cost = d.uses > 1 ? d.value / d.uses : d.value;
    let score = want.length ? useScore(a, d.use, want, cost) : 0;
    if (home && score > 0) score = Math.max(d.rarity >= 6 ? 0 : 0.1, score - homeCost(d, cost));
    const asked = home && score > 0 && !!wanted && wanted(it.id);
    by.set(it.id, { it, d, grid, where, n: it.n || 1, score: asked ? score / 100 : score, asked });
  }
  const all = [...by.values()];
  let use = all.filter((r) => r.score > 0).sort((x, y) => y.score - x.score);
  if (!home && a.aidChoice) {
    const i = use.findIndex(r => firstAid(a, r.it, r.d, want));
    if (i > 0) use.unshift(...use.splice(i, 1));
  }
  if (home) {   // need by need, the best three for each, so that thirty tins do not hide the splint
    const top = new Set();
    for (const n of want) { let k = 0; for (const r of use) if (k < 3 && !r.asked && useScore(a, r.d.use, [n]) > 0) { top.add(r); k++; } }
    use = [...top, ...use.filter((r) => !top.has(r))];
  }
  for (const r of all) r.does = doesFor(a, r.d, home);
  // a need for which nothing is there, said once each
  const lack = want.filter((n) => LACK[n.id] && !all.some((r) => useScore(a, r.d.use, [n]) > 0)).map((n) => LACK[n.id]);
  return { want, use: home ? use.filter((r) => r.does.length) : use, rest: home ? [] : all.filter((r) => r.score <= 0), lack: [...new Set(lack)] };
}

/** What the state of the body does to the runner: [{ t, tone }] */
export function effectsOf(b) {
  const c = condition(b), out = [], pc = (v) => Math.round(Math.abs(v) * 100) + '%';
  if (c.noSprint) out.push({ t: '走れない', tone: 'bad' });
  if (c.speed < 0.995) out.push({ t: '歩く速さ −' + pc(1 - c.speed), tone: 'bad' });
  if (c.spread > 1.01) out.push({ t: '照準のぶれ +' + pc(c.spread - 1), tone: 'bad' });
  if (c.hands > 1.01) out.push({ t: '手当てが' + pc(c.hands - 1) + '遅い', tone: 'bad' });
  if (c.stam < 0.95) out.push({ t: '息の戻り −' + pc(1 - c.stam), tone: 'bad' });
  if (b.water <= 0 || b.energy <= 0) out.push({ t: 'HPが減り続ける', tone: 'bad' });
  return out;
}
/** What medicine does: the same words as on the card of the item, with the time left. */
const fxWords = (f) => ({ t: FX_NAMES[f.id] + ' ' + sign(f.v) + (UNIT[f.id] || '%'), tone: f.wait > 0 ? 'wait' : f.v > 0 ? 'good' : 'bad', s: f.wait > 0 ? 'あと' + clock(f.wait) + 'で反動' : clock(f.s) });

/** The state in a word and its tone, for the button that leads here: 「良好」「負傷」「大出血」 */
export function stateWord(s) {
  if (s.mode === 'hub') {
    const r = bodyReport(G.profile), dry = r.w < LOW || r.e < LOW;
    return { t: r.worst === 'ok' && dry ? (r.w <= r.e ? '渇き' : '空腹') : r.label, tone: r.worst === 'ok' ? (dry ? 'light' : 'ok') : r.worst };
  }
  const n = needs(s.raid.player).filter((x) => x.id !== 'stamina')[0];
  return n ? { t: n.label, tone: n.w >= 46 ? 'bad' : 'light' } : { t: '良好', tone: 'ok' };
}

// ------------------------------------------------------------------ the pane
const set = (el, t) => { if (el._t !== t) { el._t = t; el.textContent = t; } };
const cls = (el, c) => { if (el._c !== c) { el._c = c; el.className = c; } };

export function bodyPane(s) {
  const home = s.mode === 'hub', el = h('div', 'bd' + (home ? ' home' : '') + (G.profile && G.profile.settings && G.profile.settings.leftHanded ? ' lh' : ''));   // the buttons lie under the stronger thumb
  const left = h('div', 'bd-l'), right = h('div', 'bd-r');
  el.append(left, right);
  const hpN = h('b', 'num'), hpM = h('small', 'num'), extra = h('span', 'bd-hp');
  extra.append(h('small', '', 'HP'), hpN, hpM);
  // figure and parts
  const top = h('div', 'bd-top'), figBox = h('div', 'bd-fig'), list = h('ul', 'bd-ps'), rows = {};
  const fig = liveFigure(figBox);
  figBox.firstElementChild.setAttribute('aria-hidden', 'true');   // the list beside it says the same
  for (const k of PARTS) {
    const li = h('li', 'bd-p'), bar = h('i', 'bd-b'), t = h('span', 'bd-w'), n = h('b', 'num'), m = h('small', 'num');
    const num = h('span', 'bd-n'); num.append(n, m);
    li.append(h('span', 'bd-k', BODY[k].name), bar, num, t);
    list.appendChild(li); rows[k] = { li, bar, t, n, m };
  }
  top.append(figBox, list);
  const meters = h('div', 'bd-ms'), M = {};
  for (const [k, label] of [['water', '水分'], ['energy', '栄養'], ['pain', '痛み']]) {
    const m = h('div', 'bd-m'), v = h('b', 'num'), bar = h('i', 'bd-b');
    m.append(h('span', '', label), v, bar); meters.appendChild(m); M[k] = { m, v, bar };
  }
  const chips = h('div', 'bd-fx');
  left.append(top, meters, chips);
  // what helps
  const head = h('p', 'bd-say'), box = h('div', 'bd-hs');
  head.setAttribute('aria-live', 'polite');
  right.append(head, box);
  // in use now (raid): progress and a way out, always in sight
  const foot = h('div', 'bd-use'), fn = h('span', 'bd-un'), ft = h('b', 'num'), stop = button('btn', 'やめる', 'p-stop'), fb = h('i', 'bd-ub');
  foot.append(fb, fn, ft, stop); foot.hidden = true;

  let a = null, sig = '', chipSig = '', busy = null, wait = 0, found = null;
  const row = (r, i, dim) => {
    const b = button('bh' + (i === 0 && !dim ? ' best' : '') + (dim ? ' dim' : ''), '', 'p-use'), im = h('img', ''), t = h('span', 'bh-t'), nm = h('span', 'bh-n'), say = h('span', 'bh-s');
    im.alt = ''; im.draggable = false; setIcon(im, r.d, 0, 40);
    const left = r.d.uses > 1 ? '残り' + (r.it.q ?? r.d.uses) + '回' : r.n > 1 ? '×' + r.n : '';
    nm.append(h('b', '', r.d.name), h('small', 'num', left));
    const time = home ? (r.where ? r.where : '') : Math.round(secs(r.d) * 10) / 10 + '秒';
    say.innerHTML = (r.asked ? '<em>依頼などで必要</em>' : '') + ph((r.does.length ? r.does.join('・') : factLine(r.d)));
    t.append(nm, say);
    const go = h('span', 'bh-go');
    go.append(h('b', '', useWord(r.d)), h('small', 'num', time));
    b.append(im, t, go);
    b._it = r.it;
    b.setAttribute('aria-label', useWord(r.d) + '：' + r.d.name + (left ? '、' + left : '') + '。' + (r.does.join('、') || factLine(r.d)) + (time ? '。' + time : ''));
    return b;
  };
  const secs = (d) => (d.use.time || 2) * hands().mul(d);

  function drawBody() {
    const b = a.body, parts = partsOfBody(b);
    const inv = s.inv, share = (it) => (it ? Math.max(0, (it.d ?? 0) / (def(it).dur || 1)) : -1);
    if (fig.update(b, inv ? share(inv.armor) : -1, inv ? share(inv.helmet) : -1)) list.setAttribute('aria-label', '体の部位。' + bodyWords(parts));
    for (const k of PARTS) {
      const r = rows[k], q = parts[k];
      cls(r.li, 'bd-p ' + partClass(q).slice(3));
      const v = Math.round(q.share * 50); if (r.v !== v) { r.v = v; r.bar.style.setProperty('--p', v / 50); }
      set(r.n, String(q.gone ? 0 : Math.max(1, Math.round(b.hp[k])))); set(r.m, '/' + Math.round(b.max[k]));
      set(r.t, [q.gone ? '動かない' : '', q.heavy ? '大出血' : q.light ? '出血 ' + clock(b.light[k]) : '', q.frac ? '骨折' : ''].filter(Boolean).join('・'));
    }
    const all = Math.ceil(a.hp), top = Math.round(a.maxHp);
    set(hpN, String(all)); set(hpM, '/' + top); cls(extra, 'bd-hp' + (all < top * 0.35 ? ' low' : all < top * 0.85 ? ' mid' : ''));
    const c = condition(b);
    for (const k of ['water', 'energy']) {
      const v = Math.ceil(b[k]), m = M[k];
      set(m.v, String(v)); cls(m.m, 'bd-m' + (v < 25 ? ' low' : v < 50 ? ' mid' : ''));
      if (m.p !== v) { m.p = v; m.bar.style.setProperty('--p', v / 100); }
    }
    const pk = b.pk > 0, pv = Math.round(c.pain * 100);
    set(M.pain.v, pk ? '薬 ' + clock(b.pk) : pv >= 60 ? '強い' : pv > 0 ? 'ある' : 'なし'); cls(M.pain.m, 'bd-m word' + (pk ? ' pk' : pv >= 60 ? ' low' : pv > 0 ? ' mid' : ''));
    if (M.pain.p !== pv) { M.pain.p = pv; M.pain.bar.style.setProperty('--p', pv / 100); }
    // effects: the chips are built anew when one comes or goes, else only their times change
    const ef = effectsOf(b), fx = b.fx.map(fxWords), sg = ef.map((e) => e.t).join() + '|' + fx.map((e) => e.t + e.tone).join();
    if (sg !== chipSig) {
      chipSig = sg;
      chips.replaceChildren(...ef.concat(fx).map((e) => { const x = h('span', 'bd-c ' + e.tone, e.t); if (e.s) x.append(x._s = h('b', 'num', e.s)); return x; }));
      chips.hidden = !chips.childElementCount;
    } else fx.forEach((e, i) => { const x = chips.children[ef.length + i]; if (x && x._s) set(x._s, e.s); });
  }
  /** The list is built anew only when the needs or the things change: a row must not slip away under the thumb. */
  function drawHelp(force) {
    const stocks = home ? [{ grid: s.stash, where: '倉庫' }, ...s.carriedGrids(true).map((grid) => ({ grid, where: '手持ち' }))].filter((e) => e.grid) : s.carriedGrids(true).map((grid) => ({ grid, where: '' }));
    const want = home ? homeNeeds(a) : needs(a);
    let sg = want.map((n) => n.id).join();
    for (const { grid } of stocks) for (const e of grid.items) { const d = def(e.it); if (d.use) sg += e.it.id + (e.it.q ?? '') + (e.it.n || ''); }
    if (!force && sg === sig) return;
    sig = sg;
    found = helpers(a, stocks, home, (id) => s.wanted(id));
    const rep = home ? bodyReport(G.profile) : null;
    head.innerHTML = found.want.length ? '<b>' + (home ? '直せる所' : 'いま必要') + '</b>' + found.want.filter((n) => n.id !== 'stamina' || found.want.length === 1).slice(0, 4).map((n, i) => '<span class="bd-need' + (i ? '' : ' first') + '">' + ph(n.label) + '</span>').join('')
      : '<b>どこも悪くない</b>';
    const kids = [], keep = document.activeElement && box.contains(document.activeElement) ? document.activeElement._it : null;
    const n = home ? HOME_MAX : 99;
    found.use.slice(0, n).forEach((r, i) => kids.push(row(r, i)));
    if (found.use.length > n) kids.push(h('p', 'fp-n', 'ほかに' + (found.use.length - n) + '種類。倉庫の「医薬品」「食料」から選べる'));
    for (const t of found.lack.slice(0, 3)) { const p = h('p', 'bd-lack'); p.innerHTML = '<span>' + tx(t) + '</span>'; kids.push(p); }
    if (found.rest.length) { kids.push(h('h4', '', found.use.length ? 'ほかに持っている物' : '持っている薬と食料')); for (const r of found.rest) kids.push(row(r, 1, true)); }
    if (home && rep.worst !== 'ok') { const p = h('p', 'fp-n'); p.innerHTML = tx('出撃しなければ、約' + rep.minutes + '分で自然に治る。ナギの手当てなら、すぐに治る'); kids.push(p); }
    if (!kids.length) { const p = h('p', 'fp-n'); p.innerHTML = tx(home ? 'このまま出撃できる' : '薬も食料も持っていない'); kids.push(p); }
    box.replaceChildren(...kids);
    if (keep) { const b = [...box.children].find((e) => e._it === keep) || box.querySelector('button'); if (b) b.focus(); }
  }
  function drawUse() {
    const now = home ? null : a.heal;
    if (now !== busy) {
      busy = now; foot.hidden = !now; el.classList.toggle('using', !!now);
      if (now) fn.textContent = def(now.it).name + (def(now.it).type === 'food' ? 'を口にしている' : 'を使っている');
      for (const b of box.querySelectorAll('.bh')) b.setAttribute('aria-disabled', String(!!now));
      if (!now) drawHelp(true);
    }
    if (now) { const p = Math.round(Math.min(1, now.t / now.total) * 60); if (foot._p !== p) { foot._p = p; fb.style.transform = 'scaleX(' + p / 60 + ')'; } set(ft, Math.max(0, now.total - now.t).toFixed(1) + '秒'); }
  }
  const draw = (force) => { a = selfOf(s); if (!a) return; drawBody(); drawUse(); if (!busy) drawHelp(force); };
  return {
    kind: 'body', title: '体の状態', extra, el, foot,
    shown: () => draw(true),
    refresh: () => draw(true),
    update(dt) { if (busy && a) drawUse(); if ((wait += dt) >= REFRESH) { wait = 0; draw(false); } },
    act(k, b) {
      if (k === 'use' && b._it) s.use(b._it);
      if (k === 'stop' && a && a.heal) a.cancelHeal();
      draw(k === 'use' && home);
    },
  };
}
