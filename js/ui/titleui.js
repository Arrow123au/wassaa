// The title: the key art with what lives in it. The picture stands still; over it the lamp of the lighthouse goes round, fog drifts,
// rain falls and the flare lights what is near it. All of that is one small canvas, two little pictures made once out of the art
// itself (what the flare lights, and what that looks like without it) and three numbers a frame for the compositor: no filter, no blur.
//   Title.build(root, html)   html: { band, word, cloud, turn }     Title.frame(dt)   once a frame while it is on the screen
//   Title.go()                → Promise: the flare flashes, the picture goes dark
import { G } from '../core/state.js';
import { esc } from '../core/util.js';
import { lay } from '../core/scale.js';
import { VERSION } from '../config.js';

const WIDE = 'assets/title/key-wide.webp', TALL = 'assets/title/key-tall.webp';
// Where things lie in the two pictures, as shares of their width and height; keep: what of it stays in view when the window has another shape.
const ART = {
  wide: { lamp: [0.3147, 0.436], flare: [0.851, 0.139], smoke: [0.62, -0.5], keepX: 0.86, keepY: 0.2, fog: [[0.47, 0.17, 7, 0.42], [0.58, 0.3, -12, 0.4], [0.84, 0.3, 21, 0.44]] },
  tall: { lamp: [0.848, 0.22], flare: [0.312, 0.416], smoke: [-0.62, -0.62], keepX: 0.5, keepY: 0.42, fog: [[0.27, 0.16, 6, 0.3], [0.44, 0.18, -10, 0.34], [0.84, 0.2, 18, 0.42]] },
};
const TURN = 9.5;            // s: once round for the lamp
const RAIN = 70, EMBERS = 26, PUFFS = 7;
const GO_MS = 820;

let S = null;                // what is on the screen: { root, el, scene, art, fx, g, lit, unlit, … }
const quiet = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Its own dice: the picture is the same at every start, and nobody else's draws change with it. */
function dice(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ------------------------------------------------------------------ the little pictures
/** Fog that meets itself at the sides: four sizes of soft noise, thinner at the top and the bottom. */
function fogTile() {
  const w = 384, h = 96, c = sheet(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, rnd = dice(7919), oct = [];
  for (const [nx, ny, a] of [[4, 2, 0.5], [8, 4, 0.27], [18, 8, 0.15], [40, 18, 0.08]]) oct.push({ nx, ny, a, v: Float32Array.from({ length: nx * (ny + 1) }, rnd) });
  const ease = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    for (const { nx, ny, a, v } of oct) {
      const fx = (x / w) * nx, fy = (y / h) * ny, ix = fx | 0, iy = fy | 0, u = ease(fx - ix), k = ease(fy - iy), i1 = (ix + 1) % nx;
      const t = v[iy * nx + ix] * (1 - u) + v[iy * nx + i1] * u, b = v[(iy + 1) * nx + ix] * (1 - u) + v[(iy + 1) * nx + i1] * u;
      n += a * (t * (1 - k) + b * k);
    }
    const e = Math.sin((Math.PI * (y + 0.5)) / h), i = (y * w + x) * 4;
    d[i] = 176; d[i + 1] = 196; d[i + 2] = 206; d[i + 3] = 255 * clamp((n - 0.36) * 2.3, 0, 1) * e * e;
  }
  g.putImageData(im, 0, 0);
  return c;
}
function glow(r, g, b, mid = 0.28) {
  const c = sheet(128, 128), q = c.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64), rgb = 'rgba(' + [r, g, b];
  gr.addColorStop(0, rgb + ',1)'); gr.addColorStop(mid, rgb + ',.36)'); gr.addColorStop(0.62, rgb + ',.09)'); gr.addColorStop(1, rgb + ',0)');
  q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
  return c;
}
/** The light of the lamp from its source to the right: brightest in the middle, gone at the end. */
export function ray() {
  const w = 256, h = 64, c = sheet(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (x + 1) / w, half = 0.06 + k * 0.94, off = Math.abs((y + 0.5) / h * 2 - 1) / half, i = (y * w + x) * 4;
    d[i] = 255; d[i + 1] = 226; d[i + 2] = 172; d[i + 3] = off >= 1 ? 0 : 255 * Math.pow(1 - off * off, 1.6) * Math.pow(1 - k, 1.15) * (0.55 + 0.45 * (1 - k));
  }
  g.putImageData(im, 0, 0);
  return c;
}
/** Out of the art: `lit` adds to the red light, `unlit` takes it away (before the flare burns). Small, for light has no edges. */
function light() {
  const { art } = S, up = art.naturalHeight > art.naturalWidth, w = up ? 270 : 480, h = up ? 480 : 270, src = sheet(w, h), g = src.getContext('2d', { willReadFrequently: true });
  g.drawImage(art, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data, no = g.createImageData(w, h), q = no.data, [fu, fv] = (up ? ART.tall : ART.wide).flare;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], e = d[i + 1], b = d[i + 2], red = r - Math.max(e, b) * 1.12, a = clamp(red / 90, 0, 1);
    // the burning end itself is white: about it lies the night
    const x = (i >> 2) % w, far = Math.hypot(x - fu * w, ((i >> 2) - x) / w - fv * h) / w, core = clamp(1.5 - far / 0.045, 0, 1), n = clamp(red / 26 + 0.1, 0, 1) * (1 - core), dark = Math.min(e, 46);
    q[i] = 7 + dark * 0.16 * n; q[i + 1] = 13 + dark * 0.26 * n; q[i + 2] = 20 + dark * 0.36 * n; q[i + 3] = 255 * Math.max(0.52, 0.96 * clamp(red / 22, 0, 1), core);
    d[i] = 255; d[i + 1] = clamp(56 + e * 0.75, 0, 210); d[i + 2] = clamp(34 + b * 0.5, 0, 170); d[i + 3] = 150 * a;
  }
  for (const [c, data] of [[S.lit, im], [S.unlit, no]]) { c.width = w; c.height = h; c.getContext('2d').putImageData(data, 0, 0); }
}

