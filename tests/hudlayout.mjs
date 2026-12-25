// Layout check of the raid HUD, shared by tests/presentation.e2e.mjs and by hand: node tests/hudlayout.mjs [--port=8993] [--shots=<dir>] [--only=844x390] [--mates=1]
// Puts the HUD into its fullest states and measures every visible box and button: nothing overlaps, nothing is cut off or leaves
// the screen, everything that can be tapped is large enough. Every size, both hands, three sizes of the controls; and once more
// with a controller, where the touch buttons are gone and tiles stand in the corner. All of it again with one, two and three others in the
// raid (js/ui/matesui.js): their list, the pins at the edge, the state of the line; and with somebody who lies on the ground (js/ui/downui.js): he himself, whoever helps him, two of them.
// In every one of these states the words of 合図 (js/ui/callui.js) are opened as well: the field under a finger, the ring of the key and of the controller.
export const SIZES = [[667, 375], [640, 360], [568, 320], [844, 390], [932, 430], [390, 844], [360, 640], [320, 568],
  [802, 293], [844, 330], [375, 553], [360, 520]];   // these four: with the bars of a browser
/** An iPad, both ways round; and a full window on a computer. */
export const TABLETS = [[1180, 820], [820, 1180]], DESKS = [[1280, 800], [1920, 1080]];
export const SCALES = [1, 0.8, 1.3];
/** States with others in the raid, for a page with ?party=4. */
export const MATES = ['m3 intro', 'm1 exit', 'm2 lock', 'm3 work', 'm3 cut work', 'm3 alone left'];
/** … and those of somebody on the ground. */
export const DOWNS = ['m3 down', 'm1 down new', 'm2 down late', 'm3 down help', 'm3 cut down wait', 'm3 target', 'm1 target exit', 'm3 helping', 'm3 two'];

