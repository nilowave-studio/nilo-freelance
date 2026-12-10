/* Boot screen: pick the language before the app state exists, and clear the
   splash. A file rather than an inline script so the page can run under
   script-src 'self'. */
(function () {
  'use strict';
  var b = document.getElementById('nilo-boot'), t = document.getElementById('nb-tag');
  try {
    var r = localStorage.getItem('nilo-freelance-state') || localStorage.getItem('nilo-freelance');
    var s = JSON.parse(r || '{}');
    var l = (s && s.settings && s.settings.lang) || (s && s.lang) || 'ar';
    document.documentElement.lang = l;
    document.documentElement.dir = (l === 'ar' || l === 'ur') ? 'rtl' : 'ltr';
    if (l === 'en') { t.textContent = 'From the land of the Nile to the world'; t.dir = 'ltr'; }
  } catch (e) {}
  window.__niloBootDone = function () {
    if (!b || b.classList.contains('is-gone')) return;
    b.classList.add('is-gone');
    setTimeout(function () { b.parentNode && b.parentNode.removeChild(b); }, 420);
  };
  window.addEventListener('load', function () { setTimeout(window.__niloBootDone, 900); });
  setTimeout(window.__niloBootDone, 4200);
})();