// ------------------------------------------------------------------ the page
/** 「製品版 2.0」; a version that says itself what it is stays as it is. */
export const versionLine = (v = VERSION) => (/^\d/.test(v) ? '製品版 ' + v : v);
const letters = (w) => [...w].map((c, i) => '<i style="--i:' + i + '">' + c + '</i>').join('');
/** The name as it is drawn: letters that stand in the fog, and the line that the fog makes (css/title.css; --wait: when it begins). */
export const nameHTML = (tag = 'b', wait = 0) => '<' + tag + ' class="ti-name" role="' + (tag === 'h1' ? 'heading" aria-level="1' : 'img') + '" aria-label="FOGLINE" style="--wait:' + wait + 's"><span class="ti-up" aria-hidden="true">' + letters('FOGLINE') +
  '</span><span class="ti-down" aria-hidden="true">' + letters('FOGLINE') + '</span><b class="ti-line" aria-hidden="true"></b></' + tag + '>';

function build(root, { band, word, cloud, turn }) {
  root.innerHTML = '<div class="ti">' +
    '<div class="ti-scene"><picture><source media="(max-aspect-ratio: 4/5)" srcset="' + TALL + '">' +
      '<img class="ti-art" src="' + WIDE + '" fetchpriority="high" alt="" decoding="async" draggable="false"></picture>' +
      '<canvas class="ti-unlit" width="1" height="1" aria-hidden="true"></canvas><canvas class="ti-lit" width="1" height="1" aria-hidden="true"></canvas></div>' +
    '<canvas class="ti-fx" width="1" height="1" aria-hidden="true"></canvas><div class="ti-shade"></div><div class="ti-flash" aria-hidden="true"></div>' +
    '<div class="ti-ui">' +
      '<div class="ti-logo">' + band +
        nameHTML('h1', 0.72) +
        '<div class="ti-kana">フォグライン<span class="ti-chapter">霧が晴れる日</span></div>' +
        '<p class="ti-tag">霧の港から、生きて持ち帰れ。</p></div>' +
      '<button class="ti-start" type="button"><span class="ti-start-tx">' + word + '</span></button>' +
      '<div class="ti-foot"><span class="cloud ti-cloud" data-cloud>' + cloud + '<span class="cloud-tx"></span></span>' +
      '<span class="ti-rot">' + turn + '横画面でのプレイを推奨</span><span class="ti-ver num">' + esc(versionLine()) + '</span></div>' +
    '</div><div class="ti-out" aria-hidden="true"></div></div>';
  const q = (s) => root.querySelector(s), rnd = dice(4243);
  S = {
    root, el: q('.ti'), scene: q('.ti-scene'), art: q('.ti-art'), lit: q('.ti-lit'), unlit: q('.ti-unlit'), fx: q('.ti-fx'), flash: q('.ti-flash'),
    g: q('.ti-fx').getContext('2d'), rnd, t: 0, born: -1, went: -1, W: 0, H: 0, k: 1, low: 0, slow: 0, ready: false, mx: 0, my: 0, ax: 0, ay: 0, seenLit: -1,
    fog: null, rain: null, ember: null, puff: null, stats: { n: 0, ms: 0, last: 0, worst: 0 },
  };
  S.rain = Array.from({ length: RAIN }, () => ({ x: rnd() * 1.2, y: rnd(), v: 1.15 + rnd() * 0.8, l: 0.02 + rnd() * 0.03, far: rnd() < 0.55 }));
  S.ember = Array.from({ length: EMBERS }, () => ({ a: 1, life: 0.2 + rnd() * 1.6 }));
  S.puff = Array.from({ length: PUFFS }, (_, i) => ({ a: i / PUFFS, s: rnd() }));
  // on a slow line he has been looking at this picture already (js/boot-guard.js): it stays under the scene until that is there, and nothing goes black
  const before = document.querySelector('.boot-art');
  if (before) { before.style.animation = 'none'; S.el.prepend(before); S.before = before; }
  try { new ResizeObserver(() => { layout(); still(); }).observe(S.el); } catch (e) { addEventListener('resize', layout); }
  // a mouse moves the picture a little against the fog; a finger does not stay on the glass
  root.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || !S.W) return; S.mx = clamp(lay(e.clientX) / S.W * 2 - 1, -1, 1); S.my = clamp(lay(e.clientY) / S.H * 2 - 1, -1, 1); }, { passive: true });
  const { art } = S, come = () => { if (art.naturalWidth && !S.ready) shown(); };
  art.addEventListener('load', () => { if (S.ready) { safely(light); layout(); still(); } });     // the phone was turned: the other picture
  Promise.resolve(art.decode ? art.decode() : null).then(come, () => { if (art.complete) come(); else art.addEventListener('load', come, { once: true }); });
  layout();
}
const safely = (fn) => { try { fn(); } catch (e) { console.error('[title]', e); } };

