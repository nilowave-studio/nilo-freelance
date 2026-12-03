/* Nilo Freelance v9.7.0 "Money in, time out": invoice aging report, client payment-speed
   score, project time budgets vs logged hours, and a printable weekly digest. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc, money = U.money, nd = U.nd, fmtDate = U.fmtDate, stat = U.stat, emptyBox = U.emptyBox, clientName = U.clientName;
  function st() { return S.state; }
  function today() { return C.todayISO(); }

  I.add('en', {
    aging: 'Invoice aging', agingNote: 'Unpaid invoices grouped by how long they have been waiting, in your base currency. Chase the oldest bucket first.',
    agCurrent: 'Not due yet', ag1_30: '1-30 days late', ag31_60: '31-60 days late', ag61_90: '61-90 days late', ag90: 'Over 90 days late',
    agTotal: 'Total outstanding', agOverdue: 'Overdue', agOldest: 'Oldest unpaid', agCount: 'invoices',
    daysLate: 'days late', noUnpaid: 'Nothing outstanding. Every invoice is paid or still a draft.',
    agClient: 'Client', agDueDate: 'Due date', agOpen: 'Outstanding',
    moneyTools: 'More money tools',
    sfApps: 'Nilo apps', sfFinishesSub: 'Finishing and decor calculators', sfCoursesSub: 'Free courses in Arabic',
    avgPayDays: 'Avg. days to get paid', fastPayer: 'fast payer', slowPayer: 'slow payer', daysUnit: 'days',
    paySpeed: 'Payment speed', paidCount: 'fully paid invoices',
    timebudget: 'Time budgets', tbNote: 'Planned hours per project against the time you actually logged. Set an estimate and catch overruns early.',
    tbPlanned: 'Planned', tbLogged: 'Logged', tbLeft: 'left', tbOver: 'over by', tbSave: 'Save', tbSaved: 'Time budget saved',
    tbNoProjects: 'No projects yet. Add a project first.', tbOf: 'of', hoursUnit: 'h', tbDone: 'Finished projects stay here as a reference.',
    week: 'Weekly digest', weekNote: 'Your last 7 days at a glance. Print it or review it every week.',
    wkPrint: 'Print / PDF', wkIncome: 'Income', wkExpense: 'Expenses', wkNet: 'Net',
    wkPayments: 'Payments received', wkInvoices: 'Invoices issued', wkOverdue: 'Overdue now',
    wkTop: 'Top client this week', wkNone: 'No activity in the last 7 days yet.'
  });
  I.add('ar', {
    aging: 'أعمار المستحقات', agingNote: 'الفواتير غير المدفوعة مجمعة حسب مدة الانتظار، بعملتك الأساسية. ابدأ المطالبة بالمجموعة الأقدم.',
    agCurrent: 'لم يحن الاستحقاق', ag1_30: 'متأخرة 1-30 يومًا', ag31_60: 'متأخرة 31-60 يومًا', ag61_90: 'متأخرة 61-90 يومًا', ag90: 'متأخرة أكثر من 90 يومًا',
    agTotal: 'إجمالي المستحقات', agOverdue: 'متأخر', agOldest: 'أقدم مستحق', agCount: 'فاتورة',
    daysLate: 'أيام التأخير', noUnpaid: 'لا مستحقات. كل الفواتير مدفوعة أو ما زالت مسودات.',
    agClient: 'العميل', agDueDate: 'تاريخ الاستحقاق', agOpen: 'المتبقي',
    moneyTools: 'أدوات مالية إضافية',
    sfApps: 'تطبيقات Nilo', sfFinishesSub: 'حاسبات التشطيب والديكور', sfCoursesSub: 'دورات مجانية بالعربية',
    avgPayDays: 'متوسط أيام التحصيل', fastPayer: 'سريع السداد', slowPayer: 'بطيء السداد', daysUnit: 'يوم',
    paySpeed: 'سرعة السداد', paidCount: 'فاتورة مسددة بالكامل',
    timebudget: 'ميزانيات الوقت', tbNote: 'الساعات المخططة لكل مشروع مقابل الوقت الفعلي المسجل. حدد تقديرًا واكتشف التجاوز مبكرًا.',
    tbPlanned: 'مخطط', tbLogged: 'مسجل', tbLeft: 'متبقٍ', tbOver: 'تجاوز بـ', tbSave: 'حفظ', tbSaved: 'حُفظت ميزانية الوقت',
    tbNoProjects: 'لا مشاريع بعد. أضف مشروعًا أولًا.', tbOf: 'من', hoursUnit: 'س', tbDone: 'المشاريع المنتهية تبقى هنا للمراجعة.',
    week: 'موجز الأسبوع', weekNote: 'آخر 7 أيام في لمحة. اطبعه أو راجعه كل أسبوع.',
    wkPrint: 'طباعة / PDF', wkIncome: 'الدخل', wkExpense: 'المصروفات', wkNet: 'الصافي',
    wkPayments: 'دفعات مستلمة', wkInvoices: 'فواتير صادرة', wkOverdue: 'متأخر الآن',
    wkTop: 'أعلى عميل هذا الأسبوع', wkNone: 'لا نشاط في آخر 7 أيام بعد.'
  });

  /* ---------- shared: outstanding invoices ---------- */
  function outstanding() {
    var s = st(), base = s.settings.baseCurrency, rates = C.ratesOf(s.settings), td = today(), out = [];
    (s.documents || []).forEach(function (d) {
      if (d.type !== 'invoice') return;
      var es = C.effectiveStatus(d, td); if (es === 'draft' || es === 'paid') return;
      var due = C.docTotals(d, td).due; if (due <= 0) return;
      var ref = d.dueDate || d.issueDate || td;
      var days = Math.round((Date.parse(td) - Date.parse(ref)) / 864e5);
      out.push({ d: d, dueBase: C.convert(due, d.currency, base, rates), days: isFinite(days) ? days : 0 });
    });
    return out;
  }

  /* ---------- invoice aging view ---------- */
  var BUCKETS = [['agCurrent', -1e9, 0], ['ag1_30', 1, 30], ['ag31_60', 31, 60], ['ag61_90', 61, 90], ['ag90', 91, 1e9]];
  views.aging = function () {
    var base = st().settings.baseCurrency, list = outstanding();
    list.sort(function (a, b) { return b.days - a.days; });
    var tot = 0, over = 0, oldest = 0;
    list.forEach(function (o) { tot += o.dueBase; if (o.days > 0) over += o.dueBase; if (o.days > oldest) oldest = o.days; });
    var h = '<div class="page-h"><h1>' + t('aging') + '</h1><a class="btn ghost" href="#/reports">' + t('back') + '</a></div>';
    h += '<p class="muted">' + t('agingNote') + '</p>';
    if (!list.length) return U.shell('reports', h + emptyBox(t('noUnpaid')));
    h += '<div class="stats">' + stat(t('agTotal'), money(tot, base), '', nd(list.length) + ' ' + t('agCount')) +
      stat(t('agOverdue'), money(over, base), over > 0 ? 'out' : '', '') +
      stat(t('agOldest'), oldest > 0 ? nd(oldest) + ' ' + t('daysUnit') : '—', oldest > 60 ? 'out' : '', '') + '</div>';
    BUCKETS.forEach(function (b) {
      var rows = list.filter(function (o) { return o.days >= b[1] && o.days <= b[2]; });
      if (!rows.length) return;
      var sum = rows.reduce(function (a, o) { return a + o.dueBase; }, 0);
      h += '<div class="card"><div class="card-h"><h3>' + t(b[0]) + '</h3><span class="chip">' + money(sum, base) + '</span></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('agClient') + '</th><th>' + t('agDueDate') + '</th><th class="num">' + t('daysLate') + '</th><th class="num">' + t('agOpen') + '</th></tr></thead><tbody>' +
        rows.map(function (o) {
          return '<tr><td><a href="#/doc/' + o.d.id + '">' + esc(o.d.number || '—') + '</a><br><small>' + esc(clientName(o.d.clientId)) + '</small></td>' +
            '<td>' + esc(fmtDate(o.d.dueDate || '')) + '</td><td class="num">' + (o.days > 0 ? nd(o.days) : '—') + '</td>' +
            '<td class="num"><b>' + money(o.dueBase, base) + '</b></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    });
    return U.shell('reports', h);
  };

  /* ---------- payment-speed score on the client page ---------- */
  function payStats(clientId) {
    var s = st(), td = today(), arr = [];
    (s.documents || []).forEach(function (d) {
      if (d.type !== 'invoice' || d.clientId !== clientId) return;
      var tot = C.docTotals(d, td).total; if (tot <= 0) return;
      var pays = (d.payments || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      var acc = 0, paidDate = null;
      for (var i = 0; i < pays.length; i++) { acc += Number(pays[i].amount) || 0; if (acc >= tot - 0.005) { paidDate = pays[i].date; break; } }
      if (!paidDate || !d.issueDate) return;
      var days = Math.round((Date.parse(paidDate) - Date.parse(d.issueDate)) / 864e5);
      if (isFinite(days) && days >= 0) arr.push(days);
    });
    if (!arr.length) return null;
    return { avg: arr.reduce(function (a, b) { return a + b; }, 0) / arr.length, count: arr.length };
  }
  var prevClient = views.client;
  if (typeof prevClient === 'function') views.client = function () {
    var h = prevClient.apply(this, arguments);
    var id = location.hash.split('/')[2] || '';
    if (!S.find('clients', id)) return h;
    var ps = payStats(id); if (!ps) return h;
    var chip = ps.avg <= 14 ? '<span class="chip">' + t('fastPayer') + '</span>' : ps.avg > 30 ? '<span class="chip">' + t('slowPayer') + '</span>' : '';
    var card = '<div class="card"><div class="card-h"><h3>' + t('paySpeed') + '</h3>' + chip + '</div>' +
      '<div class="kv"><span>' + t('avgPayDays') + '</span><b>' + nd(Math.round(ps.avg)) + ' ' + t('daysUnit') + '</b></div>' +
      '<p class="muted">' + nd(ps.count) + ' ' + t('paidCount') + '</p></div>';
    return h.indexOf('</div></main>') >= 0 ? h.replace('</div></main>', card + '</div></main>') : h + card;
  };

  /* ---------- project time budgets ---------- */
  function loggedHours(projectId) {
    var h = 0;
    (st().timeEntries || []).forEach(function (e) { if (e.projectId === projectId) h += C.entryHours(e); });
    return h;
  }
  views.timebudget = function () {
    var projs = (st().projects || []).filter(function (p) { return p.status !== 'done' || (Number(p.estHours) || 0) > 0; });
    var h = '<div class="page-h"><h1>' + t('timebudget') + '</h1><a class="btn ghost" href="#/reports">' + t('back') + '</a></div>';
    h += '<p class="muted">' + t('tbNote') + '</p>';
    if (!projs.length) return U.shell('reports', h + emptyBox(t('tbNoProjects')));
    projs.forEach(function (p) {
      var est = Number(p.estHours) || 0, logged = loggedHours(p.id);
      var pct = est > 0 ? Math.min(100, Math.round(logged / est * 100)) : 0;
      var left = Math.round((est - logged) * 10) / 10;
      h += '<div class="card"><div class="card-h"><h3>' + esc(p.name || '—') + '</h3><span class="chip">' + esc(clientName(p.clientId)) + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="kv"><span>' + t('tbLogged') + '</span><b>' + nd(Math.round(logged * 10) / 10) + ' ' + t('hoursUnit') + (est > 0 ? ' ' + t('tbOf') + ' ' + nd(est) + ' ' + t('hoursUnit') : '') + '</b></div>' +
        (est > 0 ? '<div class="kv"><span>' + (left >= 0 ? t('tbLeft') : t('tbOver')) + '</span><b class="' + (left < 0 ? 'warn' : '') + '">' + nd(Math.abs(left)) + ' ' + t('hoursUnit') + '</b></div>' : '') +
        '<div class="row"><label class="fld grow"><span>' + t('tbPlanned') + ' (' + t('hoursUnit') + ')</span><input type="number" min="0" step="any" inputmode="decimal" data-tb-in="' + p.id + '" value="' + (est || '') + '"></label>' +
        '<button class="btn primary" data-act="v15-tb-save" data-id="' + p.id + '">' + t('tbSave') + '</button></div></div>';
    });
    return U.shell('reports', h);
  };
  acts['v15-tb-save'] = function (el) {
    var id = el.dataset.id, p = S.find('projects', id); if (!p) return;
    var inp = document.querySelector('[data-tb-in="' + id + '"]');
    var v = parseFloat(inp && inp.value);
    S.upsert('projects', Object.assign({}, p, { estHours: isNaN(v) || v < 0 ? 0 : Math.round(v * 10) / 10 }));
    U.toast(t('tbSaved')); U.render();
  };

  /* ---------- weekly digest ---------- */
  function weekCalc() {
    var s = st(), base = s.settings.baseCurrency, rates = C.ratesOf(s.settings);
    var td = today(), from = C.addDays(td, -6);
    var inc = 0, exp = 0, payCount = 0, paySum = 0, invCount = 0, byClient = {};
    (s.transactions || []).forEach(function (x) {
      if (!x.date || x.date < from || x.date > td) return;
      var v = C.convert(Number(x.amount) || 0, x.currency || base, base, rates);
      if (x.kind === 'income') { inc += v; var ck = x.clientId || ''; byClient[ck] = (byClient[ck] || 0) + v; }
      else if (x.kind === 'expense') exp += v;
    });
    (s.documents || []).forEach(function (d) {
      if (d.type === 'invoice' && d.issueDate && d.issueDate >= from && d.issueDate <= td && d.status !== 'draft') invCount++;
      (d.payments || []).forEach(function (p) {
        if (p.date >= from && p.date <= td) { payCount++; paySum += C.convert(Number(p.amount) || 0, d.currency, base, rates); }
      });
    });
    var over = 0; outstanding().forEach(function (o) { if (o.days > 0) over += o.dueBase; });
    var top = Object.keys(byClient).sort(function (a, b) { return byClient[b] - byClient[a]; })[0];
    return { from: from, to: td, inc: C.round2(inc), exp: C.round2(exp), payCount: payCount, paySum: C.round2(paySum), invCount: invCount, over: C.round2(over), top: top, topSum: top ? C.round2(byClient[top]) : 0 };
  }
  function weekStats(w, T, M) {
    return '<div class="stats">' + stat(T('wkIncome'), M(w.inc), 'in', '') + stat(T('wkExpense'), M(w.exp), 'out', '') + stat(T('wkNet'), M(w.inc - w.exp), (w.inc - w.exp) >= 0 ? 'in' : 'out', '') + '</div>' +
      '<div class="stats">' + stat(T('wkPayments'), nd(w.payCount), '', M(w.paySum)) + stat(T('wkInvoices'), nd(w.invCount), '', '') + stat(T('wkOverdue'), M(w.over), w.over > 0 ? 'out' : '', '') + '</div>' +
      (w.top ? '<div class="card"><div class="card-h"><h3>' + T('wkTop') + '</h3></div><div class="kv"><span>' + esc(clientName(w.top)) + '</span><b>' + M(w.topSum) + '</b></div></div>' : '');
  }
  views.week = function () {
    var w = weekCalc(), base = st().settings.baseCurrency, M = function (v) { return money(v, base); };
    var h = '<div class="page-h"><h1>' + t('week') + '</h1><div class="row wrap"><a class="btn ghost" href="#/reports">' + t('back') + '</a><a class="btn primary" href="#/print/week">' + t('wkPrint') + '</a></div></div>';
    h += '<p class="muted">' + t('weekNote') + ' · ' + esc(fmtDate(w.from)) + ' – ' + esc(fmtDate(w.to)) + '</p>';
    h += weekStats(w, t, M);
    if (!w.payCount && !w.invCount && !w.inc && !w.exp) h += emptyBox(t('wkNone'));
    return U.shell('reports', h);
  };
  views.printweek = function () {
    var w = weekCalc(), s = st().settings, lang = DT.LOCALES[s.docLang] ? s.docLang : 'ar';
    var T = function (k) { return I.t(k, lang); }, M = function (v) { return money(v, s.baseCurrency, lang); };
    var html = '<div class="paper report tpl-modern" style="--acc:' + esc(s.accent || '#C9A24B') + '" dir="' + (U.isRtl(lang) ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '">' +
      '<div class="p-head"><div class="p-id">' + (s.logo ? '<img class="p-logo" src="' + esc(s.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + esc(s.businessName || '') + '</b></div></div>' +
      '<div class="p-title"><h1>' + T('week') + '</h1><div class="p-num">' + esc(fmtDate(w.from)) + ' – ' + esc(fmtDate(w.to)) + '</div></div></div>' +
      weekStats(w, T, M) + '<div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/week');
  };

  /* ---------- links from the reports page ---------- */
  var prevExtras = U.reportExtras;
  U.reportExtras = function (month) {
    var h = prevExtras ? prevExtras(month) : '';
    return h + '<div class="card"><div class="card-h"><h3>' + t('moneyTools') + '</h3></div><div class="row wrap">' +
      '<a class="btn ghost" href="#/aging">' + t('aging') + '</a><a class="btn ghost" href="#/timebudget">' + t('timebudget') + '</a><a class="btn ghost" href="#/week">' + t('week') + '</a></div></div>';
  };

  /* ---------- dashboard hook ---------- */
  U.dashHooks.push(function () {
    var list = outstanding(); if (!list.length) return '';
    var base = st().settings.baseCurrency, tot = 0, over = 0;
    list.forEach(function (o) { tot += o.dueBase; if (o.days > 0) over += o.dueBase; });
    return '<div class="card"><div class="card-h"><h3>' + esc(t('aging')) + '</h3><a class="chip" href="#/aging">' + esc(money(tot, base)) + '</a></div>' +
      (over > 0 ? '<div class="kv"><span>' + esc(t('agOverdue')) + '</span><b class="warn">' + esc(money(over, base)) + '</b></div>' : '') + '</div>';
  });
})();
