// 中継便. One open ledger, a three-piece delivery on each page, a letter when its stamps line up.
import { G } from '../core/state.js';
import { App } from '../core/app.js';
import { MAPS } from '../data/maps.js';
import { RELAYS, PARCELS, parcelById } from '../data/relay.js';
import { activeRelay, available, bookRelay, receipts } from '../game/relay.js';
import { nm, ph, tx } from './dialog.js';
import { setHTML, sheet, svg } from './kitui.js';
import { drawParcel } from './relayart.js';

const coasts = { port: '霧浜', refinery: '潮見', shipyard: '黒崎', cape: '鴎崎' };
const progress = (n) => '<b class="rl-count"><span class="num">' + n + '</span> / ' + PARCELS.length + '</b>';

export function relayBanner(p, map = null) {
  const current = activeRelay(p), count = receipts(p).size;
  if (map && current?.map !== map.id) return '';
  const text = current ? ph('中継便　') + nm(current.name) : ph('図書船の中継便');
  const line = current ? nm(current.from) + ' → ' + nm(current.to) :
    ph(count === PARCELS.length ? 'すべて配達済み。|手紙を読み返す' : '荷を運んで|港からの手紙を集める');
  return '<button type="button" class="rl-open" data-act="relay">' + svg('book') +
    '<span class="rl-intro"><b>' + text + '</b><span>' + line + '</span></span>' + (map ? '' : progress(count)) + svg('chevron') + '</button>';
}

function card(p, item, sent, booked) {
  const id = item.id;
  const button = (act, label, cls = '') => '<button type="button" class="btn small ' + cls + '" data-act="' + act + '" data-id="' + id + '">' + label + '</button>';
  const action = sent ? '<strong class="rl-stamp">配達済</strong>' : !available(p, item) ?
    '<b class="rl-level">Lv ' + MAPS[item.map].minLevel + ' から</b>' :
    booked ? button('cancel', '解除', 'ghost') + button('start', '出撃準備へ', 'primary') :
    button('book', activeRelay(p) ? 'この荷に変更' : 'この荷を選ぶ');
  return '<section class="rl-piece' + (booked ? ' rl-booked' : '') + '" data-parcel="' + id + '">' +
    '<div class="rl-art"><canvas width="152" height="152" aria-hidden="true"></canvas><span class="num">' + id.slice(-3).toUpperCase() + '</span></div>' +
    '<div class="rl-details"><h4>' + nm(item.name) + '</h4><p>' + tx(item.note) + '</p></div>' +
    '<div class="rl-where"><small>集荷</small>' + nm(item.from) + '</div><div class="rl-action">' + action + '</div></section>';
}

function manifest(p, row, done, current) {
  const count = row.parcels.filter((x) => done.has(x.id)).length;
  const letter = count === row.parcels.length ? '<div class="rl-letter"><b>届いた手紙</b><p>' + tx(row.letter) + '</p></div>' : '';
  return '<div class="rl-caption"><span>' + ph((row.night ? '夜便 ' : '第') + row.number + (row.night ? '　' : '便　')) + ph(row.title) + '</span><b>' + count + ' / ' + row.parcels.length + '</b></div>' +
    '<div class="rl-goal"><small>' + (row.parcels[0].disposal ? '処分箱' : '届け先') + '</small><b>' + nm(row.to) + '</b></div>' + letter +
    (letter ? '' : row.night ? '<p class="rl-start">' + ph(row.parcels[0].disposal ?
      '封を切らずに|処分箱へ。|受取票を持って脱出する。' : '夜便は昼でも運べる。|集荷して届け、|受取票を持って脱出する。') + '</p>' :
      !done.size && !current ? '<p class="rl-start">' + ph('荷を1点選んで、|集荷先と届け先の|箱を回り、|脱出する。') + '</p>' : '') +
    row.parcels.map((x) => card(p, x, done.has(x.id), current?.id === x.id)).join('') +
    '<p class="rl-tip">' + tx('集荷先の箱で荷を受け取り、届け先に置く。受取票を持って脱出すると配達完了。3点で手紙が届く。') + '</p>' +
    '<p class="rl-tip">' + tx('1回の出撃で1点。専用の袋を使う。失敗しても集荷からやり直せる。配達中は調査より先に道を案内する。') + '</p>';
}