/** The art is there: out of the dark comes the harbour, then somebody lights a flare. */
function shown() {
  S.ready = true;
  safely(() => { S.fog = fogTile(); S.ray = ray(); S.red = glow(255, 70, 44); S.hot = glow(255, 214, 178, 0.16); S.warm = glow(255, 226, 170, 0.12); });
  safely(light);
  layout();
  const calm = quiet();
  S.el.classList.toggle('calm', calm);
  S.el.classList.add('on');
  setTimeout(() => S.before?.remove(), calm ? 0 : 1300);
  if (calm) { S.el.classList.add('lit'); still(); return; }
  setTimeout(() => S.el.classList.add('lit'), 850);
}

/** The place of the picture: it covers the window, and what has to be seen of it stays in view. */
function layout() {
  const W = S.el.offsetWidth, H = S.el.offsetHeight, iw = S.art.naturalWidth || (W / H <= 0.8 ? 960 : 1600), ih = S.art.naturalHeight || (W / H <= 0.8 ? 1707 : 900);
  if (!W || !H) return;
  const A = S.A = ih > iw ? ART.tall : ART.wide, s = Math.max(W / iw, H / ih), w = S.w = iw * s, h = S.h = ih * s;
  S.W = W; S.H = H; S.X = (W - w) * A.keepX; S.Y = (H - h) * A.keepY;
  S.scene.style.cssText = 'width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;left:' + S.X.toFixed(1) + 'px;top:' + S.Y.toFixed(1) + 'px';
  S.k = Math.min(1, (S.low ? 520 : 900) / Math.max(W, H));
  const cw = Math.max(1, Math.round(W * S.k)), ch = Math.max(1, Math.round(H * S.k));
  if (S.fx.width !== cw || S.fx.height !== ch) { S.fx.width = cw; S.fx.height = ch; }
  pose(0);
  S.flash.style.left = at(A.flare)[0] + 'px'; S.flash.style.top = at(A.flare)[1] + 'px';
}

/** Where a point of the picture is on the screen now. */
const at = ([u, v]) => [S.X + S.ox + (u * S.w - S.ox) * S.z + S.dx, S.Y + S.oy + (v * S.h - S.oy) * S.z + S.dy];

