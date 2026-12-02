/* Nilo Freelance core: pure logic, no DOM. Works in browsers and Node. */
(function (root) {
  'use strict';

  var CURRENCIES = ['EGP', 'USD'];

  function round2(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function todayISO(d) {
    d = d || new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function addDays(iso, days) {
    var p = iso.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + days);
    return todayISO(d);
  }

  /* Document totals. items: [{qty, price}], discount: {type:'percent'|'fixed', value}, taxRate in percent */
  function docTotals(doc) {
    var sub = 0;
    (doc.items || []).forEach(function (it) {
      sub += round2((Number(it.qty) || 0) * (Number(it.price) || 0));
    });
    sub = round2(sub);
    var disc = 0;
    if (doc.discountType === 'percent') disc = round2(sub * (Number(doc.discountValue) || 0) / 100);
    else disc = round2(Number(doc.discountValue) || 0);
    if (disc > sub) disc = sub;
    var taxable = round2(sub - disc);
    var tax = round2(taxable * (Number(doc.taxRate) || 0) / 100);
    var total = round2(taxable + tax);
    var paid = round2((doc.payments || []).reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0));
    var due = round2(Math.max(0, total - paid));
    return { subtotal: sub, discount: disc, taxable: taxable, tax: tax, total: total, paid: paid, due: due };
  }

  /* Convert an amount between EGP and USD using settings.usdRate (EGP per 1 USD). */
  function convert(amount, from, to, usdRate) {
    amount = Number(amount) || 0;
    if (from === to) return amount;
    var r = Number(usdRate) || 1;
    if (from === 'USD' && to === 'EGP') return round2(amount * r);
    if (from === 'EGP' && to === 'USD') return round2(amount / r);
    return amount;
  }

  function effectiveStatus(doc, today) {
    today = today || todayISO();
    if (doc.type === 'invoice') {
      var t = docTotals(doc);
      if (t.total > 0 && t.due === 0) return 'paid';
      if (doc.status === 'draft') return 'draft';
      if (doc.dueDate && doc.dueDate < today && t.due > 0) return 'overdue';
      if (t.paid > 0) return 'partial';
      return doc.status || 'sent';
    }
    return doc.status || 'draft';
  }

  function nextNumber(docs, type, prefix, year) {
    var re = new RegExp('^' + prefix + '-' + year + '-(\\d+)$');
    var max = 0;
    docs.forEach(function (d) {
      if (d.type !== type) return;
      var m = re.exec(d.number || '');
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return prefix + '-' + year + '-' + String(max + 1).padStart(3, '0');
  }

  function entryHours(e, now) {
    if (e.end) return (e.end - e.start) / 3600000;
    return ((now || Date.now()) - e.start) / 3600000;
  }

  /* Monthly report. state: {settings, transactions, timeEntries, projects, clients}. month: 'YYYY-MM' */
  function monthlyReport(state, month) {
    var base = state.settings.baseCurrency || 'EGP';
    var rate = state.settings.usdRate;
    var rep = {
      month: month,
      base: base,
      income: {}, expense: {},
      incomeBase: 0, expenseBase: 0, net: 0,
      byClient: {}, byCategory: {}, hoursByProject: {}, totalHours: 0, billableHours: 0,
      count: 0
    };
    CURRENCIES.forEach(function (c) { rep.income[c] = 0; rep.expense[c] = 0; });
    (state.transactions || []).forEach(function (t) {
      if (!t.date || t.date.slice(0, 7) !== month) return;
      rep.count++;
      var amt = Number(t.amount) || 0;
      var inBase = convert(amt, t.currency, base, rate);
      if (t.kind === 'income') {
        rep.income[t.currency] = round2((rep.income[t.currency] || 0) + amt);
        rep.incomeBase = round2(rep.incomeBase + inBase);
        var ck = t.clientId || '';
        rep.byClient[ck] = round2((rep.byClient[ck] || 0) + inBase);
      } else {
        rep.expense[t.currency] = round2((rep.expense[t.currency] || 0) + amt);
        rep.expenseBase = round2(rep.expenseBase + inBase);
        var cat = t.category || 'other';
        rep.byCategory[cat] = round2((rep.byCategory[cat] || 0) + inBase);
      }
    });
    rep.net = round2(rep.incomeBase - rep.expenseBase);
    (state.timeEntries || []).forEach(function (e) {
      if (!e.end) return;
      var d = new Date(e.start);
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      if (key !== month) return;
      var h = entryHours(e);
      rep.totalHours += h;
      if (e.billable) rep.billableHours += h;
      var pk = e.projectId || '';
      rep.hoursByProject[pk] = (rep.hoursByProject[pk] || 0) + h;
    });
    rep.totalHours = round2(rep.totalHours);
    rep.billableHours = round2(rep.billableHours);
    return rep;
  }

  function yearSeries(state, year) {
    var out = [];
    for (var m = 1; m <= 12; m++) {
      var key = year + '-' + String(m).padStart(2, '0');
      var r = monthlyReport(state, key);
      out.push({ month: key, income: r.incomeBase, expense: r.expenseBase, net: r.net });
    }
    return out;
  }

  function csvEscape(v) {
    v = v == null ? '' : String(v);
    if (/[",\n\r]/.test(v)) return '"' + v.replace(/"/g, '""') + '"';
    return v;
  }
  function toCSV(rows) {
    return '\uFEFF' + rows.map(function (r) { return r.map(csvEscape).join(','); }).join('\r\n');
  }

  /* Digits: map latin digits to Arabic-Indic when asked. */
  function localizeDigits(str, mode) {
    if (mode !== 'arabic') return str;
    return String(str).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; })
      .replace(/\./g, '٫').replace(/,/g, '٬');
  }

  function formatMoney(amount, currency, lang, digits) {
    var n = round2(amount);
    var s = n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    var out;
    if (lang === 'ar') {
      var cur = currency === 'EGP' ? 'ج.م' : currency === 'USD' ? '$' : currency;
      out = localizeDigits(s, digits) + ' ' + cur;
    } else {
      out = (currency === 'USD' ? '$' : currency + ' ') + s;
    }
    return out;
  }

  function formatHours(h) {
    var total = Math.round(h * 60);
    var hh = Math.floor(total / 60), mm = total % 60;
    return hh + ':' + String(mm).padStart(2, '0');
  }

  function validateState(s) {
    return !!(s && typeof s === 'object' && s.settings && Array.isArray(s.clients) &&
      Array.isArray(s.projects) && Array.isArray(s.documents) && Array.isArray(s.transactions) &&
      Array.isArray(s.timeEntries));
  }

  var api = {
    CURRENCIES: CURRENCIES, round2: round2, uid: uid, todayISO: todayISO, addDays: addDays,
    docTotals: docTotals, convert: convert, effectiveStatus: effectiveStatus, nextNumber: nextNumber,
    entryHours: entryHours, monthlyReport: monthlyReport, yearSeries: yearSeries, toCSV: toCSV,
    localizeDigits: localizeDigits, formatMoney: formatMoney, formatHours: formatHours,
    validateState: validateState
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NiloCore = api;
})(typeof self !== 'undefined' ? self : this);
