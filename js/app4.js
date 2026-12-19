/* Nilo Freelance v3 modules: PIN lock + encrypted backup, notifications, payment QR, receipts, ICS, hours report,
   fees/real profit, budget mode, yearly goal + streak, client profiles + rating, canned messages, professions,
   forms library, accountant report, FX snapshot at issue, import presets, themes + logo size, pricing tool. */
(function () {
  'use strict';
  var U = window.NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData, LIB = NiloLib;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc, bi = U.bi, f = U.f, inp = U.inp, sel = U.sel, st = U.st, nd = U.nd, money = U.money, fmtDate = U.fmtDate, icon = U.icon;
  var L = U.L, dl = U.dl;
  function today() { return C.todayISO(); }
  var ui = U.ui = U.ui || {};
  ui.msgKind = ui.msgKind || 'negotiate'; ui.formKind = ui.formKind || 'quoteForm'; ui.formClient = ''; ui.formPeriod = '';
  ui.hoursFrom = ui.hoursFrom || today().slice(0, 7) + '-01'; ui.hoursTo = ui.hoursTo || today();
  ui.pricing = ui.pricing || { basic: { price: 0, features: '' }, standard: { price: 0, features: '' }, premium: { price: 0, features: '' }, currency: '' };
  function T(k, lang) { return I.t(k, lang || L()); }
  function fillMsg(str, v) { return String(str).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }); }

  /* ---------- PIN lock ---------- */
  var unlocked = false;
  function lockOverlay() {
    if (unlocked || document.getElementById('lock-ov')) return;
    /* The sealed vault has its own lock screen; two locks in a row is one too many. */
    if (window.NiloSeal && window.NiloSeal.isSealed()) return;
    var set = st().settings; if (!set.lock) return;
    var d = document.createElement('div'); d.id = 'lock-ov'; d.className = 'lock-ov';
    d.innerHTML = '<div class="lock-card"><b class="lock-brand">Nilo Freelance</b><p class="muted">' + esc(t('lockedNote')) + '</p>' +
      '<input type="password" id="lock-pin" inputmode="numeric" autocomplete="off" placeholder="' + esc(t('pinEnter')) + '">' +
      '<button class="btn primary" id="lock-go">' + esc(t('unlock')) + '</button><p class="muted" id="lock-err"></p></div>';
    document.body.appendChild(d);
    var pinEl = d.querySelector('#lock-pin'); pinEl.focus();
    function go() {
      C.checkPin(pinEl.value, set.lock).then(function (ok) {
        if (ok) { unlocked = true; d.remove(); }
        else { d.querySelector('#lock-err').textContent = t('pinWrong'); pinEl.value = ''; pinEl.focus(); }
      });
    }
    d.querySelector('#lock-go').onclick = go;
    pinEl.onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }
  acts['v3-pin-setup'] = function () {
    U.modal(t('pinSetup'), f(t('pinLock'), '<input type="password" name="pin" inputmode="numeric" autocomplete="off">') + '<p class="muted">' + t('pinNote') + '</p>', function (v) {
      if (!/^\d{4,8}$/.test(v.pin || '')) return t('pinWrong');
      C.makeLock(v.pin).then(function (lock) { st().settings.lock = lock; S.save(); U.render(); U.toast(t('pinSet')); });
    });
  };
  acts['v3-pin-remove'] = function () { st().settings.lock = null; S.save(); U.render(); U.toast(t('pinRemove')); };

  /* ---------- Encrypted backup ---------- */
  function backupEnc(pin) {
    C.encryptJSON(pin, S.state).then(function (payload) {
      U.download('nilo-freelance-backup-enc-' + today() + '.json', JSON.stringify(payload), 'application/json');
      U.toast(t('backupEncrypted'));
    });
  }
  acts['v3-backup-enc'] = function () {
    var set = st().settings;
    U.modal(t('pinLock'), f(t('pinEnter'), '<input type="password" name="pin" inputmode="numeric" autocomplete="off">'), function (v) {
      if (set.lock) {
        C.checkPin(v.pin, set.lock).then(function (ok) { if (!ok) { U.toast(t('pinWrong')); return; } backupEnc(v.pin); });
      } else {
        if (!/^\d{4,8}$/.test(v.pin || '')) return t('pinWrong');
        C.makeLock(v.pin).then(function (lock) { st().settings.lock = lock; S.save(); backupEnc(v.pin); });
      }
    });
  };
  function restoreEnc(file) {
  var _bad = U.checkFile(file, 'json');
  if (_bad) { U.toast(t(_bad === 'big' ? 'fileTooBig' : 'fileType')); return; }
    var rd = new FileReader();
    rd.onload = function () {
      var payload; try { payload = JSON.parse(rd.result); } catch (e) { U.toast(t('restoreBad')); return; }
      U.modal(t('pinEnter'), f(t('pinLock'), '<input type="password" name="pin" inputmode="numeric" autocomplete="off">'), function (v) {
        C.decryptJSON(v.pin, payload).then(function (obj) {
          if (!obj || !C.validateState(obj)) { U.toast(t('pinWrong')); return; }
          if (!confirm(t('restoreConfirm'))) return;
          obj = S.migrate(obj); S.replace(obj); U.render(); U.toast(t('restoreOk'));
        }).catch(function () { U.toast(t('pinWrong')); });
      });
    };
    rd.readAsText(file);
  }

  /* ---------- Notifications (local, while the app is open or installed) ---------- */
  var lastNotif = '';
  function notifyCheck() {
    var set = st().settings;
    if (!set.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    var s = st(), td = today(), w = C.addDays(td, 7);
    var ov = s.documents.filter(function (d) { return d.type === 'invoice' && d.status !== 'draft' && C.effectiveStatus(d) === 'overdue'; }).length;
    var due = s.tasks.filter(function (x) { return x.status !== 'done' && x.due && x.due >= td && x.due <= w; }).length +
      s.projects.filter(function (p) { return p.status !== 'done' && p.deadline && p.deadline >= td && p.deadline <= w; }).length;
    var fu = (s.leads || []).filter(function (l) { return l.stage !== 'won' && l.stage !== 'lost' && l.followUp && l.followUp <= td; }).length;
    var key = ov + '/' + due + '/' + fu;
    if (key === lastNotif || !(ov + due + fu)) return;
    lastNotif = key;
    try { new Notification('Nilo Freelance', { body: t('notifOverdue') + ': ' + ov + ' · ' + t('notifDue') + ': ' + due + ' · ' + t('notifFollow') + ': ' + fu }); } catch (e) {}
  }
  setInterval(notifyCheck, 3600000);
  setTimeout(notifyCheck, 8000);
  acts['v3-notify'] = function () {
    var set = st().settings;
    if (!('Notification' in window)) { U.toast(t('notifyUnsupported')); return; }
    if (set.notify) { set.notify = false; S.save(); U.render(); U.toast(t('notifyOff')); return; }
    Notification.requestPermission().then(function (p) {
      if (p === 'granted') { set.notify = true; S.save(); U.render(); U.toast(t('notifyOn')); notifyCheck(); }
      else U.toast(t('notifyDenied'));
    });
  };

  /* ---------- Payment QR + FX line on printed invoices ---------- */
  var origPrintDoc = views.printdoc;
  views.printdoc = function (id) {
    var h = origPrintDoc(id);
    var d = S.find('documents', id); if (!d) return h;
    /* Real PDF for the Latin document languages. Arabic, Urdu, Hindi and Chinese
       keep the print path: jsPDF cannot shape those scripts, and a broken
       invoice is worse than a print dialog. */
    var dl = DT.LOCALES[d.lang] ? d.lang : 'en';
    if (window.NiloPDF && NiloPDF.latin(dl)) {
      h = h.replace('<button class="btn primary" data-act="do-print">',
        '<button class="btn ghost" data-act="pdf-doc" data-id="' + esc(d.id) + '">' + esc(NiloPDF.label(dl)) + '</button><button class="btn primary" data-act="do-print">');
      /* The "choose Save as PDF in the print window" hint is wrong once a real
         download button is sitting next to it. */
      h = h.replace(/<div class="print-bar">([\s\S]*?)<span class="muted">[^<]*<\/span>/, '<div class="print-bar">$1');
    }
    if (d.type !== 'invoice') return h;
    var set = st().settings, lang = dl, extra = '';
    var q = C.payQr(set);
    if (q && window.qrcode) {
      try {
        var qr = window.qrcode(0, 'M'); qr.addData(q.data); qr.make();
        extra += '<div class="p-qr">' + qr.createSvgTag({ cellSize: 3, margin: 0, scalable: true }) + '<small>' + esc(T('scanToPay', lang)) + '</small></div>';
      } catch (e) {}
    }
    if (d.fx && d.currency && d.fx.base && d.currency !== d.fx.base) {
      var eq = C.fxAt(C.docTotals(d).total, d.currency, d.fx);
      if (eq != null) extra += '<div class="p-fx"><small>' + esc(T('fxAtIssue', lang)) + ': ' + esc(d.fx.date) + ' · ' + esc(T('baseEquiv', lang)) + ' ' + esc(C.formatMoney(eq, d.fx.base, lang, set.digits)) + '</small></div>';
    }
    if (extra) h = h.replace('<div class="p-foot">', extra + '<div class="p-foot">');
    if (set.logoSize && set.logoSize !== 'md') h = h.replace('class="paper ', 'class="paper plogo-' + esc(set.logoSize) + ' ');
    return h;
  };

  /* ---------- Receipt print ---------- */
  views.printreceipt = function (txId) {
    var x = S.find('transactions', txId); if (!x || x.kind !== 'income') return '<p>—</p>';
    var set = st().settings, lang = DT.LOCALES[set.docLang] ? set.docLang : 'en', rtl = U.isRtl(lang), E = rtl ? bi : esc;
    var c = S.find('clients', x.clientId) || {}, doc = x.docId ? S.find('documents', x.docId) : null;
    var no = 'R-' + String(x.id).replace(/[^0-9a-z]/gi, '').slice(-6).toUpperCase();
    var html = '<div class="paper tpl-modern" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '">' +
      '<div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + E(set.businessName) + '</b></div></div>' +
      '<div class="p-title"><h1>' + T('paymentReceipt', lang) + '</h1><div class="p-num">' + bi(no) + '</div></div></div>' +
      '<div class="p-meta"><div><small>' + T('receivedFrom', lang) + '</small><div><b>' + E(c.name || '—') + '</b>' + (c.company ? '<br>' + E(c.company) : '') + '</div></div>' +
      '<div class="p-dates"><div><small>' + T('date', lang) + '</small> ' + fmtDate(x.date, lang) + '</div>' + (doc ? '<div><small>' + T('forInvoiceNo', lang) + '</small> ' + bi(doc.number) + '</div>' : (x.note ? '<div><small>' + T('forInvoiceNo', lang) + '</small> ' + bi(x.note) + '</div>' : '')) + '</div></div>' +
      '<table class="p-tbl"><thead><tr><th>' + T('description', lang) + '</th><th class="n">' + T('receivedAmount', lang) + '</th></tr></thead><tbody><tr><td>' + (doc ? T('forInvoiceNo', lang) + ' ' + bi(doc.number) : E(x.note || T('paymentReceipt', lang))) + '</td><td class="n"><b>' + esc(C.formatMoney(x.amount, x.currency, lang, set.digits)) + '</b></td></tr></tbody></table>' +
      '<div class="p-note"><small>' + T('receiptThanks', lang) + '</small></div><div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/money');
  };
  acts['v3-tx-receipt'] = function (el) { location.hash = '#/print/receipt/' + el.dataset.id; };
  acts['pdf-doc'] = function (el) { if (window.NiloPDF) NiloPDF.download(el.dataset.id); };

  /* ---------- ICS export ---------- */
  acts['v3-ics'] = function () {
    var ics = C.buildICS(st(), C.addMonths(today(), -3), C.addMonths(today(), 12));
    U.download('nilo-deadlines-' + today() + '.ics', ics, 'text/calendar;charset=utf-8');
    U.toast(t('exportIcs'));
  };

  /* ---------- Hours report ---------- */
  function hoursBody(lang) {
    var s = st(), r = C.hoursReport(s, ui.hoursFrom, ui.hoursTo), base = s.settings.baseCurrency;
    var h = '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + T('date', lang) + '</th><th>' + T('client', lang) + '</th><th>' + T('project', lang) + '</th><th class="num">' + T('hours', lang) + '</th><th class="num">' + T('value', lang) + '</th></tr></thead><tbody>' +
      (r.rows.length ? r.rows.map(function (x) {
        return '<tr><td>' + fmtDate(x.date, lang) + '</td><td>' + esc(U.clientName(x.clientId)) + '</td><td>' + esc(U.projectName(x.projectId)) + '</td><td class="num">' + dl(lang, C.formatHours(x.hours)) + '</td><td class="num">' + (x.value ? money(x.value, x.currency || base, lang) : '—') + '</td></tr>';
      }).join('') : '<tr><td colspan="5" class="center muted">—</td></tr>') + '</tbody></table></div>';
    if (r.byClient.length) h += '<div class="card"><div class="card-h"><h3>' + T('client', lang) + '</h3></div>' + r.byClient.map(function (x) {
      var val = Object.keys(x.value).map(function (cur) { return money(x.value[cur], cur, lang); }).join(' + ');
      return '<div class="kv"><span>' + esc(U.clientName(x.clientId)) + '</span><b>' + dl(lang, C.formatHours(x.hours)) + (val ? ' · ' + val : '') + '</b></div>';
    }).join('') + '</div>';
    return h;
  }
  views.hours = function () {
    var h = '<div class="page-h"><h1>' + t('hoursReport') + '</h1><button class="btn primary" data-act="v3-print-hours">' + t('printHours') + '</button></div><p class="muted">' + t('hoursReportNote') + '</p>';
    h += '<div class="card"><div class="row wrap"><label class="fld"><span>' + t('fromDate') + '</span><input type="date" data-v3ui="hoursFrom" value="' + esc(ui.hoursFrom) + '"></label><label class="fld"><span>' + t('toDate') + '</span><input type="date" data-v3ui="hoursTo" value="' + esc(ui.hoursTo) + '"></label></div></div>';
    h += hoursBody(L());
    return U.shell('hours', h);
  };
  views.printhours = function () {
    var set = st().settings, lang = DT.LOCALES[set.docLang] ? set.docLang : 'en', rtl = U.isRtl(lang);
    var html = '<div class="paper report tpl-modern" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + esc(set.businessName) + '</b></div></div><div class="p-title"><h1>' + T('hoursReport', lang) + '</h1><div class="p-num">' + fmtDate(ui.hoursFrom, lang) + ' – ' + fmtDate(ui.hoursTo, lang) + '</div></div></div>' + hoursBody(lang) + '<div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/hours');
  };
  acts['v3-print-hours'] = function () { location.hash = '#/print/hours/x'; };

  /* ---------- Canned message library ---------- */
  views.messages = function () {
    var set = st().settings, lang = set.docLang, c = S.find('clients', ui.msgClient) || {};
    var body = fillMsg(LIB.canned(ui.msgKind, lang), { name: c.name || '[name]', amount: '[amount]', project: '[project]', business: set.businessName || '' });
    var h = '<div class="page-h"><h1>' + t('msgLib') + '</h1></div><p class="muted">' + t('msgLibNote') + '</p>';
    h += '<div class="seg">' + LIB.cannedKinds.map(function (k) { return '<button class="' + (ui.msgKind === k ? 'on' : '') + '" data-act="v3-msg-kind" data-v="' + k + '">' + t('msg_' + k) + '</button>'; }).join('') + '</div>';
    h += '<div class="card form"><label class="fld"><span>' + t('client') + '</span><select data-v3ui="msgClient"><option value="">—</option>' + st().clients.map(function (x) { return '<option value="' + x.id + '"' + (x.id === ui.msgClient ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld"><span>' + t('docLanguage') + '</span><select data-v3set="docLang">' + U.langOpts(lang) + '</select></label>' +
      '<textarea id="v3-msg" rows="7" dir="' + (U.isRtl(lang) ? 'rtl' : 'ltr') + '">' + esc(body) + '</textarea>' +
      '<div class="row"><button class="btn primary" data-act="v3-copy-msg">' + t('useMessage') + '</button></div></div>';
    return U.shell('messages', h);
  };
  acts['v3-msg-kind'] = function (el) { ui.msgKind = el.dataset.v; U.render(); };
  acts['v3-copy-msg'] = function () {
    var el = document.getElementById('v3-msg'); if (!el) return;
    (navigator.clipboard ? navigator.clipboard.writeText(el.value) : Promise.reject()).then(function () { U.toast(t('copied')); }, function () { el.select(); document.execCommand('copy'); U.toast(t('copied')); });
  };

  /* ---------- Forms library ---------- */
  views.formlib = function () {
    var set = st().settings;
    var h = '<div class="page-h"><h1>' + t('forms') + '</h1><button class="btn primary" data-act="v3-print-form">' + t('printForm') + '</button></div><p class="muted">' + t('formsNote') + '</p>';
    h += '<div class="seg">' + LIB.formKinds.map(function (k) { return '<button class="' + (ui.formKind === k ? 'on' : '') + '" data-act="v3-form-kind" data-v="' + k + '">' + t('form_' + k) + '</button>'; }).join('') + '</div>';
    h += '<div class="card form"><label class="fld"><span>' + t('client') + '</span><select data-v3ui="formClient"><option value="">—</option>' + st().clients.map(function (x) { return '<option value="' + x.id + '"' + (x.id === ui.formClient ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
      '<label class="fld"><span>' + t('period') + '</span><input data-v3ui="formPeriod" value="' + esc(ui.formPeriod) + '" placeholder="2026-12"></label></div>';
    var fm = LIB.form(ui.formKind, set.docLang), c = S.find('clients', ui.formClient) || {};
    var body = C.fillTemplate(fm[1], { freelancer: set.businessName, client: c.name || '', project: '', date: fmtDate(today(), set.docLang), period: ui.formPeriod, amount: '' });
    h += '<div class="card"><div class="card-h"><h3>' + esc(fm[0]) + '</h3></div><pre class="form-prev" dir="' + (U.isRtl(set.docLang) ? 'rtl' : 'ltr') + '">' + esc(body) + '</pre></div>';
    return U.shell('formlib', h);
  };
  acts['v3-form-kind'] = function (el) { ui.formKind = el.dataset.v; U.render(); };
  acts['v3-print-form'] = function () { location.hash = '#/print/form/x'; };
  views.printform = function () {
    var set = st().settings, lang = DT.LOCALES[set.docLang] ? set.docLang : 'en', rtl = U.isRtl(lang), E = rtl ? bi : esc;
    var fm = LIB.form(ui.formKind, lang), c = S.find('clients', ui.formClient) || {};
    var body = C.fillTemplate(fm[1], { freelancer: set.businessName, client: c.name || '', project: '', date: fmtDate(today(), lang), period: ui.formPeriod, amount: '' });
    var paras = String(body).split(/\n/).map(function (l) { return l.trim() ? '<p>' + E(l) + '</p>' : '<br>'; }).join('');
    var html = '<div class="paper tpl-' + esc(set.template || 'modern') + '" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + E(set.businessName) + '</b></div></div><div class="p-title"><h1 class="small-h">' + E(fm[0]) + '</h1></div></div><div class="agr-body">' + paras + '</div><div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/formlib');
  };

  /* ---------- Pricing comparison tool ---------- */
  function priceConvert(a, cur) {
    var set = st().settings; if (!cur || cur === set.baseCurrency) return a;
    return C.convert(a, set.baseCurrency, cur, C.ratesOf(set));
  }
  views.pricing = function () {
    var set = st().settings, cur = ui.pricing.currency || set.baseCurrency, p = ui.pricing;
    var h = '<div class="page-h"><h1>' + t('pricingTool') + '</h1><button class="btn primary" data-act="v3-print-pricing">' + t('printPricing') + '</button></div><p class="muted">' + t('pricingNote') + '</p>';
    h += '<div class="card form"><div class="three">' + ['basic', 'standard', 'premium'].map(function (k) {
      return '<div><b>' + t('tier_' + k) + '</b>' + f(t('price') + ' (' + set.baseCurrency + ')', '<input data-v3price="' + k + '" data-k="price" type="text" min="0" step="any" inputmode="decimal" value="' + esc(p[k].price || '') + '">') + f(t('tierFeatures'), '<textarea data-v3price="' + k + '" data-k="features" rows="3">' + esc(p[k].features) + '</textarea>') + '</div>';
    }).join('') + '</div>' + f(t('showInCurrency'), '<select data-v3price="_" data-k="currency">' + U.curOpts().map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === cur ? ' selected' : '') + '>' + c[0] + '</option>'; }).join('') + '</select>') + '</div>';
    h += '<div class="tiers">' + ['basic', 'standard', 'premium'].map(function (k) {
      var v = priceConvert(Number(p[k].price) || 0, cur);
      return '<div class="card tier-card"><h3>' + t('tier_' + k) + '</h3><div class="tier-price">' + (v ? money(v, cur) : '—') + '</div><p class="muted">' + esc(p[k].features).replace(/\n/g, '<br>') + '</p></div>';
    }).join('') + '</div><p class="muted note">' + t('comparisonNote') + '</p>';
    return U.shell('pricing', h);
  };
  acts['v3-print-pricing'] = function () { location.hash = '#/print/pricing/x'; };
  views.printpricing = function () {
    var set = st().settings, lang = DT.LOCALES[set.docLang] ? set.docLang : 'en', rtl = U.isRtl(lang), cur = ui.pricing.currency || set.baseCurrency, p = ui.pricing;
    var cols = ['basic', 'standard', 'premium'].map(function (k) {
      var v = priceConvert(Number(p[k].price) || 0, cur);
      return '<div class="p-tier"><h3>' + T('tier_' + k, lang) + '</h3><div class="tier-price">' + (v ? esc(C.formatMoney(v, cur, lang, set.digits)) : '—') + '</div><p>' + (rtl ? bi : esc)(p[k].features).replace(/\n/g, '<br>') + '</p></div>';
    }).join('');
    var html = '<div class="paper tpl-modern" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + esc(set.businessName) + '</b></div></div><div class="p-title"><h1>' + T('pricingTool', lang) + '</h1></div></div><div class="p-tiers">' + cols + '</div><div class="p-note"><small>' + T('comparisonNote', lang) + '</small></div><div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/pricing');
  };

  /* ---------- Client profile + rating ---------- */
  function stars(n, id) {
    var h = '<span class="stars">';
    for (var i = 1; i <= 5; i++) h += '<button class="star' + (i <= (n || 0) ? ' on' : '') + '" data-act="v3-rate" data-id="' + id + '" data-v="' + i + '" aria-label="' + i + '">★</button>';
    return h + '</span>';
  }
  views.client = function () {
    var id = (location.hash.split('/')[2] || ''), c = S.find('clients', id);
    if (!c) { location.hash = '#/clients'; return ''; }
    var s = st(), base = s.settings.baseCurrency, punc = C.clientPunctuality(s, id, today());
    var projs = s.projects.filter(function (p) { return p.clientId === id; });
    var docs = s.documents.filter(function (d) { return d.clientId === id; }).sort(function (a, b) { return a.issueDate < b.issueDate ? 1 : -1; });
    var txs = s.transactions.filter(function (x) { return x.clientId === id; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var pd = C.profitDetail(s, '', '').byClient.filter(function (r) { return r.id === id; })[0];
    var h = '<div class="page-h"><a class="btn ghost" href="#/clients">' + (U.isRtl() ? '→' : '←') + ' ' + t('back') + '</a><button class="btn ghost" data-act="edit-client" data-id="' + id + '">' + t('edit') + '</button></div>';
    h += '<div class="card profile-h"><h2>' + esc(c.name) + '</h2>' + (c.company ? '<p>' + esc(c.company) + '</p>' : '') + '<p class="muted">' + [c.email, c.phone, c.address].filter(Boolean).map(esc).join(' · ') + '</p></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('clientRating') + '</h3></div>';
    if (punc.score == null) h += '<p class="muted">' + t('noRating') + '</p>';
    else h += '<div class="stats">' + U.stat(t('paysOnTime'), nd(punc.score) + '/5', punc.score >= 3.5 ? 'in' : 'warn', t('onTimeInv') + ': ' + nd(punc.onTime) + ' · ' + t('lateInv') + ': ' + nd(punc.late)) + U.stat(t('avgDaysLate'), nd(punc.avgLate), punc.avgLate ? 'warn' : 'in', '') + '</div>';
    h += '<div class="kv"><span>' + t('myRating') + '</span>' + stars(c.rating, id) + '</div>';
    h += f(t('revisions'), '<input data-v3client="revisions" data-id="' + id + '" type="text" min="0" inputmode="numeric" value="' + esc(c.revisions || 0) + '">');
    h += '<p class="muted">' + t('ratingNote') + '</p></div>';
    if (pd) h += '<div class="card"><div class="card-h"><h3>' + t('realProfit') + '</h3></div><div class="stats">' +
      U.stat(t('incomeGross'), money(pd.income, base), 'in', '') + U.stat(t('fees'), money(pd.fees, base), 'out', '') + U.stat(t('expense'), money(pd.expense, base), 'out', '') + U.stat(t('realProfit'), money(pd.profit, base), pd.profit >= 0 ? 'in' : 'out', t('taxReserve') + ': ' + money(pd.taxReserve, base)) + '</div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('projects') + '</h3></div>' + (projs.length ? '<ul class="list">' + projs.map(function (p) { return '<li><span class="grow">' + esc(p.name) + '</span><span class="chip">' + esc(p.status || '') + '</span></li>'; }).join('') + '</ul>' : '<p class="muted">—</p>') + '</div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('activity') + '</h3></div><div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('date') + '</th><th>' + t('description') + '</th><th class="num">' + t('amount') + '</th></tr></thead><tbody>' +
      docs.map(function (d) { return '<tr class="click" data-go="#/doc/' + d.id + '"><td>' + fmtDate(d.issueDate) + '</td><td>' + esc(U.typeLabel(d.type)) + ' ' + nd(esc(d.number)) + '</td><td class="num">' + money(C.docTotals(d).total, d.currency) + '</td></tr>'; }).join('') +
      txs.map(function (x) { return '<tr><td>' + fmtDate(x.date) + '</td><td>' + esc(x.note || (x.kind === 'income' ? t('income') : t('expense'))) + '</td><td class="num"><b class="' + x.kind + '">' + (x.kind === 'income' ? '+' : '−') + money(x.amount, x.currency) + '</b></td></tr>'; }).join('') +
      '</tbody></table></div></div>';
    return U.shell('clients', h);
  };
  acts['v3-rate'] = function (el, id) { var c = S.find('clients', id); if (c) { c.rating = Number(el.dataset.v); S.save(); U.render(); } };
  acts['v3-open-client'] = function (el) { location.hash = '#/client/' + el.dataset.id; };

  /* ---------- Real profit card in reports + accountant ---------- */
  var prevExtras = U.reportExtras;
  U.reportExtras = function (month) {
    var h = prevExtras ? prevExtras(month) : '';
    var s = st(), base = s.settings.baseCurrency, year = month.slice(0, 4);
    var pd = C.profitDetail(s, month + '-01', month + '-31').byClient;
    h += '<div class="card"><div class="card-h"><h3>' + t('realProfit') + '</h3><span class="chip">' + base + '</span></div><p class="muted">' + t('profitNote') + '</p>' +
      (pd.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('client') + '</th><th class="num">' + t('incomeGross') + '</th><th class="num">' + t('fees') + '</th><th class="num">' + t('expense') + '</th><th class="num">' + t('taxReserve') + '</th><th class="num">' + t('realProfit') + '</th></tr></thead><tbody>' + pd.map(function (r) {
        return '<tr><td>' + esc(U.clientName(r.id)) + '</td><td class="num">' + money(r.income, base) + '</td><td class="num">' + money(r.fees, base) + '</td><td class="num">' + money(r.expense, base) + '</td><td class="num">' + money(r.taxReserve, base) + '</td><td class="num"><b>' + money(r.profit, base) + '</b></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="muted">' + t('noData') + '</p>') + '</div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('accountant') + '</h3></div><p class="muted">' + t('accountantNote') + '</p><button class="btn primary" data-act="v3-print-accountant" data-v="' + year + '">' + t('printAccountant') + '</button></div>';
    return h;
  };
  acts['v3-print-accountant'] = function (el) { location.hash = '#/print/accountant/' + (el.dataset.v || String(new Date().getFullYear())); };
  views.printaccountant = function (year) {
    year = year || String(new Date().getFullYear());
    var s = st(), set = s.settings, lang = DT.LOCALES[set.docLang] ? set.docLang : 'en', rtl = U.isRtl(lang), base = set.baseCurrency;
    var M = function (a) { return esc(C.formatMoney(a, base, lang, set.digits)); };
    var pd = C.profitDetail(s, year + '-01-01', year + '-12-31');
    var tot = pd.byClient.reduce(function (a, r) { a.income += r.income; a.fees += r.fees; a.expense += r.expense; a.tax += r.taxReserve; a.profit += r.profit; return a; }, { income: 0, fees: 0, expense: 0, tax: 0, profit: 0 });
    var hrs = C.hoursReport(s, year + '-01-01', year + '-12-31').rows.reduce(function (a, r) { return a + r.hours; }, 0);
    var qs = C.quarterSummary(s, Number(year));
    var html = '<div class="paper report tpl-modern" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + esc(set.businessName) + '</b>' + (set.taxId ? '<br>' + esc(T('taxId', lang)) + ': ' + esc(set.taxId) : '') + '</div></div><div class="p-title"><h1>' + T('accountant', lang) + '</h1><div class="p-num">' + dl(lang, year) + '</div></div></div>' +
      '<table class="p-tbl"><thead><tr><th>' + T('quarter', lang) + '</th><th class="n">' + T('totalIn', lang) + '</th><th class="n">' + T('totalOut', lang) + '</th><th class="n">' + T('net', lang) + '</th></tr></thead><tbody>' + qs.map(function (q) { return '<tr><td>Q' + dl(lang, String(q.q)) + '</td><td class="n">' + M(q.income) + '</td><td class="n">' + M(q.expense) + '</td><td class="n">' + M(q.net) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<table class="p-tbl"><thead><tr><th>' + T('client', lang) + '</th><th class="n">' + T('incomeGross', lang) + '</th><th class="n">' + T('feesTotal', lang) + '</th><th class="n">' + T('expense', lang) + '</th><th class="n">' + T('taxReserve', lang) + '</th><th class="n">' + T('realProfit', lang) + '</th></tr></thead><tbody>' + pd.byClient.map(function (r) {
        return '<tr><td>' + esc(U.clientName(r.id)) + '</td><td class="n">' + M(r.income) + '</td><td class="n">' + M(r.fees) + '</td><td class="n">' + M(r.expense) + '</td><td class="n">' + M(r.taxReserve) + '</td><td class="n">' + M(r.profit) + '</td></tr>';
      }).join('') + '<tr><td><b>' + T('total', lang) + '</b></td><td class="n"><b>' + M(tot.income) + '</b></td><td class="n"><b>' + M(tot.fees) + '</b></td><td class="n"><b>' + M(tot.expense) + '</b></td><td class="n"><b>' + M(tot.tax) + '</b></td><td class="n"><b>' + M(tot.profit) + '</b></td></tr></tbody></table>' +
      '<div class="p-note"><small>' + T('hours', lang) + '</small><div>' + dl(lang, C.formatHours(C.round2(hrs))) + '</div></div>' +
      '<div class="p-note"><small>' + T('fxNote', lang) + '</small></div><div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/reports');
  };

  /* ---------- Budget + goal + streak dashboard cards ---------- */
  function dashExtras() {
    var s = st(), set = s.settings, base = set.baseCurrency, month = today().slice(0, 7), h = '';
    var bs = C.budgetStatus(s, month);
    if (bs.need > 0) h += '<div class="card"><div class="card-h"><h3>' + t('budget') + '</h3><span class="chip">' + base + '</span></div><div class="stats">' +
      U.stat(t('budgetNeed'), money(bs.need, base), 'warn', '') + U.stat(t('earnedSoFar'), money(bs.income, base), 'in', '') + U.stat(t('remaining'), money(bs.remaining, base), bs.remaining > 0 ? 'out' : 'in', bs.daysMissing != null ? t('daysMissing') + ': ' + nd(bs.daysMissing) : '') + '</div></div>';
    if (Number(set.goalYearly) > 0) {
      var yr = C.profitDetail(s, month.slice(0, 4) + '-01-01', month.slice(0, 4) + '-12-31').byClient.reduce(function (a, r) { return a + r.income; }, 0);
      var pct = Math.min(100, Math.round(yr / Number(set.goalYearly) * 100));
      h += '<div class="card"><div class="card-h"><h3>' + t('yearlyGoal') + '</h3><span class="chip">' + nd(pct) + '%</span></div><div class="bar big"><i style="width:' + pct + '%"></i></div><div class="kv"><span>' + t('earnedSoFar') + '</span><b>' + money(C.round2(yr), base) + ' / ' + money(Number(set.goalYearly), base) + '</b></div></div>';
    }
    var streak = C.workStreak(s, today());
    if (streak > 0) h += '<div class="card"><div class="card-h"><h3>' + t('streak') + '</h3></div><div class="streak-num">' + nd(streak) + '</div><p class="muted">' + t('streakNote') + '</p></div>';
    return h;
  }

  /* ---------- v3 settings card ---------- */
  function v3SettingsCard() {
    var set = st().settings, base = set.baseCurrency;
    var h = '<div class="card form" id="v3-settings"><div class="card-h"><h3>' + t('pinLock') + ' · ' + t('encryptedBackup') + '</h3></div><p class="muted">' + t('pinNote') + '</p><div class="row wrap">' +
      (set.lock ? '<button type="button" class="btn ghost" data-act="v3-pin-remove">' + t('pinRemove') + '</button>' : '<button type="button" class="btn ghost" data-act="v3-pin-setup">' + t('pinSetup') + '</button>') +
      '<button type="button" class="btn ghost" data-act="v3-backup-enc">' + t('backupEncrypted') + '</button><label class="btn ghost">' + t('restoreEncrypted') + '<input type="file" id="v3-restore-enc" accept="application/json,.json" hidden></label></div>' +
      '<div class="card-h"><h3>' + t('notifications') + '</h3></div><p class="muted">' + t('notifyNote') + '</p><div><button type="button" class="btn ghost" data-act="v3-notify">' + (set.notify ? t('notifyOff') : t('notifyOn')) + '</button></div>' +
      '<div class="card-h"><h3>' + t('budget') + '</h3></div>' +
      (set.budgetItems || []).map(function (b, i) { return '<div class="pm-row"><input data-v3budget="' + i + '" data-k="name" value="' + esc(b.name || '') + '" placeholder="' + esc(t('costName')) + '"><input data-v3budget="' + i + '" data-k="amount" type="text" min="0" step="any" inputmode="decimal" value="' + esc(b.amount || '') + '"><button type="button" class="icon-btn" data-act="v3-budget-del" data-i="' + i + '" aria-label="' + esc(t('delete')) + '">' + icon('trash') + '</button></div>'; }).join('') +
      '<div><button type="button" class="btn ghost small" data-act="v3-budget-add">' + icon('plus') + t('addCost') + '</button></div>' +
      '<div class="two">' + f(t('savingsTarget') + ' (' + base + ')', '<input data-v3set="savingsMonthly" type="text" min="0" step="any" inputmode="decimal" value="' + esc(set.savingsMonthly || '') + '">') + f(t('dailyRateAuto') + ' (' + base + ')', '<input data-v3set="budgetDaily" type="text" min="0" step="any" inputmode="decimal" value="' + esc(set.budgetDaily || '') + '">') + '</div><p class="muted">' + t('budgetDailyNote') + '</p>' +
      f(t('goalYearlyNote') + ' (' + base + ')', '<input data-v3set="goalYearly" type="text" min="0" step="any" inputmode="decimal" value="' + esc(set.goalYearly || '') + '">') +
      '<div class="card-h"><h3>' + t('profession') + '</h3></div><p class="muted">' + t('professionNote') + '</p><div class="row">' +
      '<select data-v3set="profession"><option value="">—</option>' + ['designer', 'developer', 'writer', 'translator', 'marketer'].map(function (p) { return '<option value="' + p + '"' + (set.profession === p ? ' selected' : '') + '>' + esc(t('prof_' + p)) + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="btn ghost" data-act="v3-apply-prof">' + t('applyProfession') + '</button></div>' +
      '<div class="card-h"><h3>' + t('importFrom') + '</h3></div><p class="muted">' + t('importPresetNote') + '</p><div class="row wrap">' +
      '<label class="btn ghost">' + t('importWave') + ': ' + t('clients') + '<input type="file" id="v3-imp-wave-clients" accept=".csv,text/csv" hidden></label>' +
      '<label class="btn ghost">' + t('importInvoices') + '<input type="file" id="v3-imp-wave-invoices" accept=".csv,text/csv" hidden></label>' +
      '<label class="btn ghost">' + t('importFreshBooks') + ': ' + t('clients') + '<input type="file" id="v3-imp-fb-clients" accept=".csv,text/csv" hidden></label>' +
      '<label class="btn ghost">' + t('importFreshBooks') + ': ' + t('expense') + '<input type="file" id="v3-imp-fb-expenses" accept=".csv,text/csv" hidden></label>' +
      '<label class="btn ghost">' + t('importTime') + '<input type="file" id="v3-imp-fb-time" accept=".csv,text/csv" hidden></label></div>' +
      '<div class="card-h"><h3>' + t('theme') + ' · ' + t('logoSize') + '</h3></div><div class="two">' +
      f(t('theme'), '<select data-v3set="theme">' + ['dark', 'light', 'sand', 'ocean', 'emerald', 'rose'].map(function (x) { var lbl = x === 'dark' || x === 'light' ? t(x) : t('theme_' + x); return '<option value="' + x + '"' + (set.theme === x ? ' selected' : '') + '>' + esc(lbl) + '</option>'; }).join('') + '</select>') +
      f(t('logoSize'), '<select data-v3set="logoSize">' + ['sm', 'md', 'lg'].map(function (x) { return '<option value="' + x + '"' + ((set.logoSize || 'md') === x ? ' selected' : '') + '>' + esc(t('logo' + x.charAt(0).toUpperCase() + x.slice(1))) + '</option>'; }).join('') + '</select>') + '</div>' +
      '<div><a class="btn ghost" href="#/hours">' + t('hoursReport') + '</a> <a class="btn ghost" href="#/messages">' + t('msgLib') + '</a> <a class="btn ghost" href="#/formlib">' + t('forms') + '</a> <a class="btn ghost" href="#/pricing">' + t('pricingTool') + '</a> <button type="button" class="btn ghost" data-act="v3-ics">' + t('exportIcs') + '</button></div></div>';
    return h;
  }
  acts['v3-budget-add'] = function () { st().settings.budgetItems = st().settings.budgetItems || []; st().settings.budgetItems.push({ name: '', amount: 0 }); U.render(); };
  acts['v3-budget-del'] = function (el) { st().settings.budgetItems.splice(Number(el.dataset.i), 1); S.save(); U.render(); };
  acts['v3-apply-prof'] = function () {
    var set = st().settings, p = set.profession; if (!p) return;
    var prof = LIB.profession(p, L());
    set.services = prof.services.join(', '); S.save(); U.render(); U.toast(t('appliedProfession'));
  };

  /* ---------- Import presets ---------- */
  function importPreset(file, preset) {
  var _bad = U.checkFile(file, 'csv');
  if (_bad) { U.toast(t(_bad === 'big' ? 'fileTooBig' : 'fileType')); return; }
    var rd = new FileReader();
    rd.onload = function () {
      var rows = C.parseCSV(rd.result), out = C.importWithPreset(preset, rows, st().settings.baseCurrency), n = 0;
      if (C.parseCSV.truncated) U.toast(t('tooManyRows'));
      (out.clients || []).forEach(function (c) { S.upsert('clients', c); n++; });
      (out.transactions || []).forEach(function (x) { S.upsert('transactions', x); n++; });
      (out.timeEntries || []).forEach(function (e) { S.upsert('timeEntries', e); n++; });
      (out.invoices || []).forEach(function (d) { S.upsert('documents', d); n++; });
      S.flush(); U.render(); U.toast(n ? t('imported') + ': ' + nd(n) : t('importNone'));
    };
    rd.readAsText(file);
  }

  /* ---------- change handler for v3 fields ---------- */
  document.addEventListener('change', function (e) {
    var el = e.target, set = st().settings;
    if (el.dataset && el.dataset.feepreset !== undefined) {
      var pr = DT.FEE_PRESETS.filter(function (p) { return p.id === el.value; })[0];
      if (pr && el.form) { el.form.elements.feePct.value = pr.pct; el.form.elements.feeFixed.value = pr.fixed; }
      return;
    }
    if (el.dataset && el.dataset.v3set !== undefined) {
      var k = el.dataset.v3set;
      set[k] = (k === 'savingsMonthly' || k === 'budgetDaily' || k === 'goalYearly') ? (Number(el.value) || 0) : el.value;
      S.save(); if (k === 'theme' || k === 'docLang') U.render(); return;
    }
    if (el.dataset && el.dataset.v3ui !== undefined) { ui[el.dataset.v3ui] = el.value; U.render(); return; }
    if (el.dataset && el.dataset.v3price !== undefined) {
      var p = el.dataset.v3price;
      if (p === '_') ui.pricing.currency = el.value;
      else ui.pricing[p][el.dataset.k] = el.dataset.k === 'price' ? (Number(el.value) || 0) : el.value;
      U.render(); return;
    }
    if (el.dataset && el.dataset.v3budget !== undefined) { var b = set.budgetItems[Number(el.dataset.v3budget)]; if (b) { b[el.dataset.k] = el.dataset.k === 'amount' ? (Number(el.value) || 0) : el.value; S.save(); } return; }
    if (el.dataset && el.dataset.v3client !== undefined) { var c = S.find('clients', el.dataset.id); if (c) { c[el.dataset.v3client] = Number(el.value) || 0; S.save(); } return; }
    if (el.id === 'v3-restore-enc' && el.files[0]) restoreEnc(el.files[0]);
    if (el.id === 'v3-imp-wave-clients' && el.files[0]) importPreset(el.files[0], 'wave_clients');
    if (el.id === 'v3-imp-wave-invoices' && el.files[0]) importPreset(el.files[0], 'wave_invoices');
    if (el.id === 'v3-imp-fb-clients' && el.files[0]) importPreset(el.files[0], 'fb_clients');
    if (el.id === 'v3-imp-fb-expenses' && el.files[0]) importPreset(el.files[0], 'fb_expenses');
    if (el.id === 'v3-imp-fb-time' && el.files[0]) importPreset(el.files[0], 'fb_time');
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.v3price !== undefined && el.dataset.k === 'features') ui.pricing[el.dataset.v3price].features = el.value;
  });

  /* ---------- afterRender hook: lock, theme, injections ---------- */
  var prevAfter = U.afterRender;
  U.afterRender = function (name, parts) {
    if (prevAfter) prevAfter(name, parts);
    var set = st().settings;
    if (set.lock && !unlocked) lockOverlay();
    if (set.theme && set.theme !== 'light' && set.theme !== 'dark') document.documentElement.setAttribute('data-theme', set.theme);
    if (name === 'settings' && !document.getElementById('v3-settings')) {
      var anchor = document.querySelector('#settings-form');
      if (anchor) anchor.insertAdjacentHTML('afterend', v3SettingsCard());
    }
    if (name === 'dashboard') {
      var content = document.querySelector('.content');
      if (content && !content.querySelector('[data-v3dash]')) { var wrap = document.createElement('div'); wrap.setAttribute('data-v3dash', '1'); wrap.innerHTML = dashExtras(); content.appendChild(wrap); }
    }
    if (name === 'doc') {
      var d = U.getDraft();
      if (d && d.type === 'invoice' && !d.fx && d.currency && d.currency !== set.baseCurrency) d.fx = C.fxSnapshot(set);
    }
    if (name === 'money') {
      Array.prototype.forEach.call(document.querySelectorAll('tr[data-act="edit-tx"]'), function (tr) {
        if (tr.querySelector('.v3-rc')) return;
        var x = S.find('transactions', tr.dataset.id);
        if (x && x.kind === 'income') { var td = tr.lastElementChild; td.insertAdjacentHTML('beforeend', ' <button class="btn sm ghost v3-rc" data-act="v3-tx-receipt" data-id="' + x.id + '">' + esc(t('paymentReceipt')) + '</button>'); }
      });
    }
    if (name === 'clients') {
      Array.prototype.forEach.call(document.querySelectorAll('tr[data-act="edit-client"]'), function (tr) {
        if (tr.querySelector('.v3-prof')) return;
        tr.firstElementChild.insertAdjacentHTML('beforeend', ' <button class="btn sm ghost v3-prof" data-act="v3-open-client" data-id="' + tr.dataset.id + '">' + esc(t('clientProfile')) + '</button>');
      });
    }
    if (name === 'more') {
      var cards = document.querySelector('.cards');
      if (cards && !cards.querySelector('[data-v3more]')) cards.insertAdjacentHTML('beforeend', '<a class="card click linkcard" data-v3more href="#/hours">' + icon('clock') + '<h3>' + esc(t('hoursReport')) + '</h3></a><a class="card click linkcard" data-v3more href="#/messages">' + icon('share') + '<h3>' + esc(t('msgLib')) + '</h3></a><a class="card click linkcard" data-v3more href="#/formlib">' + icon('doc') + '<h3>' + esc(t('forms')) + '</h3></a><a class="card click linkcard" data-v3more href="#/pricing">' + icon('calc') + '<h3>' + esc(t('pricingTool')) + '</h3></a>');
    }
  };
})();