/** The camera: it goes slowly in on the flare, and follows the mouse a little. Never so far that an edge shows. */
function pose(dt) {
  const { A, W, H, w, h } = S, t = S.born < 0 ? 0 : S.t - S.born, go = S.went < 0 ? 0 : clamp((S.t - S.went) / (GO_MS / 1000), 0, 1);
  const k = 1 - Math.exp(-dt * 3);
  S.ax += (S.mx - S.ax) * k; S.ay += (S.my - S.ay) * k;
  S.z = 1.02 + 0.05 * (1 - Math.exp(-t / 11)) + 0.005 * Math.sin(t * 0.23) + go * go * 0.16;
  S.ox = A.flare[0] * w; S.oy = (A.flare[1] * 0.45 + 0.28) * h;
  const l = S.X + S.ox * (1 - S.z), r = l + w * S.z, o = S.Y + S.oy * (1 - S.z), u = o + h * S.z;
  S.dx = clamp(-S.ax * W * 0.008 + Math.sin(t * 0.17) * W * 0.003, W - r, -l);
  S.dy = clamp(-S.ay * H * 0.006, H - u, -o);
  S.scene.style.transformOrigin = S.ox.toFixed(1) + 'px ' + S.oy.toFixed(1) + 'px';
  S.scene.style.transform = 'translate3d(' + S.dx.toFixed(2) + 'px,' + S.dy.toFixed(2) + 'px,0) scale(' + S.z.toFixed(5) + ')';
}

/** How bright the flare burns, about 1: it flutters, and now and then it chokes. */
const burn = (t) => 1 + 0.16 * Math.sin(t * 13.1) * Math.sin(t * 5.3 + 1) + 0.1 * Math.sin(t * 27.7 + Math.sin(t * 3.1) * 2) - 0.3 * Math.pow(Math.max(0, Math.sin(t * 0.9) * Math.sin(t * 2.3)), 8);

