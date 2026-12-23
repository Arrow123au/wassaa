// Pictures of the controller's buttons for prompts, the line at the foot of the menus and the settings: drawn here in one weight,
// as they are printed on the controller in use (Pad.state.kind). Styles: css/pad.css.
import { Pad } from '../core/pad.js';

const SIGN = {
  cross: '<path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4"/>', circle: '<circle cx="12" cy="12" r="4.5"/>',
  square: '<path d="M8.1 8.1h7.8v7.8H8.1z"/>', triangle: '<path d="M12 7l5 8.5H7z"/>',
};
const WORD = {
  xbox: { cross: 'A', circle: 'B', square: 'X', triangle: 'Y', l1: 'LB', r1: 'RB', l2: 'LT', r2: 'RT' },
  nin: { cross: 'B', circle: 'A', square: 'Y', triangle: 'X', l1: 'L', r1: 'R', l2: 'ZL', r2: 'ZR' },
  ps: { l1: 'L1', r1: 'R1', l2: 'L2', r2: 'R2' },
};
const text = (t, x = 12, size = 12) => '<text x="' + x + '" y="12.4" font-size="' + size + '">' + t + '</text>';
const svg = (cls, w, inner) => '<svg class="pg ' + cls + '" viewBox="0 0 ' + w + ' 24" aria-hidden="true" focusable="false">' + inner + '</svg>';
const round = (inner) => svg('pg-round', 24, '<circle class="pg-key" cx="12" cy="12" r="10.6"/>' + inner);
const wide = (inner, w = 30) => svg('pg-wide', w, '<rect class="pg-key" x="1.2" y="3.2" width="' + (w - 2.4) + '" height="17.6" rx="5"/>' + inner);

const ARM = { up: 'M9 9V2.6h6V9', down: 'M9 15v6.4h6V15', left: 'M9 9H2.6v6H9', right: 'M15 9h6.4v6H15' };
const CROSS = 'M9 2.6h6V9h6.4v6H15v6.4H9V15H2.6V9H9z';
const arms = (list) => svg('pg-dpad', 24, '<path class="pg-key" d="' + CROSS + '"/>' + list.map((a) => '<path class="pg-on" d="' + ARM[a] + 'z"/>').join(''));

/**
 * The picture of a button or stick.
 * @param {string} name a name of PAD_NAMES, or 'ls' | 'rs' (the stick that moves, the one that aims), 'dpad', 'dpadx' (left and right), 'dpady'
 */
export function glyph(name, kind = Pad.state.kind) {
  name = Pad.real(name);
  const w = (WORD[kind] || WORD.ps)[name];
  if (w) return SIGN[name] ? round(text(w)) : wide(text(w, 15));
  if (SIGN[name]) return round(SIGN[name]);
  if (ARM[name]) return arms([name]);
  switch (name) {
    case 'dpad': return arms(['up', 'down', 'left', 'right']);
    case 'dpadx': return arms(['left', 'right']);
    case 'dpady': return arms(['up', 'down']);
    case 'ls': case 'rs': return svg('pg-stick', 24, '<circle class="pg-key" cx="12" cy="12" r="10.6"/><circle class="pg-cap" cx="12" cy="12" r="6.6"/>' + text(name === 'ls' ? 'L' : 'R', 12, 10));
    case 'l3': case 'r3': return svg('pg-stick', 24, '<circle class="pg-key" cx="12" cy="13.4" r="9.4"/>' + '<path d="M9.6 1.6 12 4l2.4-2.4"/>' + '<text x="12" y="13.8" font-size="10">' + (kind === 'ps' ? name.toUpperCase() : name === 'l3' ? 'LS' : 'RS') + '</text>');
    case 'options': return kind === 'nin' ? round('<path d="M12 7.6v8.8M7.6 12h8.8"/>') : wide('<path d="M10.4 8.6h9.2M10.4 12h9.2M10.4 15.4h9.2"/>');
    case 'create': return kind === 'nin' ? round('<path d="M7.6 12h8.8"/>') : kind === 'xbox' ? wide('<path d="M10.6 8.4h6v5h-6zM13.4 10.8h6v5h-6z"/>') : wide('<path d="M15 8v4.4M10.6 9.4l2 3.6M19.4 9.4l-2 3.6"/>');
    case 'touch': return svg('pg-wide', 34, '<rect class="pg-key" x="1.2" y="3.2" width="31.6" height="17.6" rx="3"/><path d="M17 8.6v5.2M14.6 11.6l2.4 2.4 2.4-2.4"/>');
    default: return '';
  }
}

const SPOKEN = { cross: '×', circle: '丸', square: '四角', triangle: '三角', ls: '左スティック', rs: '右スティック', l3: '左スティックの押し込み', r3: '右スティックの押し込み', up: '方向キーの上', down: '方向キーの下', left: '方向キーの左', right: '方向キーの右', dpad: '方向キー', options: 'オプション', create: 'クリエイト', touch: 'タッチパッド' };
/** Its name for a screen reader. */
export const spoken = (name) => (WORD[Pad.state.kind] || WORD.ps)[name] || SPOKEN[Pad.real(name)] || '';

/** The button that a sign means: 'do:reload' what does that in a raid (the player may have moved it), 'ok' and 'back' in the menus, 'off' for a throw, else itself. */
const meant = (s) => (s.startsWith('do:') ? Pad.buttonOf(s.slice(3)) : s === 'ok' ? Pad.ok : s === 'back' ? Pad.back : s === 'off' ? Pad.off : s);
/** A sign in a page: it is drawn anew when the controller or the assignment changes (repaint). */
export const sign = (s) => '<i class="pgs" role="img" data-pg="' + s + '" aria-label="' + spoken(meant(s)) + '">' + glyph(meant(s)) + '</i>';

/** A text in which {do:reload}, {ok}, {ls} … stand for buttons, set by `fn` (ph or tx of dialog.js). */
export function signed(text, fn) {
  if (!text.includes('{')) return fn(text);
  const found = [];
  return fn(text.replace(/\{([a-zA-Z0-9:]+)\}/g, (all, s) => String.fromCharCode(0xe000 + found.push(s) - 1)))
    .replace(/[\ue000-\ue01f]+(?:&#?\w+;|[^<&\ue000-\ue01f])?/g, '<span class="nb">$&</span>')         // no line ends between a picture and what follows it
    .replace(/[\ue000-\ue01f]/g, (c) => sign(found[c.charCodeAt(0) - 0xe000]));
}

export function repaint() {
  for (const el of document.querySelectorAll('[data-pg]')) { const b = meant(el.dataset.pg); el.innerHTML = glyph(b); el.setAttribute('aria-label', spoken(b)); }
}
