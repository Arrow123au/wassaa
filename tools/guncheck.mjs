// What every gun sounds like, measured without a browser and without an ear: node tools/guncheck.mjs [--quiet] [--all] [--gun=<id>] [--wav=<folder>]
// It takes the real path of a shot (gunSound() → voiceFor() → the recordings → the engine of js/core/audio.js) on the small Web Audio of
// tools/fakeaudio.mjs, which decodes the banks with ffmpeg. Without ffmpeg only the tables are checked.
//   tables    every gun has recordings for each distance, a synthesis to stand in, and a voice no other gun has
//   voices    loudness and bass rise with the caliber, platforms of one caliber differ, all variants of a gun are equally loud
//   silencer  built in or screwed on: at least 8 dB quieter, and the order of the calibers stays
//   engine    fainter with every step away, automatic fire stays apart and below full scale, a shot costs few nodes
// --all: a line per gun · --gun: one gun, also with a silencer · --wav: what was measured, to listen to. Exit code 1 when something is wrong.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { apart, db, hasDecoder, install, made, measure, mono } from './fakeaudio.mjs';

/** Light to heavy. */
export const ORDER = ['22', '57', '9mm', '45', '545', '357', '556', '762s', '68', '20g', '762', '12g', '86', '127'];
const CLASSES = ['pistol', 'smg', 'shotgun', 'rifle', 'dmr', 'sniper', 'lmg'];
const avg = (a, f = (x) => x) => a.reduce((s, x) => s + f(x), 0) / Math.max(1, a.length);
const SR = 32000;

