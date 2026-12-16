/* Two small movements for the task board. Decoration only: nothing here reads
   or changes app state, nothing delays an action, and with reduced motion the
   file does nothing at all. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !document.body || !Element.prototype.animate) return;

  var heights = {};      /* keyed by column name, so it survives a re-render */
  var counts = {};
  var ready = false;
  setTimeout(function () { ready = true; }, 1200);

  function remember() {
    var cols = document.querySelectorAll('.col');
    for (var i = 0; i < cols.length; i++) {
      var k = cols[i].getAttribute('data-col') || i;
      heights[k] = cols[i].offsetHeight;
      counts[k] = cols[i].querySelectorAll('.tcard').length;
    }
  }

  /* #9 a finished task gets one quiet moment: a ring of small gold dots that
     fades out. Decorative, aria-hidden, never intercepts a click. */
  function burst(card) {
    var r = card.getBoundingClientRect();
    if (!r.width) return;
    var host = document.createElement('span');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) +
      'px;width:0;height:0;pointer-events:none;z-index:9999';
    for (var i = 0; i < 10; i++) {
      var d = document.createElement('i');
      var size = 4 + Math.random() * 3;
      d.style.cssText = 'position:absolute;left:0;top:0;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:#c9a24b;opacity:.9';
      host.appendChild(d);
      var a = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
      var dist = 16 + Math.random() * 20;
      d.animate(
        [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 },
         { transform: 'translate(calc(-50% + ' + (Math.cos(a) * dist) + 'px),calc(-50% + ' + (Math.sin(a) * dist) + 'px)) scale(1)', opacity: 0.9, offset: 0.55 },
         { transform: 'translate(calc(-50% + ' + (Math.cos(a) * dist * 1.5) + 'px),calc(-50% + ' + (Math.sin(a) * dist * 1.5) + 'px)) scale(.5)', opacity: 0 }],
        { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }
      );
    }
    document.body.appendChild(host);
    setTimeout(function () { host.remove(); }, 740);
  }

  /* #11 when the last card leaves a column, the column folds up and the empty
     line rises into place instead of appearing in a jump. */
  function fold(col, key) {
    var line = col.querySelector('.muted');
    if (!line) return;
    var from = heights[key];
    var to = col.offsetHeight;
    var folded = false;
    if (from && from > to + 2) {
      folded = true;
      var prev = col.style.overflow;
      col.style.overflow = 'hidden';
      var anim = col.animate([{ height: from + 'px' }, { height: to + 'px' }],
        { duration: 200, easing: 'cubic-bezier(.4,0,.2,1)' });
      anim.finished.then(function () { col.style.overflow = prev; }, function () { col.style.overflow = prev; });
    }
    line.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 220, delay: folded ? 200 : 0, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }

  var mo = new MutationObserver(function (records) {
    if (ready) {
      for (var i = 0; i < records.length; i++) {
        var added = records[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n.nodeType !== 1) continue;
          var cards = [];
          if (n.classList && n.classList.contains('tcard')) cards = [n];
          else if (n.querySelectorAll) cards = n.querySelectorAll('.tcard');
          for (var k = 0; k < cards.length; k++) {
            if (cards[k].closest('[data-col="done"]')) burst(cards[k]);
          }
        }
      }
    }
    var cols = document.querySelectorAll('.col');
    for (var c = 0; c < cols.length; c++) {
      var col = cols[c];
      var key = col.getAttribute('data-col') || c;
      var now = col.querySelectorAll('.tcard').length;
      var was = counts[key];
      if (was > 0 && now === 0 && !col.__folded) { col.__folded = true; fold(col, key); }
      if (now > 0) col.__folded = false;
    }
    remember();
  });
  mo.observe(document.body, { childList: true, subtree: true });
  if (document.readyState === 'complete') remember(); else window.addEventListener('load', remember);
})();
