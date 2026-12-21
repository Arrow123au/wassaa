// TEMPORARY STUB (core) — replaced by the screens agent in wave 2.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
const html = {
  title: '<div style="display:grid;place-items:center;height:100%"><button class="btn primary" data-a="hub">タップして開始</button></div>',
  hub: () => '<div style="padding:24px"><h1 style="font-family:var(--f-head);font-weight:400">拠点</h1><p class="num">' + (G.profile ? G.profile.credits.toLocaleString('ja-JP') : 0) + ' CR</p><button class="btn primary" data-a="deploy">出撃</button></div>',
  result: (a) => '<div style="padding:24px"><h1 style="font-family:var(--f-head);font-weight:400">' + (a && a.result ? a.result.state : '') + '</h1><button class="btn primary" data-a="hub">続ける</button></div>',
};
export const Screens = {
  init() {
    for (const n of ['title', 'hub', 'result']) {
      const el = document.getElementById('scr-' + n);
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'hub') App.show('hub');
        if (b.dataset.a === 'deploy') App.startRaid();
      });
    }
  },
  show(name, arg) {
    const el = document.getElementById('scr-' + name); if (!el || name === 'raid') return;
    const h = html[name]; el.innerHTML = typeof h === 'function' ? h(arg) : h;
  },
  refresh() { if (G.screen === 'hub') this.show('hub'); },
  tick() {},
  openSettings() { return Promise.resolve(); },
};
