// 記録 → 調査. One file at a time. Nothing here gives loot or writes a clue into the profile.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { fmt } from '../core/util.js';
import { MAPS } from '../data/maps.js';
import { DIVES, DIVE_BY_ID } from '../data/dives.js';
import { DIVE_EVERY, activeDive, diveState, pinDive, recoveredAt } from '../game/dive.js';
import { inDex } from '../game/dex.js';
import { def } from '../game/itemutil.js';
import { itemCard, kindName, rarityTag } from './itemui.js';
import { ph, nm, tx } from './dialog.js';
import { itemImg, svg } from './kitui.js';
import { bay } from './bay.js';

const COAST = { port: '霧浜', refinery: '潮見', shipyard: '黒崎', cape: '鴎崎' };
const AFTER = {
  port: [
    '朝、桟橋に小さな椅子が一つ増えていた。脚が一本だけ短い。',
    '潮見から空の舟が戻った。船頭の代わりに、毛布を干す縄が渡してある。',
    '沖の二隻が同時に向きを変えた。汽笛の代わりに、人の声が聞こえる。',
    '名簿の最後の欄に、やっと名前が入った。今日はあの子の、初めての誕生日だ。',
  ],
  refinery: [
    '昼勤の詰所で、湯を沸かす人がいた。水のないはずの工場に。',
    '手押しのポンプを二人で動かすと、油の代わりに澄んだ水が出る。',
    '冷めた煙突の向こうで、二つの白い帆が立った。給水の舟だ。',
    '消えた炉の前に、二十の湯飲みを並べた。一つだけ、両手で持てる小さな取っ手を付けた。',
  ],
  shipyard: [
    '朝一番に、水門のかんぬきを調べた。誰かが外から油を差している。',
    '修理用の舟が一つ戻った。床に泥の足跡。左足を少し引きずっている。',
    '二隻目には古い木槌が積んであった。握りに見慣れた三本の傷がある。',
    '水門の向こうを三つ叩く。二つ、ゆっくり返ってきた。棟梁が帰る。今度は、こちらが門を押さえる番だ。',
  ],
  cape: [
    '港から小包が届いた。白い産着が一枚。左の袖だけ縫い目が大きい。',
    '包み紙の裏に母親の字で、もう着られなくなりました、とある。続きは潮で読めない。',
    '検疫桟橋で洗って干した。夕方、灯台の窓から長い釣り糸が下りてきた。先に洗濯ばさみが一つ。',
    '産着を挟むと、するすると上がった。翌朝、足元に白い包みが戻っていた。左の袖が、指二本ぶん伸びている。',
  ],
};
const MILESTONES = [1, 4, 12, 16];
const serial = (n) => String(n).padStart(2, '0');
const shortKind = (d) => d.type === 'valuable' ? '貴重品' : kindName(d);
const count = (a, b) => '<span class="dv-count num"><b>' + a + '</b> / ' + b + '</span>';
const pic = (id, done, px) => '<span class="dv-pic' + (done ? '' : ' unknown') + '">' + itemImg(def(id), false, '', px, !done) + '</span>';
const location = (s) => ph(s.site.zone + 'の|' + s.site.box);
const part = (s) => s.final ? '幻の品' : '記録 ' + (s.n + 1) + '/3';

let area = '', file = '', filter = 'all', scroll = 0, restoring = false;
export function resetDives() { area = file = ''; filter = 'all'; scroll = 0; restoring = false; }
export function openDive(o) {
  resetDives();
  restoring = true;
  if (o.file && Object.hasOwn(DIVE_BY_ID, o.file)) { file = o.file; area = DIVE_BY_ID[file].map; }
  else if (Object.hasOwn(COAST, o.area)) area = o.area;
}

/** A link from deployment, also available on the first raid. */
export function diveBanner(p, map) {
  const active = activeDive(p), on = active?.map === map.id;
  if (!active && !Object.hasOwn(COAST, map.id)) return '';   // e.g. the atoll has no case files
  const title = active ? '調査中・' + active.f.title : '潮の記憶';
  const line = !active ? 'この地区の|幻を探す' : on ? active.site.zone + '・' + part(active) : COAST[active.map] + 'で調査';
  return '<button type="button" class="dv-banner' + (on ? ' on' : '') + '" data-act="dives">' +
    (active ? pic(active.id, false, 56) : '<span class="dv-compass">' + svg('pin') + '</span>') +
    '<span><b>' + ph(title) + '</b><span>' + ph(line) + '</span></span>' +
    (active ? '' : count(recoveredAt(p, map.id), 16)) + svg('chevron') + '</button>';
}

