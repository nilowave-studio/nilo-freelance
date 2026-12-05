/* Nilo Freelance v2 modules, part 1: sharing, credit notes, milestones, receipts, agreements, board, calendar, leads. */
(function () {
  'use strict';
  var U = window.NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc, f = U.f, inp = U.inp, sel = U.sel, st = U.st, nd = U.nd, money = U.money, fmtDate = U.fmtDate, icon = U.icon;
  var ui = U.ui = { taskProject: '', calMonth: '', calc: { target: 20000, expenses: 3000, taxPct: 15, hoursPerWeek: 30, weeksOff: 5, nonBillablePct: 25 }, est: { hours: 20, rate: 0, bufferPct: 15, fixedCosts: 0 } };

  function mapOpts(list, labelFn) { return list.map(function (x) { return [x.id, labelFn(x)]; }); }
  function clientOpts(blank) { return (blank ? [['', '—']] : []).concat(mapOpts(st().clients, function (c) { return c.name; })); }
  function projOpts(blank) { return (blank ? [['', '—']] : []).concat(mapOpts(st().projects, function (p) { return p.name; })); }
  function today() { return C.todayISO(); }
  function fillMsg(str, v) { return String(str).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }); }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); return Promise.resolve();
  }
  U.FILE_LIMITS = { image: 8 * 1024 * 1024, csv: 4 * 1024 * 1024, json: 16 * 1024 * 1024, csvRows: 20000 };
  U.checkFile = function (file, kind) {
    if (!file) return 'type';
    var name = String(file.name || '').toLowerCase(), type = String(file.type || '').toLowerCase();
    if (/\.svgz?$/.test(name) || type === 'image/svg+xml') return 'type';
    if (kind === 'image' && !/^image\/(png|jpe?g|webp)$/.test(type)) return 'type';
    if (kind === 'csv' && type && !/^(text\/csv|application\/csv|text\/plain|application\/vnd\.ms-excel|text\/tab-separated-values)$/.test(type)) return 'type';
    if (kind === 'json' && type && !/^(application\/json|text\/plain|application\/octet-stream)$/.test(type)) return 'type';
    var limit = U.FILE_LIMITS[kind] || 0;
    if (limit && file.size > limit) return 'big';
    return '';
  };
  U.compressImage = function (file, cb) {
  var _bad = U.checkFile(file, 'image');
  if (_bad) { U.toast(t(_bad === 'big' ? 'fileTooBig' : 'fileType')); return; }
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 1000, r = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * r); cv.height = Math.round(img.height * r);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); cb(cv.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = function () { cb(''); };
    img.src = url;
  };

  /* ---------- Share / reminder messages ---------- */
  function docMessage(d, mode) {
    var lang = DT.LOCALES[d.lang] ? d.lang : 'ar', set = st().settings, c = S.find('clients', d.clientId) || {}, tt = C.docTotals(d);
    var days = d.dueDate ? Math.max(0, C.daysBetween(d.dueDate, today())) : 0;
    var key = mode === 'reminder' ? (days > 14 ? 'msgReminderFirm' : 'msgReminder') : (d.type === 'quote' ? 'msgQuote' : 'msgInvoice');
    var amount = U.dl(lang, C.formatMoney(mode === 'reminder' ? tt.due : tt.total, d.currency, lang, set.digits));
    return fillMsg(I.t(key, lang), { name: c.name || '', number: d.number, amount: amount, date: U.fmtDate(d.dueDate, lang), days: U.dl(lang, String(days)), business: set.businessName || '' });
  }
  U.docMessage = docMessage;
  acts['share-doc'] = function (el) {
    var d = S.find('documents', el.dataset.id) || U.getDraft(); if (!d) return;
    var msg = docMessage(d, el.dataset.mode);
    U.modal(el.dataset.mode === 'reminder' ? t('remind') : t('share'),
      '<p class="muted">' + t('shareNote') + '</p><textarea name="msg" rows="7" dir="auto">' + esc(msg) + '</textarea>' +
      '<div class="row wrap"><button type="button" class="btn ghost" data-act="msg-copy">' + t('copy') + '</button><button type="button" class="btn ghost" data-act="msg-wa" data-id="' + d.id + '">WhatsApp</button><button type="button" class="btn ghost" data-act="msg-mail" data-id="' + d.id + '">' + t('email') + '</button><button type="button" class="btn ghost" data-act="doc-print-from-share" data-id="' + d.id + '">' + t('exportPdf') + '</button></div>',
      function () {}, { submitLabel: t('close'), noFocus: true });
  };
  function msgVal() { var el = document.querySelector('.sheet [name=msg]'); return el ? el.value : ''; }
  acts['msg-copy'] = function () { copyText(msgVal()).then(function () { U.toast(t('copied')); }); };
  acts['msg-wa'] = function (el) {
    var d = S.find('documents', el.dataset.id), c = d && S.find('clients', d.clientId), ph = c && c.phone ? String(c.phone).replace(/[^0-9]/g, '') : '';
    window.open('https://wa.me/' + ph + '?text=' + encodeURIComponent(msgVal()), '_blank', 'noopener');
  };
  acts['msg-mail'] = function (el) {
    var d = S.find('documents', el.dataset.id), c = d && S.find('clients', d.clientId);
    location.href = 'mailto:' + encodeURIComponent((c && c.email) || '') + '?subject=' + encodeURIComponent((d ? U.typeLabel(d.type, d.lang) + ' ' + d.number : '')) + '&body=' + encodeURIComponent(msgVal());
  };
  acts['doc-print-from-share'] = function (el) { document.getElementById('modal').classList.remove('open'); location.hash = '#/print/doc/' + el.dataset.id; };

  /* ---------- Credit note + milestone invoices ---------- */
  acts['credit-note'] = function () {
    var d = U.getDraft(), tt = C.docTotals(d);
    U.modal(t('creditNote'), f(t('amount'), inp('amount', tt.due, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('reason'), inp('reason', '')), function (v) {
      var a = Number(v.amount); if (!(a > 0)) return t('amountRequired'); if (a > tt.due) a = tt.due;
      var cn = { id: '', type: 'credit', number: C.nextNumber(st().documents, 'credit', 'CN', new Date().getFullYear()), clientId: d.clientId, projectId: d.projectId, currency: d.currency,
        items: [{ id: C.uid(), desc: v.reason || t('creditNote'), qty: 1, price: a }], discountType: 'percent', discountValue: 0, taxRate: 0, issueDate: today(), dueDate: today(), payments: [], status: 'sent', notes: '', lang: d.lang, refId: d.id, refNumber: d.number };
      var saved = S.upsert('documents', cn);
      d.payments.push({ id: C.uid(), date: today(), amount: a, kind: 'credit', creditId: saved.id });
      S.upsert('documents', JSON.parse(JSON.stringify(d))); U.render(); U.toast(t('saved'));
    });
  };
  acts['milestone-invoice'] = function (el) {
    var q = U.getDraft(), i = Number(el.dataset.i), m = q.schedule[i], tt = C.docTotals(q), set = st().settings;
    if (!m) return;
    var base = C.round2(tt.taxable * (Number(m.percent) || 0) / 100);
    var inv = { id: '', type: 'invoice', number: C.nextNumber(st().documents, 'invoice', set.invoicePrefix, new Date().getFullYear()), clientId: q.clientId, projectId: q.projectId, currency: q.currency,
      items: [{ id: C.uid(), desc: (m.label || t('milestoneName')) + ' (' + m.percent + '%) · ' + q.number, qty: 1, price: base }], discountType: 'percent', discountValue: 0, taxRate: q.taxRate, taxName: q.taxName || '', withholdingRate: q.withholdingRate || 0,
      lateFeeType: set.lateFeeType, lateFeeValue: set.lateFeeValue, issueDate: today(), dueDate: C.addDays(today(), set.defaultDueDays), payments: [], status: 'draft', notes: q.notes, lang: q.lang, schedule: [], recurring: null, fromQuote: q.id };
    var saved = S.upsert('documents', inv);
    m.invoiceId = saved.id; if (q.status === 'draft' || q.status === 'sent') q.status = 'accepted';
    S.upsert('documents', JSON.parse(JSON.stringify(q)));
    location.hash = '#/doc/' + saved.id;
  };

  /* ---------- Receipts + mileage ---------- */
  U.pendingReceipt = undefined;
  acts['view-receipt'] = function (el, id) {
    var x = S.find('transactions', id); if (!x || !x.receipt) return;
    U.modal(t('receipt'), '<img class="receipt-img" src="' + esc(x.receipt) + '" alt="">', function () {}, { submitLabel: t('close'), noFocus: true });
  };
  acts['mileage'] = function () {
    var s = st().settings;
    U.modal(t('mileage'), '<div class="two">' + f(t('distanceKm'), inp('km', '', 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('mileageRate') + ' (' + s.baseCurrency + '/km)', inp('rate', s.mileageRate || '', 'number', 'min="0" step="any" inputmode="decimal"')) + '</div>' + f(t('date'), inp('date', today(), 'date')) + f(t('description'), inp('note', '')), function (v) {
      var amt = C.mileageAmount(v.km, v.rate); if (!(amt > 0)) return t('amountRequired');
      S.upsert('transactions', { id: '', kind: 'expense', amount: amt, currency: s.baseCurrency, date: v.date, category: 'transport', clientId: '', note: (v.note ? v.note + ' · ' : '') + v.km + ' km' });
      U.render();
    });
  };

  /* ---------- Agreements ---------- */
  var KINDS = ['proposal', 'service', 'nda', 'change', 'ip', 'milestone', 'cancel'];
  views.agreements = function () {
    var s = st(), list = (s.agreements || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var h = '<div class="page-h"><h1>' + t('agreements') + '</h1><button class="btn primary" data-act="new-agr">' + icon('plus') + t('newAgreement') + '</button></div><p class="muted">' + t('agrNote') + '</p>';
    if (!list.length) h += U.emptyBox(t('noAgreements'));
    else h += '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('title') + '</th><th>' + t('client') + '</th><th class="hide-m">' + t('date') + '</th><th>' + t('status') + '</th></tr></thead><tbody>' + list.map(function (a) {
      return '<tr class="click" data-go="#/agreement/' + a.id + '"><td><b>' + esc(a.title) + '</b><small>' + t('agr_' + a.kind) + '</small></td><td>' + esc(U.clientName(a.clientId)) + '</td><td class="hide-m">' + fmtDate(a.date) + '</td><td><span class="chip ' + (a.status === 'signed' ? 's-paid' : '') + '">' + t('agrs_' + a.status) + '</span></td></tr>';
    }).join('') + '</tbody></table></div>';
    return U.shell('agreements', h);
  };
  acts['new-agr'] = function () {
    var s = st();
    if (!s.clients.length) {
      U.modal(t('newClient'), U.clientForm(), function (d) {
        var err = U.saveClient()(d); if (err) return err;
        setTimeout(function () { acts['new-agr'](); }, 0);
      });
      return;
    }
    U.modal(t('newAgreement'),
      f(t('agrType'), sel('kind', KINDS.map(function (k) { return [k, t('agr_' + k)]; }), 'proposal')) + f(t('client'), sel('clientId', clientOpts(), '')) + f(t('project'), sel('projectId', projOpts(true), '')) +
      '<div class="two">' + f(t('amount'), inp('amount', '', 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('currency'), sel('currency', U.curOpts(), s.settings.baseCurrency)) + '</div>' +
      f(t('docLanguage'), '<select name="lang">' + U.langOpts(s.settings.docLang) + '</select>') +
      f(t('agrJurisdiction'), '<select name="country">' + DT.JURISDICTIONS.map(function (code) {
        var nm = ''; if (code && typeof Intl !== 'undefined' && Intl.DisplayNames) { try { nm = new Intl.DisplayNames([DT.LOCALES[L()] || 'en'], { type: 'region' }).of(code); } catch (e) {} }
        return '<option value="' + code + '">' + esc(nm || t('agrNoJurisdiction')) + '</option>';
      }).join('') + '</select>') + '<p class="muted">' + t('agrLangNote') + '</p>',
      function (v) {
        var tpl = NiloTemplates.get(v.kind, v.lang), c = S.find('clients', v.clientId) || {}, p = S.find('projects', v.projectId), l2 = v.lang === 'ar' ? 'ar' : 'en';
        var amt = Number(v.amount) > 0 ? C.formatMoney(Number(v.amount), v.currency, l2, s.settings.digits) : '';
        var ctry = ''; if (v.country && typeof Intl !== 'undefined' && Intl.DisplayNames) { try { ctry = new Intl.DisplayNames([DT.LOCALES[v.lang] || 'en'], { type: 'region' }).of(v.country); } catch (e) {} }
        var body = C.fillTemplate(tpl[1], { freelancer: s.settings.businessName, client: c.name, project: p ? p.name : '', amount: amt, date: fmtDate(today(), l2), days: s.settings.defaultDueDays, lawClause: NiloTemplates.lawClause(v.lang, ctry) });
        var _f = { kind: v.kind, lang: v.lang, country: v.country, amount: v.amount, currency: v.currency };
        var a = S.upsert('agreements', { id: '', kind: v.kind, title: tpl[0] + (c.name ? ' · ' + c.name : ''), clientId: v.clientId, projectId: v.projectId, lang: v.lang, body: body, date: today(), status: 'draft', sigMine: '', sigClient: '', signedMine: '', signedClient: '', _fill: _f });
        location.hash = '#/agreement/' + a.id;
      });
  };
  views.agreement = function (id) {
    var a = S.find('agreements', id); if (!a) { location.hash = '#/agreements'; return ''; }
    var rtl = a.lang === 'ar' || a.lang === 'ur' ? true : false;
    var h = '<div class="page-h"><a class="btn ghost" href="#/agreements">' + (U.isRtl() ? '→' : '←') + ' ' + t('back') + '</a><div class="row wrap"><button class="btn ghost" data-act="agr-print" data-id="' + a.id + '">' + t('exportPdf') + '</button><button class="btn primary" data-act="agr-save" data-id="' + a.id + '">' + t('save') + '</button></div></div>';
    h += '<div class="card form"><div class="two">' + f(t('title'), '<input data-a="title" value="' + esc(a.title) + '">') + f(t('status'), '<select data-a="status">' + ['draft', 'sent', 'signed'].map(function (x) { return '<option value="' + x + '"' + (a.status === x ? ' selected' : '') + '>' + t('agrs_' + x) + '</option>'; }).join('') + '</select>') + '</div>' +
      '<div class="two">' + f(t('client'), '<select data-a="clientId">' + clientOpts().map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === a.clientId ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>') + f(t('project'), '<select data-a="projectId">' + projOpts(true).map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === a.projectId ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>') + '</div>' +
      f(t('agrText'), '<textarea data-a="body" rows="20" dir="' + (rtl ? 'rtl' : 'ltr') + '" class="agr-text">' + esc(a.body) + '</textarea>') + '<p class="muted">' + t('agrDisclaimer') + '</p></div>';
    h += '<div class="grid2">' + ['Mine', 'Client'].map(function (w) {
      var sig = a['sig' + w], dt = a['signed' + w];
      return '<div class="card"><div class="card-h"><h3>' + (w === 'Mine' ? t('yourSignature') : t('clientSignature')) + '</h3>' + (dt ? '<small>' + fmtDate(dt) + '</small>' : '') + '</div>' +
        (sig ? '<img class="sig-img" src="' + esc(sig) + '" alt="">' : '<p class="muted">' + t('notSigned') + '</p>') +
        '<div class="row"><button class="btn ghost small" data-act="agr-sign" data-id="' + a.id + '" data-who="' + w + '">' + t('signHere') + '</button>' + (sig ? '<button class="btn ghost small" data-act="agr-unsign" data-id="' + a.id + '" data-who="' + w + '">' + t('removeLogo') + '</button>' : '') + '</div></div>';
    }).join('') + '</div>';
    h += '<div class="row"><button class="btn danger" data-act="agr-del" data-id="' + a.id + '">' + t('delete') + '</button></div>';
    return U.shell('agreements', h);
  };
  function agrFromDom(a) { Array.prototype.forEach.call(document.querySelectorAll('[data-a]'), function (el) { a[el.dataset.a] = el.value; }); }
  acts['agr-save'] = function (el, id) { var a = S.find('agreements', id); agrFromDom(a); S.upsert('agreements', a); U.toast(t('saved')); U.render(); };
  acts['agr-del'] = function (el, id) { if (confirm(t('confirmDelete'))) { S.remove('agreements', id); location.hash = '#/agreements'; } };
  acts['agr-print'] = function (el, id) { var a = S.find('agreements', id); agrFromDom(a); S.upsert('agreements', a); location.hash = '#/print/agreement/' + id; };
  acts['agr-unsign'] = function (el, id) { var a = S.find('agreements', id); agrFromDom(a); a['sig' + el.dataset.who] = ''; a['signed' + el.dataset.who] = ''; S.upsert('agreements', a); U.render(); };
  acts['agr-sign'] = function (el, id) {
    var a = S.find('agreements', id), who = el.dataset.who; agrFromDom(a);
    U.modal(t('signHere'), '<canvas class="sig-pad" width="640" height="240"></canvas><div class="row"><button type="button" class="btn ghost small" data-act="sig-clear">' + t('clear') + '</button><span class="muted">' + t('signHint') + '</span></div>', function () {
      var cv = document.querySelector('.sig-pad'); if (!cv || !cv._ink) return t('signRequired');
      a['sig' + who] = cv.toDataURL('image/png'); a['signed' + who] = today();
      if (a.sigMine && a.sigClient) a.status = 'signed';
      S.upsert('agreements', a); U.render();
    }, { noFocus: true });
    var cv = document.querySelector('.sig-pad'), ctx = cv.getContext('2d'), down = false;
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0B1220';
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    cv.addEventListener('pointerdown', function (e) { down = true; cv.setPointerCapture(e.pointerId); var p = pos(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 0.1, p[1] + 0.1); ctx.stroke(); cv._ink = true; e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var p = pos(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { down = false; }); });
  };
  acts['sig-clear'] = function () { var cv = document.querySelector('.sig-pad'); if (cv) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); cv._ink = false; } };
  views.printagreement = function (id) {
    var a = S.find('agreements', id); if (!a) return '<p>—</p>';
    var lang = DT.LOCALES[a.lang] ? a.lang : 'en', set = st().settings, T = function (k) { return I.t(k, lang); }, rtl = U.isRtl(lang), E = rtl ? U.bi : esc;
    var c = S.find('clients', a.clientId) || {};
    var paras = String(a.body).split(/\n/).map(function (l) { return l.trim() ? '<p>' + E(l) + '</p>' : '<br>'; }).join('');
    var sig = function (who, name, img, dt) { return '<div class="p-sig"><div class="p-sigbox">' + (img ? '<img src="' + esc(img) + '" alt="">' : '') + '</div><b>' + E(name) + '</b><small>' + (dt ? U.fmtDate(dt, lang) : '') + '</small><small>' + who + '</small></div>'; };
    var html = '<div class="paper tpl-' + esc(set.template || 'modern') + '" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + E(set.businessName) + '</b></div></div><div class="p-title"><h1 class="small-h">' + E(a.title) + '</h1></div></div><div class="agr-body">' + paras + '</div>' +
      '<div class="p-sigs">' + sig(T('yourSignature'), set.businessName, a.sigMine, a.signedMine) + sig(T('clientSignature'), c.name || '', a.sigClient, a.signedClient) + '</div><div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/agreement/' + a.id);
  };

  /* ---------- Task board ---------- */
  var COLS = ['todo', 'doing', 'done'], LEAD_STAGES = ['new', 'contacted', 'proposal', 'won', 'lost'];
  views.tasks = function () {
    var s = st(), pf = ui.taskProject, list = (s.tasks || []).filter(function (x) { return !pf || x.projectId === pf; });
    var h = '<div class="page-h"><h1>' + t('tasks') + '</h1><button class="btn primary" data-act="new-task">' + icon('plus') + t('newTask') + '</button></div>';
    h += '<div class="card"><label class="fld"><span>' + t('project') + '</span><select data-taskfilter><option value="">' + t('all') + '</option>' + s.projects.map(function (p) { return '<option value="' + p.id + '"' + (p.id === pf ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label></div>';
    h += '<div class="board">' + COLS.map(function (col) {
      var items = list.filter(function (x) { return x.status === col; }).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; });
      return '<div class="col" data-col="' + col + '"><div class="col-h"><b>' + t('col_' + col) + '</b><span class="chip">' + nd(items.length) + '</span></div>' + items.map(function (x) {
        var late = x.due && x.due < today() && col !== 'done';
        return '<div class="tcard pr-' + (x.priority || 'med') + '" draggable="true" data-tid="' + x.id + '"><div class="t-title" data-act="edit-task" data-id="' + x.id + '">' + esc(x.title) + '</div><small>' + esc(U.projectName(x.projectId)) + '</small>' +
          '<div class="t-meta">' + (x.due ? '<span class="' + (late ? 'late' : '') + '">' + fmtDate(x.due) + '</span>' : '<span></span>') + '<span class="t-move">' +
          (col !== 'todo' ? '<button class="icon-btn" data-act="task-move" data-id="' + x.id + '" data-dir="-1" aria-label="prev">' + (U.isRtl() ? '→' : '←') + '</button>' : '') +
          (col !== 'done' ? '<button class="icon-btn" data-act="task-move" data-id="' + x.id + '" data-dir="1" aria-label="next">' + (U.isRtl() ? '←' : '→') + '</button>' : '') + '</span></div></div>';
      }).join('') + (items.length ? '' : '<p class="muted center">—</p>') + '</div>';
    }).join('') + '</div>';
    return U.shell('tasks', h);
  };
  function taskForm(x) {
    x = x || { status: 'todo', priority: 'med', projectId: ui.taskProject };
    return f(t('title'), inp('title', x.title)) + f(t('project'), sel('projectId', projOpts(true), x.projectId)) +
      '<div class="three">' + f(t('deadline'), inp('due', x.due, 'date')) + f(t('priority'), sel('priority', [['low', t('pr_low')], ['med', t('pr_med')], ['high', t('pr_high')]], x.priority)) + f(t('status'), sel('status', COLS.map(function (c) { return [c, t('col_' + c)]; }), x.status)) + '</div>' + f(t('notes'), '<textarea name="notes" rows="2">' + esc(x.notes || '') + '</textarea>');
  }
  function saveTask(ex) { return function (d) { if (!d.title.trim()) return t('titleRequired'); S.upsert('tasks', Object.assign({}, ex || {}, { title: d.title.trim(), projectId: d.projectId, due: d.due, priority: d.priority, status: d.status, notes: d.notes })); U.render(); }; }
  acts['new-task'] = function () { U.modal(t('newTask'), taskForm(), saveTask()); };
  acts['edit-task'] = function (el, id) { var x = S.find('tasks', id); U.modal(t('edit'), taskForm(x), saveTask(x), { onDelete: function () { S.remove('tasks', id); U.render(); } }); };
  acts['task-move'] = function (el, id) { var x = S.find('tasks', id), i = COLS.indexOf(x.status) + Number(el.dataset.dir); if (i >= 0 && i < 3) { x.status = COLS[i]; S.save(); U.render(); } };
  document.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.taskfilter !== undefined) { ui.taskProject = e.target.value; U.render(); } });
  var dragId = null;
  document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[data-tid]'); if (c) { dragId = c.dataset.tid; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} } });
  document.addEventListener('dragover', function (e) { if (e.target.closest && e.target.closest('[data-col]')) e.preventDefault(); });
  document.addEventListener('drop', function (e) {
    var col = e.target.closest && e.target.closest('[data-col]'); if (!col || !dragId) return;
    e.preventDefault();
    var task = S.find('tasks', dragId), lead = S.find('leads', dragId), c = col.dataset.col;
    if (task && COLS.indexOf(c) >= 0) task.status = c; else if (lead && LEAD_STAGES.indexOf(c) >= 0) lead.stage = c; else { dragId = null; return; }
    S.save(); U.render(); dragId = null;
  });

  /* ---------- Calendar ---------- */
  var WEEK_START = { ar: 6, ur: 6, en: 0, hi: 0, fr: 1, es: 1, de: 1, tr: 1, pt: 0, it: 1, ru: 1, zh: 1 };
  views.calendar = function () {
    var month = ui.calMonth || today().slice(0, 7), lang = U.L();
    var y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7)) - 1, first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
    var ws = WEEK_START[lang] || 0, lead = (first.getDay() - ws + 7) % 7, ev = C.calendarEvents(st(), month), by = {};
    ev.forEach(function (x) { (by[x.date] = by[x.date] || []).push(x); });
    var loc = (DT.LOCALES[lang] || 'en-US') + '-u-nu-latn', wd = [];
    for (var i = 0; i < 7; i++) wd.push(new Date(2023, 0, 1 + ((ws + i) % 7)).toLocaleDateString(loc, { weekday: 'short' }));
    var prev = C.addMonths(month + '-01', -1).slice(0, 7), next = C.addMonths(month + '-01', 1).slice(0, 7);
    var h = '<div class="page-h"><h1>' + t('calendar') + '</h1><div class="row"><button class="btn ghost small" data-act="cal-go" data-m="' + prev + '">' + (U.isRtl() ? '→' : '←') + '</button><b class="cal-title">' + esc(U.monthName(month)) + '</b><button class="btn ghost small" data-act="cal-go" data-m="' + next + '">' + (U.isRtl() ? '←' : '→') + '</button><button class="btn ghost small" data-act="cal-go" data-m="' + today().slice(0, 7) + '">' + t('today') + '</button></div></div>';
    h += '<div class="cal"><div class="cal-wd">' + wd.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div><div class="cal-grid">';
    for (var b = 0; b < lead; b++) h += '<div class="cal-c off"></div>';
    for (var d = 1; d <= days; d++) {
      var iso = month + '-' + String(d).padStart(2, '0'), es = by[iso] || [];
      h += '<div class="cal-c' + (iso === today() ? ' today' : '') + '"><span class="cal-d">' + nd(d) + '</span>' + es.slice(0, 3).map(function (x) { return '<a class="ev ev-' + x.kind + '" href="' + x.href + '" title="' + esc(x.title) + '">' + esc(x.title) + '</a>'; }).join('') + (es.length > 3 ? '<small>+' + nd(es.length - 3) + '</small>' : '') + '</div>';
    }
    h += '</div></div><div class="legend">' + ['task', 'project', 'invoice', 'recurring', 'followup'].map(function (k) { return '<span><i class="sw ev-' + k + '"></i>' + t('ev_' + k) + '</span>'; }).join('') + '</div>';
    h += '<div class="card"><div class="card-h"><h3>' + esc(U.monthName(month)) + '</h3></div>' + (ev.length ? '<ul class="list">' + ev.map(function (x) { return '<li><span class="dot ev-' + x.kind + '"></span><a class="grow" href="' + x.href + '">' + esc(x.title) + '</a><small>' + t('ev_' + x.kind) + '</small><small>' + fmtDate(x.date) + '</small></li>'; }).join('') + '</ul>' : '<p class="muted">' + t('noEvents') + '</p>') + '</div>';
    return U.shell('calendar', h);
  };
  acts['cal-go'] = function (el) { ui.calMonth = el.dataset.m; U.render(); };

  /* ---------- Leads ---------- */
  views.leads = function () {
    var s = st(), list = s.leads || [];
    var h = '<div class="page-h"><h1>' + t('leads') + '</h1><button class="btn primary" data-act="new-lead">' + icon('plus') + t('newLead') + '</button></div>';
    var open = 0, nOpen = 0; list.forEach(function (l) { if (l.stage !== 'won' && l.stage !== 'lost') { nOpen++; open += C.convert(l.value, l.currency, s.settings.baseCurrency, C.ratesOf(s.settings)); } });
    h += '<div class="stats">' + U.stat(t('pipelineValue'), money(open, s.settings.baseCurrency), '', '') + U.stat(t('openLeads'), nd(nOpen), '', '') + U.stat(t('stage_won'), nd(list.filter(function (l) { return l.stage === 'won'; }).length), 'in', '') + '</div>';
    h += '<div class="board lead-board">' + LEAD_STAGES.map(function (col) {
      var items = list.filter(function (x) { return x.stage === col; }), i = LEAD_STAGES.indexOf(col);
      return '<div class="col" data-col="' + col + '"><div class="col-h"><b>' + t('stage_' + col) + '</b><span class="chip">' + nd(items.length) + '</span></div>' + items.map(function (x) {
        var late = x.followUp && x.followUp <= today() && col !== 'won' && col !== 'lost';
        return '<div class="tcard" draggable="true" data-tid="' + x.id + '"><div class="t-title" data-act="edit-lead" data-id="' + x.id + '">' + esc(x.name) + '</div><small>' + esc(x.source || '') + '</small>' + (x.value ? '<b>' + money(x.value, x.currency) + '</b>' : '') +
          '<div class="t-meta">' + (x.followUp ? '<span class="' + (late ? 'late' : '') + '">' + t('followUp') + ' ' + fmtDate(x.followUp) + '</span>' : '<span></span>') + '<span class="t-move">' +
          (i > 0 ? '<button class="icon-btn" data-act="lead-move" data-id="' + x.id + '" data-dir="-1">' + (U.isRtl() ? '→' : '←') + '</button>' : '') + (i < 4 ? '<button class="icon-btn" data-act="lead-move" data-id="' + x.id + '" data-dir="1">' + (U.isRtl() ? '←' : '→') + '</button>' : '') + '</span></div>' +
          (col === 'won' && !x.clientId ? '<button class="btn small ghost" data-act="lead-convert" data-id="' + x.id + '">' + t('convertClient') + '</button>' : '') + '</div>';
      }).join('') + (items.length ? '' : '<p class="muted center">—</p>') + '</div>';
    }).join('') + '</div>';
    return U.shell('leads', h);
  };
  function leadForm(x) {
    x = x || { stage: 'new', currency: st().settings.baseCurrency, followUp: C.addDays(today(), 3) };
    return f(t('name'), inp('name', x.name)) + '<div class="two">' + f(t('company'), inp('company', x.company)) + f(t('source'), inp('source', x.source)) + '</div>' +
      '<div class="two">' + f(t('email'), inp('email', x.email, 'email')) + f(t('phone'), inp('phone', x.phone, 'tel')) + '</div>' +
      '<div class="two">' + f(t('dealValue'), inp('value', x.value || '', 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('currency'), sel('currency', U.curOpts(), x.currency)) + '</div>' +
      '<div class="two">' + f(t('stage'), sel('stage', LEAD_STAGES.map(function (k) { return [k, t('stage_' + k)]; }), x.stage)) + f(t('followUp'), inp('followUp', x.followUp, 'date')) + '</div>' + f(t('notes'), '<textarea name="notes" rows="2">' + esc(x.notes || '') + '</textarea>');
  }
  function saveLead(ex) { return function (d) { if (!d.name.trim()) return t('clientRequired'); S.upsert('leads', Object.assign({}, ex || {}, { name: d.name.trim(), company: d.company, source: d.source, email: d.email, phone: d.phone, value: Number(d.value) || 0, currency: d.currency, stage: d.stage, followUp: d.followUp, notes: d.notes })); U.render(); }; }
  acts['new-lead'] = function () { U.modal(t('newLead'), leadForm(), saveLead()); };
  acts['edit-lead'] = function (el, id) { var x = S.find('leads', id); U.modal(t('edit'), leadForm(x), saveLead(x), { onDelete: function () { S.remove('leads', id); U.render(); } }); };
  acts['lead-move'] = function (el, id) { var x = S.find('leads', id), i = LEAD_STAGES.indexOf(x.stage) + Number(el.dataset.dir); if (i >= 0 && i < LEAD_STAGES.length) { x.stage = LEAD_STAGES[i]; S.save(); U.render(); } };
  acts['lead-convert'] = function (el, id) {
    var x = S.find('leads', id), c = S.upsert('clients', { id: '', name: x.name, company: x.company || '', email: x.email || '', phone: x.phone || '', address: '', currency: x.currency, taxId: '', notes: x.notes || '' });
    x.clientId = c.id; S.save(); U.render(); U.toast(t('clientCreated'));
  };
})();
