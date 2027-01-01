// 霧が晴れる日 — 灯台守の日誌: sixty loose sheets (their text: js/data/pages.js). Read at the base, a sheet stays in the records (js/game/pages.js).
import { PAGES } from '../pages.js';

const DIGIT = '〇一二三四五六七八九';
/** 1–60 in kanji */
export const kanji = (n) => (n > 19 ? DIGIT[Math.floor(n / 10)] : '') + (n > 9 ? '十' : '') + (n % 10 ? DIGIT[n % 10] : '');

// the ordinary days lie about everywhere, the night of the 十月十七日 and the last sheets hardly anywhere
const RANK = '111211211121' + '221123212131' + '453421224132' + '112341232423' + '241312335445';
const WORTH = { 1: [220, 20], 2: [720, 60], 3: [2100, 120], 4: [5200, 400], 5: [12500, 1500] };
// form and two colours: a plain leaf, a wet one, a burnt one, a leaf with a drawing, a letter out of a bottle, leaves tied with thread
const SHEET = [
  ['pg_leaf', '#e4dcc4', '#5b6a62'], ['pg_wet', '#cfd8cd', '#3f6c7a'], ['pg_burnt', '#d9c29a', '#4a2f22'], ['pg_sketch', '#e2d9bd', '#46607a'], ['pg_letter', '#d6dcc8', '#7a5b36'], ['pg_bundle', '#dccfae', '#8a3f33'],
];
const FORM = '054300313203' + '153420315343' + '213512155313' + '045441423053' + '444521235120';
const seen = {};
export default PAGES.map(({ n, title, sheet }) => {
  const rarity = +RANK[n - 1], [v, step] = WORTH[rarity], k = (seen[rarity] = (seen[rarity] || 0) + 1) - 1, [icon, tint, tint2] = SHEET[+FORM[n - 1]];
  return {
    id: 'dp_' + String(n).padStart(2, '0'), name: '日誌・' + title, short: '誌' + kanji(n), desc: sheet, value: v + step * (k % 6), rarity,
    tint, tint2, icon, iv: n % 3, mark: kanji(n), type: 'slip', w: 1, h: 1, weight: .01, slip: 'page', page: n,
  };
});
