/* Real PDF export for documents, Latin scripts only.
   Loaded lazily: jsPDF and the embedded fonts are fetched only when the user
   presses the button, so the app's first load stays as light as it is today.
   No network request leaves the device: the fonts ship as base64 in the repo. */
(function (root) {
  'use strict';
  var LATIN = { en: 1, fr: 1, es: 1, de: 1, pt: 1, it: 1, tr: 1 };
  var LBL = { en: 'Download PDF', fr: 'Télécharger le PDF', es: 'Descargar PDF', de: 'PDF herunterladen', pt: 'Baixar PDF', it: 'Scarica PDF', tr: 'PDF indir' };
  var busy = false, ready = null;

  function load(src) {
    return new Promise(function (res, rej) {
      if (document.querySelector('script[data-pdfsrc="' + src + '"]')) return res();
      var s = document.createElement('script');
      s.src = src; s.setAttribute('data-pdfsrc', src);
      s.onload = function () { res(); }; s.onerror = function () { rej(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }
  function ensure() {
    if (ready) return ready;
    ready = load('js/vendor-jspdf.js')
      .then(function () { return load('js/pdf-assets.js'); })
      .then(function () {
        if (!root.jspdf || !root.jspdf.jsPDF) throw new Error('jspdf');
        if (!root.NiloPDFFonts) throw new Error('fonts');
        return root.jspdf.jsPDF;
      });
    return ready;
  }

  function label(lang) { return LBL[lang] || LBL.en; }

  /* Downscale the user's logo before it goes into the file: a 3 MB PNG must not
     become a 3 MB invoice. Max width 400 px, PNG. */
  function shrinkLogo(src) {
    return new Promise(function (res) {
      if (!src) return res(null);
      var img = new Image();
      img.onload = function () {
        try {
          var maxW = 400;
          var scale = Math.min(1, maxW / (img.naturalWidth || maxW));
          var w = Math.round((img.naturalWidth || maxW) * scale);
          var h = Math.round((img.naturalHeight || maxW) * scale);
          var c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          res({ data: c.toDataURL('image/png'), w: w, h: h });
        } catch (e) { res(null); }
      };
      img.onerror = function () { res(null); };
      img.src = src;
    });
  }

  function money(C, amount, cur, lang) {
    try { return C.formatMoney(amount, cur, lang, 'latin'); } catch (e) { return String(amount); }
  }

  /* Nothing in the document may stay English when the document is not English:
     the status pill, the payment method names and the dates all come from the
     same translation table the screen uses. */
  var STATUS_KEY = { paid: 'paidStatus', sent: 'sent', overdue: 'overdue', partial: 'partial', accepted: 'accepted', rejected: 'rejected', converted: 'converted', draft: 'draft' };

  function dateText(D, iso, lang) {
    if (!iso) return '';
    /* One formatter for the screen and the document: NiloUI.fmtDate. */
    if (root.NiloUI && root.NiloUI.fmtDate) { try { return root.NiloUI.fmtDate(iso, lang); } catch (e) {} }
    var p = String(iso).split('-');
    if (p.length !== 3) return String(iso);
    var loc = (D.LOCALES && D.LOCALES[lang]) || 'en-US';
    try {
      return new Intl.DateTimeFormat(loc + '-u-nu-latn', { day: '2-digit', month: '2-digit', year: 'numeric' })
        .format(new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])));
    } catch (e) { return p[2] + '/' + p[1] + '/' + p[0]; }
  }

  function build(id) {
    var S = root.NiloStore, C = root.NiloCore, I = root.NiloI18n, D = root.NiloData;
    var d = S.find('documents', id);
    if (!d) return Promise.reject(new Error('no doc'));
    var lang = (D.LOCALES && D.LOCALES[d.lang]) ? d.lang : 'en';
    if (!LATIN[lang]) return Promise.reject(new Error('lang'));
    var st = S.state, set = st.settings;
    var T = function (k) { return I.t(k, lang); };
    var prof = C.profileOf(st, d.clientId) || set;
    var client = S.find('clients', d.clientId) || {};
    var tt = C.docTotals(d);
    var cur = d.currency || set.baseCurrency || 'USD';

    return ensure().then(function (jsPDF) {
      return shrinkLogo(prof.logo || set.logo).then(function (logo) {
        var doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
        doc.addFileToVFS('i4.ttf', root.NiloPDFFonts.inter400);
        doc.addFileToVFS('i6.ttf', root.NiloPDFFonts.inter600);
        doc.addFileToVFS('c6.ttf', root.NiloPDFFonts.corm600);
        doc.addFont('i4.ttf', 'Inter', 'normal');
        doc.addFont('i6.ttf', 'Inter', 'bold');
        doc.addFont('c6.ttf', 'Corm', 'normal');

        var NAVY = [12, 21, 34], GOLD = [201, 162, 75], INK = [24, 32, 44], MUT = [110, 124, 144], LINE = [226, 220, 208], WASH = [240, 236, 226];
        var W = 210, M = 16, CW = W - M * 2;
        var PAGE_H = 297, BOT = PAGE_H - 47;
        var y = 0;

        function band(withLogo) {
          doc.setFillColor.apply(doc, NAVY); doc.rect(0, 0, W, 44, 'F');
          var tx = M;
          if (withLogo && logo) {
            var lw = 18, lh = Math.max(6, Math.min(18, lw * (logo.h / logo.w)));
            try { doc.addImage(logo.data, 'PNG', M, 13, lw, lh); } catch (e) { lh = 0; }
            tx = M + lw + 5;
          }
          doc.setTextColor.apply(doc, GOLD); doc.setFont('Corm', 'normal'); doc.setFontSize(19);
          doc.text(String(prof.businessName || set.businessName || '').slice(0, 46), tx, 21);
          doc.setTextColor(233, 226, 214); doc.setFont('Inter', 'normal'); doc.setFontSize(8);
          var info = [prof.address || set.address, prof.email || set.email, prof.phone || set.phone, prof.website || set.website].filter(Boolean);
          if (prof.taxId || set.taxId) info.push(T('taxId') + ': ' + (prof.taxId || set.taxId));
          info.slice(0, 4).forEach(function (line, i) { doc.text(String(line).slice(0, 74), tx, 27 + i * 4.2); });

          doc.setTextColor.apply(doc, GOLD); doc.setFont('Corm', 'normal'); doc.setFontSize(18);
          doc.text(d.type === 'quote' ? T('quoteTitle') : d.type === 'credit' ? T('creditTitle') : T('invoiceTitle'), W - M, 21, { align: 'right' });
          doc.setFont('Inter', 'normal'); doc.setFontSize(9); doc.setTextColor(233, 226, 214);
          doc.text(String(d.number || ''), W - M, 27, { align: 'right' });
          var status = C.effectiveStatus(d);
          if (status && status !== 'draft') {
            doc.setFillColor.apply(doc, GOLD); doc.roundedRect(W - M - 24, 30, 24, 7, 1.5, 1.5, 'F');
            doc.setTextColor.apply(doc, NAVY); doc.setFont('Inter', 'bold'); doc.setFontSize(7.5);
            var stText = T(STATUS_KEY[status] || 'sent');
            try { stText = stText.toLocaleUpperCase(lang); } catch (e) { stText = stText.toUpperCase(); }
            doc.text(stText, W - M - 12, 34.6, { align: 'center' });
          }
          y = 54;
        }

        function meta() {
          doc.setFont('Inter', 'normal'); doc.setFontSize(7.5); doc.setTextColor.apply(doc, MUT);
          doc.text(T('billTo').toUpperCase(), M, y);
          /* German and Turkish date labels are long: measure them so they never
             collide, and keep the two columns on the same baseline. */
          var lIss = T('issueDate').toUpperCase(), lDue = T('dueDate').toUpperCase();
          var wDue = Math.max(doc.getTextWidth(lDue), doc.getTextWidth('00.00.0000')) + 2;
          var dueX = W - M, issX = dueX - wDue - 10;
          doc.text(lIss, issX, y, { align: 'right' });
          if (d.type !== 'credit') doc.text(lDue, dueX, y, { align: 'right' });
          y += 5;
          doc.setFont('Inter', 'bold'); doc.setFontSize(10); doc.setTextColor.apply(doc, INK);
          doc.text(String(client.name || '—').slice(0, 40), M, y);
          doc.setFont('Inter', 'normal'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, MUT);
          var cl = [client.company, client.address, client.email, client.taxId ? T('taxId') + ': ' + client.taxId : ''].filter(Boolean).slice(0, 3);
          cl.forEach(function (line, i) { doc.text(String(line).slice(0, 46), M, y + 4.5 + i * 4.2); });
          doc.setTextColor.apply(doc, INK); doc.setFontSize(9);
          doc.text(dateText(D, d.issueDate, lang), issX, y, { align: 'right' });
          if (d.type !== 'credit') doc.text(dateText(D, d.dueDate, lang), dueX, y, { align: 'right' });
          y += 7 + cl.length * 4.2 + 7;
        }

        function head() {
          doc.setFillColor.apply(doc, WASH); doc.rect(M, y - 5.5, CW, 9, 'F');
          doc.setFont('Inter', 'bold'); doc.setFontSize(7.5); doc.setTextColor.apply(doc, MUT);
          doc.text('#', M + 2, y);
          doc.text(T('description').toUpperCase(), M + 10, y);
          doc.text(T('qty').toUpperCase(), M + 114, y, { align: 'right' });
          doc.text((T('price') + ' (' + cur + ')').toUpperCase(), M + 152, y, { align: 'right' });
          doc.text((T('amount') + ' (' + cur + ')').toUpperCase(), W - M, y, { align: 'right' });
          y += 8;
        }

        function footer() {
          var ly = PAGE_H - 15;
          doc.setDrawColor.apply(doc, LINE); doc.setLineWidth(0.2); doc.line(M, ly, W - M, ly);
          doc.setFont('Inter', 'normal'); doc.setFontSize(8); doc.setTextColor.apply(doc, MUT);
          doc.text(T('thankYou'), M, ly + 6);
          doc.text('Nilo Freelance · Nilowave', W - M, ly + 6, { align: 'right' });
        }

        /* The payment block and the notes are anchored above the footer, so a
           short invoice looks composed instead of half empty. */
        function blockLayout() {
          var lines = [];
          var pay = [];
          (set.payMethods || []).forEach(function (m) {
            if (!(m.value || '').trim()) return;
            var nm = m.type === 'bank' ? T('pm_bank') : m.type === 'other' ? T('pm_other') : ((D.PAY_NAMES && D.PAY_NAMES[m.type]) || T('pm_other'));
            pay.push(nm + ': ' + String(m.value).trim());
          });
          var free = (prof.paymentDetails || set.paymentDetails || '').trim();
          if (free) pay = pay.concat(free.split('\n'));
          if (d.type === 'invoice' && pay.length) lines.push({ h: T('paymentDetails'), b: pay });
          if (d.notes) lines.push({ h: T('terms'), b: String(d.notes).split('\n') });
          if (!lines.length) return null;

          var block = [];
          lines.forEach(function (g) {
            block.push({ t: 'h', v: g.h });
            g.b.forEach(function (l) { doc.splitTextToSize(String(l), CW).forEach(function (ln) { block.push({ t: 'b', v: ln }); }); });
            block.push({ t: 'gap' });
          });
          var height = block.reduce(function (s, b) { return s + (b.t === 'h' ? 6 : b.t === 'gap' ? 3 : 4.6); }, 0);
          return { items: block, height: height };
        }

        function drawBlock(bl, startY) {
          var yy = startY;
          bl.items.forEach(function (b) {
            if (b.t === 'h') { doc.setFont('Inter', 'bold'); doc.setFontSize(7.5); doc.setTextColor.apply(doc, MUT); doc.text(b.v.toUpperCase(), M, yy); yy += 6; }
            else if (b.t === 'gap') { yy += 3; }
            else { doc.setFont('Inter', 'normal'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, INK); doc.text(b.v, M, yy); yy += 4.6; }
          });
        }

        function draw(pageH) {
        PAGE_H = pageH; BOT = pageH - 47; y = 0;
        band(true);
        meta();
        head();

        doc.setFont('Inter', 'normal'); doc.setFontSize(9); doc.setTextColor.apply(doc, INK);
        (d.items || []).forEach(function (it, i) {
          var lines = doc.splitTextToSize(String(it.desc || ''), 84);
          var h = Math.max(7, lines.length * 4.8);
          if (y + h > BOT) { doc.addPage([W, PAGE_H], 'p'); band(false); y = 46; head(); doc.setFont('Inter', 'normal'); doc.setFontSize(9); doc.setTextColor.apply(doc, INK); }
          doc.text(String(i + 1), M + 2, y);
          doc.text(lines, M + 10, y);
          doc.text(String(it.qty), M + 114, y, { align: 'right' });
          doc.text(money(C, it.price, cur, lang).replace(/[^\d.,\s-]/g, '').trim(), M + 152, y, { align: 'right' });
          doc.text(money(C, (Number(it.qty) || 0) * (Number(it.price) || 0), cur, lang).replace(/[^\d.,\s-]/g, '').trim(), W - M, y, { align: 'right' });
          y += h;
          doc.setDrawColor.apply(doc, LINE); doc.setLineWidth(0.2); doc.line(M, y - 3, W - M, y - 3);
        });

        y += 6;
        function row(l, v, strong, color) {
          doc.setFont('Inter', strong ? 'bold' : 'normal'); doc.setFontSize(strong ? 11 : 9);
          doc.setTextColor.apply(doc, strong ? NAVY : MUT); doc.text(l, W - M - 34, y, { align: 'right' });
          doc.setTextColor.apply(doc, strong ? NAVY : INK); doc.text(v, W - M, y, { align: 'right' });
          y += strong ? 6 : 5.5;
        }
        row(T('subtotal'), money(C, tt.subtotal, cur, lang));
        if (tt.discount) row(T('discount'), '−' + money(C, tt.discount, cur, lang));
        if (tt.tax) row((d.taxName || T('tax')) + ' ' + (d.taxRate || 0) + '%', money(C, tt.tax, cur, lang));
        doc.setDrawColor.apply(doc, GOLD); doc.setLineWidth(0.4); doc.line(W - M - 70, y - 2, W - M, y - 2); y += 4;
        row(T('total'), money(C, tt.total, cur, lang), true);
        if (tt.withholding) row(T('withholding') + ' ' + (d.withholdingRate || 0) + '%', '−' + money(C, tt.withholding, cur, lang));
        if (tt.paid) row(T('paid'), money(C, tt.paid, cur, lang));
        if (tt.lateFee) row(T('lateFee'), '+' + money(C, tt.lateFee, cur, lang));
        if (tt.paid || tt.withholding || tt.lateFee) row(T('balanceDue'), money(C, tt.due, cur, lang), true);

        var bl = blockLayout();
        var bh = bl ? bl.height : 0;
        /* A long invoice can reach the bottom of its last page: give the payment
           block and the notes a fresh page rather than letting them run into the
           footer. */
        var moved = false;
        if (bl && y + 6 + bh > PAGE_H - 22) { doc.addPage([W, PAGE_H], 'p'); band(false); y = 46; moved = true; }
        var startY = moved ? y + 6 : Math.max(y + 6, (PAGE_H - 19) - bh);
        if (bl) drawBlock(bl, startY);
        footer();
        return { need: y + bh + 30, pages: doc.getNumberOfPages() };
        }

        /* Always A4: an invoice is filed, printed and imported into accounting
           software, and any other page size looks wrong there. The empty space
           on a short invoice is normal; the payment block stays anchored above
           the footer. */
        draw(297);

        var name = String(d.number || 'document').replace(/[^\w.-]+/g, '-') + '.pdf';
        return { b64: doc.output('datauristring').split(',')[1], name: name };
      });
    });
  }

  function download(id) {
    if (busy) return;
    var U = root.NiloUI;
    busy = true;
    var btn = document.querySelector('[data-act="pdf-doc"][data-id="' + id + '"]');
    var was = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '…'; }
    build(id).then(function (out) {
      var bin = atob(out.b64), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var blob = new Blob([arr], { type: 'application/pdf' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = out.name; a.rel = 'noopener';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    }).catch(function (e) {
      if (U && U.toast) U.toast(String((e && e.message) || e));
    }).then(function () {
      busy = false;
      if (btn) { btn.disabled = false; btn.textContent = was; }
    });
  }

  root.NiloPDF = { latin: function (lang) { return !!LATIN[lang]; }, label: label, download: download, build: build };
})(window);
