/* The ten non-default languages load after first paint, in order, so the app
   stays small for the two that ship in the bundle. A file rather than an inline
   script so the page can run under script-src 'self'. */
(function () {
  'use strict';
  var q = ['lang-fr.js', 'lang-es.js', 'lang-de.js', 'lang-tr.js', 'lang-hi.js', 'lang-ur.js', 'lang-pt.js', 'lang-it.js', 'lang-ru.js', 'lang-zh.js'];
  var booted = 'lang-' + (document.documentElement.lang || '') + '.js';
  q = q.filter(function (f) { return f !== booted; });
  function next() {
    var f = q.shift(); if (!f) return;
    var e = document.createElement('script');
    e.src = 'js/' + f; e.defer = true; e.onload = next; e.onerror = next;
    document.head.appendChild(e);
  }
  window.addEventListener('load', function () {
    (window.requestIdleCallback || function (c) { setTimeout(c, 1200); })(next);
  });
})();