/** Runs in the page: everything at once that a raid can show. */
export async function fill() {
  const F = window.__fog, r = F.G.raid, p = r.player, b = p.body;
  const [iu, inv, lock, hudM, { ITEMS }, gunM, ev, { MAPS }] = await Promise.all(['/js/game/itemutil.js', '/js/game/inventory.js', '/js/raid/lock.js', '/js/ui/hud.js', '/js/data/items.js', '/js/game/gun.js', '/js/core/events.js', '/js/data/maps.js'].map((m) => import(m)));
  const { newItem, def } = iu, all = Object.values(ITEMS), H = hudM.HUD, one = (f) => all.find(f);
  const give = (id, o) => { const it = newItem(id, o); for (const g of p.carriedGrids()) if (inv.autoPlace(g, it)) return it; return null; };
  r.quiet = 1e9; p.god = true; for (const a of r.actors) if (a !== p) { a.x = 40; a.y = 40; }
  p.inv.backpack = newItem(all.filter((d) => d.type === 'backpack').sort((x, y) => y.grid[0] * y.grid[1] - x.grid[0] * x.grid[1])[0].id);
  p.inv.armor = newItem(one((d) => d.type === 'armor' && d.dur).id); p.inv.armor.d = def(p.inv.armor).dur * 0.2;
  p.inv.helmet = newItem(one((d) => d.type === 'helmet' && d.dur).id); p.inv.helmet.d = 0;
  Object.assign(b.hp, { head: b.max.head * 0.36, armL: 0, legR: b.max.legR * 0.3 });
  b.heavy.legR = 1; b.light.chest = 90; b.frac.legR = 1; b.water = 12; b.energy = 30; b.pk = 170;
  b.fx.push({ id: 'aim', v: 15, s: 84, wait: 0 }, { id: 'stam', v: 20, s: 140, wait: 0 }, { id: 'search', v: -20, s: 44, wait: 0 });
  const g = all.filter((d) => d.type === 'weapon' && d.wclass === 'rifle' && d.auto).sort((x, y) => y.name.length - x.name.length)[0], w = newItem(g.id);
  p.weapons[p.wi] = w; p.inv[p.wi ? 'secondary' : 'primary'] = w; w.d = 28;
  const am = one((d) => d.type === 'ammo' && d.caliber === g.caliber); w.ld = { a: am.id, n: 6 }; give(am.id, { n: 34 });
  const hush = one((d) => d.type === 'part' && d.sup && gunM.partFits(w, d)); if (hush) w.p = { mz: hush.id };
  for (const kind of ['frag', 'smoke']) give(one((d) => d.type === 'throw' && d.kind === kind).id, { n: 2 });
  give(one((d) => d.type === 'med' && d.use.bl === 2).id);
  r.onInventoryChanged();
  // the longest names of a box and of an exit: of all four maps, not only of this one
  const exit = { ...r.extracts[0], name: Object.values(MAPS).flatMap((m) => m.extracts.map((e) => e.name)).sort((x, y) => y.length - x.length)[0] };
  // (far from the edges of the map, where the view stands still)
  const W = r.map.w * 32, H0 = r.map.h * 32, inner = (q) => Math.min(q.x, W - q.x, q.y, H0 - q.y) > 480;
  const c = [...r.containers].sort((x, y) => y.name.length - x.name.length).find((q) => lock.isLocked(q) && inner(q) && [[0, 34], [34, 0], [-34, 0], [0, -34]].some(([dx, dy]) => {
    p.x = q.x + dx; p.y = q.y + dy; return !r.map.blocksMove(Math.floor(p.x / 32), Math.floor(p.y / 32)); }));
  // the raid itself stands still: what is shown is said here, and every measurement is about the same moment
  r.update = () => {};
  const label = lock.lockLabel(r, c), way = lock.lockWay(r, c);
  // something on the ground: what the words of the action button say of every item, the widest first
  const pen = document.createElement('canvas').getContext('2d'), ground = { x: c.x, y: c.y, grid: { items: [] } };
  pen.font = '700 13px ' + getComputedStyle(document.querySelector('.hp-t')).fontFamily;
  const picks = all.map((d) => [pen.measureText(d.name + 'を拾う').width, d.name]).sort((x, y) => y[0] - x[0]);
  /** Every item whose words have no room in one line beside the button: they stay whole, and no line holds a single character. → [how many, which fail] */
  window.__names = () => {
    const box = document.querySelector('#hud .hud-prompt'), t = box.querySelector('.hp-t'), bare = (s) => s.replace(/\s/g, ''), bad = [];
    window.__clear(); window.__state('');
    const list = picks.filter(([w]) => w > (parseFloat(document.querySelector('#hud').style.getPropertyValue('--pr-max')) || 1e9) - 40);
    for (const [, name] of list) {
      r.interactTarget = { type: 'ground', obj: ground, label: name + 'を拾う' }; H.update(r, 0.001);
      const said = t.textContent;
      if (box.hidden || t.scrollWidth > t.clientWidth + 1 || ![bare(name), bare(name) + 'を拾う'].includes(bare(said)) || said.split('\n').some((l) => l.trim().length < 2)) bad.push(said.replace('\n', ' / '));
    }
    r.interactTarget = null; H.update(r, 0.001);
    return [list.length, bad];
  };
  // the others: as many as the state says, with names as long as they can be, each beyond the picture on another side
  const party = [...r.party], NAMES = ['霧浜港の見張り番', '白熊の友だち仲間', 'WWWWWWWW'], AWAY = [[-2600, -2300], [2800, 900], [-900, 2700]];
  const mates = (n, line, intro, two) => {
    r.party = party.slice(0, n + 1); r.line = { state: line || 'ok', rtt: 90, trial: false };
    party.slice(1).forEach((a, i) => Object.assign(a, { name: NAMES[i], x: p.x + AWAY[i][0], y: p.y + AWAY[i][1], hp: [240, 0, 90][i], doing: i ? '' : 'heal', down: i === 1 || (two && !i), rest: i ? 26 : 8, seenByPlayer: false, silent: i === 2 && line ? 4 : 0, left: line === 'alone' }));
    H.begin(r); for (let i = 0; i < (intro ? 9 : 60); i++) H.update(r, 0.1);
    if (intro) return;
    if (line === 'alone') ev.emit('mate', { phase: 'alone' });
    else { ev.emit('mate', { phase: 'down', a: party[Math.min(n, 2)] }); ev.emit('mate', { phase: 'switch', a: party[1], s: [...r.switches].sort((x, y) => y.name.length - x.name.length)[0] }); }
  };
  window.__state = (name) => {
    const [head, many, , line] = /^m(\d) ((cut|alone) )?/.exec(name) || [''];   // 「m3 cut work」: three others, the line is cut
    name = name.slice(head.length);
    p.down = false; r.lying = r.helping = null;
    if (many) mates(+many, line, name === 'intro', name === 'two');
    p.jams.clear(); r.extracting = null; r.unlocking = null; r.interactTarget = null; p.heal = null;
    // the view leads ahead of him: he looks the way that brings him nearest to the words of the action button
    p.face = p.aim = innerHeight > innerWidth ? -Math.PI / 2 : F.G.profile.settings.leftHanded ? 0 : Math.PI; p.sinceShot = 0;
    if (F.Input.state.pad) F.Input.state.sneak = true;   // all three tiles
    const lines = () => { H.toast('大出血を止めた。喉がからからだ。何か飲め', 'good'); H.toast('左上の細い線は水と食べ物の残り。尽きるとHPが減る', 'tip'); H.feed('ストレイを倒した', 'good'); H.feed('港湾自警団の警備隊長を倒した', 'good'); };
    if (name === 'work') { r.interactTarget = { type: 'container', obj: c, label }; lines(); }
    if (name.startsWith('tip')) {   // the four cards of the first raid (five with a controller); the last but one also with a countdown
      H.begin(r); for (let i = 0; i < 56 + 71 * (+name[3] - 1); i++) H.update(r, 0.1);
      r.interactTarget = { type: 'container', obj: c, label };
      if (name === 'tip4 lock') { r.unlocking = { c, ...way, t: way.need * 0.4, from: 0 }; r.interactTarget = { type: 'container', obj: c, label }; }
      if (name === 'tip4 exit') r.extracting = { ex: exit, t: 3, last: 7 };
    }
    if (name === 'pick') r.interactTarget = { type: 'ground', obj: ground, label: picks[0][1] + 'を拾う' };
    if (name === 'jam') { p.jams.add(p.activeWeapon()); r.interactTarget = { type: 'container', obj: c, label }; H.toast('薬の反動：狙い、息、探す速さが落ちる', 'warn'); }
    if (name === 'lock') { r.unlocking = { c, ...way, t: way.need * 0.4, from: 0 }; r.interactTarget = { type: 'container', obj: c, label }; lines(); }
    // on the ground: he himself; and one of them beside me, whom I can help, or am helping
    const him = r.party[Math.min(r.party.length - 1, 2)], beside = (o) => Object.assign(him, { x: p.x + 34, y: p.y - 22, seenByPlayer: true, ...o });
    if (name.startsWith('down')) {
      p.down = true; r.lying = { left: name === 'down late' ? 7.4 : 28, lain: name === 'down new' ? 0 : 5, by: null, near: null, work: [0, 0, 0, 0], mine: [], seen: 0, none: name === 'down wait' ? 3 : 0, lost: 0 };
      if (name === 'down help') { beside({ down: false, doing: 'help' }); r.lying.by = r.lying.near = him; r.lying.work[him.seat] = 2.4; }
      if (name === 'down wait') for (const a of r.party) if (a.remote) a.silent = 4;
      if (name !== 'down new') { H.toast('倒れている間は、所持品を開けない', 'info'); H.feed('港湾自警団の警備隊長を倒した', 'good'); }      // (hints wait until he stands)
    }
    if (/^(target|helping)/.test(name)) {
      beside({ down: true, rest: 26 }); r.interactTarget = { type: 'help', obj: him, d: 10, label: name === 'helping' ? '助け起こしている…' : him.name + 'を助け起こす' }; lines();
      if (name === 'helping') r.helping = { to: him, t: 2.2, total: 5 };
      if (name === 'target exit') r.extracting = { ex: exit, t: 3, last: 7 };
    }
    if (name === 'two') lines();
    if (name === 'left') { r.extracting = { ex: r.extracts[0], t: 3, last: 7 }; H.update(r, 0.016); r.extracting = null; ev.emit('extract_cancel', {}); lines(); }
    if (name === 'exit') { r.extracting = { ex: exit, t: 3, last: 7 }; r.timeLeft = 95; lines(); }
    for (let i = 0; i < 30; i++) H.update(r, 0.016);
    for (let i = 0, x = 1e9, y = 1e9; i < 40 && Math.abs(r.cam.x - x) + Math.abs(r.cam.y - y) > 0.3; i++) { x = r.cam.x; y = r.cam.y; F.Render.draw(r, 0.1); }   // the view comes to rest where this state wants it (it moves with the size of the screen, with the tip card and with a fall)
    for (let i = 0; i < (many ? 20 : 3); i++) H.update(r, 0.016);   // (a tag looks for its place a few times a second)
    F.Render.draw(r, 0.016);
  };
  // (a key is held for a while without anybody waiting for it)
  const clock = performance.now.bind(performance); let ahead = 0; performance.now = () => clock() + ahead; window.__later = (ms) => { ahead = ms; };
  window.__clear = () => { if (!H.tipsOpen()) for (let i = 0; i < 80; i++) H.update(r, 0.25); };
}