function afterword(p, map, n) {
  if (!n) return '';
  const unlocked = MILESTONES.filter((k) => n >= k).length;
  const prime = unlocked === 1 && DIVES.some((f) => f.map === map && f.need === 4 && !inDex(p, f.id));
  return '<details class="dv-after"><summary>' + svg('book') + ph(COAST[map] + 'の後日談') + count(unlocked, 4) + svg('chevron') + '</summary>' +
    AFTER[map].slice(0, unlocked).map((s) => '<p>' + tx(s) + '</p>').join('') +
    (unlocked < 4 ? '<p class="dv-next">' + ph('この地区であと' + (MILESTONES[unlocked] - n) + '件終えると|' + (prime ? '金の枠の調査も始められる' : '続きが読める')) + '</p>' : '') + '</details>';
}

function card(p, f) {
  const s = diveState(p, f.id), d = def(f.id);
  const status = s.done ? '回収済み' : s.pinned ? '調査中' : s.need ? 'あと' + s.need + '件' : s.wait ? '潮待ち' : s.final ? '場所判明' : s.n ? s.n + '/3' : '';
  return '<button type="button" data-act="file" data-id="' + f.id + '" class="dv-case' + (s.done ? ' done' : s.pinned ? ' on' : s.need || s.wait ? ' locked' : '') + (f.need === 4 ? ' prime' : '') + '">' +
    '<span class="dv-index num">' + serial(f.number) + '</span>' + (status ? '<span class="dv-badge">' + ph(status) + '</span>' : '') +
    pic(f.id, s.done, 100) + '<b>' + ph(f.title) + '</b><small>' + ph(shortKind(d)) + '</small></button>';
}

function files(p) {
  const done = Object.keys(COAST).map((m) => [m, recoveredAt(p, m)]);
  const total = done.reduce((n, [, v]) => n + v, 0), n = done.find(([m]) => m === area)[1];
  const lock = (MAPS[area].minLevel || 1) > p.level;
  const show = (f) => filter === 'all' || (filter === 'kit' ? def(f.id).type !== 'valuable' : def(f.id).type === 'valuable');
  const cases = DIVES.filter((f) => f.map === area && show(f));
  return '<div class="dv dv-' + area + ' dv-files"><div class="dv-side"><header class="dv-cover">' + bay(area, n) +
      '<div><p>' + svg('book') + ph('調査完了') + count(total, DIVES.length) + '</p><h3>潮の記憶</h3>' +
      '<p>' + ph('記録を三つ集め、|幻の品を探す。') + '</p></div></header>' +
    '<nav class="dv-shores" aria-label="調査する地区">' +
      done.map(([k, a]) => '<button type="button" data-act="shore" data-v="' + k + '" aria-pressed="' + (k === area) + '">' +
        ((MAPS[k].minLevel || 1) > p.level ? svg('lock') : '') + '<b>' + ph(COAST[k]) + '</b>' + count(a, 16) + '</button>').join('') +
    '</nav>' + afterword(p, area, n) +
    '<div class="dv-sort"><h4>' + ph(MAPS[area].name) + '</h4><div role="group" aria-label="調査する品">' +
    [['all', 'すべて'], ['kit', '武器・装備'], ['value', '貴重品']].map(([k, l]) => '<button type="button" data-act="filter" data-v="' + k + '" aria-pressed="' + (filter === k) + '">' + ph(l) + '</button>').join('') +
    '</div></div>' + (lock ? '<p class="dv-lv">' + svg('lock') + ph('Lv ' + MAPS[area].minLevel + ' から調査できる') + '</p>' : '') +
    '</div><div class="dv-grid">' + cases.map((f) => card(p, f)).join('') + '</div></div>';
}