export function openRelay(ctx, highlight = null) {
  const p = G.profile, current = activeRelay(p), chosen = parcelById(highlight) || current, done = receipts(p);
  function startAt(map, night = null) {
    const matches = (r) => r.map === map && (night == null || r.night === night);
    const first = RELAYS.findIndex((r) => matches(r) && r.parcels.some((x) => !done.has(x.id)));
    return first >= 0 ? first : Math.max(0, RELAYS.findIndex(matches));
  }
  let i = chosen ? RELAYS.findIndex((r) => r.number === chosen.number) : startAt(p.flags.map);
  const page = sheet('<header class="rl-head">' + svg('book') + '<h3>' + ph('中継便') + '</h3>' + progress(done.size) +
    '<button class="btn small ghost" type="button" data-close>閉じる</button></header>' +
    '<nav class="rl-tabs" aria-label="地区と便">' + Object.entries(coasts).map(([map, name]) =>
      '<button type="button" data-act="coast" data-map="' + map + '">' + ph(name) + '</button>').join('') +
    '<button type="button" class="rl-night" data-act="night" aria-pressed="false">夜便</button></nav>' +
    '<div class="rl-page scroll"></div><footer class="rl-nav">' +
    '<button type="button" data-act="prev">' + svg('back') + '前の便</button>' +
    '<span class="rl-position" aria-live="polite"></span><button type="button" data-act="next">次の便' + svg('chevron') + '</button></footer>', {
    label: '図書船の中継便', cls: 'rl-ledger',
    click(btn, sh) {
      const act = btn.dataset.act;
      if (['prev', 'next', 'coast', 'night'].includes(act)) {
        const row = RELAYS[i];
        if (act === 'night') i = startAt(row.map, !row.night);
        else if (act === 'coast') i = startAt(btn.dataset.map, row.night);
        else i = (i + (act === 'prev' ? -1 : 1) + RELAYS.length) % RELAYS.length;
        App.sfx('ui.tab'); draw();
        return;
      }
      if (!['book', 'cancel', 'start'].includes(act)) return;
      const off = act === 'cancel';
      if (p !== G.profile || !bookRelay(p, off ? null : btn.dataset.id)) { sh.close(); return; }
      sh.close(); App.save(); App.sfx('ui_click');
      if (off) { ctx.rerender(); App.toast('中継便の案内を解除した。受取票は残る', 'info'); }
      else { ctx.goTab('deploy', { relay: true }); App.toast(activeRelay(p).from + 'で集荷。地図に目印が出る', 'good'); }
    },
  });
  function draw(focus) {
    const root = page.root, row = RELAYS[i];
    root.dataset.area = row.map;
    root.querySelector('.rl-night').setAttribute('aria-pressed', String(row.night));
    for (const b of root.querySelectorAll('.rl-tabs [data-map]')) b.setAttribute('aria-pressed', String(b.dataset.map === row.map));
    root.querySelector('.rl-position').textContent = row.number + ' / ' + RELAYS.length;
    const content = root.querySelector('.rl-page');
    setHTML(content, manifest(p, row, done, current));
    for (const canvas of content.querySelectorAll('canvas')) drawParcel(canvas, parcelById(canvas.closest('[data-parcel]').dataset.parcel));
    content.scrollTop = 0;
    if (focus && !done.has(focus.id)) {
      const card = content.querySelector('[data-parcel="' + focus.id + '"]');
      if (card) card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }
  if (page.root) draw(chosen);
  return page;
}