/** Runs in the page: what is wrong with the layout as it is now. */
export function problems(touch) {
  // everything in px of the page the HUD is laid out in, which a large window draws z times as large (js/core/scale.js)
  const z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1, box = (e) => { const r = e.getBoundingClientRect(); return new window.DOMRect(r.x / z, r.y / z, r.width / z, r.height / z); };
  const out = [], W = innerWidth / z, H = innerHeight / z, L = window.__fog.Input.getLayout();
  const vis = (e) => { if (!e || e.hidden || !e.getClientRects().length) return null; const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity < 0.05) return null; const r = box(e); return r.width > 1 && r.height > 1 ? r : null; };
  const boxes = [];
  const add = (sel, name) => { for (const e of document.querySelectorAll('#hud ' + sel)) { const r = vis(e); if (r) boxes.push([name || sel, r, e]); } };
  add('.hud-st'); add('.ht-clock'); add('.ht-guide'); add('.hud-tip'); add('.ha', 'tile of the controller'); add('.hud-toasts > .ln', 'toast'); add('.hud-feed > .ln', 'feed'); add('.hud-prompt'); add('.hud-wp'); add('.hw-name', 'gun name'); add('.hud-keys', 'keys'); add('.hw-k', 'key at the gun'); add('.hud-msg'); add('.hud-ex > .hx-ring', 'exit ring'); add('.hud-lock > .hx-ring', 'lock ring'); add('.hx-l', 'exit label'); add('.hk-l', 'lock label');
  add('.mt-list', 'list of the others'); add('.mt-pin.on > div', 'pin'); add('.mt-net', 'mark of the line'); add('.mt-cut', 'word that the line is gone');
  add('.hud-down', 'card of whoever lies there'); add('.hd-word', 'word that he can move');
  // the card of the beginning goes at a touch, and may lie over what steps aside for it: only what tells of the others keeps off it
  const START = 'card of the beginning', ours = (b) => b[2].closest('.mt-list, .mt-pin'); add('.hud-intro', START);
  const rel = (a, b) => a[2].contains(b[2]) || b[2].contains(a[2]) || (a[0] === START && !ours(b)) || (b[0] === START && !ours(a));
  const ex = vis(document.querySelector('#hud .hx-name'));
  if (ex && ex.height > 34) out.push('the name of the exit takes more than two lines');
  const n = (r) => [r.left, r.top, r.right, r.bottom].map(Math.round).join(',');
  for (const [name, r, e] of boxes) {
    if (r.left < -0.5 || r.top < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5) out.push(name + ' leaves the screen ' + n(r));
    for (const t of [e, ...e.querySelectorAll('*')]) {
      if (t.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !t.textContent.trim() || !vis(t)) continue;
      const s = getComputedStyle(t);
      if (s.overflowX !== 'visible' && t.scrollWidth > t.clientWidth + 1 && !t.matches('.mt-name, .hd-who bdi')) out.push(name + ' cuts ' + (t.className || t.tagName) + ' 「' + t.textContent.slice(0, 14) + '」');
      if (!t.children.length && parseFloat(s.fontSize) * z < 11) out.push(name + ' small text ' + s.fontSize + ' ' + t.className);
      const q = box(t);
      if (!t.children.length && !t.matches('.hw-name') && (q.right > r.right + 1.5 || q.left < r.left - 1.5 || q.bottom > r.bottom + 2.5 || q.top < r.top - 2.5)) out.push(name + ' spills ' + (t.className || t.tagName) + ' ' + n(q) + ' of ' + n(r));
    }
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j]; if (rel(a, b)) continue;
    const x = Math.min(a[1].right, b[1].right) - Math.max(a[1].left, b[1].left), y = Math.min(a[1].bottom, b[1].bottom) - Math.max(a[1].top, b[1].top);
    if (x > 1 && y > 1) out.push(a[0] + ' over ' + b[0] + ' ' + Math.round(x) + '×' + Math.round(y));
  }
  // the words of the action button do not lie over the player; upright, and without touch controls, where they have no other place, they let him through
  const F = window.__fog, cam = F.G.raid.cam, me = F.G.raid.player, pr = vis(document.querySelector('#hud .hud-prompt'));
  if (pr && cam && cam.zoom > 0) {
    const x = ((me.x - cam.x) * cam.zoom + cam.vw / 2) / z, y = ((me.y - cam.y) * cam.zoom + cam.vh / 2) / z;
    const d = Math.hypot(x - Math.max(pr.left, Math.min(x, pr.right)), y - Math.max(pr.top, Math.min(y, pr.bottom)));
    if (d < 10 && ((touch && W > H) || !document.querySelector('#hud .hud-prompt').matches('.thru'))) out.push('.hud-prompt over the player (' + Math.round(d) + ' px, prompt ' + n(pr) + ', player ' + Math.round(x) + ',' + Math.round(y) + ')');
  }
  // the others: the list is there and lets the runner through; whoever is beyond the picture has a pin at its edge, or where everything is full the way
  // to him stands in the list (on the narrowest phones it has room for that only as long as there is no word to say about him). Of whoever is not heard
  // nobody knows it for sure.
  const M = F.HUD._dbg().mates;
  if (M) {
    const list = vis(document.querySelector('#hud .mt-list')), x = ((me.x - cam.x) * cam.zoom + cam.vw / 2) / z, y = ((me.y - cam.y) * cam.zoom + cam.vh / 2) / z;
    if (!list) { if (!document.querySelector('#hud.intro-hide')) out.push('no list of the others'); } else if (x > list.left - 3 && x < list.right + 3 && y > list.top - 3 && y < list.bottom + 3 && !M.thru) out.push('the list over the player');
    M.mates.forEach((m, i) => { if (!m.pin && !m.tag && !['脱出した', '力尽きた', '通信切れ', '通信待ち'].includes(m.state) && !vis(document.querySelectorAll('#hud .mt-way')[i]) && W > 320) out.push('no way to ' + m.no); });
  }
  // whoever lies there: nothing over him and the ring of his time, and nothing on the stick but the word that stands in its ring; of the others who do, each has his pin, whatever else
  // there is, or lies in the picture
  if (me.down || M?.mates.some((m) => m.state === '倒れた')) {
    const x = ((me.x - cam.x) * cam.zoom + cam.vw / 2) / z, y = ((me.y - cam.y) * cam.zoom + cam.vh / 2) / z, gap = (r, x, y) => Math.hypot(x - Math.max(r.left, Math.min(x, r.right)), y - Math.max(r.top, Math.min(y, r.bottom)));
    if (me.down) for (const [name, r] of boxes) {
      if (/^(card of|word that|pin$|toast$|feed$|\.hud-msg)/.test(name) && gap(r, x, y) < 30) out.push(name + ' over whoever lies there (' + Math.round(gap(r, x, y)) + ' px)');
      const m = L.hints.move; if (!(touch && m.r > 0 && gap(r, m.x, m.y) < m.r - 1)) continue;
      if (name !== 'word that he can move') out.push(name + ' over the stick');
      else if (Math.hypot(Math.abs((r.left + r.right) / 2 - m.x) + r.width / 2, Math.abs((r.top + r.bottom) / 2 - m.y) + r.height / 2) > m.r) out.push(name + ' does not fit into the ring of the stick');
    }
    M.mates.forEach((m, i) => {
      if (m.state !== '倒れた') return;
      const a = F.G.raid.party.filter((q) => q !== me)[i], ax = ((a.x - cam.x) * cam.zoom + cam.vw / 2) / z, ay = ((a.y - cam.y) * cam.zoom + cam.vh / 2) / z;
      if (m.pin) return;
      if (!(ax > 0 && ay > 0 && ax < W && ay < H && (m.tag || a.seenByPlayer))) { out.push('no pin for ' + m.no + ', who lies there'); return; }
      const tag = document.querySelectorAll('.hud-under .mt-tag')[i], says = m.tag ? [...tag.querySelectorAll('.mt-n, em')].map(vis).filter(Boolean) : [];
      for (const [name, r] of boxes) {
        if (gap(r, ax, ay) < 12) out.push(name + ' over ' + m.no + ', who lies beside me (' + Math.round(gap(r, ax, ay)) + ' px)');
        if (says.some((q) => Math.min(q.right, r.right) - Math.max(q.left, r.left) > 2 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 2)) out.push(name + ' over the seconds of ' + m.no);
      }
      if (touch) for (const [k, b] of Object.entries(L.buttons)) if (b.visible && says.some((q) => gap(q, b.x, b.y) < b.r - 2)) out.push('button ' + k + ' over the seconds of ' + m.no);
    });
    const out2 = vis(document.querySelector('#hud .hd-out')); if (me.down && !F.G.raid.lying.by && !(out2 && Math.min(out2.width, out2.height) >= 44)) out.push('the way out is not a button of 44 px');
  }
  if (touch) {
    const B = Object.entries(L.buttons).filter(([, b]) => b.visible);
    for (const [k, b] of B) {
      if (b.hitR * 2 < 44) out.push(k + ' touch target ' + Math.round(b.hitR * 2));
      if (b.x - b.r < -0.5 || b.y - b.r < -0.5 || b.x + b.r > W + 0.5 || b.y + b.r > H + 0.5) out.push(k + ' leaves the screen');
      for (const [name, r] of boxes) {
        if (name === START) continue;
        const d = Math.hypot(b.x - Math.max(r.left, Math.min(b.x, r.right)), b.y - Math.max(r.top, Math.min(b.y, r.bottom)));
        if (d < b.r - 1) out.push(name + ' over button ' + k + ' by ' + Math.round(b.r - d));
      }
      for (const [q, c] of B) if (q > k && Math.hypot(b.x - c.x, b.y - c.y) < b.r + c.r + 4) out.push(k + ' touches ' + q);
      const cap = vis(document.querySelector('.tc-btn-' + k + ' .tc-cap')), face = box(document.querySelector('.tc-btn-' + k + ' .tc-face'));
      if (cap && (cap.left < face.left - 1 || cap.right > face.right + 1)) out.push(k + ' caption wider than its button: ' + document.querySelector('.tc-btn-' + k + ' .tc-cap').textContent);
    }
    for (const s of ['.ht-guide', '.hud-wp', '.hud-st']) { const r = vis(document.querySelector('#hud ' + s)); if (r && Math.min(r.width, r.height) < 39.99) out.push(s + ' touch target ' + Math.round(r.width) + '×' + Math.round(r.height)); }
  }
  return out;
}

