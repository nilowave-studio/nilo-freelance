/* Nilo Freelance UI. Vanilla JS, no build step, works offline. */
(function () {
  'use strict';
  var C = NiloCore, S = NiloStore, I = NiloI18n;
  var $app = document.getElementById('app');
  var timerTick = null;

  function st() { return S.state; }
  function L() { return st().settings.lang === 'en' ? 'en' : 'ar'; }
  function t(k) { return I.t(k, L()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* Wrap Latin/number runs in an LTR isolate so phones, emails and IBANs keep their order inside Arabic text. */
  function bi(s) {
    s = String(s == null ? '' : s);
    var re = /[A-Za-z0-9+@._\-\/]+(?: [A-Za-z0-9+@._\-\/]+)*/g, out = '', last = 0, m;
    while ((m = re.exec(s))) { out += esc(s.slice(last, m.index)) + '<bdi dir="ltr">' + esc(m[0]) + '</bdi>'; last = m.index + m[0].length; }
    return out + esc(s.slice(last));
  }
  function nd(str) { return C.localizeDigits(String(str), st().settings.digits); }
  function money(a, cur, lang) { return C.formatMoney(a, cur, lang || L(), st().settings.digits); }
  function fmtDate(iso, lang) {
    if (!iso) return '';
    var p = iso.split('-');
    var s = p[2] + '/' + p[1] + '/' + p[0];
    return (lang || L()) === 'ar' ? C.localizeDigits(s, st().settings.digits) : s;
  }
  function monthName(key, lang) {
    var p = key.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, 1);
    var s = d.toLocaleDateString((lang || L()) === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', { month: 'long', year: 'numeric' });
    return (lang || L()) === 'ar' ? C.localizeDigits(s, st().settings.digits) : s;
  }
  function clientName(id) { var c = S.find('clients', id); return c ? c.name : '—'; }
  function projectName(id) { var p = S.find('projects', id); return p ? p.name : '—'; }
  function catLabel(k) { return I.S['cat_' + k] ? t('cat_' + k) : k; }
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }
  function icon(name) {
    var p = {
      home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .6 3.2 2.4 3.5 5.2"/>',
      folder: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2.5h8a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
      doc: '<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
      coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
      more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
      plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
      play: '<path d="M7 4l13 8-13 8z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>'
    }[name] || '';
    return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }
  var LOGO = '<svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><circle cx="32" cy="22" r="10" fill="#C9A24B"/><path d="M6 40c6-6 12-6 18 0s12 6 18 0 12-6 16 0" fill="none" stroke="#C9A24B" stroke-width="3.5" stroke-linecap="round"/><path d="M6 50c6-6 12-6 18 0s12 6 18 0 12-6 16 0" fill="none" stroke="#C9A24B" stroke-width="3.5" stroke-linecap="round" opacity=".55"/></svg>';

  /* ---------- Layout ---------- */
  var NAV = [
    ['dashboard', 'home'], ['documents', 'doc'], ['time', 'clock'], ['money', 'coins'],
    ['clients', 'users'], ['projects', 'folder'], ['reports', 'chart'], ['settings', 'gear']
  ];
  var MOBILE_NAV = ['dashboard', 'documents', 'time', 'money'];

  function applyLang() {
    var s = st().settings;
    document.documentElement.lang = s.lang;
    document.documentElement.dir = s.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('data-theme', s.theme === 'light' ? 'light' : 'dark');
    document.title = 'Nilo Freelance';
  }

  function shell(route, inner) {
    var side = NAV.map(function (n) {
      return '<a class="nav-item' + (route === n[0] ? ' active' : '') + '" href="#/' + n[0] + '">' + icon(n[1]) + '<span>' + t(n[0]) + '</span></a>';
    }).join('');
    var bottom = MOBILE_NAV.map(function (k) {
      var n = NAV.filter(function (x) { return x[0] === k; })[0];
      return '<a class="tab' + (route === k ? ' active' : '') + '" href="#/' + k + '">' + icon(n[1]) + '<span>' + t(I.S[k + '_s'] ? k + '_s' : k) + '</span></a>';
    }).join('') + '<a class="tab' + (['clients', 'projects', 'reports', 'settings', 'more'].indexOf(route) >= 0 ? ' active' : '') + '" href="#/more">' + icon('more') + '<span>' + t('more') + '</span></a>';
    return '<div class="layout"><aside class="side"><div class="brand">' + LOGO + '<div><b>Nilo Freelance</b><small>Nilowave</small></div></div><nav>' + side + '</nav>' +
      '<div class="side-foot">' + esc(t('tagline')) + '</div></aside>' +
      '<main class="main"><header class="top"><div class="brand-m">' + LOGO + '<b>Nilo Freelance</b></div></header>' +
      '<div class="content">' + inner + '</div></main>' +
      '<nav class="tabbar">' + bottom + '</nav></div>';
  }

  /* ---------- Modal ---------- */
  function modal(title, bodyHtml, onSubmit, opts) {
    opts = opts || {};
    var host = document.getElementById('modal');
    host.innerHTML = '<div class="backdrop"></div><form class="sheet" novalidate><div class="sheet-h"><h3>' + esc(title) + '</h3><button type="button" class="x" data-close aria-label="' + esc(t('close')) + '">×</button></div>' +
      '<div class="sheet-b">' + bodyHtml + '</div><div class="sheet-f">' +
      (opts.onDelete ? '<button type="button" class="btn danger" data-del>' + t('delete') + '</button>' : '') +
      '<span class="grow"></span><button type="button" class="btn ghost" data-close>' + t('cancel') + '</button><button type="submit" class="btn primary">' + (opts.submitLabel || t('save')) + '</button></div></form>';
    host.classList.add('open');
    var form = host.querySelector('form');
    function close() { host.classList.remove('open'); host.innerHTML = ''; }
    host.querySelector('.backdrop').onclick = close;
    Array.prototype.forEach.call(host.querySelectorAll('[data-close]'), function (b) { b.onclick = close; });
    if (opts.onDelete) host.querySelector('[data-del]').onclick = function () { if (confirm(t('confirmDelete'))) { opts.onDelete(); close(); } };
    form.onsubmit = function (e) {
      e.preventDefault();
      var fd = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        fd[el.name] = el.type === 'checkbox' ? el.checked : el.value;
      });
      var err = onSubmit(fd, form);
      if (err) { toast(err); return; }
      close();
    };
    var first = form.querySelector('input:not([type=hidden]),select,textarea');
    if (first && !opts.noFocus) setTimeout(function () { try { first.focus(); } catch (e) {} }, 50);
    return close;
  }
  function f(label, html, cls) { return '<label class="fld ' + (cls || '') + '"><span>' + label + '</span>' + html + '</label>'; }
  function inp(name, val, type, extra) { return '<input name="' + name + '" type="' + (type || 'text') + '" value="' + esc(val == null ? '' : val) + '" ' + (extra || '') + '>'; }
  function sel(name, opts, val) {
    return '<select name="' + name + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function curOpts() { return C.CURRENCIES.map(function (c) { return [c, c]; }); }

  /* ---------- Views ---------- */
  var views = {};

  function emptyBox(msg) { return '<div class="empty"><p>' + esc(msg) + '</p></div>'; }
  function stat(label, val, cls, sub) { return '<div class="stat ' + (cls || '') + '"><small>' + esc(label) + '</small><b>' + esc(val) + '</b><em>' + esc(sub || '') + '</em></div>'; }

  views.dashboard = function () {
    var s = st(), month = C.todayISO().slice(0, 7);
    var rep = C.monthlyReport(s, month);
    var base = s.settings.baseCurrency;
    var unpaid = {}, unpaidCount = 0, overdue = 0;
    s.documents.forEach(function (d) {
      if (d.type !== 'invoice') return;
      var tt = C.docTotals(d), es = C.effectiveStatus(d);
      if (es === 'draft' || tt.due <= 0) return;
      unpaid[d.currency] = C.round2((unpaid[d.currency] || 0) + tt.due); unpaidCount++;
      if (es === 'overdue') overdue++;
    });
    var unpaidTxt = Object.keys(unpaid).map(function (c) { return money(unpaid[c], c); }).join(' + ') || money(0, base);
    var empty = !s.clients.length && !s.documents.length && !s.transactions.length;
    var run = runningEntry();
    var recent = s.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var h = '<h1>' + t('dashboard') + '</h1>';
    if (empty) h += '<div class="card welcome"><h3>' + t('welcomeTitle') + '</h3><p>' + t('welcomeText') + '</p><div class="row"><a class="btn primary" href="#/settings">' + t('goSettings') + '</a><button class="btn ghost" data-act="sample">' + t('sampleData') + '</button></div></div>';
    h += '<div class="stats">' +
      stat(t('totalIn'), money(rep.incomeBase, base), 'in', t('thisMonth')) +
      stat(t('totalOut'), money(rep.expenseBase, base), 'out', t('thisMonth')) +
      stat(t('net'), money(rep.net, base), rep.net >= 0 ? 'in' : 'out', t('thisMonth')) +
      stat(t('unpaidInvoices'), unpaidTxt, overdue ? 'warn' : '', unpaidCount ? nd(unpaidCount) + (overdue ? ' · ' + t('overdue') + ' ' + nd(overdue) : '') : '') + '</div>';
    h += '<div class="grid2"><div class="card"><div class="card-h"><h3>' + t('timer') + '</h3></div>' + timerCard(run) + '<p class="muted">' + t('hoursThisMonth') + ': <b>' + nd(C.formatHours(rep.totalHours)) + '</b></p></div>' +
      '<div class="card"><div class="card-h"><h3>' + t('recent') + '</h3></div>' +
      (recent.length ? '<ul class="list">' + recent.slice(0, 6).map(function (x) {
        return '<li><span class="dot ' + x.kind + '"></span><span class="grow">' + esc(x.note || (x.kind === 'income' ? t('income') : catLabel(x.category))) + '</span><b class="' + x.kind + '">' + (x.kind === 'income' ? '+' : '−') + money(x.amount, x.currency) + '</b><small>' + fmtDate(x.date) + '</small></li>';
      }).join('') + '</ul>' : '<p class="muted">' + t('noTx') + '</p>') + '</div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('yearOverview') + '</h3></div>' + yearChart(new Date().getFullYear()) + '</div>';
    return shell('dashboard', h);
  };

  function yearChart(year) {
    var ser = C.yearSeries(st(), year);
    var max = Math.max.apply(null, ser.map(function (m) { return Math.max(m.income, m.expense); }).concat([1]));
    var W = 600, H = 150, bw = 14, gap = (W - 12 * bw * 2) / 13, out = '';
    ser.forEach(function (m, i) {
      var x = gap + i * (bw * 2 + gap);
      var hi = Math.round(m.income / max * (H - 24)), he = Math.round(m.expense / max * (H - 24));
      out += '<rect class="b-in" x="' + x + '" y="' + (H - 18 - hi) + '" width="' + bw + '" height="' + hi + '" rx="2"/>' +
        '<rect class="b-out" x="' + (x + bw) + '" y="' + (H - 18 - he) + '" width="' + bw + '" height="' + he + '" rx="2"/>' +
        '<text x="' + (x + bw) + '" y="' + (H - 4) + '" text-anchor="middle">' + (i + 1) + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img">' + out + '</svg>' +
      '<div class="legend"><span><i class="sw in"></i>' + t('income') + '</span><span><i class="sw out"></i>' + t('expense') + '</span><span class="muted">' + nd(year) + ' · ' + st().settings.baseCurrency + '</span></div>';
  }

  /* Clients */
  views.clients = function () {
    var s = st(), q = (views._q || '').toLowerCase();
    var list = s.clients.filter(function (c) { return !q || (c.name + ' ' + (c.company || '') + ' ' + (c.email || '')).toLowerCase().indexOf(q) >= 0; });
    var h = '<div class="page-h"><h1>' + t('clients') + '</h1><button class="btn primary" data-act="new-client">' + icon('plus') + t('newClient') + '</button></div>';
    h += '<input class="search" placeholder="' + esc(t('search')) + '" value="' + esc(views._q || '') + '" data-search>';
    if (!list.length) h += emptyBox(t('noClients'));
    else h += '<div class="cards">' + list.map(function (c) {
      var billed = 0, due = 0;
      s.documents.forEach(function (d) { if (d.type === 'invoice' && d.clientId === c.id) { var tt = C.docTotals(d); billed += C.convert(tt.total, d.currency, s.settings.baseCurrency, s.settings.usdRate); due += C.convert(tt.due, d.currency, s.settings.baseCurrency, s.settings.usdRate); } });
      return '<div class="card click" data-act="edit-client" data-id="' + c.id + '"><div class="card-h"><h3>' + esc(c.name) + '</h3><span class="chip">' + esc(c.currency) + '</span></div>' +
        (c.company ? '<p class="muted">' + esc(c.company) + '</p>' : '') +
        '<div class="kv"><span>' + t('billedTotal') + '</span><b>' + money(billed, s.settings.baseCurrency) + '</b></div>' +
        '<div class="kv"><span>' + t('balance') + '</span><b class="' + (due > 0 ? 'warn' : '') + '">' + money(due, s.settings.baseCurrency) + '</b></div></div>';
    }).join('') + '</div>';
    return shell('clients', h);
  };
  function clientForm(c) {
    c = c || { currency: st().settings.baseCurrency };
    return f(t('name'), inp('name', c.name)) + f(t('company'), inp('company', c.company)) +
      '<div class="two">' + f(t('email'), inp('email', c.email, 'email')) + f(t('phone'), inp('phone', c.phone, 'tel')) + '</div>' +
      f(t('address'), inp('address', c.address)) + '<div class="two">' + f(t('currency'), sel('currency', curOpts(), c.currency)) + f(t('taxId'), inp('taxId', c.taxId)) + '</div>' +
      f(t('notes'), '<textarea name="notes" rows="3">' + esc(c.notes || '') + '</textarea>');
  }
  function saveClient(existing) {
    return function (d) {
      if (!d.name.trim()) return t('clientRequired');
      S.upsert('clients', Object.assign({}, existing || {}, { name: d.name.trim(), company: d.company, email: d.email, phone: d.phone, address: d.address, currency: d.currency, taxId: d.taxId, notes: d.notes }));
      render();
    };
  }

  /* Projects */
  views.projects = function () {
    var s = st();
    var h = '<div class="page-h"><h1>' + t('projects') + '</h1><button class="btn primary" data-act="new-project">' + icon('plus') + t('newProject') + '</button></div>';
    if (!s.projects.length) h += emptyBox(t('noProjects'));
    else h += '<div class="cards">' + s.projects.map(function (p) {
      var hrs = 0, unb = 0;
      s.timeEntries.forEach(function (e) { if (e.projectId === p.id && e.end) { var x = C.entryHours(e); hrs += x; if (e.billable && !e.billed) unb += x; } });
      var income = 0;
      s.documents.forEach(function (d) { if (d.type === 'invoice' && d.projectId === p.id) income += C.convert(C.docTotals(d).total, d.currency, p.currency, s.settings.usdRate); });
      var pct = p.budget ? Math.min(100, Math.round(income / p.budget * 100)) : 0;
      return '<div class="card click" data-act="edit-project" data-id="' + p.id + '"><div class="card-h"><h3>' + esc(p.name) + '</h3><span class="chip st-' + p.status + '">' + t(p.status) + '</span></div>' +
        '<p class="muted">' + esc(clientName(p.clientId)) + '</p>' +
        '<div class="kv"><span>' + t('hours') + '</span><b>' + nd(C.formatHours(hrs)) + '</b></div>' +
        '<div class="kv"><span>' + t('unbilled') + '</span><b>' + nd(C.formatHours(unb)) + '</b></div>' +
        (p.budget ? '<div class="bar"><i style="width:' + pct + '%"></i></div><small class="muted">' + money(income, p.currency) + ' / ' + money(p.budget, p.currency) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
    return shell('projects', h);
  };
  function projectForm(p) {
    var s = st();
    p = p || { status: 'active', currency: s.settings.baseCurrency };
    return f(t('name'), inp('name', p.name)) +
      f(t('client'), sel('clientId', s.clients.map(function (c) { return [c.id, c.name]; }), p.clientId)) +
      '<div class="two">' + f(t('status'), sel('status', [['active', t('active')], ['paused', t('paused')], ['done', t('done')]], p.status)) + f(t('currency'), sel('currency', curOpts(), p.currency)) + '</div>' +
      '<div class="two">' + f(t('hourlyRate'), inp('rate', p.rate, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('budget'), inp('budget', p.budget, 'number', 'min="0" step="any" inputmode="decimal"')) + '</div>' +
      f(t('deadline'), inp('deadline', p.deadline, 'date'));
  }
  function saveProject(existing) {
    return function (d) {
      if (!d.name.trim() || !d.clientId) return t('projectRequired');
      S.upsert('projects', Object.assign({}, existing || {}, { name: d.name.trim(), clientId: d.clientId, status: d.status, currency: d.currency, rate: Number(d.rate) || 0, budget: Number(d.budget) || 0, deadline: d.deadline }));
      render();
    };
  }

  /* Documents list */
  function statusLabel(es) { return es === 'paid' ? t('paidStatus') : t(es); }
  views.documents = function () {
    var s = st(), flt = views._docFilter || 'all';
    var list = s.documents.slice().sort(function (a, b) { return a.issueDate < b.issueDate ? 1 : -1; })
      .filter(function (d) { return flt === 'all' || d.type === flt; });
    var h = '<div class="page-h"><h1>' + t('documents') + '</h1><div class="row"><button class="btn ghost" data-act="new-doc" data-type="quote">' + icon('plus') + t('quote') + '</button><button class="btn primary" data-act="new-doc" data-type="invoice">' + icon('plus') + t('invoice') + '</button></div></div>';
    h += '<div class="seg">' + [['all', t('all')], ['invoice', t('invoice')], ['quote', t('quote')]].map(function (x) { return '<button class="' + (flt === x[0] ? 'on' : '') + '" data-act="doc-filter" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (!list.length) h += emptyBox(t('noDocs'));
    else h += '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('number') + '</th><th>' + t('client') + '</th><th class="hide-m">' + t('issueDate') + '</th><th>' + t('status') + '</th><th class="num">' + t('total') + '</th></tr></thead><tbody>' +
      list.map(function (d) {
        var es = C.effectiveStatus(d), tt = C.docTotals(d);
        return '<tr class="click" data-go="#/doc/' + d.id + '"><td><b>' + nd(esc(d.number)) + '</b><small>' + (d.type === 'quote' ? t('quote') : t('invoice')) + '</small></td><td>' + esc(clientName(d.clientId)) + '</td><td class="hide-m">' + fmtDate(d.issueDate) + '</td><td><span class="chip s-' + es + '">' + statusLabel(es) + '</span></td><td class="num">' + money(tt.total, d.currency) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    return shell('documents', h);
  };

  /* Document editor */
  var draftDoc = null;
  function newDoc(type) {
    var s = st().settings, today = C.todayISO(), y = new Date().getFullYear();
    var prefix = type === 'invoice' ? s.invoicePrefix : s.quotePrefix;
    return { id: '', type: type, number: C.nextNumber(st().documents, type, prefix, y), clientId: '', projectId: '', currency: s.baseCurrency,
      items: [{ id: C.uid(), desc: '', qty: 1, price: 0 }], discountType: 'percent', discountValue: 0, taxRate: s.defaultTax,
      issueDate: today, dueDate: C.addDays(today, type === 'invoice' ? s.defaultDueDays : 30), payments: [], status: 'draft', notes: s.defaultNotes, lang: s.docLang, isNew: true };
  }
  views.doc = function (id) {
    var d;
    if (id.indexOf('new-') === 0) { if (!draftDoc || draftDoc.type !== id.slice(4) || !draftDoc.isNew) draftDoc = newDoc(id.slice(4)); d = draftDoc; }
    else {
      if (!draftDoc || draftDoc.id !== id) { var ex = S.find('documents', id); if (!ex) { location.hash = '#/documents'; return ''; } draftDoc = JSON.parse(JSON.stringify(ex)); }
      d = draftDoc;
    }
    var s = st(), tt = C.docTotals(d), es = C.effectiveStatus(d);
    var projects = s.projects.filter(function (p) { return !d.clientId || p.clientId === d.clientId; });
    var unb = d.type === 'invoice' ? unbilledFor(d) : [];
    var h = '<div class="page-h"><a class="btn ghost" href="#/documents">' + (L() === 'ar' ? '→' : '←') + ' ' + t('back') + '</a><div class="row">' +
      (!d.isNew ? '<button class="btn ghost" data-act="doc-print">' + t('exportPdf') + '</button>' : '') + '<button class="btn primary" data-act="doc-save">' + t('save') + '</button></div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + (d.type === 'quote' ? t('quote') : t('invoice')) + ' ' + nd(esc(d.number)) + '</h3><span class="chip s-' + es + '">' + statusLabel(es) + '</span></div>' +
      '<div class="form">' +
      '<div class="two">' + f(t('number'), '<input data-d="number" value="' + esc(d.number) + '">') + f(t('docLanguage'), '<select data-d="lang"><option value="ar"' + (d.lang === 'ar' ? ' selected' : '') + '>' + t('arabic') + '</option><option value="en"' + (d.lang === 'en' ? ' selected' : '') + '>' + t('english') + '</option></select>') + '</div>' +
      '<div class="two">' + f(t('client'), '<select data-d="clientId" data-rerender><option value="">—</option>' + s.clients.map(function (c) { return '<option value="' + c.id + '"' + (c.id === d.clientId ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>') +
      f(t('project'), '<select data-d="projectId" data-rerender><option value="">—</option>' + projects.map(function (p) { return '<option value="' + p.id + '"' + (p.id === d.projectId ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>') + '</div>' +
      '<div class="three">' + f(t('currency'), '<select data-d="currency" data-rerender>' + C.CURRENCIES.map(function (c) { return '<option' + (c === d.currency ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>') +
      f(t('issueDate'), '<input type="date" data-d="issueDate" value="' + esc(d.issueDate) + '">') +
      f(d.type === 'quote' ? t('validUntil') : t('dueDate'), '<input type="date" data-d="dueDate" value="' + esc(d.dueDate) + '">') + '</div></div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('items') + '</h3>' + (unb.length ? '<button class="btn small ghost" data-act="add-unbilled">' + t('addUnbilled') + ' (' + nd(C.formatHours(unb.reduce(function (a, e) { return a + C.entryHours(e); }, 0))) + ')</button>' : '') + '</div>' +
      '<div class="items">' + d.items.map(function (it, i) {
        return '<div class="item"><input class="i-desc" data-i="' + i + '" data-k="desc" placeholder="' + esc(t('description')) + '" value="' + esc(it.desc) + '">' +
          '<div class="item-n"><label><span>' + t('qty') + '</span><input data-i="' + i + '" data-k="qty" type="number" min="0" step="any" inputmode="decimal" value="' + esc(it.qty) + '"></label>' +
          '<label><span>' + t('price') + '</span><input data-i="' + i + '" data-k="price" type="number" min="0" step="any" inputmode="decimal" value="' + esc(it.price) + '"></label>' +
          '<b class="line-total">' + money((Number(it.qty) || 0) * (Number(it.price) || 0), d.currency) + '</b>' +
          '<button class="icon-btn" data-act="del-item" data-i="' + i + '" aria-label="' + esc(t('delete')) + '">' + icon('trash') + '</button></div></div>';
      }).join('') + '</div><button class="btn ghost small" data-act="add-item">' + icon('plus') + t('addItem') + '</button></div>';
    h += '<div class="grid2"><div class="card"><div class="form">' +
      '<div class="two">' + f(t('discount'), '<input data-d="discountValue" type="number" min="0" step="any" inputmode="decimal" value="' + esc(d.discountValue) + '">') +
      f('&nbsp;', '<select data-d="discountType"><option value="percent"' + (d.discountType === 'percent' ? ' selected' : '') + '>' + t('percent') + '</option><option value="fixed"' + (d.discountType === 'fixed' ? ' selected' : '') + '>' + t('fixed') + '</option></select>') + '</div>' +
      f(t('taxRate'), '<input data-d="taxRate" type="number" min="0" step="any" inputmode="decimal" value="' + esc(d.taxRate) + '">') +
      f(t('terms'), '<textarea data-d="notes" rows="3">' + esc(d.notes) + '</textarea>') + '</div></div>' +
      '<div class="card totals" id="totals">' + totalsHtml(d, tt) + '</div></div>';
    if (!d.isNew) {
      h += '<div class="card"><div class="row wrap">';
      if (d.type === 'invoice') {
        if (d.status === 'draft') h += '<button class="btn ghost" data-act="mark-sent">' + t('markSent') + '</button>';
        if (tt.due > 0) h += '<button class="btn primary" data-act="add-payment">' + t('recordPayment') + '</button>';
      } else h += '<button class="btn primary" data-act="to-invoice">' + t('convertToInvoice') + '</button>' +
        '<select class="inline-sel" data-qstatus>' + ['draft', 'sent', 'accepted', 'rejected'].map(function (x) { return '<option value="' + x + '"' + (d.status === x ? ' selected' : '') + '>' + t(x) + '</option>'; }).join('') + '</select>';
      h += '<button class="btn ghost" data-act="dup-doc">' + t('duplicate') + '</button><span class="grow"></span><button class="btn danger" data-act="del-doc">' + t('delete') + '</button></div>';
      if (d.payments.length) h += '<ul class="list pays">' + d.payments.map(function (p) { return '<li><span class="grow">' + t('paymentDate') + ' ' + fmtDate(p.date) + '</span><b>' + money(p.amount, d.currency) + '</b></li>'; }).join('') + '</ul>';
      h += '</div>';
    }
    return shell('documents', h);
  };
  function totalsHtml(d, tt) {
    return '<div class="kv"><span>' + t('subtotal') + '</span><b>' + money(tt.subtotal, d.currency) + '</b></div>' +
      (tt.discount ? '<div class="kv"><span>' + t('discount') + '</span><b>−' + money(tt.discount, d.currency) + '</b></div>' : '') +
      (tt.tax ? '<div class="kv"><span>' + t('tax') + ' ' + nd(d.taxRate) + '%</span><b>' + money(tt.tax, d.currency) + '</b></div>' : '') +
      '<div class="kv big"><span>' + t('total') + '</span><b>' + money(tt.total, d.currency) + '</b></div>' +
      (tt.paid ? '<div class="kv"><span>' + t('paid') + '</span><b>' + money(tt.paid, d.currency) + '</b></div><div class="kv big"><span>' + t('balanceDue') + '</span><b>' + money(tt.due, d.currency) + '</b></div>' : '');
  }
  function unbilledFor(d) {
    return st().timeEntries.filter(function (e) {
      if (!e.end || !e.billable || e.billed) return false;
      if (d.projectId) return e.projectId === d.projectId;
      if (d.clientId) { var p = S.find('projects', e.projectId); return p && p.clientId === d.clientId; }
      return false;
    });
  }
  function saveDoc() {
    var d = draftDoc;
    if (!d.clientId || !d.items.some(function (i) { return Number(i.price) > 0 || (i.desc || '').trim(); })) { toast(t('docRequired')); return false; }
    d.items = d.items.filter(function (i) { return (i.desc || '').trim() || Number(i.price); });
    d.items.forEach(function (i) { i.qty = Number(i.qty) || 0; i.price = Number(i.price) || 0; });
    d.discountValue = Number(d.discountValue) || 0; d.taxRate = Number(d.taxRate) || 0;
    var wasNew = d.isNew; delete d.isNew;
    var bill = d._billIds; delete d._billIds;
    var saved = S.upsert('documents', JSON.parse(JSON.stringify(d)));
    d.id = saved.id;
    if (bill) { bill.forEach(function (tid) { var te = S.find('timeEntries', tid); if (te) te.billed = true; }); S.save(); }
    draftDoc = JSON.parse(JSON.stringify(d));
    toast(t('saved'));
    if (wasNew) location.hash = '#/doc/' + draftDoc.id; else render();
    return true;
  }

  /* Print views */
  function printShell(inner, back) {
    return '<div class="print-bar"><a class="btn ghost" href="' + back + '">' + t('back') + '</a><span class="muted">' + t('pdfHint') + '</span><button class="btn primary" data-act="do-print">' + t('print') + ' / PDF</button></div><div class="print-stage">' + inner + '</div>';
  }
  views.printdoc = function (id) {
    var d = S.find('documents', id);
    if (!d) return '<p>—</p>';
    var lang = d.lang === 'en' ? 'en' : 'ar', T = function (k) { return I.t(k, lang); };
    var s = st().settings, c = S.find('clients', d.clientId) || {}, p = S.find('projects', d.projectId);
    var tt = C.docTotals(d), E = lang === 'ar' ? bi : esc;
    var M = function (a) { return money(a, d.currency, lang); }, D = function (x) { return fmtDate(x, lang); };
    var num = function (x) { return lang === 'ar' ? C.localizeDigits(String(x), s.digits) : String(x); };
    var logo = s.logo ? '<img class="p-logo" src="' + esc(s.logo) + '" alt="">' : '';
    var from = '<b>' + E(s.businessName) + '</b>' + [s.address, s.email, s.phone, s.taxId ? T('taxId') + ': ' + s.taxId : ''].filter(Boolean).map(function (x) { return '<br>' + E(x); }).join('');
    var to = '<b>' + E(c.name) + '</b>' + [c.company, c.address, c.email, c.taxId ? T('taxId') + ': ' + c.taxId : ''].filter(Boolean).map(function (x) { return '<br>' + E(x); }).join('');
    var rows = d.items.map(function (it, i) {
      return '<tr><td class="c">' + num(i + 1) + '</td><td>' + E(it.desc) + '</td><td class="c">' + num(it.qty) + '</td><td class="n">' + M(it.price) + '</td><td class="n">' + M((Number(it.qty) || 0) * (Number(it.price) || 0)) + '</td></tr>';
    }).join('');
    var es = C.effectiveStatus(d);
    var html = '<div class="paper" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '" lang="' + lang + '"><div class="p-head"><div class="p-id">' + logo + '<div class="p-from">' + from + '</div></div>' +
      '<div class="p-title"><h1>' + (d.type === 'quote' ? T('quoteTitle') : T('invoiceTitle')) + '</h1><div class="p-num">' + bi(d.number) + '</div>' + (es === 'paid' && d.type === 'invoice' ? '<span class="p-stamp">' + T('paidStatus') + '</span>' : '') + '</div></div>' +
      '<div class="p-meta"><div><small>' + T('billTo') + '</small><div>' + to + '</div></div><div class="p-dates"><div><small>' + T('issueDate') + '</small> ' + D(d.issueDate) + '</div><div><small>' + (d.type === 'quote' ? T('validUntil') : T('dueDate')) + '</small> ' + D(d.dueDate) + '</div>' + (p ? '<div><small>' + T('project') + '</small> ' + E(p.name) + '</div>' : '') + '</div></div>' +
      '<table class="p-tbl"><thead><tr><th class="c">#</th><th>' + T('description') + '</th><th class="c">' + T('qty') + '</th><th class="n">' + T('price') + '</th><th class="n">' + T('amount') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="p-tot"><div><span>' + T('subtotal') + '</span><b>' + M(tt.subtotal) + '</b></div>' +
      (tt.discount ? '<div><span>' + T('discount') + '</span><b>−' + M(tt.discount) + '</b></div>' : '') +
      (tt.tax ? '<div><span>' + T('tax') + ' ' + num(d.taxRate) + '%</span><b>' + M(tt.tax) + '</b></div>' : '') +
      '<div class="g"><span>' + T('total') + '</span><b>' + M(tt.total) + '</b></div>' +
      (tt.paid ? '<div><span>' + T('paid') + '</span><b>' + M(tt.paid) + '</b></div><div class="g"><span>' + T('balanceDue') + '</span><b>' + M(tt.due) + '</b></div>' : '') + '</div>' +
      (d.type === 'invoice' && s.paymentDetails ? '<div class="p-note"><small>' + T('paymentDetails') + '</small><div>' + E(s.paymentDetails).replace(/\n/g, '<br>') + '</div></div>' : '') +
      (d.notes ? '<div class="p-note"><small>' + T('terms') + '</small><div>' + E(d.notes).replace(/\n/g, '<br>') + '</div></div>' : '') +
      '<div class="p-foot">' + T('thankYou') + '</div></div>';
    return printShell(html, '#/doc/' + d.id);
  };

  /* Time */
  function runningEntry() { return st().timeEntries.filter(function (e) { return !e.end; })[0] || null; }
  function elapsed(e) {
    var sec = Math.max(0, Math.floor((Date.now() - e.start) / 1000));
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return nd(h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  }
  function timerCard(run) {
    var s = st();
    if (run) {
      return '<div class="timer run"><div class="t-clock" id="tclock">' + elapsed(run) + '</div><p>' + esc(projectName(run.projectId)) + (run.desc ? ' · ' + esc(run.desc) : '') + '</p><button class="btn danger big" data-act="stop-timer">' + icon('stop') + t('stop') + '</button></div>';
    }
    var projs = s.projects.filter(function (p) { return p.status !== 'done'; });
    return '<div class="timer"><div class="t-clock">' + nd('0:00:00') + '</div>' +
      '<select id="t-proj">' + (projs.length ? '' : '<option value="">' + t('pickProject') + '</option>') + projs.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + ' · ' + esc(clientName(p.clientId)) + '</option>'; }).join('') + '</select>' +
      '<input id="t-desc" placeholder="' + esc(t('whatWorking')) + '"><button class="btn primary big" data-act="start-timer">' + icon('play') + t('start') + '</button></div>';
  }
  views.time = function () {
    var s = st(), run = runningEntry();
    var list = s.timeEntries.filter(function (e) { return e.end; }).sort(function (a, b) { return b.start - a.start; });
    var h = '<div class="page-h"><h1>' + t('time') + '</h1><button class="btn ghost" data-act="manual-time">' + icon('plus') + t('manualEntry') + '</button></div>';
    h += '<div class="card">' + timerCard(run) + '</div>';
    if (!list.length) h += emptyBox(t('noEntries'));
    else h += '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('date') + '</th><th>' + t('project') + '</th><th class="hide-m">' + t('description') + '</th><th class="num">' + t('hours') + '</th></tr></thead><tbody>' +
      list.slice(0, 60).map(function (e) {
        return '<tr class="click" data-act="edit-time" data-id="' + e.id + '"><td>' + fmtDate(C.todayISO(new Date(e.start))) + '</td><td>' + esc(projectName(e.projectId)) + (e.billed ? ' <span class="chip">' + t('billed') + '</span>' : '') + '</td><td class="hide-m">' + esc(e.desc) + '</td><td class="num">' + nd(C.formatHours(C.entryHours(e))) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    return shell('time', h);
  };
  function timeForm(e) {
    var s = st(), hrs = e ? C.entryHours(e) : 1;
    var hh = Math.floor(hrs), mm = Math.round((hrs - hh) * 60);
    var d = new Date(e ? e.start : Date.now());
    e = e || { billable: true };
    return f(t('project'), sel('projectId', s.projects.map(function (p) { return [p.id, p.name + ' · ' + clientName(p.clientId)]; }), e.projectId)) +
      f(t('description'), inp('desc', e.desc)) + '<div class="three">' + f(t('date'), inp('date', C.todayISO(d), 'date')) + f(t('hours'), inp('hh', hh, 'number', 'min="0" step="1" inputmode="numeric"')) + f(t('minutes'), inp('mm', mm, 'number', 'min="0" max="59" step="1" inputmode="numeric"')) + '</div>' +
      '<label class="chk"><input type="checkbox" name="billable"' + (e.billable ? ' checked' : '') + '> ' + t('billable') + '</label>';
  }
  function saveTime(existing) {
    return function (d) {
      if (!d.projectId) return t('pickProject');
      var ms = ((Number(d.hh) || 0) * 60 + (Number(d.mm) || 0)) * 60000;
      if (ms <= 0) return t('amountRequired');
      var p = d.date.split('-').map(Number);
      var start = new Date(p[0], p[1] - 1, p[2], 9, 0).getTime();
      S.upsert('timeEntries', Object.assign({}, existing || {}, { projectId: d.projectId, desc: d.desc, start: start, end: start + ms, billable: !!d.billable, billed: existing ? !!existing.billed : false }));
      render();
    };
  }

  /* Money */
  var CATS = ['software', 'equipment', 'internet', 'marketing', 'fees', 'taxes', 'transport', 'office', 'learning', 'other'];
  views.money = function () {
    var s = st(), flt = views._txFilter || 'all';
    var list = s.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).filter(function (x) { return flt === 'all' || x.kind === flt; });
    var h = '<div class="page-h"><h1>' + t('money') + '</h1><div class="row"><button class="btn ghost" data-act="new-tx" data-kind="expense">' + icon('plus') + t('expense') + '</button><button class="btn primary" data-act="new-tx" data-kind="income">' + icon('plus') + t('income') + '</button></div></div>';
    h += '<div class="seg">' + [['all', t('all')], ['income', t('income')], ['expense', t('expense')]].map(function (x) { return '<button class="' + (flt === x[0] ? 'on' : '') + '" data-act="tx-filter" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (!list.length) h += emptyBox(t('noTx'));
    else h += '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('date') + '</th><th class="hide-m">' + t('description') + '</th><th>' + t('category') + '</th><th class="num">' + t('amount') + '</th></tr></thead><tbody>' +
      list.map(function (x) {
        return '<tr class="click" data-act="edit-tx" data-id="' + x.id + '"><td>' + fmtDate(x.date) + '</td><td class="hide-m">' + esc(x.note || '') + '</td><td>' + (x.kind === 'income' ? esc(x.clientId ? clientName(x.clientId) : t('income')) : esc(catLabel(x.category || 'other'))) + '</td><td class="num"><b class="' + x.kind + '">' + (x.kind === 'income' ? '+' : '−') + money(x.amount, x.currency) + '</b></td></tr>';
      }).join('') + '</tbody></table></div>';
    return shell('money', h);
  };
  function txForm(x) {
    var s = st();
    return '<input type="hidden" name="kind" value="' + x.kind + '">' +
      '<div class="two">' + f(t('amount'), inp('amount', x.amount, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('currency'), sel('currency', curOpts(), x.currency || s.settings.baseCurrency)) + '</div>' +
      f(t('date'), inp('date', x.date || C.todayISO(), 'date')) +
      (x.kind === 'income' ? f(t('client'), sel('clientId', [['', '—']].concat(s.clients.map(function (c) { return [c.id, c.name]; })), x.clientId)) :
        f(t('category'), sel('category', CATS.map(function (c) { return [c, catLabel(c)]; }), x.category || 'other'))) +
      f(t('description'), inp('note', x.note));
  }
  function saveTx(existing) {
    return function (d) {
      var amt = Number(d.amount);
      if (!(amt > 0)) return t('amountRequired');
      S.upsert('transactions', Object.assign({}, existing || {}, { kind: d.kind, amount: amt, currency: d.currency, date: d.date, category: d.category || '', clientId: d.clientId || '', note: d.note }));
      render();
    };
  }

  /* Reports */
  function reportBody(r, lang) {
    var s = st(), base = r.base, T = function (k) { return I.t(k, lang); }, M = function (a, c) { return money(a, c || base, lang); };
    var H = function (v) { var x = C.formatHours(v); return lang === 'ar' ? C.localizeDigits(x, s.settings.digits) : x; };
    var split = function (o) { var ks = C.CURRENCIES.filter(function (c) { return o[c]; }); return ks.length > 1 || (ks.length === 1 && ks[0] !== base) ? ks.map(function (c) { return M(o[c], c); }).join(' + ') : ''; };
    var h = '<div class="stats">' + stat(T('totalIn'), M(r.incomeBase), 'in', split(r.income)) +
      stat(T('totalOut'), M(r.expenseBase), 'out', split(r.expense)) +
      stat(T('net'), M(r.net), r.net >= 0 ? 'in' : 'out', '') + stat(T('hours'), H(r.totalHours), '', T('billableHours') + ': ' + H(r.billableHours)) + '</div>';
    if (!r.count && !r.totalHours) return h + '<p class="muted">' + T('noData') + '</p>';
    function block(title, obj, fmt, labeler) {
      var keys = Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a]; });
      if (!keys.length) return '';
      var max = Math.max.apply(null, keys.map(function (k) { return obj[k]; })) || 1;
      return '<div class="card"><div class="card-h"><h3>' + title + '</h3></div>' + keys.map(function (k) {
        return '<div class="rb"><div class="rb-l"><span>' + esc(labeler(k)) + '</span><b>' + fmt(obj[k]) + '</b></div><div class="bar"><i style="width:' + Math.round(obj[k] / max * 100) + '%"></i></div></div>';
      }).join('') + '</div>';
    }
    h += block(T('incomeBy'), r.byClient, function (v) { return M(v); }, function (k) { return k ? clientName(k) : '—'; });
    h += block(T('expenseBy'), r.byCategory, function (v) { return M(v); }, function (k) { return I.S['cat_' + k] ? I.t('cat_' + k, lang) : k; });
    h += block(T('hoursBy'), r.hoursByProject, H, function (k) { return k ? projectName(k) : '—'; });
    h += '<p class="muted note">' + T('rateNote') + ' <bdi dir="ltr">1 USD = ' + (lang === 'ar' ? C.localizeDigits(String(s.settings.usdRate), s.settings.digits) : s.settings.usdRate) + ' EGP</bdi></p>';
    return h;
  }
  views.reports = function () {
    var month = views._month || C.todayISO().slice(0, 7);
    var r = C.monthlyReport(st(), month);
    var h = '<div class="page-h"><h1>' + t('reports') + '</h1><div class="row"><button class="btn ghost" data-act="csv">' + t('exportCsv') + '</button><button class="btn primary" data-act="print-report">' + t('printReport') + '</button></div></div>';
    h += '<div class="card"><div class="row"><label class="fld grow"><span>' + t('month') + '</span><input type="month" id="rep-month" value="' + month + '"></label></div></div>';
    h += reportBody(r, L());
    h += '<div class="card"><div class="card-h"><h3>' + t('yearOverview') + '</h3></div>' + yearChart(Number(month.slice(0, 4))) + '</div>';
    return shell('reports', h);
  };
  views.printreport = function (month) {
    var r = C.monthlyReport(st(), month), s = st().settings, lang = s.docLang === 'en' ? 'en' : 'ar';
    var html = '<div class="paper report" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '" lang="' + lang + '"><div class="p-head"><div class="p-id">' + (s.logo ? '<img class="p-logo" src="' + esc(s.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + esc(s.businessName) + '</b></div></div><div class="p-title"><h1>' + I.t('reportTitle', lang) + '</h1><div class="p-num">' + monthName(month, lang) + '</div></div></div>' + reportBody(r, lang) + '<div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return printShell(html, '#/reports');
  };

  /* More + Settings */
  views.more = function () {
    var h = '<h1>' + t('more') + '</h1><div class="cards">' + ['clients', 'projects', 'reports', 'settings'].map(function (k) {
      var n = NAV.filter(function (x) { return x[0] === k; })[0];
      return '<a class="card click linkcard" href="#/' + k + '">' + icon(n[1]) + '<h3>' + t(k) + '</h3></a>';
    }).join('') + '</div>';
    return shell('more', h);
  };
  views.settings = function () {
    var s = st().settings;
    var h = '<h1>' + t('settings') + '</h1>';
    h += '<form id="settings-form" class="card form"><div class="card-h"><h3>' + t('business') + '</h3></div>' +
      f(t('businessName'), inp('businessName', s.businessName)) +
      '<div class="two">' + f(t('email'), inp('email', s.email, 'email')) + f(t('phone'), inp('phone', s.phone, 'tel')) + '</div>' +
      f(t('address'), inp('address', s.address)) + f(t('taxId'), inp('taxId', s.taxId)) +
      '<div class="fld"><span>' + t('logo') + '</span><div class="row">' + (s.logo ? '<img class="logo-prev" src="' + esc(s.logo) + '" alt="">' : '') + '<label class="btn ghost small">' + t('chooseLogo') + '<input type="file" id="logo-file" accept="image/*" hidden></label>' + (s.logo ? '<button type="button" class="btn ghost small" data-act="rm-logo">' + t('removeLogo') + '</button>' : '') + '</div></div>' +
      f(t('paymentDetails'), '<textarea name="paymentDetails" rows="3">' + esc(s.paymentDetails) + '</textarea>') +
      '<div class="card-h"><h3>' + t('defaults') + '</h3></div>' +
      '<div class="two">' + f(t('usdRate'), inp('usdRate', s.usdRate, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('baseCurrency'), sel('baseCurrency', curOpts(), s.baseCurrency)) + '</div>' +
      '<div class="two">' + f(t('defaultTax'), inp('defaultTax', s.defaultTax, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('defaultDue'), inp('defaultDueDays', s.defaultDueDays, 'number', 'min="0" inputmode="numeric"')) + '</div>' +
      '<div class="two">' + f(t('invoicePrefix'), inp('invoicePrefix', s.invoicePrefix)) + f(t('quotePrefix'), inp('quotePrefix', s.quotePrefix)) + '</div>' +
      f(t('defaultNotes'), '<textarea name="defaultNotes" rows="2">' + esc(s.defaultNotes) + '</textarea>') +
      '<div class="two">' + f(t('appLanguage'), sel('lang', [['ar', 'العربية'], ['en', 'English']], s.lang)) + f(t('docLanguage'), sel('docLang', [['ar', t('arabic')], ['en', t('english')]], s.docLang)) + '</div>' +
      '<div class="two">' + f(t('digits'), sel('digits', [['latin', '1 2 3'], ['arabic', '١ ٢ ٣']], s.digits)) + f(t('theme'), sel('theme', [['dark', t('dark')], ['light', t('light')]], s.theme)) + '</div>' +
      '<div class="row"><button class="btn primary" type="submit">' + t('save') + '</button></div></form>';
    h += '<div class="card"><div class="card-h"><h3>' + t('data') + '</h3></div><p class="muted">' + t('dataNote') + '</p><div class="row wrap"><button class="btn ghost" data-act="backup">' + t('backup') + '</button><label class="btn ghost">' + t('restore') + '<input type="file" id="restore-file" accept="application/json,.json" hidden></label><button class="btn ghost" data-act="sample">' + t('sampleData') + '</button><button class="btn danger" data-act="wipe">' + t('wipe') + '</button></div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('about') + '</h3></div><p class="muted">' + t('aboutText') + '</p><p class="muted">' + t('installHint') + '</p><p class="muted">v1.0.0 · MIT · <a href="https://github.com/nilowave-studio/nilo-freelance" target="_blank" rel="noopener">github.com/nilowave-studio/nilo-freelance</a></p></div>';
    return shell('settings', h);
  };

  /* ---------- Router ---------- */
  function render() {
    applyLang();
    var h = location.hash || '#/dashboard';
    var parts = h.replace(/^#\//, '').split('/'), name = parts[0] || 'dashboard', html;
    if (name === 'doc') html = views.doc(parts[1] || '');
    else if (name === 'print') html = parts[1] === 'report' ? views.printreport(parts[2]) : views.printdoc(parts[2]);
    else if (typeof views[name] === 'function') html = views[name]();
    else html = views.dashboard();
    document.body.classList.toggle('is-print', name === 'print');
    $app.innerHTML = html;
    clearInterval(timerTick);
    if (document.getElementById('tclock')) {
      timerTick = setInterval(function () { var r = runningEntry(), el = document.getElementById('tclock'); if (r && el) el.textContent = elapsed(r); }, 1000);
    }
    if (name !== 'doc' && name !== 'print') draftDoc = null;
  }

  function refreshDocTotals() {
    var el = document.getElementById('totals'); if (!el || !draftDoc) return;
    el.innerHTML = totalsHtml(draftDoc, C.docTotals(draftDoc));
    Array.prototype.forEach.call(document.querySelectorAll('.item'), function (row, i) {
      var it = draftDoc.items[i]; if (it) row.querySelector('.line-total').textContent = money((Number(it.qty) || 0) * (Number(it.price) || 0), draftDoc.currency);
    });
  }

  /* ---------- Events ---------- */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (draftDoc && el.dataset) {
      if (el.dataset.i !== undefined) { draftDoc.items[Number(el.dataset.i)][el.dataset.k] = el.value; refreshDocTotals(); }
      else if (el.dataset.d && el.dataset.rerender === undefined && el.tagName !== 'SELECT') { draftDoc[el.dataset.d] = el.value; if (['discountValue', 'taxRate'].indexOf(el.dataset.d) >= 0) refreshDocTotals(); }
    }
    if (el.dataset && el.dataset.search !== undefined) { views._q = el.value; var pos = el.selectionStart; render(); var n = document.querySelector('[data-search]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (draftDoc && el.dataset && el.dataset.d) {
      draftDoc[el.dataset.d] = el.value;
      if (el.dataset.d === 'clientId') { draftDoc.projectId = ''; var c = S.find('clients', el.value); if (c && draftDoc.isNew) draftDoc.currency = c.currency; }
      if (el.dataset.d === 'projectId') { var p = S.find('projects', el.value); if (p && draftDoc.isNew) draftDoc.currency = p.currency; }
      if (el.dataset.rerender !== undefined) render(); else refreshDocTotals();
    }
    if (el.id === 'rep-month') { views._month = el.value || views._month; render(); }
    if (el.dataset && el.dataset.qstatus !== undefined && draftDoc) { draftDoc.status = el.value; S.upsert('documents', JSON.parse(JSON.stringify(draftDoc))); render(); }
    if (el.id === 'logo-file' && el.files[0]) readLogo(el.files[0]);
    if (el.id === 'restore-file' && el.files[0]) restoreFile(el.files[0]);
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'settings-form') {
      e.preventDefault();
      var fd = new FormData(e.target), s = st().settings;
      ['businessName', 'email', 'phone', 'address', 'taxId', 'paymentDetails', 'invoicePrefix', 'quotePrefix', 'defaultNotes', 'lang', 'docLang', 'digits', 'theme', 'baseCurrency'].forEach(function (k) { s[k] = fd.get(k); });
      s.usdRate = Number(fd.get('usdRate')) > 0 ? Number(fd.get('usdRate')) : 50;
      s.defaultTax = Number(fd.get('defaultTax')) || 0; s.defaultDueDays = Number(fd.get('defaultDueDays')) || 0;
      S.save(); render(); toast(t('saved'));
    }
  });

  function readLogo(file) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 400, r = Math.min(1, max / Math.max(img.width, img.height));
      var cv = document.createElement('canvas'); cv.width = Math.round(img.width * r); cv.height = Math.round(img.height * r);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      st().settings.logo = cv.toDataURL('image/png'); URL.revokeObjectURL(url); S.save(); render();
    };
    img.src = url;
  }
  function download(name, text, mime) {
    var a = document.createElement('a'), b = new Blob([text], { type: mime });
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function restoreFile(file) {
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var v = JSON.parse(rd.result);
        if (!C.validateState(v)) throw new Error('bad');
        if (!confirm(t('restoreConfirm'))) return;
        v.settings = Object.assign(S.emptyState().settings, v.settings); S.replace(v); render(); toast(t('restoreOk'));
      } catch (e) { toast(t('restoreBad')); }
    };
    rd.readAsText(file);
  }
  function csvReport() {
    var month = views._month || C.todayISO().slice(0, 7), rows = [['date', 'type', 'amount', 'currency', 'category', 'client', 'note']];
    st().transactions.filter(function (x) { return x.date.slice(0, 7) === month; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (x) {
      rows.push([x.date, x.kind, x.amount, x.currency, x.category, x.clientId ? clientName(x.clientId) : '', x.note]);
    });
    download('nilo-freelance-' + month + '.csv', C.toCSV(rows), 'text/csv;charset=utf-8');
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) { var go = e.target.closest('[data-go]'); if (go) location.hash = go.dataset.go; return; }
    var act = el.dataset.act, id = el.dataset.id, s = st();
    switch (act) {
      case 'new-client': modal(t('newClient'), clientForm(), saveClient()); break;
      case 'edit-client': var c = S.find('clients', id); modal(t('editClient'), clientForm(c), saveClient(c), { onDelete: function () { S.remove('clients', id); render(); } }); break;
      case 'new-project': if (!s.clients.length) { toast(t('noClients')); break; } modal(t('newProject'), projectForm(), saveProject()); break;
      case 'edit-project': var p = S.find('projects', id); modal(t('editProject'), projectForm(p), saveProject(p), { onDelete: function () { S.remove('projects', id); render(); } }); break;
      case 'new-doc': location.hash = '#/doc/new-' + el.dataset.type; break;
      case 'doc-filter': views._docFilter = el.dataset.v; render(); break;
      case 'tx-filter': views._txFilter = el.dataset.v; render(); break;
      case 'add-item': draftDoc.items.push({ id: C.uid(), desc: '', qty: 1, price: 0 }); render(); break;
      case 'del-item': if (draftDoc.items.length > 1) { draftDoc.items.splice(Number(el.dataset.i), 1); render(); } break;
      case 'add-unbilled':
        var ents = unbilledFor(draftDoc), byP = {};
        ents.forEach(function (x) { byP[x.projectId] = (byP[x.projectId] || 0) + C.entryHours(x); });
        draftDoc.items = draftDoc.items.filter(function (i) { return (i.desc || '').trim() || Number(i.price); });
        Object.keys(byP).forEach(function (pid) { var pr = S.find('projects', pid); draftDoc.items.push({ id: C.uid(), desc: (pr ? pr.name : '') + ' · ' + t('hours'), qty: C.round2(byP[pid]), price: pr ? C.convert(pr.rate, pr.currency, draftDoc.currency, s.settings.usdRate) : 0 }); });
        draftDoc._billIds = (draftDoc._billIds || []).concat(ents.map(function (x) { return x.id; }));
        render(); toast(t('unbilledAdded')); break;
      case 'doc-save': saveDoc(); break;
      case 'doc-print': if (saveDoc()) location.hash = '#/print/doc/' + draftDoc.id; break;
      case 'do-print': window.print(); break;
      case 'mark-sent': draftDoc.status = 'sent'; S.upsert('documents', JSON.parse(JSON.stringify(draftDoc))); render(); break;
      case 'add-payment':
        var tt = C.docTotals(draftDoc);
        modal(t('recordPayment'), f(t('amount'), inp('amount', tt.due, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('paymentDate'), inp('date', C.todayISO(), 'date')), function (d) {
          var a = Number(d.amount); if (!(a > 0)) return t('amountRequired');
          if (a > tt.due) a = tt.due;
          draftDoc.payments.push({ id: C.uid(), date: d.date, amount: a }); if (draftDoc.status === 'draft') draftDoc.status = 'sent';
          S.upsert('documents', JSON.parse(JSON.stringify(draftDoc)));
          S.upsert('transactions', { id: '', kind: 'income', amount: a, currency: draftDoc.currency, date: d.date, category: '', clientId: draftDoc.clientId, note: draftDoc.number, docId: draftDoc.id });
          render();
        }); break;
      case 'to-invoice':
        var inv = JSON.parse(JSON.stringify(draftDoc)); inv.id = ''; inv.type = 'invoice'; inv.status = 'draft'; inv.payments = [];
        inv.number = C.nextNumber(s.documents, 'invoice', s.settings.invoicePrefix, new Date().getFullYear()); inv.issueDate = C.todayISO(); inv.dueDate = C.addDays(inv.issueDate, s.settings.defaultDueDays); delete inv.isNew;
        draftDoc.status = 'accepted'; S.upsert('documents', JSON.parse(JSON.stringify(draftDoc)));
        var saved = S.upsert('documents', inv); location.hash = '#/doc/' + saved.id; break;
      case 'dup-doc':
        var cp = JSON.parse(JSON.stringify(draftDoc)); cp.id = ''; cp.status = 'draft'; cp.payments = []; cp.issueDate = C.todayISO();
        cp.number = C.nextNumber(s.documents, cp.type, cp.type === 'invoice' ? s.settings.invoicePrefix : s.settings.quotePrefix, new Date().getFullYear());
        cp.dueDate = C.addDays(cp.issueDate, cp.type === 'invoice' ? s.settings.defaultDueDays : 30);
        var sv = S.upsert('documents', cp); location.hash = '#/doc/' + sv.id; break;
      case 'del-doc':
        if (confirm(t('confirmDelete'))) { var did = draftDoc.id; S.remove('documents', did); s.transactions = s.transactions.filter(function (x) { return x.docId !== did; }); S.save(); draftDoc = null; location.hash = '#/documents'; } break;
      case 'start-timer':
        var pid = document.getElementById('t-proj').value; if (!pid) { toast(t('pickProject')); break; }
        if (runningEntry()) { toast(t('timerAlready')); break; }
        S.upsert('timeEntries', { id: '', projectId: pid, desc: document.getElementById('t-desc').value, start: Date.now(), end: 0, billable: true, billed: false }); S.flush(); render(); break;
      case 'stop-timer': var r = runningEntry(); if (r) { r.end = Date.now(); S.save(); S.flush(); render(); } break;
      case 'manual-time': if (!s.projects.length) { toast(t('pickProject')); break; } modal(t('manualEntry'), timeForm(), saveTime()); break;
      case 'edit-time': var te = S.find('timeEntries', id); modal(t('edit'), timeForm(te), saveTime(te), { onDelete: function () { S.remove('timeEntries', id); render(); } }); break;
      case 'new-tx': modal(el.dataset.kind === 'income' ? t('income') : t('expense'), txForm({ kind: el.dataset.kind }), saveTx()); break;
      case 'edit-tx': var x = S.find('transactions', id); modal(t('edit'), txForm(x), saveTx(x), { onDelete: function () { S.remove('transactions', id); render(); } }); break;
      case 'csv': csvReport(); break;
      case 'print-report': location.hash = '#/print/report/' + (views._month || C.todayISO().slice(0, 7)); break;
      case 'rm-logo': s.settings.logo = ''; S.save(); render(); break;
      case 'backup': download('nilo-freelance-backup-' + C.todayISO() + '.json', JSON.stringify(s, null, 2), 'application/json'); break;
      case 'sample': if ((!s.clients.length && !s.documents.length) || confirm(t('sampleConfirm'))) { var smp = NiloSample.build(L()); smp.settings.theme = s.settings.theme; S.replace(smp); render(); } break;
      case 'wipe': if (confirm(t('wipeConfirm'))) { var e0 = S.emptyState(); e0.settings.lang = s.settings.lang; S.replace(e0); render(); } break;
    }
  });
  window.addEventListener('hashchange', render);
  window.addEventListener('beforeunload', function () { S.flush(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) S.flush(); });

  S.load().then(function () {
    var q = /[?&]sample=(ar|en)/.exec(location.search);
    if (q) { var sm = NiloSample.build(q[1]); if (/theme=light/.test(location.search)) sm.settings.theme = 'light'; S.replace(sm); }
    render();
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(function () {});
  });
})();
