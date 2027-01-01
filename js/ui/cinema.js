// Pictures with words, one after the other, over everything else: the opening and the last request end with one of these.
//   cinema({ shots: [{ img, pos?, text: [line, …], ms? }], onEnd })   → { close() }
// A tap, a key or a button of the pad goes on; 「とばす」 ends it. onEnd is called once, however it ends.
import { esc } from '../core/util.js';
import { ph } from './dialog.js';

export function cinema({ shots, onEnd }) {
  const el = document.createElement('div');
  let i = -1, over = false;
  const close = () => { if (over) return; over = true; el.remove(); if (onEnd) onEnd(); };
  const next = () => {
    const s = shots[++i];
    if (!s) return close();
    el.innerHTML = '<img src="' + esc(s.img) + '" alt=""><p>' + (s.text || []).map((l) => ph(l)).join('<br>') + '</p><button type="button" data-skip>とばす</button><button type="button" data-next>次へ</button>';
  };
  el.className = 'cinema';
  el.addEventListener('click', (e) => (e.target.closest('[data-skip]') ? close() : next()));
  document.body.append(el);
  next();
  return { close };
}