/**
 * Runs in the page: 合図 opened in the state that is shown, and shut again. What is wrong with its words: there are eight, each at its place, whole, large enough and in the picture, and what matters stays
 * free: the middle, me, both sticks, clock and way out, the ring of an exit or of a lock, the card of whoever lies there. While nobody can hear me the button is pale and nothing opens.
 */
export function callWords(touch) {
  const F = window.__fog, H = F.HUD, r = F.G.raid, now = () => H._dbg().calls, out = [];
  if (!now()) return document.querySelector('[class*="ca-"], .tc-btn-call') ? ['something of 合図 is there, and he plays alone'] : out;
  const z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1, W = innerWidth / z, H0 = innerHeight / z, L = F.Input.getLayout(), b = L.buttons.call, pad = F.Input.state.pad;
  const box = (e) => { const q = e.getBoundingClientRect(); return new window.DOMRect(q.x / z, q.y / z, q.width / z, q.height / z); };
  const finger = (type) => document.querySelector('.tc-layer').dispatchEvent(new window.PointerEvent(type, { pointerId: 9, pointerType: 'touch', clientX: b.x * z, clientY: b.y * z, bubbles: true, cancelable: true }));
  const key = (type) => window.dispatchEvent(new window.KeyboardEvent(type, { code: 'KeyV', key: 'v', bubbles: true, cancelable: true }));
  const frame = () => { F.Pad.poll(); F.Input.update(0.016); H.update(r, 0.016); };
  const down = () => { if (touch) { finger('pointerdown'); finger('pointerup'); } else if (pad) window.__button(8, true); else key('keydown'); frame(); window.__later(240); frame(); };
  const up = () => { if (touch) { if (now().open) { finger('pointerdown'); finger('pointerup'); } } else if (pad) window.__button(8, false); else key('keyup'); window.__later(0); frame(); };
  down();
  const C = now(), can = r.line.state === 'ok', name = touch ? 'field' : 'ring', words = C.words;
  if (C.open !== (can ? name : '') || (touch && b.enabled !== can)) out.push('合図: ' + (C.open || 'nothing') + ' is open, the button is ' + (b.enabled ? 'bright' : 'pale'));
  if (C.open) {
    const small = Math.min(W, H0) < 375 || Math.max(W, H0) < 667, n = (q) => [q.x, q.y, q.x + q.w, q.y + q.h].map(Math.round).join(','), say = (q, s) => out.push(name + ': 「' + q.word + '」 ' + s + ' ' + n(q));
    const gap = (q, x, y) => Math.hypot(x - Math.max(q.x, Math.min(x, q.x + q.w)), y - Math.max(q.y, Math.min(y, q.y + q.h))), over = (q, k) => Math.min(q.x + q.w, k.right) - Math.max(q.x, k.left) > 1 && Math.min(q.y + q.h, k.bottom) - Math.max(q.y, k.top) > 1;
    const cam = r.cam, mx = ((r.player.x - cam.x) * cam.zoom + cam.vw / 2) / z, my = ((r.player.y - cam.y) * cam.zoom + cam.vh / 2) / z;
    const keep = ['.ht-clock', '.ht-guide', '.hud-ex > .hx-ring', '.hud-lock > .hx-ring', '.hud-down', '.hd-out'].flatMap((s) => [...document.querySelectorAll('#hud ' + s)].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => [s, box(e)]));
    const pins = [...document.querySelectorAll('#hud .mt-pin.on > div')].map(box);
    if (words.map((q) => q.word).join() !== '敵だ,助けて,ここへ,物資がある,ありがとう,了解,行こう,待て') out.push(name + ': other words, or in another order');
    words.forEach((q, i) => {
      const e = document.querySelectorAll('.ca-box.on .ca-w')[i], at = e && box(e), text = e && box(e.querySelector('em')), font = e && parseFloat(getComputedStyle(e.querySelector('em')).fontSize) * z;
      if (!e || Math.hypot(at.x - q.x, at.y - q.y) > 1.5 || Math.abs(at.width - q.w) > 1.5 || Math.abs(at.height - q.h) > 1.5) say(q, 'is not where it says');
      else if (text.left < at.left + 1 || text.right > at.right - 1 || text.top < at.top || text.bottom > at.bottom || font < 11) say(q, 'does not fit in, ' + Math.round(text.width) + ' px of ' + Math.round(at.width) + ', ' + font + ' px');
      if (touch ? q.w < (small ? 62 : 88) || q.h < (small ? 38 : 48) : q.w < 80 || q.h < 30) say(q, 'is small');
      if (q.x < L.safe.l || q.y < L.safe.t || q.x + q.w > W - L.safe.r || q.y + q.h > H0 - L.safe.b) say(q, 'leaves the screen');
      if (gap(q, W / 2, H0 / 2) < (touch ? 27 : 31)) say(q, 'over the middle');
      if (gap(q, mx, my) < 8 && !q.thru) say(q, 'over me');
      for (const [s, k] of keep) if (over(q, k) && !(q.thru && W < 360)) say(q, 'over ' + s);      // (on the narrowest phones there is no room for ring and countdown side by side: the word lets it through)
      if (pins.some((k) => over(q, k))) say(q, 'and the pin of somebody on each other');
      if (touch) for (const k of ['move', 'aim']) if (gap(q, L.hints[k].x, L.hints[k].y) < L.hints[k].r) say(q, 'over the stick ' + k);
      const o = words[7 - i];                              // the right half from above, the left half from below: the same places in both
      if (i < 4 && (q.x <= o.x || Math.abs(q.y - o.y) > 1.5 || (i && words[i - 1].y >= q.y))) say(q, 'is not at its place');
      for (const k of words.slice(i + 1)) if (over(q, { left: k.x, right: k.x + k.w, top: k.y, bottom: k.y + k.h })) say(q, 'over 「' + k.word + '」');
    });
  }
  up();
  if (now().open) out.push(name + ' stays open');
  return out;
}

