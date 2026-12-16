/* Boot screen: pick the language before the app state exists, and clear the
   splash. A file rather than an inline script so the page can run under
   script-src 'self'. */
(function () {
  'use strict';
  var b = document.getElementById('nilo-boot'), t = document.getElementById('nb-tag');
  try {
    var l = localStorage.getItem('nilo-freelance-lang');
    if (!l) {
      var r = localStorage.getItem('nilo-freelance-state') || localStorage.getItem('nilo-freelance');
      var s = JSON.parse(r || '{}');
      l = (s && s.settings && s.settings.lang) || (s && s.lang);
    }
    if (l) { try { localStorage.setItem('nilo-freelance-lang', l); } catch (e) {} }
    if (!l) { try { l = /^ar([-_]|$)/i.test(String(navigator.language || '')) ? 'ar' : 'en'; } catch (e) { l = 'en'; } }
    document.documentElement.lang = l;
    document.documentElement.dir = (l === 'ar' || l === 'ur') ? 'rtl' : 'ltr';
    /* The chosen language loads here, before the deferred app scripts run, so
       the first render is already in it. The other nine load after paint. */
    if ({ fr: 1, es: 1, de: 1, tr: 1, hi: 1, ur: 1, pt: 1, it: 1, ru: 1, zh: 1 }[l]) {
      document.write('<script src="js/lang-' + l + '.js"><\/script>');
    }
    if (l === 'en') { t.textContent = 'From the land of the Nile to the world'; t.dir = 'ltr'; }
  } catch (e) {}
  function normNum(el) {
    if (!el || el.tagName !== 'INPUT' || !el.value) return;
    var m = el.getAttribute('inputmode') || '';
    if (m !== 'decimal' && m !== 'numeric') return;
    var v = el.value;
    var c = v.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
             .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); })
             .replace(/[\u066B]/g, '.').replace(/[\u066C\u060C]/g, '');
    if (c === v) return;
    var a = el.selectionStart, b2 = el.selectionEnd;
    el.value = c;
    try { el.setSelectionRange(a, b2); } catch (e) {}
  }
  document.addEventListener('input', function (e) { normNum(e.target); }, true);
  document.addEventListener('paste', function (e) { setTimeout(function () { normNum(e.target); }, 0); }, true);
  window.__niloBootDone = function (instant) {
    if (!b || b.classList.contains('is-gone')) return;
    /* Called with true by the first app render: the splash leaves at once so
       its mark never shows through the page it is fading over. */
    if (instant) { try { b.style.transition = 'none'; } catch (e) {} b.classList.add('is-gone'); if (b.parentNode) b.parentNode.removeChild(b); return; }
    b.classList.add('is-gone');
    setTimeout(function () { b.parentNode && b.parentNode.removeChild(b); }, 420);
  };
  window.addEventListener('load', function () { setTimeout(window.__niloBootDone, 900); });
  setTimeout(window.__niloBootDone, 4200);
})();
