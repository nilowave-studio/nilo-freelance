/* Nilo Freelance v2 modules, part 2: tools, report extras, exports, portfolio generator, sync with the user's own file. */
(function () {
  'use strict';
  var U = window.NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc, f = U.f, inp = U.inp, sel = U.sel, st = U.st, nd = U.nd, money = U.money, fmtDate = U.fmtDate, icon = U.icon, ui = U.ui;
  function today() { return C.todayISO(); }

  /* ---------- Tools: rate calculator, project estimate, mileage, tax ---------- */
  function numIn(grp, k, label) { return f(label, '<input data-calc="' + grp + '" data-k="' + k + '" type="text" min="0" step="any" inputmode="decimal" value="' + esc(ui[grp][k]) + '">'); }
  function calcOut() {
    var base = st().settings.baseCurrency, r = C.rateCalc(ui.calc);
    return '<div class="kv"><span>' + t('billableHoursMonth') + '</span><b>' + nd(r.billableHoursMonth) + '</b></div><div class="kv"><span>' + t('grossNeeded') + '</span><b>' + money(r.grossNeeded, base) + '</b></div><div class="kv big"><span>' + t('minHourly') + '</span><b>' + money(r.hourly, base) + '</b></div>';
  }
  function estOut() {
    var base = st().settings.baseCurrency, r = C.projectPrice(ui.est);
    return '<div class="kv"><span>' + t('labour') + '</span><b>' + money(r.base, base) + '</b></div><div class="kv"><span>' + t('buffer') + '</span><b>' + money(r.buffer, base) + '</b></div><div class="kv"><span>' + t('fixedCosts') + '</span><b>' + money(r.fixed, base) + '</b></div><div class="kv big"><span>' + t('projectPrice') + '</span><b>' + money(r.total, base) + '</b></div>';
  }
  function taxCard(year) {
    var s = st(), base = s.settings.baseCurrency, te = C.taxEstimate(s, year), qs = C.quarterSummary(s, year);
    return '<div class="stats">' + U.stat(t('totalIn'), money(te.income, base), 'in', nd(year)) + U.stat(t('totalOut'), money(te.expense, base), 'out', '') + U.stat(t('profit'), money(te.profit, base), te.profit >= 0 ? 'in' : 'out', '') + U.stat(t('taxSetAside'), money(te.estimate, base), 'warn', nd(te.rate) + '%') + '</div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('quarter') + '</th><th class="num">' + t('totalIn') + '</th><th class="num">' + t('totalOut') + '</th><th class="num">' + t('net') + '</th><th class="num">' + t('taxSetAside') + '</th></tr></thead><tbody>' + qs.map(function (q) {
        return '<tr><td>Q' + nd(q.q) + '</td><td class="num">' + money(q.income, base) + '</td><td class="num">' + money(q.expense, base) + '</td><td class="num">' + money(q.net, base) + '</td><td class="num">' + money(q.tax, base) + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="muted note">' + t('taxEstNote') + '</p>';
  }
  views.tools = function () {
    var base = st().settings.baseCurrency;
    if (!ui.est.rate) ui.est.rate = C.rateCalc(ui.calc).hourly || 0;
    var h = '<h1>' + t('tools') + '</h1><div class="grid2">';
    h += '<div class="card form"><div class="card-h"><h3>' + t('rateCalc') + '</h3><span class="chip">' + base + '</span></div><p class="muted">' + t('rateCalcNote') + '</p>' +
      numIn('calc', 'target', t('targetNet')) + numIn('calc', 'expenses', t('monthlyCosts')) + '<div class="two">' + numIn('calc', 'taxPct', t('taxPct')) + numIn('calc', 'nonBillablePct', t('nonBillablePct')) + '</div><div class="two">' + numIn('calc', 'hoursPerWeek', t('hoursPerWeek')) + numIn('calc', 'weeksOff', t('weeksOff')) + '</div>' +
      '<div id="calc-out" class="totals">' + calcOut() + '</div><button class="btn ghost" data-act="use-rate">' + t('useRate') + '</button></div>';
    h += '<div class="card form"><div class="card-h"><h3>' + t('projectEstimate') + '</h3><span class="chip">' + base + '</span></div>' + numIn('est', 'hours', t('estHours')) + '<div class="two">' + numIn('est', 'rate', t('hourlyRate')) + numIn('est', 'bufferPct', t('bufferPct')) + '</div>' + numIn('est', 'fixedCosts', t('fixedCosts')) +
      '<div id="est-out" class="totals">' + estOut() + '</div><button class="btn primary" data-act="est-quote">' + t('makeQuote') + '</button></div>';
    h += (U.writerCard ? U.writerCard() : '');
    h += '</div><div class="card"><div class="card-h"><h3>' + t('mileage') + '</h3></div><p class="muted">' + t('mileageNote') + '</p><button class="btn ghost" data-act="mileage">' + icon('plus') + t('mileage') + '</button></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('taxEstimate') + '</h3></div>' + taxCard(new Date().getFullYear()) + '</div>';
    return U.shell('tools', h);
  };
  U.onInput = function (el) {
    if (!el.dataset || !el.dataset.calc) return;
    ui[el.dataset.calc][el.dataset.k] = Number(el.value) || 0;
    var o = document.getElementById('calc-out'), e2 = document.getElementById('est-out');
    if (o) o.innerHTML = calcOut(); if (e2) e2.innerHTML = estOut();
  };
  acts['use-rate'] = function () { ui.est.rate = C.rateCalc(ui.calc).hourly; U.render(); U.toast(t('saved')); };
  acts['est-quote'] = function () {
    var r = C.projectPrice(ui.est); if (!(r.total > 0)) { U.toast(t('amountRequired')); return; }
    var s = st().settings, d = { id: '', type: 'quote', number: C.nextNumber(st().documents, 'quote', s.quotePrefix, new Date().getFullYear()), clientId: '', projectId: '', currency: s.baseCurrency,
      items: [{ id: C.uid(), desc: '', qty: 1, price: r.total }], discountType: 'percent', discountValue: 0, taxRate: s.defaultTax, taxName: s.defaultTaxName || '', withholdingRate: 0, lateFeeType: 'percent', lateFeeValue: 0, issueDate: today(), dueDate: C.addDays(today(), 30), payments: [], status: 'draft', notes: s.defaultNotes, lang: s.docLang, isNew: true, schedule: [], recurring: null };
    U.setDraft(d); location.hash = '#/doc/new-quote';
  };

  /* ---------- Report extras: quarters, client profit, forecast ---------- */
  U.reportExtras = function (month) {
    var s = st(), base = s.settings.baseCurrency, year = Number(month.slice(0, 4)), h = '';
    h += '<div class="card"><div class="card-h"><h3>' + t('quarterly') + ' ' + nd(year) + '</h3></div>' + taxCard(year) + '</div>';
    var cp = C.clientProfit(s, year + '-01-01', year + '-12-31');
    h += '<div class="card"><div class="card-h"><h3>' + t('clientProfit') + ' ' + nd(year) + '</h3></div>' + (cp.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('client') + '</th><th class="num">' + t('totalIn') + '</th><th class="num">' + t('totalOut') + '</th><th class="num">' + t('profit') + '</th><th class="num hide-m">' + t('hours') + '</th><th class="num hide-m">' + t('effHourly') + '</th></tr></thead><tbody>' + cp.map(function (r) {
      return '<tr><td>' + esc(U.clientName(r.id)) + '</td><td class="num">' + money(r.income, base) + '</td><td class="num">' + money(r.expense, base) + '</td><td class="num"><b>' + money(r.profit, base) + '</b></td><td class="num hide-m">' + nd(C.formatHours(r.hours)) + '</td><td class="num hide-m">' + (r.hours ? money(r.hourly, base) : '—') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="muted">' + t('noData') + '</p>') + '</div>';
    var fc = C.forecast(s, today(), 6), max = Math.max.apply(null, fc.map(function (x) { return Math.max(x.inflow, x.outflow); }).concat([1]));
    h += '<div class="card"><div class="card-h"><h3>' + t('forecast') + '</h3></div><p class="muted">' + t('forecastNote') + '</p>' + fc.map(function (x) {
      return '<div class="rb"><div class="rb-l"><span>' + esc(U.monthName(x.month)) + '</span><b class="' + (x.net >= 0 ? 'income' : 'expense') + '">' + money(x.net, base) + '</b></div><div class="fc"><i class="b-in" style="width:' + Math.round(x.inflow / max * 100) + '%"></i></div><div class="fc"><i class="b-out" style="width:' + Math.round(x.outflow / max * 100) + '%"></i></div><small>' + t('income') + ' ' + money(x.inflow, base) + ' · ' + t('expense') + ' ' + money(x.outflow, base) + '</small></div>';
    }).join('') + '</div>';
    return h;
  };

  /* ---------- Excel export + year summary ---------- */
  function reportYear() { var m = document.getElementById('rep-month'); return Number((m && m.value ? m.value : today()).slice(0, 4)); }
  U.buildWorkbook = function (yr) {
    var s = st(), set = s.settings, base = set.baseCurrency, rates = C.ratesOf(set), cn = U.clientName;
    var sum = [[t('month'), t('totalIn') + ' (' + base + ')', t('totalOut') + ' (' + base + ')', t('net') + ' (' + base + ')']];
    C.yearSeries(s, yr).forEach(function (m) { sum.push([m.month, m.income, m.expense, m.net]); });
    sum.push([]); sum.push([t('quarter'), t('totalIn'), t('totalOut'), t('net'), t('taxSetAside')]);
    C.quarterSummary(s, yr).forEach(function (q) { sum.push(['Q' + q.q, q.income, q.expense, q.net, q.tax]); });
    var inv = [[t('number'), 'type', t('client'), t('currency'), t('issueDate'), t('dueDate'), t('status'), t('subtotal'), t('tax'), t('total'), t('paid'), t('balanceDue')]];
    s.documents.slice().sort(function (a, b) { return a.issueDate < b.issueDate ? -1 : 1; }).forEach(function (d) { var tt = C.docTotals(d); inv.push([d.number, d.type, cn(d.clientId), d.currency, d.issueDate, d.dueDate, C.effectiveStatus(d), tt.subtotal, tt.tax, tt.total, tt.paid, tt.due]); });
    function txRows(kind) {
      var rows = [[t('date'), t('amount'), t('currency'), t('amount') + ' (' + base + ')', kind === 'income' ? t('client') : t('category'), t('description')]];
      s.transactions.filter(function (x) { return x.kind === kind; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (x) { rows.push([x.date, x.amount, x.currency, C.convert(x.amount, x.currency, base, rates), kind === 'income' ? cn(x.clientId) : U.catLabel(x.category || 'other'), x.note || '']); });
      return rows;
    }
    var tm = [[t('date'), t('project'), t('client'), t('hours'), t('billable'), t('description')]];
    s.timeEntries.filter(function (e) { return e.end; }).sort(function (a, b) { return a.start - b.start; }).forEach(function (e) { var p = S.find('projects', e.projectId); tm.push([C.todayISO(new Date(e.start)), p ? p.name : '', p ? cn(p.clientId) : '', C.round2(C.entryHours(e)), e.billable ? 1 : 0, e.desc || '']); });
    var cl = [[t('name'), t('company'), t('email'), t('phone'), t('address'), t('currency'), t('taxId')]]; s.clients.forEach(function (c) { cl.push([c.name, c.company, c.email, c.phone, c.address, c.currency, c.taxId]); });
    return C.buildXlsx([{ name: 'Summary ' + yr, rows: sum }, { name: 'Invoices', rows: inv }, { name: 'Income', rows: txRows('income') }, { name: 'Expenses', rows: txRows('expense') }, { name: 'Time', rows: tm }, { name: 'Clients', rows: cl }]);
  };
  acts['sound-toggle'] = function () {
    if (!window.NiloSound) return;
    var wasMuted = NiloSound.muted();
    NiloSound.setEnabled(wasMuted); /* turning it on when it was muted */
    if (wasMuted) NiloSound.play('success');
    U.render(); U.toast(wasMuted ? t('soundOn') : t('soundOff'));
  };
  acts['xlsx'] = function () { var yr = reportYear(); U.download('nilo-freelance-' + yr + '.xlsx', U.buildWorkbook(yr), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); };
  acts['print-year'] = function () { location.hash = '#/print/year/' + reportYear(); };
  views.printyear = function (year) {
    year = Number(year); var s = st(), set = s.settings, base = set.baseCurrency, lang = DT.LOCALES[set.docLang] ? set.docLang : 'ar', T = function (k) { return I.t(k, lang); }, M = function (a) { return U.dl(lang, C.formatMoney(a, base, lang, set.digits)); };
    var ser = C.yearSeries(s, year), te = C.taxEstimate(s, year), qs = C.quarterSummary(s, year), cp = C.clientProfit(s, year + '-01-01', year + '-12-31');
    var cat = {}; for (var m = 1; m <= 12; m++) { var r = C.monthlyReport(s, year + '-' + String(m).padStart(2, '0')); Object.keys(r.byCategory).forEach(function (k) { cat[k] = C.round2((cat[k] || 0) + r.byCategory[k]); }); }
    var tbl = function (head, rows) { return '<table class="p-tbl"><thead><tr>' + head.map(function (x, i) { return '<th class="' + (i ? 'n' : '') + '">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td class="' + (i ? 'n' : '') + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; };
    var rtl = U.isRtl(lang);
    var html = '<div class="paper report tpl-modern" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + esc(set.businessName) + '</b></div></div><div class="p-title"><h1 class="small-h">' + T('yearSummary') + '</h1><div class="p-num">' + U.dl(lang, String(year)) + '</div></div></div>' +
      tbl([T('totalIn'), T('totalOut'), T('profit'), T('taxSetAside') + ' (' + U.dl(lang, String(te.rate)) + '%)'], [[M(te.income), M(te.expense), M(te.profit), M(te.estimate)]]) +
      '<h3>' + T('quarterly') + '</h3>' + tbl([T('quarter'), T('totalIn'), T('totalOut'), T('net'), T('taxSetAside')], qs.map(function (q) { return ['Q' + U.dl(lang, String(q.q)), M(q.income), M(q.expense), M(q.net), M(q.tax)]; })) +
      '<h3>' + T('month') + '</h3>' + tbl([T('month'), T('totalIn'), T('totalOut'), T('net')], ser.map(function (x) { return [esc(U.monthName(x.month, lang)), M(x.income), M(x.expense), M(x.net)]; })) +
      '<h3>' + T('clientProfit') + '</h3>' + tbl([T('client'), T('totalIn'), T('totalOut'), T('profit')], cp.map(function (r) { return [U.bi(U.clientName(r.id)), M(r.income), M(r.expense), M(r.profit)]; })) +
      '<h3>' + T('expenseBy') + '</h3>' + tbl([T('category'), T('amount')], Object.keys(cat).sort(function (a, b) { return cat[b] - cat[a]; }).map(function (k) { return [esc(I.has('cat_' + k, lang) ? I.t('cat_' + k, lang) : k), M(cat[k])]; })) +
      '<p class="muted note">' + T('taxEstNote') + ' <bdi dir="ltr">1 USD = ' + (C.ratesOf(set)[base] || 1) + ' ' + base + '</bdi></p><div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/reports');
  };

  /* ---------- Portfolio, testimonials, site generator ---------- */
  views.portfolio = function () {
    var s = st(), set = s.settings;
    var h = '<h1>' + t('portfolio') + '</h1>';
    h += '<form id="profile-form" class="card form"><div class="card-h"><h3>' + t('profile') + '</h3></div>' + f(t('bio'), '<textarea name="bio" rows="3">' + esc(set.bio) + '</textarea>') + f(t('services') + ' (' + t('onePerLine') + ')', '<textarea name="services" rows="4">' + esc(set.services) + '</textarea>') + '<div class="row"><button class="btn primary" type="submit">' + t('save') + '</button></div><p class="muted">' + t('profileNote') + '</p></form>';
    h += '<div class="card"><div class="card-h"><h3>' + t('workItems') + '</h3><button class="btn small primary" data-act="new-work">' + icon('plus') + t('add') + '</button></div>' + ((s.portfolio || []).length ? '<div class="cards">' + s.portfolio.map(function (w) { return '<div class="card click" data-act="edit-work" data-id="' + w.id + '">' + (w.image ? '<img class="work-img" src="' + esc(w.image) + '" alt="">' : '') + '<h3>' + esc(w.title) + '</h3><p class="muted">' + esc(w.desc || '') + '</p></div>'; }).join('') + '</div>' : '<p class="muted">' + t('noWork') + '</p>') + '</div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('testimonials') + '</h3><button class="btn small primary" data-act="new-testi">' + icon('plus') + t('add') + '</button></div>' + ((s.testimonials || []).length ? '<ul class="list">' + s.testimonials.map(function (x) { return '<li class="click" data-act="edit-testi" data-id="' + x.id + '"><span class="grow">“' + esc(x.text) + '”<small>' + esc(x.name) + (x.role ? ' · ' + esc(x.role) : '') + '</small></span><b>' + '★'.repeat(Number(x.rating) || 5) + '</b></li>'; }).join('') + '</ul>' : '<p class="muted">' + t('noTesti') + '</p>') + '</div>';
    h += '<div class="card form"><div class="card-h"><h3>' + t('genSite') + '</h3></div><p class="muted">' + t('genSiteNote') + '</p>' + f(t('docLanguage'), '<select id="site-lang">' + U.langOpts(set.portfolioLang || 'en') + '</select>') + '<div class="row wrap"><button class="btn ghost" data-act="site-preview">' + t('preview') + '</button><button class="btn primary" data-act="site-download">' + t('downloadHtml') + '</button></div></div>';
    return U.shell('portfolio', h);
  };
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'profile-form') return;
    e.preventDefault(); var fd = new FormData(e.target), set = st().settings; set.bio = fd.get('bio'); set.services = fd.get('services'); S.save(); U.toast(t('saved'));
  });
  var pendingWork;
  function workForm(w) { w = w || {}; return f(t('title'), inp('title', w.title)) + f(t('description'), '<textarea name="desc" rows="3">' + esc(w.desc || '') + '</textarea>') + f(t('link'), inp('url', w.url)) + '<div class="fld"><span>' + t('image') + '</span>' + (w.image ? '<img class="work-img" src="' + esc(w.image) + '" alt="">' : '') + '<input type="file" id="work-file" accept="image/*"></div>'; }
  function saveWork(ex) { return function (d) { if (!d.title.trim()) return t('titleRequired'); S.upsert('portfolio', Object.assign({}, ex || {}, { title: d.title.trim(), desc: d.desc, url: d.url, image: pendingWork !== undefined ? pendingWork : (ex ? ex.image : '') })); pendingWork = undefined; U.render(); }; }
  acts['new-work'] = function () { pendingWork = undefined; U.modal(t('workItems'), workForm(), saveWork()); };
  acts['edit-work'] = function (el, id) { pendingWork = undefined; var w = S.find('portfolio', id); U.modal(t('edit'), workForm(w), saveWork(w), { onDelete: function () { S.remove('portfolio', id); U.render(); } }); };
  function testiForm(x) { x = x || { rating: 5 }; return f(t('clientName'), inp('name', x.name)) + f(t('role'), inp('role', x.role)) + f(t('testimonial'), '<textarea name="text" rows="3">' + esc(x.text || '') + '</textarea>') + f(t('rating'), sel('rating', [5, 4, 3, 2, 1].map(function (n) { return [n, '★'.repeat(n)]; }), x.rating)); }
  function saveTesti(ex) { return function (d) { if (!d.text.trim()) return t('titleRequired'); S.upsert('testimonials', Object.assign({}, ex || {}, { name: d.name, role: d.role, text: d.text.trim(), rating: Number(d.rating) || 5 })); U.render(); }; }
  acts['new-testi'] = function () { U.modal(t('testimonials'), testiForm(), saveTesti()); };
  acts['edit-testi'] = function (el, id) { var x = S.find('testimonials', id); U.modal(t('edit'), testiForm(x), saveTesti(x), { onDelete: function () { S.remove('testimonials', id); U.render(); } }); };
  function siteHtml(lang) {
    var s = st(), set = s.settings, T = function (k) { return I.t(k, lang); }, rtl = U.isRtl(lang), E = esc, acc = /^#[0-9a-fA-F]{6}$/.test(set.accent || '') ? set.accent : '#C9A24B';
    var services = String(set.services || '').split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var contact = [set.email && '<a href="mailto:' + E(set.email) + '">' + E(set.email) + '</a>', set.phone && '<a href="tel:' + E(String(set.phone).replace(/[^0-9+]/g, '')) + '">' + E(set.phone) + '</a>', set.website && E(set.website)].filter(Boolean);
    return '<!doctype html><html lang="' + lang + '" dir="' + (rtl ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + E(set.businessName || 'Portfolio') + '</title><style>' +
      ':root{--acc:' + acc + '}*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:#0B1220;color:#EAE6DA;line-height:1.6}main{max-width:900px;margin:0 auto;padding:40px 20px}h1{font-size:34px;margin:0 0 8px}h2{color:var(--acc);margin:38px 0 14px;font-size:22px}.bio{font-size:18px;color:#c9cfdc;max-width:640px}.chips{display:flex;flex-wrap:wrap;gap:8px}.chips span{border:1px solid var(--acc);color:var(--acc);border-radius:99px;padding:4px 14px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}.card{background:#111A2E;border:1px solid #243049;border-radius:14px;padding:16px}.card img{width:100%;border-radius:10px;margin-bottom:10px}.card h3{margin:0 0 6px}.card p{margin:0;color:#9AA3B5}a{color:var(--acc)}blockquote{margin:0 0 8px}.stars{color:var(--acc)}footer{margin-top:48px;color:#9AA3B5;font-size:13px;border-top:1px solid #243049;padding-top:14px}</style></head><body><main>' +
      (set.logo ? '<img src="' + E(set.logo) + '" alt="" style="height:60px;background:#fff;border-radius:8px;padding:4px;margin-bottom:14px">' : '') +
      '<h1>' + E(set.businessName) + '</h1>' + (set.bio ? '<p class="bio">' + E(set.bio).replace(/\n/g, '<br>') + '</p>' : '') +
      (services.length ? '<h2>' + T('services') + '</h2><div class="chips">' + services.map(function (x) { return '<span>' + E(x) + '</span>'; }).join('') + '</div>' : '') +
      ((s.portfolio || []).length ? '<h2>' + T('workItems') + '</h2><div class="grid">' + s.portfolio.map(function (w) { return '<div class="card">' + (w.image ? '<img src="' + E(w.image) + '" alt="">' : '') + '<h3>' + (/^https?:\/\//i.test(w.url || '') ? '<a href="' + E(w.url) + '" rel="noopener">' + E(w.title) + '</a>' : E(w.title)) + '</h3><p>' + E(w.desc || '') + '</p></div>'; }).join('') + '</div>' : '') +
      ((s.testimonials || []).length ? '<h2>' + T('testimonials') + '</h2><div class="grid">' + s.testimonials.map(function (x) { return '<div class="card"><blockquote>“' + E(x.text) + '”</blockquote><p><span class="stars">' + '★'.repeat(Number(x.rating) || 5) + '</span> ' + E(x.name) + (x.role ? ' · ' + E(x.role) : '') + '</p></div>'; }).join('') + '</div>' : '') +
      (contact.length ? '<h2>' + T('contact') + '</h2><p>' + contact.join(' · ') + '</p>' : '') + '<footer>Nilo Freelance · Nilowave</footer></main></body></html>';
  }
  U.siteHtml = siteHtml;
  acts['site-preview'] = function () { var l = document.getElementById('site-lang').value; st().settings.portfolioLang = l; var b = new Blob([siteHtml(l)], { type: 'text/html' }); window.open(URL.createObjectURL(b), '_blank'); };
  acts['site-download'] = function () { var l = document.getElementById('site-lang').value; st().settings.portfolioLang = l; S.save(); U.download('portfolio-' + l + '.html', siteHtml(l), 'text/html'); };

  /* ---------- Sync with the user's own file (Chrome / Edge, File System Access API) ---------- */
  var Sync = U.Sync = { handle: null, status: '', timer: null, last: '' };
  function kvDb() { return new Promise(function (res, rej) { var r = indexedDB.open('nilo-freelance-sync', 1); r.onupgradeneeded = function () { r.result.createObjectStore('h'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function kvGet(k) { return kvDb().then(function (db) { return new Promise(function (res) { var q = db.transaction('h').objectStore('h').get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(null); }; }); }); }
  function kvPut(k, v) { return kvDb().then(function (db) { return new Promise(function (res) { try { var tx = db.transaction('h', 'readwrite'); tx.objectStore('h').put(v, k); tx.oncomplete = res; tx.onerror = res; } catch (e) { res(); } }); }).catch(function () {}); }
  function kvDel(k) { return kvDb().then(function (db) { return new Promise(function (res) { var tx = db.transaction('h', 'readwrite'); tx.objectStore('h').delete(k); tx.oncomplete = res; tx.onerror = res; }); }); }
  Sync.supported = function () { return !!(window.showSaveFilePicker && window.showOpenFilePicker); };
  Sync.write = function () {
    if (!Sync.handle) return Promise.resolve(false);
    var payload = JSON.stringify({ app: 'nilo-freelance', savedAt: new Date().toISOString(), state: S.state });
    return Sync.handle.createWritable().then(function (w) { return w.write(payload).then(function () { return w.close(); }); }).then(function () { Sync.last = new Date().toISOString(); Sync.status = 'ok'; kvPut('last', Sync.last); return true; }).catch(function () { Sync.status = 'error'; return false; });
  };
  Sync.schedule = function () { if (!Sync.handle) return; clearTimeout(Sync.timer); Sync.timer = setTimeout(function () { Sync.write().then(function () { var el = document.getElementById('sync-status'); if (el) el.textContent = Sync.statusText(); }); }, 3000); };
  Sync.statusText = function () { return Sync.handle ? (Sync.status === 'error' ? t('syncError') : t('syncLinked') + ': ' + (Sync.handle.name || '') + (Sync.last ? ' · ' + Sync.last.slice(0, 16).replace('T', ' ') : '')) : t('syncNone'); };
  Sync.readFile = function () { return Sync.handle.getFile().then(function (fl) { return fl.text(); }).then(function (txt) { var j = JSON.parse(txt); if (!j || !C.validateState(j.state)) throw new Error('bad'); return j; }); };
  Sync.init = function () {
    if (!Sync.supported()) return Promise.resolve();
    return Promise.all([kvGet('handle'), kvGet('last')]).then(function (r) {
      if (!r[0]) return; Sync.handle = r[0]; Sync.last = r[1] || '';
      return (Sync.handle.queryPermission ? Sync.handle.queryPermission({ mode: 'readwrite' }) : Promise.resolve('granted')).then(function (p) {
        if (p !== 'granted') { Sync.status = 'needs-permission'; return; }
        return Sync.readFile().then(function (j) { if (j.savedAt > (Sync.last || '') && confirm(t('syncNewer'))) { S.replace(S.migrate(j.state)); Sync.last = j.savedAt; kvPut('last', Sync.last); U.render(); } }).catch(function () {});
      });
    }).catch(function () {});
  };
  S.afterFlush = function () { Sync.schedule(); };
  U.syncCard = function () {
    var h = '<div class="card"><div class="card-h"><h3>' + t('syncTitle') + '</h3></div><p class="muted">' + t('syncNote') + '</p>';
    if (!Sync.supported()) return h + '<p class="muted">' + t('syncUnsupported') + '</p></div>';
    h += '<p id="sync-status">' + esc(Sync.statusText()) + '</p><div class="row wrap">';
    if (!Sync.handle) h += '<button class="btn ghost" data-act="sync-create">' + t('syncCreate') + '</button><button class="btn ghost" data-act="sync-open">' + t('syncOpen') + '</button>';
    else h += (Sync.status === 'needs-permission' ? '<button class="btn primary" data-act="sync-allow">' + t('syncAllow') + '</button>' : '') + '<button class="btn ghost" data-act="sync-save">' + t('syncSave') + '</button><button class="btn ghost" data-act="sync-load">' + t('syncLoad') + '</button><button class="btn danger" data-act="sync-unlink">' + t('syncUnlink') + '</button>';
    return h + '</div></div>';
  };
  function setHandle(h) { Sync.handle = h; Sync.status = ''; return kvPut('handle', h); }
  var JSON_TYPES = [{ description: 'JSON', accept: { 'application/json': ['.json'] } }];
  acts['sync-create'] = function () { window.showSaveFilePicker({ suggestedName: 'nilo-freelance-sync.json', types: JSON_TYPES }).then(function (h) { return setHandle(h).then(function () { return Sync.write(); }); }).then(function () { U.render(); U.toast(t('saved')); }).catch(function () {}); };
  acts['sync-open'] = function () {
    window.showOpenFilePicker({ types: JSON_TYPES }).then(function (hs) { return setHandle(hs[0]).then(function () { return Sync.readFile(); }); }).then(function (j) {
      if (confirm(t('restoreConfirm'))) { S.replace(S.migrate(j.state)); Sync.last = j.savedAt; kvPut('last', Sync.last); }
      U.render();
    }).catch(function () { U.toast(t('restoreBad')); });
  };
  acts['sync-allow'] = function () { Sync.handle.requestPermission({ mode: 'readwrite' }).then(function (p) { if (p === 'granted') { Sync.status = ''; return Sync.readFile().then(function (j) { if (j.savedAt > (Sync.last || '') && confirm(t('syncNewer'))) { S.replace(S.migrate(j.state)); Sync.last = j.savedAt; } }); } }).then(function () { U.render(); }).catch(function () {}); };
  acts['sync-save'] = function () { Sync.write().then(function (ok) { U.render(); U.toast(ok ? t('saved') : t('syncError')); }); };
  acts['sync-load'] = function () { Sync.readFile().then(function (j) { if (confirm(t('restoreConfirm'))) { S.replace(S.migrate(j.state)); Sync.last = j.savedAt; kvPut('last', Sync.last); U.render(); U.toast(t('restoreOk')); } }).catch(function () { U.toast(t('restoreBad')); }); };
  acts['sync-unlink'] = function () { Sync.handle = null; Sync.last = ''; Promise.all([kvDel('handle'), kvDel('last')]).then(function () { U.render(); }); };

  /* file inputs: portfolio images and receipts */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'work-file' && el.files[0]) U.compressImage(el.files[0], function (d) { pendingWork = d; });
    if (el.id === 'receipt-file' && el.files[0]) U.compressImage(el.files[0], function (d) { U.pendingReceipt = d; });
  });
})();