/** Put a controller into the player's hands: a made-up one, and its first press. */
export async function takePad(page) {
  await page.evaluate(() => {
    const pad = { id: 'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    pad.buttons[2] = { pressed: true, value: 1 };
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] });
    window.__button = (i, on) => { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; };
    window.__letgo = () => window.__button(2, false);
  });
  await page.waitForFunction(() => window.__fog.Input.state.pad);
  await page.evaluate(() => window.__letgo());
}

/** One page in a raid → { n, bad: ['640x360 left s1.3 lock: …'] }. shot(name, page): called at every combination. */
export async function sweep(page, { sizes = SIZES, touch = true, scales = SCALES, states = ['work', 'jam', 'pick', 'lock', 'exit', 'left'], shot = null, pad = false } = {}) {
  const bad = []; let n = 0;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addStyleTag({ content: '#hud *, .tc-layer * { animation: none !important; transition: none !important; }' });
  if (pad) await takePad(page);
  await page.evaluate(fill);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const left of touch ? [false, true] : [false]) for (const scale of touch ? scales : [1]) {
      await page.evaluate(([scale, left]) => { const F = window.__fog; F.G.profile.settings.leftHanded = left; F.G.profile.settings.ctlScale = scale; F.Input.setLayout({ scale, leftHanded: left }); window.__clear(); }, [scale, left]);
      for (const st of states) {
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const p = await page.evaluate(`(() => { window.__clear(); window.__state('${st}'); return (${problems})(${touch}).concat((${callWords})(${touch})); })()`);
        n++;
        const name = `${width}x${height}${left ? ' left' : ''} ${pad ? 'pad' : 's' + scale} ${st}`;
        if (p.length) bad.push(name + ': ' + [...new Set(p)].join('; '));
        if (shot) await shot(name, page, p);
      }
      if ((touch || pad) && height > width && states.includes('pick')) {
        const [k, cut] = await page.evaluate(() => window.__names());
        n++;
        if (cut.length) bad.push(`${width}x${height}${left ? ' left' : ''} ${pad ? 'pad' : 's' + scale} names: ${cut.length} of ${k} are not whole beside the action button, such as 「${cut.slice(0, 3).join('」「')}」`);
      }
    }
  }
  return { n, bad };
}

