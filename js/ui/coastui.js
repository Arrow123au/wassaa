// 沿岸市 — the search field survives filtering, including composition on a Japanese keyboard.
// A long list only draws the rows in and near the window, never thousands of thumbnails.
import { fmt, esc } from '../core/util.js';
import { COAST } from '../data/coast.js';
import { MARKET_GROUPS, marketOffer, marketGroup, marketLevel, fitsOwned } from '../game/coastshop.js';
import { finder } from './invlist.js';
import { reads } from './kana.js';
import { longList, itemImg, itemName } from './kitui.js';
import { factLine } from './itemfacts.js';

const groups = [['all', '全種類'], ...Object.entries(MARKET_GROUPS)];
const query = { text: '', group: 'all', ready: false, fit: false };
export function resetCoast(id) {
  const place = id && COAST.find(d => d.id === id);
  Object.assign(query, { text: place?.name || '', group: 'all', ready: false, fit: false });
}

const row = (p, d) => {
  const o = marketOffer(p, d.id);
  const right = o.locked ? 'Lv ' + o.minLevel + ' で解放' : fmt(o.price) + ' CR';
  return '<button class="cm-row r' + d.rarity + '" type="button" data-act="coastoffer" data-k="' + d.id + '">' +
    '<span class="of-ic">' + itemImg(d) + '</span><span class="cm-data"><span class="cm-name">' + itemName(d) + (o.n > 1 ? ' ×' + o.n : '') + '</span>' +
    '<span class="cm-fact">' + esc(factLine(d)) + '</span></span>' +
    '<span class="cm-price' + (o.locked || p.credits < o.price ? ' dim' : '') + '">' + right + '</span></button>';
};

let ordered;
function selection(p, guns) {
  if (!ordered) {
    // Mix the families on the first screen. Inside a shelf the price runs from low to high.
    const shelves = new Map(groups.slice(1).map(([g]) => [g, []]));
    for (const d of COAST) shelves.get(marketGroup(d)).push(d);
    ordered = [];
    for (const shelf of shelves.values()) {
      shelf.sort((a, b) => marketLevel(a) - marketLevel(b) || a.value - b.value);
      shelf.forEach((d, i) => (ordered[i] ||= []).push(d));
    }
    ordered = ordered.flat();
  }
  const match = query.text ? finder(query.text, reads) : null, ranked = [[], [], [], [], []];
  for (const d of ordered) {
    if (query.group !== 'all' && query.group !== marketGroup(d)) continue;
    if (query.ready && (p.level < marketLevel(d) || marketOffer(p, d.id).price > p.credits)) continue;
    if (query.fit && !fitsOwned(d, guns)) continue;
    const rank = match ? match(d) : 1;
    if (rank > 0) ranked[rank].push(d);
  }
  return ranked.reverse().flat();
}

export function coastHTML(p, guns) {
  const option = ([key, title]) => '<option value="' + key + '"' + (key === query.group ? ' selected' : '') + '>' + title + '</option>';
  const toggle = (k, t) => '<button class="btn small" type="button" data-cm="' + k + '" aria-pressed="' + query[k] + '">' + t + '</button>';
  const main = '<div class="cm-search">' +
    '<input type="search" aria-label="沿岸市で探す" enterkeyhint="search" placeholder="品名・口径・効果" maxlength="48" value="' + esc(query.text) + '">' +
    '<select aria-label="品の種類">' + groups.map(option).join('') + '</select></div>' +
    '<div class="cm-filters">' + toggle('ready', '買える品') + toggle('fit', '手持ちの銃に合う') + '<span aria-live="polite"></span></div>' +
    '<div class="tr-list scroll cm-list" data-sk="coast"><div class="tr-win"></div><p class="empty" hidden>合う品がない。条件を減らしてみよう</p></div>';
  const side = '<div class="cm-side"><b>沿岸市</b><span>港に届く ' + fmt(COAST.length) +
    ' 点</span><p>品を選んで注文すると倉庫に届く。箱は倉庫で中身を確かめてから開けよう。</p></div>';
  return { main, side, mount(pane) {
    const input = pane.querySelector('.cm-search input'), group = pane.querySelector('.cm-search select');
    const host = pane.querySelector('.cm-list'), box = host.querySelector('.tr-win'), empty = host.querySelector('.empty');
    const count = pane.querySelector('.cm-filters span');
    let live = null, later;
    function draw() {
      if (live) {
        live.end(); pane._lists = pane._lists.filter((l) => l !== live); live = null;
        box.replaceChildren(); box.style.height = ''; host.scrollTop = 0;
      }
      const list = selection(p, guns);
      empty.hidden = !!list.length;
      count.textContent = fmt(list.length) + '点';
      if (list.length) live = longList(pane, box, host, { n: list.length, h: 82, min: 375, gap: 6, html: (i) => row(p, list[i]) });
    }
    function search() {
      clearTimeout(later);
      query.text = input.value.trim();
      later = setTimeout(() => { if (input.isConnected) draw(); }, 125);
    }
    group.onchange = () => { query.group = group.value; draw(); };
    input.oninput = (e) => { if (!e.isComposing) search(); };
    input.oncompositionend = search;
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) { clearTimeout(later); query.text = input.value.trim(); draw(); input.blur(); }
    };
    for (const button of pane.querySelectorAll('[data-cm]')) button.onclick = () => {
      const k = button.dataset.cm;
      query[k] = !query[k]; button.setAttribute('aria-pressed', String(query[k])); draw();
    };
    draw();
  } };
}