function dossier(p, s) {
  const { f, n, done, can, pinned } = s, d = def(f.id);
  const line = done ? '' : s.shortcut ? '噂で場所が分かった。|鍵のかかった箱を開けて、|品を持ち帰ろう。'
    : s.final ? '鍵のかかった箱を開けて、|品を持ち帰ろう。'
      : '箱の中を最後まで調べると、|記録を1枚写せる。|脱出して持ち帰ろう。';
  const hint = !can ? '' : p.flags.trackSignal ? '案内先を受信機から調査箱に変更' : '出撃中の地図で案内先を変更できる';
  const pages = f.notes.map((note, i) => '<li' + (i < n ? ' class="done"' : '') + '><span class="num">' + serial(i + 1) + '</span>' +
    (i < n ? '<p>' + tx(note) + '</p>' : '<span>' + svg('lock') + ph('未回収') + '</span>') + '</li>').join('');
  const cover = '<article class="dv-plate r6"><div class="dv-display">' + pic(f.id, done, 214) + '</div>' +
    '<div class="dv-id"><span>' + rarityTag(d) + ph(kindName(d)) + '<span class="num">' + d.w + '×' + d.h + '</span></span>' +
    '<h3>' + (done ? nm(d.name) : ph(f.title)) + '</h3>' +
    (done ? '<p>' + ph('価値 ' + fmt(d.value) + ' CR') + '</p>' : '<p>' + ph('持ち帰ると品名が分かる') + '</p>') + '</div></article>';
  const gated = (MAPS[f.map].minLevel || 1) > p.level;
  const next = done ? '<div class="dv-target done"><span>' + svg('check') + ph('調査完了・' + f.title) + '</span><p>' + tx(d.desc) + '</p>' +
      '<button type="button" data-act="inspect" class="btn">' + ph('品の詳細') + svg('chevron') + '</button></div>'
    : !can ? '<div class="dv-target"><span>' + svg('lock') + ph(s.wait ? '潮待ち' : '手がかりが必要') + '</span>' +
      '<h4>' + ph(s.wait ? 'あと' + s.wait + '回の|出撃で分かる' : gated ? 'Lv ' + MAPS[f.map].minLevel + ' で解放' : COAST[f.map] + 'であと' + s.need + '件') + '</h4>' +
      '<p>' + tx(gated ? 'この地区に出撃できるようになると、調査を進められる。'
        : s.wait ? '記録は三つそろった。品のある箱が分かるのは、2分以上の出撃' + DIVE_EVERY + '回に一度だけ。噂で幻を見つけたときも、数え直す。待つあいだは、ほかの調査の記録を集められる。'
        : 'この地区の調査を' + f.need + '件終えると、後日談とともに最初の箱の場所が分かる。調査の外で見つけた品も数に入る。') + '</p>' +
      '<button type="button" class="btn" data-act="files" data-id="' + f.id + '">' + ph('ほかの調査を見る') + svg('chevron') + '</button></div>'
    : '<div class="dv-target"><span>' + svg('pin') + ph((s.shortcut ? '噂・' : '次の目標・') + part(s)) + '</span>' +
      '<h4>' + location(s) + '</h4><p>' + ph(line) + '</p>' +
      '<div class="dv-actions"><button class="btn primary" data-act="begin" data-id="' + f.id + '" type="button">' +
        ph(pinned ? '出撃準備へ' : '調査を始める') + svg('chevron') + '</button>' +
        (pinned ? '<button type="button" class="btn" data-act="pause">' + ph('休む') + '</button>' : '') + '</div>' +
        '<p class="dv-next">' + ph(hint) + '</p></div>';
  return '<div class="dv dv-detail dv-' + f.map + '">' +
    '<header class="dv-head"><button type="button" data-act="files" data-id="' + f.id + '">' + svg('back') + ph('調査一覧') + '</button>' +
    '<span>' + ph(MAPS[f.map].name) + ' <b class="num">' + serial(f.number) + '</b></span></header>' +
    '<div class="dv-pair">' + cover + next + '</div>' +
    '<section class="dv-notes"><h4>' + svg('book') + ph('集めた記録') + count(n, 3) + '</h4><ol>' + pages + '</ol></section>' +
    (done ? afterword(p, f.map, recoveredAt(p, f.map)) : '<p class="dv-help">' + tx('三つの記録をそろえると、幻の品の場所が分かる。箱が分かるのは、出撃' + DIVE_EVERY + '回に一度だけ。記録に荷物の空きは要らない。調査を休んでも、持ち帰った記録は残る。') + '</p>') + '</div>';
}

export function diveHTML(p) {
  if (!area) area = activeDive(p)?.map || (Object.hasOwn(COAST, p.flags?.map) ? p.flags.map : 'port');
  const s = file && diveState(p, file);
  return s ? dossier(p, s) : files(p);
}

export function mountDive(el) {
  if (restoring) { el.scrollTop = scroll; restoring = false; }
}

export function diveClick(act, btn, ctx) {
  const p = G.profile, id = btn.dataset.id, v = btn.dataset.v, pane = btn.closest('.hub-pane');
  if (act === 'shore' && Object.hasOwn(COAST, v)) area = v;
  else if (act === 'filter' && ['all', 'kit', 'value'].includes(v)) filter = v;
  else if (act === 'file' && Object.hasOwn(DIVE_BY_ID, id)) { scroll = pane.scrollTop; file = id; }
  else if (act === 'files') { file = ''; restoring = true; }
  else if (act === 'inspect' && file && inDex(p, file)) { App.sfx('ui_click'); itemCard(file, ctx); return; }
  else if (act === 'begin' && id === file && pinDive(p, id)) {
    p.flags.map = area;
    p.flags.trackSignal = false;
    App.save();
    ctx.goTab('deploy', { dive: true });
    App.toast('調査の箱を案内。地図に紫の印', 'good');
    return;
  } else if (act === 'pause' && activeDive(p)?.id === file && pinDive(p, null)) {
    App.save(); App.toast('調査を休んだ。記録は残る', 'info');
  } else return;
  App.sfx('ui.tab');
  ctx.rerender();
  if (act === 'file') {
    pane.scrollTop = 0;
    pane.querySelector('[data-act="files"]')?.focus({ preventScroll: true });
  }
  if (act === 'files') pane.querySelector('[data-id="' + (btn.dataset.id || '') + '"]')?.focus({ preventScroll: true });
}
