// The inspector of the bags in a wide window: a column at the right that shows one item all the time, where a small screen opens a
// card over the bags (invui.js applyLayout decides). It is the same card (invcard.js), only bigger, and it stands still.
// It shows what the mouse is on. A click, a tap or the ring of the controller chooses an item: that one has a frame, comes back when
// the mouse leaves the items, and only for that one the buttons work: on the way over to them the mouse passes other items.
import { buildCard, wholeRows } from './invcard.js';
import { h, svg } from './invgrid.js';
import { focusIn } from './invkeys.js';
import { UI } from '../core/scale.js';
import { def } from '../game/itemutil.js';

const WALK = 170;           // ms: steps that follow each other faster than this are a direction held down
const ON = 45, OFF = 160;   // ms: until an item under the mouse is shown, and until the chosen one comes back

export class Inspector {
  /** @param {object} s the session (invui.js) */
  constructor(s) {
    this.s = s;
    this.on = false;          // is there room for it
    this.pick = null;         // chosen last
    this.over = null;         // under the mouse
    this.card = null; this.t = 0; this.stepT = 0;
    this.el = h('aside', 'inv-ins');
    this.el.setAttribute('aria-label', '選んだ品物');
    this.none = h('p', 'inv-ins-no');
    this.none.innerHTML = svg('search') + '<span>品物を選ぶと、ここに詳しく出る</span>';
    this.el.append(this.none);
    const root = s.root, itemAt = (e) => { const el = e.target.closest ? e.target.closest('.ii, .lr') : null; return el && el._it && root.contains(el) ? el._it : null; };
    root.addEventListener('pointerover', (e) => {
      if (!this.on || e.pointerType !== 'mouse' || root.classList.contains('dragging')) return;
      const it = itemAt(e);
      if (!it && this.el.contains(e.target)) { this.enter(); return; }
      if (it !== this.over) { this.over = it; this.later(it ? ON : OFF); }
    });
    root.addEventListener('pointerleave', (e) => { if (this.on && e.pointerType === 'mouse') { this.over = null; this.later(OFF); } });
    root.addEventListener('focusin', (e) => { const it = this.on ? itemAt(e) : null; if (it) this.choose(it, true); });
  }

  /** Come and go with the room there is: its width in px, 0 for none. */
  set(width) {
    const on = width > 0;
    this.width = width;
    if (on === this.on) return;
    this.on = on;
    this.s.root.classList.toggle('has-ins', on);
    if (!on) { clearTimeout(this.t); this.mark(null); this.pick = this.over = null; this.show(null); }
  }

  later(ms) { clearTimeout(this.t); this.t = setTimeout(() => this.settle(), ms); }
  settle() {
    if (!this.on || !this.s.root) return;
    if (this.over || this.pick) this.show(this.over || this.pick);
  }
  /** The mouse has come over here: from now on it is about the chosen item; when none is, about the one that is shown. */
  enter() {
    clearTimeout(this.t); this.over = null;
    if (this.pick) this.show(this.pick); else if (this.card) this.choose(this.card._it);
  }

  /** Choose an item: it stays here until another one is chosen. `walk`: the ring runs through the items, only where it stops is written out. */
  choose(it, walk = false) {
    clearTimeout(this.t);
    if (it !== this.pick) this.mark(it);
    this.over = null;
    const t = performance.now(), fast = walk && t - this.stepT < WALK;
    this.stepT = t;
    if (fast) this.later(WALK); else this.show(it);
  }
  /** The frame around the chosen item. The cells are painted by invui.js, which asks chosen(). */
  mark(it) {
    const was = this.pick;
    this.pick = it;
    for (const [x, on] of [[was, false], [it, true]]) {
      const el = x && this.s.elOf(x);
      if (!el) continue;
      el.classList.toggle('sel', on);
      if (el._cls) el._cls = el._cls.replace(' sel', '') + (on ? ' sel' : '');
    }
  }
  chosen(it) { return this.on && !!it && it === this.pick; }
  /** One step back: the chosen item is let go. Returns whether there was one. */
  drop() {
    if (!this.on || !this.pick) return false;
    clearTimeout(this.t);
    this.mark(null); this.over = null; this.show(null);
    return true;
  }

  /** Something in the bags has changed: write it anew, or give up an item that is gone. */
  sync() {
    const gone = (it) => !!it && !this.s.locate(it);
    if (gone(this.over)) this.over = null;
    if (gone(this.pick)) this.mark(null);
    const now = this.card && this.card._it;
    this.show(now && !gone(now) ? now : this.over || this.pick, true);
  }

  /** Px of a cell for the large picture, as it is shown there (css/inv.css: .icard.in .icard-ic), in steps, so that few sizes are drawn. */
  pictureCell(d) {
    const w = (this.width || 300) - 28, hh = Math.min(168, Math.max(104, UI.h * 0.19)) - 18;
    return Math.max(56, Math.min(160, Math.ceil(Math.min(w / d.w, hh / d.h) / 8) * 8));
  }

  /** Put the card of an item into the column (null: the hint); `anew`: also when it is there already. */
  show(it, anew = false) {
    const s = this.s, prev = this.card, loc = it ? s.locate(it) : null;
    if (prev && loc && prev._it === it && !anew) { prev.classList.toggle('look', !this.chosen(it)); return; }
    if (!prev && !loc) return;
    const same = prev && loc && prev._it === it, top = same ? prev.querySelector('.icard-bd').scrollTop : 0;
    const cut = same && prev._range && !prev._range.closest('.icard-split').hidden ? Number(prev._range.value) || 0 : 0;   // the row that splits a stack stays open
    const act = prev && prev.contains(document.activeElement) ? document.activeElement.dataset.a || '' : null;
    if (prev) prev.remove();
    const card = this.card = loc ? buildCard(s, it, loc, this.pictureCell(def(it))) : null;
    this.none.hidden = !!card;
    if (!card) return;
    card.classList.add('in');
    card.classList.toggle('look', !this.chosen(it));
    if (cut && card._range) {
      card._range.value = card._num.textContent = String(Math.min(cut, (it.n || 1) - 1));
      card.querySelector('.icard-split').hidden = false;
      card.querySelector('.icard-act').hidden = true;
    }
    this.el.append(card);
    wholeRows(card);
    if (top) card.querySelector('.icard-bd').scrollTop = top;
    if (act !== null) focusIn(card, act);
  }
}