/** A page of the game that stands in a raid. */
export async function intoRaid(page, base, { first = false } = {}) {
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
  await page.evaluate(async (first) => {
    const F = window.__fog; F.reset(); const p = F.G.profile; Object.assign(p.settings, { tips: false, vol: 0 }); p.flags.tutorial = first; F.App.applySettings();
    await F.App.startRaid({ skipChecks: true }); await document.fonts.ready;
  }, first);
  await page.waitForTimeout(600);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const { createRequire } = await import('node:module'), { spawn } = await import('node:child_process'), { once } = await import('node:events'), { fileURLToPath } = await import('node:url');
  const { chromium, devices } = createRequire(import.meta.url)('playwright'), opt = (k) => process.argv.find((v) => v.startsWith('--' + k + '='))?.split('=')[1];
  const port = Number(opt('port') || 8993), dir = opt('shots'), only = opt('only');
  const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: fileURLToPath(new URL('../', import.meta.url)), stdio: ['ignore', 'pipe', 'inherit'] });
  await once(server.stdout, 'data');
  const browser = await chromium.launch(); let bad = [], n = 0;
  try {
    for (const [touch, first, pad, mates] of [[true, false], [true, true], [false, false], [false, false, true], [false, true, true], [true, false, false, true], [false, false, false, true], [false, false, true, true]]) {
      if (opt('mates') && !mates) continue;
      const phone = touch || pad, page = await browser.newPage({ ...(phone ? devices['iPhone 13'] : {}), viewport: phone ? { width: 667, height: 375 } : { width: 1280, height: 800 }, deviceScaleFactor: 1 });
      await intoRaid(page, 'http://localhost:' + port + '/index.html?dev=1&seed=73&god' + (mates ? '&party=4' : ''), { first });
      const all = pad ? [...SIZES, ...DESKS, ...TABLETS] : touch ? [...SIZES, DESKS[0], ...TABLETS] : DESKS, at = ([w, h]) => only === w + 'x' + h;
      const sizes = !only ? all : [...SIZES, ...DESKS, ...TABLETS].some(at) ? all.filter(at) : phone || parseInt(only) >= 1000 ? [only.split('x').map(Number)] : [];   // a size that is not in the list runs all the same
      const r = await sweep(page, { touch, pad, sizes, ...(first ? { states: ['tip1', 'tip2', 'tip3', 'tip4', 'tip4 exit', 'tip4 lock', ...(pad ? ['tip5'] : [])] } : mates ? { states: [...MATES, ...DOWNS] } : {}), shot: dir && ((name, pg) => pg.screenshot({ path: dir + '/' + name.replace(/ /g, '-') + (phone ? '' : '-desk') + '.png' })) });
      n += r.n; bad = bad.concat(r.bad); await page.close();
    }
  } finally { await browser.close(); server.kill(); }
  if (!n) bad.push('no layout of the size ' + only + ' was looked at');
  for (const l of bad) console.log('FAIL', l);
  console.log(n + ' layouts, ' + bad.length + ' with a problem'); process.exitCode = bad.length ? 1 : 0;
}
