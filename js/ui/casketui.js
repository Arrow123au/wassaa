// A 封じ箱 is opened (js/game/casket.js): the box, the lid, and what was in it, one thing after the other. Everything is in the stash and saved before the
// first frame of this, so it only shows: a tap at any time shows the rest at once.
import { App } from '../core/app.js';
import { cueInfo, soundInfo } from '../core/audio.js';
import { fmt } from '../core/util.js';
import { RARITY_NAMES } from '../data/items.js';
import { BANDS, ODDS_NAME, oddsRows } from '../game/casket.js';
import { def } from '../game/itemutil.js';
import { nm, ph } from './dialog.js';
import { itemImg, sheet } from './kitui.js';

const STEP = 430, LID = 1180;      // ms from one thing to the next, and until the lid is up: with the seal that breaks in casket.open (css/slips.css shakes the box as long)
const known = (name) => !!(soundInfo(name) || cueInfo(name));
/** The rows of the odds: for the question before, and for whoever wants to compare afterwards */
export const oddsHTML = (d, band = -1) => '<dl class="ck-odds">' + oddsRows(d).map((r, i) => '<div class="' + (i === band ? 'on' : '') + '"><dt>' + r.name + '</dt><dd class="num">' + r.p + '%</dd><dd>' + ph(r.text.replace('の', 'の|')) + '</dd></div>').join('') + '</dl>';

/** Ask before it is opened. → whether he wants to */
export function askCasket(d) {
  return sheet('<div class="ck-ask"><span class="ck-pic">' + itemImg(d, false, '', 96) + '</span><h3 class="dlg-title">' + nm(d.name) + '</h3><p class="sl-say">' + ph('配分は「' + ODDS_NAME[d.casket.odds] + '」。|平均すると|箱の値段') + ' <b class="num">' + fmt(d.value) + '</b> CR' + ph(' と|ほぼ同じ') + '</p>' + oddsHTML(d) +
    '<p class="sl-say">' + ph('中身は倉庫に入り、|箱はなくなる') + '</p></div><div class="dlg-row"><button class="btn ghost" type="button" data-close>やめる</button><button class="btn primary" type="button" data-act="open">開ける</button></div>',
  { cls: 'ck-sheet', label: d.name, click: (b, s) => { if (b.dataset.act === 'open') s.close(true); } }).done;
}

/** r: what openCasket returned */
export function showCasket(r) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm'), { d, band, worth, list } = r;
  const rows = [...list].reverse().map(({ id, n }) => { const o = def(id); return '<li class="r' + o.rarity + '"><span class="ck-i">' + itemImg(o, false, '', 56) + '</span><span class="ck-n"><b>' + nm(o.name) + (n > 1 ? ' <i class="num">×' + n + '</i>' : '') + '</b><small>' + RARITY_NAMES[o.rarity] + '</small></span><span class="num ck-cr">' + fmt(o.value * (o.stack ? n : 1)) + '</span></li>'; });
  const s = sheet('<div class="ck-open b' + band + '"><div class="ck-stage"><i class="ck-ray"></i><span class="ck-pic">' + itemImg(d, false, '', 128) + '</span></div><h3 class="dlg-title">' + nm(d.name) + '</h3><ul class="ck-list">' + rows.join('') + '</ul>' +
    '<p class="ck-sum"><span class="tag">' + BANDS[band] + '</span><span>' + ph('中身の価値') + ' <b class="num">' + fmt(worth) + '</b> CR</span><small>' + ph('箱の値段 ' + fmt(d.value) + ' CR') + '</small></p></div>' +
    '<div class="dlg-row"><button class="btn primary" type="button" data-close>倉庫へ</button></div>', { cls: 'ck-sheet', label: d.name + 'の中身' });
  const box = s.root?.querySelector('.ck-open'), li = [...(box?.querySelectorAll('li') || [])], timers = [];
  if (!box) return s.done;
  const all = () => { for (const t of timers) clearTimeout(t); box.classList.add('up', 'end'); for (const e of li) e.classList.add('in'); };
  if (known('casket.open')) App.sfx('casket.open'); else App.sfx('key_turn');
  if (calm) { all(); return s.done; }
  timers.push(setTimeout(() => { box.classList.add('up'); if (!known('casket.open')) App.sfx('lock_break', { vol: .5 }); }, LID));
  li.forEach((e, i) => timers.push(setTimeout(() => { e.classList.add('in'); App.sfx(i === li.length - 1 && band > 1 ? 'ui.rare' : 'pickup', { kind: 'cloth' }); }, LID + 260 + STEP * i)));
  timers.push(setTimeout(() => box.classList.add('end'), LID + 260 + STEP * li.length));
  box.addEventListener('click', all);
  s.done.then(() => { for (const t of timers) clearTimeout(t); });
  return s.done;
}
