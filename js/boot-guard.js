// Classic (non-module) script: if the module graph fails to load, tell the player instead of
// leaving the loading screen up forever.
(function () {
  var t0 = Date.now();
  function check() {
    if (window.__fogBooted) return;
    var el = document.querySelector('#boot .boot-fail');
    if (Date.now() - t0 > 15000 && el) { el.hidden = false; return; }
    setTimeout(check, 1000);
  }
  setTimeout(check, 1000);
})();
