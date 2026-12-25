// The game on a plain web site, which is to be like an app of its own (manifest.webmanifest): the way onto the home screen of an iPhone or iPad, and a store that lasts.
// Safari takes everything away that a page has kept once nobody has opened it for seven days. A page on the home screen is exempt from that and fills the screen, but
// its store is another one: what has been played in the browser is not there. So this is said before the first raid, and only then.
import { App } from '../core/app.js';
import { plainWeb } from './inviteui.js';
import { ph, tx } from './dialog.js';
import { memo, sheet, svg } from './kitui.js';

const icon = (paths) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
const SHARE = icon('<path d="M12 14.6V3.6M8.5 6.9L12 3.4l3.5 3.5"/><path d="M8.6 10H6.2v10.6h11.6V10h-2.4"/>'), ADD = icon('<rect x="4.2" y="4.2" width="15.6" height="15.6" rx="3.6"/><path d="M12 8.6v6.8M8.6 12h6.8"/>');
const begun = (p) => !!p && ((p.stats && p.stats.raids) > 0 || p.xp > 0);

/** An iPhone or iPad shows the page in the browser, not from the home screen: nothing kept here outlives seven days without a visit. A Mac has no home screen: so there must be a touch screen as well. */
export const forgets = () => { try { return navigator.standalone === false && navigator.maxTouchPoints > 0 && plainWeb(); } catch (e) { return false; } };
/** The same seven days hold for Safari on a Mac, where the page is a web app only once it stands in the Dock. For the words in the settings; the row below is for a phone. */
export const fades = () => { try { return forgets() || (typeof window.GestureEvent === 'function' && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches && plainWeb()); } catch (e) { return false; } };

/** The row on the 出撃 tab, in the place that 仲間と歩く has where there is a line to others; '' once he has begun, or does not want to hear of it. off: a raid is about to begin. */
export function homeRow(p, off = false) {
  if (!forgets() || begun(p) || memo.get('home')) return '';
  return '<button type="button" class="nw dp-coop dp-home" data-act="home"' + (off ? ' disabled' : '') + '><span class="nw-ic"><img src="assets/icon-192.png" alt="" draggable="false"></span><span class="nw-tx"><b>' + ph('先に|ホーム画面へ|追加する') + '</b><small>' +
    ph('画面いっぱいで遊べて、|進行も消えない') + '</small></span>' + svg('chevron') + '</button>';
}

/** How it is done, and why before he begins. Resolves to true when he would rather play as it is: then the row does not come back. */
export async function showHome() {
  const step = (sign, text, more) => '<li>' + sign + '<div><b>' + ph(text) + '</b><small>' + ph(more) + '</small></div></li>';
  const s = sheet('<h3 class="dlg-title">' + ph('ホーム画面に|追加する') + '</h3><div class="hs scroll"><ol>' +
    step(SHARE, 'ブラウザの|共有ボタンを押す', '画面の上か下。|なければ「…」の中') + step(ADD, '「ホーム画面に追加」を|選ぶ', '一覧を下へ送ると|見つかる') +
    step('<img src="assets/icon-192.png" alt="" draggable="false">', 'できたアイコンから|開いて始める', '画面いっぱいで遊べて、|進行も消えない') + '</ol><div><p>' +
    tx('ここで遊んだ進行は、アイコンから開いたほうには自動では移らない。始める前に追加する。このブラウザの進行は、7日間開かないと消える。') + '</p><p>' + tx('ほかのアプリの中で開いているときは、先にSafariで開き直す。') + '</p></div></div>' +
    '<div class="dlg-row"><button class="btn ghost" type="button" data-act="stay">' + ph('追加しないで|遊ぶ') + '</button><button class="btn" type="button" data-close data-padfirst>閉じる</button></div>', { cls: 'home-dlg', label: 'ホーム画面に追加する', click: (b, it) => { App.sfx('ui_click'); memo.set('home', 'no'); it.close(true); } });
  return (await s.done) === true;
}

let kept = false;
/** Once there is something to lose, the browser is asked not to clear the store away when it runs short of room. Chromium and Safari decide that by themselves; Firefox would put a question to him. */
export function keepStore(p) {
  if (kept || !begun(p) || !plainWeb() || 'mozInnerScreenX' in window) return;
  kept = true;
  try { Promise.resolve(navigator.storage.persist()).catch(() => {}); } catch (e) { /* an old engine */ }
}
