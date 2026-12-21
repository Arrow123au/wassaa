// TEMPORARY STUB (core) — replaced by the hud agent in wave 2.
import { Input } from '../core/input.js';
import { fmtTime } from '../core/util.js';
let root = null, line = null, last = '';
export const HUD = {
  init(el) { root = el; line = document.createElement('div'); line.style.cssText = 'position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);font:600 16px var(--f-num);color:#e8e4d8;text-shadow:0 1px 2px #000'; root.appendChild(line); },
  show(on) { if (root) root.style.display = on ? '' : 'none'; },
  begin() { last = ''; },
  update(raid) {
    const p = raid.player;
    const s = fmtTime(raid.timeLeft) + '  HP ' + Math.ceil(p.hp) + '  弾 ' + p.ammoInMag();
    if (s !== last) { last = s; line.textContent = s; }
    const t = raid.interactTarget;
    try { Input.setButton('interact', { visible: !!t, label: t ? t.label : '' }); } catch (e) { /* stub */ }
  },
  damage() {}, hitMarker() {}, feed() {}, toast() {}, toggleMap() {}, mapOpen() { return false; }, end() {},
};
