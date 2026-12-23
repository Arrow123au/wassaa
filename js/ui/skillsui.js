// 記録 → 腕前 (hub): what the player has learned, a row per skill, its card, and the lines of the result screen.
import { esc } from '../core/util.js';
import { SKILLS, SKILL_IDS, GROUPS, MAX, markOf, standing, sayValue, valueAt } from '../game/skills.js';
import { ph, tx } from './dialog.js';
import { sheet, svg, hintHTML } from './kitui.js';

const lvHTML = (lv) => '<b class="num sk-lv">Lv ' + lv + '</b>';
const bar = (st, was) => '<span class="bar sk-bar"><i data-p="' + st.part.toFixed(3) + '"' + (was == null ? '' : ' data-was="' + was.toFixed(3) + '"') + '></i></span>';
/** 「反動 −3.6%・構える速さ +6%」: what it does now, every number on the line of its name; before the first level: what trains it. */
const nowHTML = (x, lv) => (lv ? x.fx.filter((f) => valueAt(f, lv)).map((f, i, l) => '<span class="nb">' + esc(f[1]) + ' ' + sayValue(f, lv) + (i < l.length - 1 ? '・' : '') + '</span>').join('<wbr>') : ph(x.by));

function rowHTML(p, id) {
  const x = SKILLS[id], st = standing(p.skills?.[id]);
  return '<button type="button" class="sk-r' + (st.lv >= MAX ? ' top' : st.lv ? '' : ' none') + '" data-act="skill" data-id="' + id + '"><span class="sk-n"><b>' + ph(x.n) + '</b><small>' + markOf(st.lv) + '</small></span>' + lvHTML(st.lv) +
    bar(st) + '<span class="sk-fx">' + nowHTML(x, st.lv) + '</span></button>';
}

export function skillsHTML(p) {
  const sum = SKILL_IDS.reduce((n, id) => n + standing(p.skills?.[id]).lv, 0);
  return '<div class="sk-page">' + hintHTML('skills', ph('使ったものが育つ。|倒れてもLvは下がらない')) + '<p class="sk-sum">合計 <b class="num">Lv ' + sum + '</b><small class="num">/' + SKILL_IDS.length * MAX + '</small></p><div class="sk">' +
    GROUPS.map(([g, name]) => '<section class="sk-g ' + g + '"><h3 class="tk-sec">' + name + '</h3>' + SKILL_IDS.filter((id) => SKILLS[id].g === g).map((id) => rowHTML(p, id)).join('') + '</section>').join('') + '</div></div>';
}

/** The card of a skill: what it does now and at the next level, what comes later, what trains it. */
export function skillCard(p, id) {
  const x = SKILLS[id], st = standing(p.skills?.[id]), lv = st.lv, more = lv < MAX;
  const rows = x.fx.map((f) => { const from = f[3] || 0, off = from > 0 && lv <= from; return '<tr' + (off ? ' class="off"' : '') + '><th scope="row">' + ph(f[1]) + '</th>' + (off ? '<td colspan="2">Lv ' + (from + 1) + ' から</td>' : '<td class="num">' + (lv ? sayValue(f, lv) : '—') + '</td>' + (more ? '<td class="num nx">' + sayValue(f, lv + 1) + '</td>' : '')) + '</tr>'; }).join('');
  return sheet('<header class="hd-top"><div class="card-id"><h3>' + ph(x.n) + '</h3><p>' + markOf(lv) + '</p></div>' + lvHTML(lv) + '<button type="button" class="st-x" data-close aria-label="閉じる">' + svg('x') + '</button></header>' +
    '<div class="sk-d scroll"><div>' + bar(st) + '<p class="sk-nx">' + (more ? 'Lv ' + (lv + 1) + ' まで あと <b class="num">' + (Math.ceil(st.next * 10) / 10) + '</b>' : 'もう教わることはない') + '</p>' +
    '<table class="sk-t"><thead><tr><th scope="col">効き目</th><th scope="col">いま</th>' + (more ? '<th scope="col">Lv ' + (lv + 1) + '</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div><p class="sk-top' + (more ? '' : ' on') + '"><b class="num">Lv ' + MAX + '</b><span>' + tx(x.top) + '</span></p>' +
    '<h4>育て方</h4><p>' + ph(x.by) + '</p>' + (more ? '<small>' + tx(x.g === 'port' ? '一度に続けるほど、伸びは鈍る。2分以上の出撃のあと、また伸びる。' : '同じ出撃で続けるほど、伸びは鈍る。倒れた出撃の伸びは半分。') + '</small>' : '') + '</div></div>', { cls: 'card sk-dlg' + (more ? '' : ' top'), label: x.n });
}

/** The part 「腕前」 of the result screen: levels first, then the most gained; four rows, the rest in a word. */
export function skillsResult(list, kind) {
  if (!list || !list.length) return '';
  const N = 4, rest = list.length - N;
  return '<button type="button" class="rs-sk" data-act="go" data-tab="records" data-v="' + esc(JSON.stringify({ view: 'skills' })) + '"><span class="rs-sk-h"><b>腕前</b>' + (kind === 'ok' ? '' : '<small>' + (kind === 'kia' ? '倒れたので' : '戻れなかったので') + '、伸びは半分</small>') + svg('chevron', 'go') + '</span>' +
    list.slice(0, N).map((r) => {
      const st = standing(r.to), up = r.lv1 > r.lv0;
      return '<span class="rs-sk-r' + (up ? ' up' : '') + '"><b>' + ph(SKILLS[r.id].n) + '</b><span class="num">Lv ' + (up ? r.lv0 + ' → ' + r.lv1 : r.lv1) + '</span>' + bar(st, up ? 0 : standing(r.from).part) + '<em class="num">+' + (Math.round((r.to - r.from) * 10) / 10) + '</em></span>';
    }).join('') + (rest > 0 ? '<small class="rs-sk-m">ほか' + rest + 'つも伸びた</small>' : '') + '</button>';
}