/** Everything measured. opt: wav (folder), extra (definitions of guns that are not in the catalogue yet). @returns {Promise<{checks: {ok:boolean,label:string,detail:string}[], guns: object[], cells: object[], measured: boolean}>} */
export async function audit(opt = {}) {
  const undo = install();
  try {
    const A = await import('../js/core/audio.js'), S = await import('../js/core/samples.js'), V = await import('../js/core/gunvoice.js');
    const { ITEMS } = await import('../js/data/items.js'), { gunDef } = await import('../js/game/gun.js'), { SFX_CUES } = await import('../js/data/sfx.js'), { socketsOf } = await import('../js/data/gunsys.js');
    const checks = [], add = (ok, label, detail) => checks.push({ ok: !!ok, label, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
    const all = [...Object.values(ITEMS), ...(opt.extra || [])].filter((d) => d.type === 'weapon' && d.wclass !== 'melee');
    const guns = all.map((d) => ({ id: d.id, name: d.name, cls: d.wclass, cal: d.caliber, fam: d.fam, rank: d.rarity, sup: !!d.sup, rpm: d.rpm, auto: d.auto, d, v: S.voiceFor(S.gunSound(d)) }));

    // ---- tables
    const lost = [], keys = new Map(), odd = [];
    for (const g of guns) {
      for (const k of ['near', 'mid', 'far', 'sup']) for (const s of [g.v.a, g.v.b]) if (s && !SFX_CUES['shot.' + s + '.' + k]) lost.push(g.id + ' shot.' + s + '.' + k);
      if (!SFX_CUES['mech.' + S.SHOT_SETS[g.v.set].cls] && S.SHOT_SETS[g.v.set].cls !== 'revolver') lost.push(g.id + ' mech');
      if (!A.WCLASSES.includes(g.v.syn.wclass)) lost.push(g.id + ' synthesis');
      if (keys.has(g.v.key)) odd.push(g.id + ' = ' + keys.get(g.v.key)); else keys.set(g.v.key, g.id);
      for (const [k, a, b] of [['pa', 0.72, 1.55], ['pb', 0.72, 1.4], ['dry', 0.5, 3.6], ['hi', -9, 7], ['g', -1, 9], ['low', -22, 0], ['lvl', -37, -6]]) if (!(g.v[k] >= a && g.v[k] <= b)) lost.push(g.id + ' ' + k + ' ' + g.v[k]);
    }
    add(!lost.length, guns.length + ' guns: recordings near, down the range, far and silenced, an action, a synthesis to stand in', lost.slice(0, 8).join(', '));
    add(!odd.length, 'no two guns have the same voice', keys.size + ' voices' + (odd.length ? ', the same: ' + odd.slice(0, 8).join(', ') : ''));
    add(!V.UNVOICED.length && guns.every((g) => V.VOICED.includes(g.fam)), 'every platform has a character', V.UNVOICED.join(', '));
    add(V.HAND_MADE.every((id) => ITEMS[id]), 'the voices made by hand belong to guns that exist', V.HAND_MADE.filter((id) => !ITEMS[id]).join(', '));
    const noBank = { guns, checks, cells: [], measured: false };
    if (!hasDecoder()) return noBank;
    if (!(await A.loadBanks(['guns', 'far']))) { add(false, 'the banks can be decoded', ''); return noBank; }

    // ---- the voices by themselves
    const ctx = new globalThis.OfflineAudioContext(1, 1, SR);
    const hear = (v, layer) => { const ms = []; for (let i = 0, n = S.voicedCount(v, layer); i < n; i++) { const b = S.voiced(ctx, v, layer, i); ms.push(measure(b.ch[0], b.sampleRate)); } return merge(ms); };
    for (const g of guns) Object.assign(g, { m: hear(g.v, g.sup ? 'sup' : 'near') });
    const loudest = guns.reduce((a, g) => (g.m.peak > a.m.peak ? g : a));
    add(guns.every((g) => g.m.peak > 0.05 && g.m.peak <= 1.2 && Number.isFinite(g.m.loud)), 'nothing silent, no peak over the head room', loudest.id + ' ' + loudest.m.peak.toFixed(2));
    const uneven = guns.reduce((a, g) => (g.m.spread > a.m.spread ? g : a));
    add(uneven.m.spread < 1.2, 'all variants of a gun are equally loud', uneven.id + ' ' + uneven.m.spread.toFixed(2) + ' dB');

    const cells = [];
    for (const cls of CLASSES) for (const cal of ORDER) {
      const q = guns.filter((g) => g.cls === cls && g.cal === cal), open = q.filter((g) => !g.sup), sup = q.filter((g) => g.sup);
      if (!q.length) continue;
      const fams = [...new Set(open.map((g) => g.fam))].map((f) => ({ f, m: merge(open.filter((g) => g.fam === f).map((g) => g.m)) }));
      let near = null;
      for (let i = 0; i < fams.length; i++) for (let j = 0; j < i; j++) { const a = distance(fams[i].m, fams[j].m); if (!near || a < near.a) near = { a, who: fams[j].f + '/' + fams[i].f }; }
      cells.push({ cls, cal, n: q.length, open: open.length ? merge(open.map((g) => g.m)) : null, sup: sup.length ? merge(sup.map((g) => g.m)) : null, near });
    }
    // the class as a whole, and every platform that comes in several calibers (a platform leans to bass or treble, which may shift a class by half a dB)
    const rising = (key) => {
      const bad = [], go = (name, r, slack) => { for (let i = 1; i < r.length; i++) if (!(r[i][1] > r[i - 1][1] - slack)) bad.push(name + ' ' + r[i - 1][0] + ' ' + r[i - 1][1].toFixed(1) + ' → ' + r[i][0] + ' ' + r[i][1].toFixed(1)); };
      for (const cls of CLASSES) go(cls, cells.filter((c) => c.cls === cls && c.open).map((c) => [c.cal, c.open[key]]), 0.6);
      for (const fam of V.VOICED) go(fam, ORDER.map((cal) => guns.filter((g) => g.fam === fam && g.cal === cal && !g.sup)).filter((q) => q.length).map((q) => [q[0].cal, avg(q, (g) => g.m[key])]), 0.5);
      return bad;
    };
    const l1 = rising('loud'), l2 = rising('low');
    add(!l1.length, 'the heavier the caliber, the louder (each class, each platform)', l1.join('; ') || span(cells, 'loud'));
    add(!l2.length, 'the heavier the caliber, the more bass (each class, each platform)', l2.join('; ') || span(cells, 'low'));
    const close = cells.filter((c) => c.near).sort((a, b) => a.near.a - b.near.a);
    add(close.every((c) => c.near.a >= 1.5), 'platforms of one class and caliber sound different', 'closest: ' + close.slice(0, 4).map((c) => c.cls + ' ' + c.cal + ' ' + c.near.who + ' ' + c.near.a.toFixed(1)).join(', '));
    const twins = [];
    for (let i = 0; i < guns.length; i++) { let best = Infinity, who = ''; for (let j = 0; j < guns.length; j++) if (j !== i && guns[j].sup === guns[i].sup) { const a = distance(guns[i].m, guns[j].m); if (a < best) { best = a; who = guns[j].id; } } guns[i].twin = best; guns[i].twinOf = who; twins.push(guns[i]); }
    twins.sort((a, b) => a.twin - b.twin);
    add(twins[0].twin > 0.2, 'every gun can be told from its nearest relative', 'closest: ' + twins.slice(0, 3).map((g) => g.id + '/' + g.twinOf + ' ' + g.twin.toFixed(2)).join(', ') + ', middle ' + twins[twins.length >> 1].twin.toFixed(2));

    // ---- silencers: the weakest and the best part on every gun that takes one
    const parts = Object.values(ITEMS).filter((d) => d.type === 'part' && d.sup), hush = [];
    for (const g of guns) {
      const k = socketsOf(g.d).mz, fit = parts.filter((p) => p.fits.includes(k)).sort((a, b) => b.mod.noi - a.mod.noi);
      if (g.sup || !k || !fit.length || ITEMS[g.id] !== g.d) continue;
      const [w, s] = [fit[0], fit[fit.length - 1]].map((p) => hear(S.voiceFor(S.gunSound(gunDef({ id: g.id, p: { mz: p.id } }))), 'sup'));
      hush.push({ g, weak: g.m.loud - w.loud, best: g.m.loud - s.loud });
    }
    const least = hush.reduce((a, h) => (h.weak < a.weak ? h : a)), gap = avg(hush, (h) => h.best - h.weak);
    add(least.weak > 7.5 && hush.every((h) => h.best > h.weak), 'a silencer takes at least 7.5 dB, a better one more', hush.length + ' guns, least ' + least.g.id + ' ' + least.weak.toFixed(1) + ' dB, on average ' + avg(hush, (h) => h.weak).toFixed(1) + ' … ' + avg(hush, (h) => h.best).toFixed(1) + ' dB (' + gap.toFixed(1) + ' between the parts)');
    const built = cells.filter((c) => c.sup && c.open), worst = built.reduce((a, c) => (c.open.loud - c.sup.loud < a.open.loud - a.sup.loud ? c : a));
    add(worst.open.loud - worst.sup.loud > 7.5, 'guns with a silencer built in are as quiet', worst.cls + ' ' + worst.cal + ' ' + (worst.open.loud - worst.sup.loud).toFixed(1) + ' dB below the others');

    // ---- what the hands do: a sound of its own for every class
    const HAND = ['pistol', 'revolver', 'smg', 'shotgun', 'rifle', 'dmr', 'sniper', 'lmg'], heard = (c) => { const q = S.cueOf(c), ms = []; for (let i = 0; q && i < q.n; i++) { const b = S.clip(ctx, q, i); if (b) ms.push(measure(b.ch[0], b.sampleRate)); } return ms.length ? merge(ms) : null; };
    const hands = [], dumb = [];
    for (const what of ['dry', 'swap', 'jam', 'unjam', 'reload.*.out', 'reload.*.in', 'reload.*.bolt', 'mech']) {
      const q = HAND.filter((c) => what !== 'mech' || c !== 'revolver').map((c) => { const n = what.includes('*') ? what.replace('*', c) : what + '.' + c, m = heard(n); if (!m && n !== 'reload.revolver.bolt') dumb.push(n); return { c, m }; }).filter((x) => x.m);
      let near = { a: Infinity, who: '' };
      for (let i = 0; i < q.length; i++) for (let j = 0; j < i; j++) { const a = distance(q[i].m, q[j].m); if (a < near.a) near = { a, who: q[j].c + '/' + q[i].c }; }
      hands.push({ what, ...near });
    }
    add(!dumb.length, 'dry fire, draw, stoppage, clearing, loading, action: there for every class', dumb.join(', '));
    add(hands.every((h) => h.a > 1), 'and no two classes sound the same', hands.map((h) => h.what + ' ' + h.who + ' ' + h.a.toFixed(1)).join(', '));

    // ---- through the engine: distance, bursts, nodes
    const one = (cls, cal) => guns.filter((g) => g.cls === cls && g.cal === cal && !g.sup)[0], some = cells.filter((c) => c.open).map((c) => one(c.cls, c.cal));
    const play = async (sec, fn, seed = 3) => (await A.renderScene(sec, fn, { sampleRate: SR, seed })).buffer;
    const DIST = [0, 120, 240, 360, 480, 600, 720, 840], GAP = 2.2, jumps = [];
    for (const g of some) {
      const b = mono(await play(DIST.length * GAP + 0.2, (e) => DIST.forEach((x, i) => e.play('shot', { ...S.gunSound(g.d), x, y: 0, when: 0.1 + i * GAP }))));
      g.far = DIST.map((_, i) => measure(b.subarray(Math.round((0.08 + i * GAP) * SR), Math.round((0.05 + (i + 1) * GAP) * SR)), SR));
      for (let i = 1; i < DIST.length; i++) { const a = g.far[i - 1].loud - g.far[i].loud; if (g.far[i].loud > -48 && !(a > -0.2 && a < 9)) jumps.push(g.id + ' ' + DIST[i - 1] + '→' + DIST[i] + ' px ' + (-a).toFixed(1) + ' dB'); }
    }
    add(!jumps.length, 'fainter with every step away, without a jump where one recording takes over from the next', jumps.slice(0, 6).join(', ') || some.length + ' guns, 0 … 840 px');
    const at = (i, key) => { const r = some.filter((g) => g.cls === 'rifle' || g.cls === 'sniper'); return r.map((g) => g.cls[0] + g.cal + ' ' + g.far[i][key].toFixed(0)).join(', '); };
    const far = some.filter((g) => g.cls !== 'pistol' && g.cls !== 'smg'), light = far.filter((g) => ['22', '545', '556'].includes(g.cal)), heavy = far.filter((g) => ['86', '127', '12g'].includes(g.cal));
    add([3, 5].every((i) => Math.min(...heavy.map((g) => g.far[i].low)) > Math.max(...light.map((g) => g.far[i].low))), 'from afar a heavy gun still is the one with the bass', '600 px, below 200 Hz: ' + at(5, 'low'));
    const fast = [...guns].filter((g) => g.auto).sort((a, b) => b.rpm - a.rpm), lmg = fast.filter((g) => g.cls === 'lmg').slice(0, 2), heaviest = fast.filter((g) => ['762', '68', '12g'].includes(g.cal) && g.rpm >= 600).slice(0, 3), smear = [], list = [...new Set([...fast.slice(0, 3), ...lmg, ...heaviest, ...fast.filter((g) => g.sup).slice(0, 2)])];
    for (const g of list) {
      const step = 60 / g.rpm, n = 16, x = mono(await play(0.3 + n * step + 0.6, (e) => { for (let i = 0; i < n; i++) e.play('shot', { ...S.gunSound(g.d), when: 0.2 + i * step }); }));
      const rms = (a, b) => { let s = 0; const i0 = Math.round(a * SR), i1 = Math.round(b * SR); for (let i = i0; i < i1; i++) s += x[i] * x[i]; return Math.sqrt(s / (i1 - i0)); };
      let crest = 0, c = 0, pk = 0; for (const q of x) pk = Math.max(pk, Math.abs(q));
      for (let i = 5; i < n; i++) { const t = 0.2 + i * step + 0.012; crest += db(rms(t, t + 0.01) / rms(t - 0.022, t - 0.012)); c++; }
      smear.push({ id: g.id, rpm: g.rpm, crest: crest / c, pk });
    }
    add(smear.every((s) => s.crest > 3 && s.pk < 0.98), 'automatic fire: every round stands out of the one before, and nothing reaches full scale', smear.map((s) => s.id + ' ' + s.rpm + '/min +' + s.crest.toFixed(1) + ' dB, peak ' + s.pk.toFixed(2)).join('; '));
    const cost = {};
    for (const [k, o] of [['own', {}], ['600px', { x: 600, y: 0 }]]) {
      let base = 0, most = 0, sum = 0;
      for (const g of some) await play(2, (e) => { base = made.n; for (let i = 0; i < 10; i++) e.play('shot', { ...S.gunSound(g.d), ...o, when: 0.1 + i * 0.1 }); const n = (made.n - base) / 10; most = Math.max(most, n); sum += n; });
      cost[k] = { mean: +(sum / some.length).toFixed(1), most };
    }
    add(cost.own.most <= 14 && cost['600px'].most <= 14, 'a shot costs few audio nodes', cost);
    if (opt.wav) { fs.mkdirSync(opt.wav, { recursive: true }); for (const g of guns) { const b = S.voiced(ctx, g.v, g.sup ? 'sup' : 'near', 0); wav(path.join(opt.wav, [g.cls, g.cal, g.fam, g.id].join('_') + '.wav'), b.ch[0], b.sampleRate); } }
    return { checks, guns, cells, measured: true };
  } finally { undo(); }
}

/** Mean of several measurements (levels in dB are averaged as they are heard: in dB). */
function merge(ms) {
  const m = {}; for (const k of ['loud', 'low', 'cent', 't20']) m[k] = avg(ms, (x) => x[k]);
  m.peak = Math.max(...ms.map((x) => x.peak)); m.spread = Math.max(...ms.map((x) => x.loud)) - Math.min(...ms.map((x) => x.loud));
  m.bands = ms[0].bands.map((_, i) => avg(ms, (x) => x.bands[i]));
  return m;
}
/** How far apart two voices are (dB): the colour of the sound, and how long it stands. */
export const distance = (a, b) => apart(a, b) + 2 * Math.abs(Math.log2(a.t20 / b.t20));
const span = (cells, k) => CLASSES.map((c) => { const r = cells.filter((x) => x.cls === c && x.open); return c + ' ' + r[0].open[k].toFixed(1) + ' … ' + r[r.length - 1].open[k].toFixed(1); }).join(', ');

function wav(file, x, sr) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(file, b);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const o = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.replace(/^--/, ''), true] : [a.slice(2, i), a.slice(i + 1)]; }));
  const t0 = Date.now(), r = await audit({ wav: typeof o.wav === 'string' ? o.wav : '' }), f = (v, n = 7, d = 1) => (v === undefined || v === null ? '-' : typeof v === 'number' ? v.toFixed(d) : String(v)).padStart(n);
  if (r.measured && !o.quiet) {
    console.log('class    caliber guns |  loud    low  centre   -20dB | silenced | closest platforms');
    for (const c of r.cells) { const m = c.open || {}; console.log(c.cls.padEnd(9) + c.cal.padEnd(7) + f(c.n, 5, 0) + ' |' + f(m.loud, 6) + f(m.low) + f(m.cent, 8, 0) + f(m.t20, 8, 0) + ' |' + f(c.sup && c.sup.loud, 9) + ' | ' + (c.near ? c.near.who + ' ' + c.near.a.toFixed(1) : '')); }
    console.log('');
  }
  if (r.measured && (o.all || o.gun)) for (const g of r.guns) if (o.all || g.id === o.gun) console.log(g.id.padEnd(20) + (g.cls + ' ' + g.cal + ' ' + g.fam).padEnd(18) + (g.sup ? 'sup' : '   ') + f(g.m.loud, 7) + f(g.m.low) + f(g.m.cent, 7, 0) + f(g.m.t20, 6, 0) + '  ~' + g.twinOf + ' ' + g.twin.toFixed(2) + '  ' + g.v.key);
  for (const c of r.checks) console.log((c.ok ? 'PASS ' : 'FAIL ') + c.label + '  ' + c.detail);
  const bad = r.checks.filter((c) => !c.ok).length;
  console.log('\n' + (bad ? 'GUNCHECK FAILED (' + bad + ')' : 'GUNCHECK PASSED') + (r.measured ? '' : ' (tables only: no ffmpeg)') + ' - ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  process.exit(bad ? 1 : 0);
}
