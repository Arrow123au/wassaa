// Classic (non-module) script: tells the player what is going on when the game does not start. A slow connection needs
// patience; a file that cannot be loaded, a script that breaks, or half a minute without any progress needs a new try.
(function () {
  // the picture of the title is asked for now, not when the last module is there; the one for this window only (js/ui/titleui.js)
  try { new Image().src = 'assets/title/key-' + (matchMedia('(max-aspect-ratio: 4/5)').matches ? 'tall' : 'wide') + '.webp'; } catch (e) { /* the title asks for it itself */ }
  var t0 = Date.now(), failed = false, files = -1, moved = t0;
  window.addEventListener('error', function (e) { // a script that broke (message) or could not be loaded (target)
    if (e.message || (e.target && e.target.tagName === 'SCRIPT')) failed = true;
  }, true);
  function check() {
    if (window.__fogBooted) return;
    var now = Date.now(), n = 0, el = document.querySelector('#boot .boot-fail');
    try { n = performance.getEntriesByType('resource').length; } catch (e) { /* old browser: time alone decides */ }
    if (n !== files) { files = n; moved = now; }
    var bad = failed || now - moved > 30000;
    if (el && (bad || now - t0 > 12000)) {
      el.textContent = bad ? '読み込みに失敗しました。ページを開き直してください。' : '通信に時間がかかっています。このままお待ちください。';
      el.className = bad ? 'boot-fail' : 'boot-fail slow';
      el.hidden = false;
    }
    setTimeout(check, 1000);
  }
  setTimeout(check, 1000);
})();
