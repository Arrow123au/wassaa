// FOGLINE — what worn things have to say beyond their own rows: the crew (組) a piece belongs to, with how many of its pieces are worn and the two
// bonuses, and the one お守り that works. HTML strings for the cards (invcard.js, itemui.js) and the kit on the 出撃 screen.
import { CREW, FIVE, THREE } from '../data/gearsets.js';
import { G } from '../core/state.js';
import { charmOf, crewsOn, def } from '../game/itemutil.js';
import { FX_NAMES, FX_SAY } from '../raid/body.js';
import { UNIT } from './itemfacts.js';
import { nm, tx } from './dialog.js';

const sign = (v) => (v > 0 ? '+' : '−') + Math.abs(v);
/** 「足音の静かさ +12%」 for every effect */
export const fxWords = (fx) => Object.entries(fx || {}).map(([k, v]) => (FX_NAMES[k] || k) + ' ' + sign(v) + (UNIT[k] || '%'));
/** What the player wears: in the raid what he has on, else the kit he is packing. */
export const wornNow = () => (G.raid && G.raid.player ? G.raid.player.inv : G.profile && G.profile.loadout) || null;
const pips = (n) => '<span class="crew-pips" aria-hidden="true">' + Array.from({ length: FIVE }, (_, i) => '<i class="' + (i < n ? 'on' : '') + (i + 1 === THREE || i + 1 === FIVE ? ' step' : '') + '"></i>').join('') + '</span>';
const step = (at, n, fx) => '<li class="' + (n >= at ? 'on' : '') + '"><b class="num">' + at + '点</b><span>' + fxWords(fx).map(tx).join('<br>') +
  Object.keys(fx).filter((k) => FX_SAY[k]).map((k) => '<small>' + tx(FX_SAY[k]) + '</small>').join('') + '</span></li>';

/** The crew of a piece of gear, '' for everything else. */
export function crewHTML(d, inv = wornNow()) {
  const c = CREW[d.crew];
  if (!c) return '';
  const n = crewsOn(inv)[c.id] || 0;
  return '<section class="crew-box" style="--c1:' + c.tint + ';--c2:' + c.tint2 + '"><header><b>' + nm(c.name) + '</b>' + pips(n) + '<span class="num" aria-label="着けている点数">' + n + '/' + FIVE + '</span></header>' +
    '<p>' + tx(c.who) + '</p><ul>' + step(THREE, n, c.three) + step(FIVE, n, c.five) + '</ul></section>';
}

/** Does this お守り work, and if not, why? { t (the tag), on, why } or null for other things. An item without an id of its own (u) stands for its kind. */
export function charmSay(it, inv = wornNow()) {
  if (def(it).type !== 'charm') return null;
  const best = charmOf(inv);
  if (best && (best === it || (!it.u && best.id === it.id))) return { t: '効いている', on: true };
  const lies = inv && [inv.pockets, inv.pouch].some((g) => g && g.items.some((e) => e.it === it));
  return { t: lies ? '休んでいる' : '', on: false, why: best ? '効くのはひとつだけ。今は「' + def(best).name + '」が効いている' : '' };
}

/** The effects as short signs that never break inside: green what helps, red what it costs */
const told = (fx) => fxWords(fx).map((t) => '<i class="' + (t.includes('−') ? 'dn' : 'up') + '">' + t + '</i>').join('');
/** The kit at a glance: the お守り at work and every crew of which two pieces or more are worn. '' when there is nothing to tell. pic(definition): its picture as HTML */
export function kitSigns(inv, pic) {
  const it = charmOf(inv), crews = Object.entries(crewsOn(inv)).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]), out = [];
  if (it) { const d = def(it); out.push('<div class="kit-sign charm"><span class="kit-pic">' + pic(d) + '</span><div><b><span>効いているお守り</span>' + nm(d.name) + '</b><small>' + (d.once ? '<i class="up">' + tx('倒れても1度だけ踏みとどまる') + '</i>' : '') + told(d.fx) + '</small></div></div>'); }
  for (const [id, n] of crews) {
    const c = CREW[id], at = n < THREE ? THREE : FIVE, next = n < FIVE ? '<i class="next">' + tx('あと' + (at - n) + '点で ' + fxWords(at === THREE ? c.three : c.five).join('、')) + '</i>' : '';
    out.push('<div class="kit-sign" style="--c1:' + c.tint + ';--c2:' + c.tint2 + '"><div><b>' + nm(c.name) + pips(n) + '</b><small>' + (n >= THREE ? told(c.three) : '') + (n >= FIVE ? told(c.five) : '') + next + '</small></div></div>');
  }
  return out.length ? '<div class="kit-signs">' + out.join('') + '</div>' : '';
}