function draw(dt) {
  const { g, A, k, W, H, w, t, low } = S, r0 = (x) => x * k, fire = S.el.classList.contains('lit') ? burn(t) + (S.went < 0 ? 0 : 0.8) : 0;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, S.fx.width, S.fx.height);
  if (!S.fog) return;
  // the lamp: two beams, opposite each other, seen from the side; one that points at us is short and dazzles
  const [lx, ly] = at(A.lamp), turn = (t / TURN) * Math.PI * 2;
  for (const a of [turn, turn + Math.PI]) {
    const c = Math.cos(a), s = Math.sin(a), len = w * 0.5 * Math.abs(c), high = w * (0.075 + 0.05 * Math.max(0, s));
    if (len < 4) continue;
    g.setTransform(Math.sign(c), 0, 0, 1, r0(lx), r0(ly));
    g.rotate(0.05 + 0.03 * s);
    g.globalAlpha = (s > 0 ? 0.92 : 0.5) * Math.pow(Math.abs(c), 0.35);
    g.drawImage(S.ray, 0, -r0(high) / 2, r0(len), r0(high));
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  const eye = Math.pow(Math.abs(Math.sin(turn)), 26), lamp = w * (0.03 + 0.09 * eye);
  g.globalAlpha = 0.55 + 0.45 * eye;
  g.drawImage(S.warm, r0(lx - lamp), r0(ly - lamp), r0(lamp * 2), r0(lamp * 2));
  // the fog, and the red in it
  const wide = Math.max(W * 1.25, H * 0.9);
  for (let i = 0; i < A.fog.length; i++) {
    if (low > 1 && i === 1) continue;
    const [v, hh, speed, a] = A.fog[i], y = at([0, v])[1], high = S.h * hh;
    let x = ((t * speed + S.ax * -6 * (i + 1) + i * 260) % wide + wide) % wide - wide;
    g.globalAlpha = a * (0.9 + 0.1 * Math.sin(t * 0.3 + i * 2));
    for (; x < W; x += wide) g.drawImage(S.fog, r0(x), r0(y), r0(wide) + 1, r0(high));
  }
  const [fx, fy] = at(A.flare);
  if (fire > 0) {
    const big = w * 0.36 * (0.9 + 0.12 * fire), core = w * 0.05 * (0.7 + 0.5 * fire);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = Math.min(1, 0.62 * fire);
    g.drawImage(S.red, r0(fx - big), r0(fy - big), r0(big * 2), r0(big * 2));
    g.globalCompositeOperation = 'lighter';
    for (const p of S.puff) {
      p.a += dt / 5.2; if (p.a >= 1) { p.a -= 1; p.s = S.rnd(); }
      const q = p.a, rr = w * (0.014 + 0.085 * q), d = w * 0.21 * q;
      g.globalAlpha = 0.17 * Math.sin(Math.PI * Math.sqrt(q)) * fire;
      g.drawImage(S.red, r0(fx + A.smoke[0] * d + Math.sin(p.s * 9 + q * 4) * w * 0.012 - rr), r0(fy + A.smoke[1] * d - rr), r0(rr * 2), r0(rr * 2));
    }
    g.globalAlpha = Math.min(1, 0.36 * fire);
    g.drawImage(S.red, r0(fx - core * 3), r0(fy - core * 3), r0(core * 6), r0(core * 6));
    g.globalAlpha = Math.min(1, 0.85 * fire);
    g.drawImage(S.hot, r0(fx - core), r0(fy - core), r0(core * 2), r0(core * 2));
    // sparks
    for (const p of S.ember) {
      p.a += dt / p.life;
      if (p.a >= 1) { p.a = 0; p.life = 0.7 + S.rnd() * 1.5; const z = S.rnd() * 6.283, v = w * (0.01 + S.rnd() * 0.05); p.x = fx; p.y = fy; p.vx = Math.cos(z) * v + A.smoke[0] * w * 0.02; p.vy = Math.sin(z) * v - w * 0.035; p.r = 0.8 + S.rnd() * 1.1; }
      if (p.x === undefined) continue;
      p.vy += w * 0.03 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalAlpha = (1 - p.a) * (0.6 + 0.4 * Math.sin(p.a * 40 + p.r * 9));
      g.fillStyle = p.a < 0.35 ? '#ffd9a0' : '#ff7a42';
      g.fillRect(r0(p.x) - p.r / 2, r0(p.y) - p.r / 2, p.r, p.r);
    }
  }
  if (!low) {
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#c3d6de'; g.lineWidth = 1;
    for (const far of [true, false]) {
      g.globalAlpha = far ? 0.13 : 0.22; g.beginPath();
      for (const p of S.rain) {
        if (p.far !== far) continue;
        p.y += p.v * dt * (far ? 0.75 : 1); if (p.y > 1.05) { p.y = -0.06; p.x = S.rnd() * 1.2; }
        const x = (p.x - p.y * 0.1) * W, y = p.y * H, l = p.l * H * (far ? 0.7 : 1.15);
        g.moveTo(r0(x), r0(y)); g.lineTo(r0(x - l * 0.14), r0(y + l));
      }
      g.stroke();
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const o = fire ? clamp((fire - 0.62) * 0.95, 0, 1) : 0;
  if (Math.abs(o - S.seenLit) > 0.01) { S.seenLit = o; S.lit.style.opacity = o.toFixed(2); }
}

/** Without motion: one picture, with the lamp where its light can be seen. Somebody may be past the title before its art has come (no size, no place for anything); it is drawn when it is seen (ResizeObserver). */
function still() { if (S.ready && S.W && S.el.classList.contains('calm')) safely(() => { S.t = TURN * 0.94; pose(0); draw(0); }); }

export const Title = {
  build,
  /** Once a frame, only while the title is the screen: dt in s. A phone that cannot follow gets a smaller canvas and less of it. */
  frame(dt) {
    if (!S || !S.ready || S.el.classList.contains('calm') || S.el.classList.contains('hold')) return;
    const t0 = performance.now();
    S.t += dt; if (S.born < 0) S.born = S.t;
    if (!S.W) layout();
    if (!S.W) return;
    pose(dt);
    safely(() => draw(dt));
    const st = S.stats, ms = performance.now() - t0;
    st.n++; st.last = ms; st.ms += (ms - st.ms) * (st.n < 30 ? 1 / st.n : 0.03); if (st.n > 5) st.worst = Math.max(st.worst, ms);
    if (S.t - S.born > 3 && S.low < 2) { S.slow = dt > 0.03 ? S.slow + dt : Math.max(0, S.slow - dt * 2); if (S.slow > 1.5) { S.slow = 0; S.low++; layout(); } }
  },
  /** The title comes onto the screen: as it was before somebody started. */
  back() { if (S) { S.went = -1; S.el.classList.remove('go', 'hold'); if (G.profile?.settings?.quality === 'low' && !S.low) { S.low = 1; layout(); } } },
  /** He starts: the flare flashes up and the harbour goes dark. */
  go() {
    if (!S || !S.ready || quiet()) return Promise.resolve();
    S.went = S.t;
    S.el.classList.add('lit', 'go');
    return new Promise((r) => setTimeout(r, GO_MS));
  },
  /** Something lies over it: no work for a picture that nobody sees. */
  hold() { if (S) S.el.classList.add('hold'); },
  get stats() { return S ? { ...S.stats, low: S.low, w: S.fx.width, h: S.fx.height } : null; },
  /** For the tests: where the lamp and the flare are in the window. */
  get marks() { return S && S.A && S.W ? { lamp: at(S.A.lamp), flare: at(S.A.flare), box: [S.W, S.H], scene: [S.X, S.Y, S.w, S.h] } : null; },
};
