/* Nilo Freelance core: pure logic, no DOM. Works in browsers and Node. */
(function (root) {
  'use strict';
  var D = root.NiloData || (typeof require !== 'undefined' ? require('./data.js') : {});
  var CURRENCIES = D.CURRENCIES || ['EGP', 'USD'];

  function round2(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function todayISO(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(iso, days) { var p = iso.split('-').map(Number); return todayISO(new Date(p[0], p[1] - 1, p[2] + days)); }
  function addMonths(iso, n) {
    var p = iso.split('-').map(Number), y = p[0], m = p[1] - 1 + n, day = p[2];
    var last = new Date(y, m + 1, 0).getDate();
    return todayISO(new Date(y, m, Math.min(day, last)));
  }
  function advanceDate(iso, every) {
    if (every === 'week') return addDays(iso, 7);
    if (every === 'biweekly') return addDays(iso, 14);
    if (every === 'quarter') return addMonths(iso, 3);
    if (every === 'year') return addMonths(iso, 12);
    return addMonths(iso, 1);
  }

  /* Exchange rates: units of currency per 1 USD. Legacy: settings.usdRate = EGP per USD. */
  function ratesOf(settings) {
    var r = settings && settings.rates;
    if (r && typeof r === 'object') return r;
    var out = { USD: 1 };
    if (settings && Number(settings.usdRate) > 0) out.EGP = Number(settings.usdRate);
    return out;
  }
  function convert(amount, from, to, rates) {
    amount = Number(amount) || 0;
    if (from === to) return amount;
    if (typeof rates === 'number' || rates == null) rates = { USD: 1, EGP: Number(rates) || 1 };
    var rf = Number(rates[from]), rt = Number(rates[to]);
    if (!(rf > 0) || !(rt > 0)) return amount;
    return round2(amount / rf * rt);
  }

  /* Document totals. Optional: withholding tax (deducted from what the client pays), late fee, credits and payments. */
  function docTotals(doc, today) {
    today = today || todayISO();
    var sub = 0;
    (doc.items || []).forEach(function (it) { sub += round2((Number(it.qty) || 0) * (Number(it.price) || 0)); });
    sub = round2(sub);
    var disc = doc.discountType === 'percent' ? round2(sub * (Number(doc.discountValue) || 0) / 100) : round2(Number(doc.discountValue) || 0);
    if (disc > sub) disc = sub;
    var taxable = round2(sub - disc);
    var tax = round2(taxable * (Number(doc.taxRate) || 0) / 100);
    var total = round2(taxable + tax);
    var withholding = round2(taxable * (Number(doc.withholdingRate) || 0) / 100);
    var payable = round2(total - withholding);
    var paid = round2((doc.payments || []).reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0));
    var lateFee = 0;
    if (doc.type === 'invoice' && Number(doc.lateFeeValue) > 0 && doc.dueDate && doc.dueDate < today && doc.status !== 'draft') {
      var onTime = round2((doc.payments || []).reduce(function (s, p) { return s + ((p.date || '') <= doc.dueDate ? Number(p.amount) || 0 : 0); }, 0));
      if (onTime < payable) lateFee = doc.lateFeeType === 'fixed' ? round2(doc.lateFeeValue) : round2(payable * Number(doc.lateFeeValue) / 100);
    }
    var due = round2(Math.max(0, payable + lateFee - paid));
    return { subtotal: sub, discount: disc, taxable: taxable, tax: tax, total: total, withholding: withholding, payable: payable, lateFee: lateFee, paid: paid, due: due };
  }

  function effectiveStatus(doc, today) {
    today = today || todayISO();
    if (doc.type === 'invoice') {
      var t = docTotals(doc, today);
      if (t.total > 0 && t.due === 0) return 'paid';
      if (doc.status === 'draft') return 'draft';
      if (doc.dueDate && doc.dueDate < today && t.due > 0) return 'overdue';
      if (t.paid > 0) return 'partial';
      return doc.status || 'sent';
    }
    return doc.status || 'draft';
  }
  function daysBetween(a, b) { var pa = a.split('-').map(Number), pb = b.split('-').map(Number); return Math.round((new Date(pb[0], pb[1] - 1, pb[2]) - new Date(pa[0], pa[1] - 1, pa[2])) / 86400000); }

  function nextNumber(docs, type, prefix, year) {
    var re = new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '-' + year + '-(\\d+)$'), max = 0;
    docs.forEach(function (d) { if (d.type !== type) return; var m = re.exec(d.number || ''); if (m) max = Math.max(max, parseInt(m[1], 10)); });
    return prefix + '-' + year + '-' + String(max + 1).padStart(3, '0');
  }
  function entryHours(e, now) { return e.end ? (e.end - e.start) / 3600000 : ((now || Date.now()) - e.start) / 3600000; }

  /* Recurring invoices: create drafts for every occurrence that is due. Mutates state.documents. Returns created docs. */
  function generateRecurring(state, today, maxCreate) {
    today = today || todayISO(); maxCreate = maxCreate || 24;
    var created = [];
    state.documents.slice().forEach(function (src) {
      var r = src.recurring;
      if (src.type !== 'invoice' || !r || !r.active || !r.next) return;
      var guard = 0;
      while (r.active && r.next <= today && created.length < maxCreate && guard++ < 24) {
        if (r.end && r.next > r.end) { r.active = false; break; }
        var terms = src.dueDate && src.issueDate ? Math.max(0, daysBetween(src.issueDate, src.dueDate)) : 14;
        var y = Number(r.next.slice(0, 4));
        var copy = JSON.parse(JSON.stringify(src));
        copy.id = uid() + created.length; copy.recurring = null; copy.fromRecurring = src.id; copy.status = 'draft'; copy.payments = []; copy.schedule = [];
        copy.number = nextNumber(state.documents, 'invoice', (src.number || 'INV-0000-000').split('-')[0] || 'INV', y);
        copy.issueDate = r.next; copy.dueDate = addDays(r.next, terms);
        state.documents.push(copy); created.push(copy);
        r.next = advanceDate(r.next, r.every);
      }
    });
    return created;
  }


  /* Recurring expenses: materialize due occurrences as expense transactions. Mutates state.transactions. Returns created transactions. */
  function generateRecurringExpenses(state, today, maxCreate) {
    today = today || todayISO(); maxCreate = maxCreate || 24;
    var created = [];
    (state.recurring || []).forEach(function (r) {
      if (!r || !r.active || !r.next) return;
      var guard = 0;
      while (r.active && r.next <= today && created.length < maxCreate && guard++ < 24) {
        if (r.end && r.next > r.end) { r.active = false; break; }
        var tx = { id: uid() + created.length, kind: 'expense', date: r.next, amount: Number(r.amount) || 0, currency: r.currency || state.settings.baseCurrency,
          category: r.category || 'other', note: (r.name || '') , recurringId: r.id };
        state.transactions.push(tx); created.push(tx);
        r.next = advanceDate(r.next, r.every || 'month');
      }
    });
    return created;
  }

  /* Monthly report. state: {settings, transactions, timeEntries, projects, clients}. month: 'YYYY-MM' */
  function monthlyReport(state, month) {
    var base = state.settings.baseCurrency || 'EGP', rates = ratesOf(state.settings);
    var rep = { month: month, base: base, income: {}, expense: {}, incomeBase: 0, expenseBase: 0, net: 0, byClient: {}, byCategory: {}, hoursByProject: {}, totalHours: 0, billableHours: 0, count: 0 };
    (state.transactions || []).forEach(function (t) {
      if (!t.date || t.date.slice(0, 7) !== month) return;
      rep.count++;
      var amt = Number(t.amount) || 0, inBase = convert(amt, t.currency, base, rates);
      if (t.kind === 'income') {
        rep.income[t.currency] = round2((rep.income[t.currency] || 0) + amt);
        rep.incomeBase = round2(rep.incomeBase + inBase);
        var ck = t.clientId || ''; rep.byClient[ck] = round2((rep.byClient[ck] || 0) + inBase);
      } else {
        rep.expense[t.currency] = round2((rep.expense[t.currency] || 0) + amt);
        rep.expenseBase = round2(rep.expenseBase + inBase);
        var cat = t.category || 'other'; rep.byCategory[cat] = round2((rep.byCategory[cat] || 0) + inBase);
      }
    });
    rep.net = round2(rep.incomeBase - rep.expenseBase);
    (state.timeEntries || []).forEach(function (e) {
      if (!e.end) return;
      var d = new Date(e.start), key = d.getFullYear() + '-' + pad(d.getMonth() + 1);
      if (key !== month) return;
      var h = entryHours(e); rep.totalHours += h; if (e.billable) rep.billableHours += h;
      var pk = e.projectId || ''; rep.hoursByProject[pk] = (rep.hoursByProject[pk] || 0) + h;
    });
    rep.totalHours = round2(rep.totalHours); rep.billableHours = round2(rep.billableHours);
    return rep;
  }
  function yearSeries(state, year) {
    var out = [];
    for (var m = 1; m <= 12; m++) { var key = year + '-' + pad(m), r = monthlyReport(state, key); out.push({ month: key, income: r.incomeBase, expense: r.expenseBase, net: r.net }); }
    return out;
  }
  /* Quarters + tax estimate for a year. Estimate = (income - expenses) * rate, an owner-set percentage. Not tax advice. */
  function quarterSummary(state, year) {
    var ser = yearSeries(state, year), rate = Number(state.settings.taxEstRate) || 0, out = [];
    for (var q = 0; q < 4; q++) {
      var inc = 0, exp = 0;
      for (var k = 0; k < 3; k++) { inc += ser[q * 3 + k].income; exp += ser[q * 3 + k].expense; }
      inc = round2(inc); exp = round2(exp);
      out.push({ q: q + 1, income: inc, expense: exp, net: round2(inc - exp), tax: round2(Math.max(0, inc - exp) * rate / 100) });
    }
    return out;
  }
  function taxEstimate(state, year) {
    var q = quarterSummary(state, year), inc = 0, exp = 0;
    q.forEach(function (x) { inc += x.income; exp += x.expense; });
    var rate = Number(state.settings.taxEstRate) || 0, profit = round2(inc - exp);
    return { income: round2(inc), expense: round2(exp), profit: profit, rate: rate, estimate: round2(Math.max(0, profit) * rate / 100) };
  }
  /* Profit per client: income minus expenses tagged to that client, with effective hourly rate. */
  function clientProfit(state, from, to) {
    var base = state.settings.baseCurrency, rates = ratesOf(state.settings), by = {};
    function row(id) { return by[id] || (by[id] = { id: id, income: 0, expense: 0, hours: 0 }); }
    (state.transactions || []).forEach(function (t) {
      if (!t.clientId || (from && t.date < from) || (to && t.date > to)) return;
      var v = convert(t.amount, t.currency, base, rates);
      if (t.kind === 'income') row(t.clientId).income += v; else row(t.clientId).expense += v;
    });
    var pc = {}; (state.projects || []).forEach(function (p) { pc[p.id] = p.clientId; });
    (state.timeEntries || []).forEach(function (e) {
      if (!e.end || !pc[e.projectId]) return;
      var d = todayISO(new Date(e.start)); if ((from && d < from) || (to && d > to)) return;
      row(pc[e.projectId]).hours += entryHours(e);
    });
    return Object.keys(by).map(function (k) {
      var r = by[k]; r.income = round2(r.income); r.expense = round2(r.expense); r.hours = round2(r.hours);
      r.profit = round2(r.income - r.expense); r.hourly = r.hours > 0 ? round2(r.profit / r.hours) : 0; return r;
    }).sort(function (a, b) { return b.profit - a.profit; });
  }
  /* Cash flow forecast: unpaid invoices by due month + recurring invoices, minus the average monthly expense of the last 3 months. */
  function forecast(state, today, months) {
    today = today || todayISO(); months = months || 6;
    var base = state.settings.baseCurrency, rates = ratesOf(state.settings), startKey = today.slice(0, 7);
    var keys = []; for (var i = 0; i < months; i++) keys.push(addMonths(startKey + '-01', i).slice(0, 7));
    var inflow = {}, outflow = {}; keys.forEach(function (k) { inflow[k] = 0; outflow[k] = 0; });
    (state.documents || []).forEach(function (d) {
      if (d.type !== 'invoice') return;
      var es = effectiveStatus(d, today); if (es === 'draft' || es === 'paid') return;
      var due = docTotals(d, today).due; if (due <= 0) return;
      var k = (d.dueDate && d.dueDate > today ? d.dueDate : today).slice(0, 7); if (inflow[k] === undefined) return;
      inflow[k] = round2(inflow[k] + convert(due, d.currency, base, rates));
    });
    (state.documents || []).forEach(function (d) {
      var r = d.recurring; if (d.type !== 'invoice' || !r || !r.active || !r.next) return;
      var next = r.next, amt = convert(docTotals(d, today).payable, d.currency, base, rates), g = 0;
      while (g++ < 60) {
        var k = next.slice(0, 7); if (k > keys[keys.length - 1]) break;
        if (r.end && next > r.end) break;
        if (inflow[k] !== undefined && next > today) inflow[k] = round2(inflow[k] + amt);
        next = advanceDate(next, r.every);
      }
    });
    var avg = 0, n = 3;
    for (var j = 1; j <= n; j++) avg += monthlyReport(state, addMonths(startKey + '-01', -j).slice(0, 7)).expenseBase;
    avg = round2(avg / n);
    var cum = 0;
    return keys.map(function (k) { var net = round2(inflow[k] - avg); cum = round2(cum + net); return { month: k, inflow: inflow[k], outflow: avg, net: net, cumulative: cum }; });
  }
  /* Rate calculator and project estimate. */
  function rateCalc(o) {
    var target = Number(o.target) || 0, exp = Number(o.expenses) || 0, tax = Math.min(90, Number(o.taxPct) || 0);
    var hpw = Number(o.hoursPerWeek) || 0, off = Math.min(51, Number(o.weeksOff) || 0), nb = Math.min(90, Number(o.nonBillablePct) || 0);
    var billable = hpw * (52 - off) / 12 * (1 - nb / 100);
    var gross = (target + exp) / (1 - tax / 100);
    return { billableHoursMonth: round2(billable), grossNeeded: round2(gross), hourly: billable > 0 ? round2(gross / billable) : 0 };
  }
  function projectPrice(o) {
    var base = (Number(o.hours) || 0) * (Number(o.rate) || 0), buf = base * (Number(o.bufferPct) || 0) / 100;
    return { base: round2(base), buffer: round2(buf), fixed: round2(Number(o.fixedCosts) || 0), total: round2(base + buf + (Number(o.fixedCosts) || 0)) };
  }
  function mileageAmount(km, rate) { return round2((Number(km) || 0) * (Number(rate) || 0)); }

  /* Calendar events for a month: task deadlines, project deadlines, invoice dues, follow-ups, recurring runs. */
  function calendarEvents(state, month) {
    var ev = [];
    function add(date, kind, title, href) { if (date && date.slice(0, 7) === month) ev.push({ date: date, kind: kind, title: title, href: href }); }
    (state.tasks || []).forEach(function (t) { if (t.status !== 'done') add(t.due, 'task', t.title, '#/tasks'); });
    (state.projects || []).forEach(function (p) { if (p.status !== 'done') add(p.deadline, 'project', p.name, '#/projects'); });
    (state.documents || []).forEach(function (d) {
      if (d.type === 'invoice' && effectiveStatus(d) !== 'paid' && d.status !== 'draft') add(d.dueDate, 'invoice', d.number, '#/doc/' + d.id);
      if (d.type === 'invoice' && d.recurring && d.recurring.active) add(d.recurring.next, 'recurring', d.number, '#/doc/' + d.id);
    });
    (state.leads || []).forEach(function (l) { if (l.stage !== 'won' && l.stage !== 'lost') add(l.followUp, 'followup', l.name, '#/leads'); });
    return ev.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }

  /* CSV */
  function csvEscape(v) { v = v == null ? '' : String(v); return /[",;\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(rows) { return '\uFEFF' + rows.map(function (r) { return r.map(csvEscape).join(','); }).join('\r\n'); }
  function parseCSV(text) {
    parseCSV.truncated = false;
    text = String(text || '').replace(/^\uFEFF/, '');
    var first = text.split(/\r?\n/)[0] || '', delim = ',';
    var counts = { ',': 0, ';': 0, '\t': 0 }; var q = false;
    for (var i = 0; i < first.length; i++) { var ch = first[i]; if (ch === '"') q = !q; else if (!q && counts[ch] !== undefined) counts[ch]++; }
    if (counts[';'] > counts[','] && counts[';'] >= counts['\t']) delim = ';'; else if (counts['\t'] > counts[',']) delim = '\t';
    var rows = [], row = [], cell = '', inq = false;
    for (var k = 0; k < text.length; k++) {
      var c = text[k];
      if (inq) { if (c === '"') { if (text[k + 1] === '"') { cell += '"'; k++; } else inq = false; } else cell += c; }
      else if (c === '"') inq = true;
      else if (c === delim) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[k + 1] === '\n') k++; row.push(cell); cell = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; }
      else cell += c;
    }
    row.push(cell); if (row.length > 1 || row[0] !== '') rows.push(row);
    if (rows.length > 20000) { rows.length = 20000; parseCSV.truncated = true; }
    return rows;
  }
  var SYN = {
    name: ['name', 'client', 'client name', 'full name', 'الاسم', 'العميل', 'nom', 'nombre', 'isim', 'ad'],
    company: ['company', 'organization', 'organisation', 'business', 'الشركة', 'société', 'empresa', 'firma', 'şirket'],
    email: ['email', 'e-mail', 'mail', 'البريد', 'البريد الإلكتروني', 'correo', 'e-posta'],
    phone: ['phone', 'tel', 'telephone', 'mobile', 'الهاتف', 'téléphone', 'teléfono', 'telefon'],
    address: ['address', 'العنوان', 'adresse', 'dirección', 'adres'],
    currency: ['currency', 'العملة', 'devise', 'moneda', 'währung', 'para birimi'],
    taxId: ['tax id', 'taxid', 'vat', 'vat id', 'الرقم الضريبي'],
    date: ['date', 'التاريخ', 'fecha', 'datum', 'tarih'],
    kind: ['type', 'kind', 'النوع', 'tipo', 'typ', 'tür'],
    amount: ['amount', 'total', 'value', 'المبلغ', 'montant', 'importe', 'betrag', 'tutar'],
    category: ['category', 'الفئة', 'catégorie', 'categoría', 'kategorie', 'kategori'],
    note: ['note', 'notes', 'description', 'memo', 'ملاحظات', 'الوصف', 'beschreibung', 'açıklama']
  };
  function mapHeaders(header) {
    var map = {};
    header.forEach(function (h, i) {
      var k = String(h).trim().toLowerCase();
      Object.keys(SYN).forEach(function (f) { if (map[f] === undefined && SYN[f].indexOf(k) >= 0) map[f] = i; });
    });
    return map;
  }
  function normDate(s) {
    s = String(s || '').trim(); var m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
    if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/.exec(s))) return m[3] + '-' + pad(m[2]) + '-' + pad(m[1]);
    return '';
  }
  function importClients(rows) {
    if (rows.length < 2) return [];
    var map = mapHeaders(rows[0]), out = [];
    if (map.name === undefined) return [];
    rows.slice(1).forEach(function (r) {
      var name = (r[map.name] || '').trim(); if (!name) return;
      var g = function (f) { return map[f] === undefined ? '' : String(r[map[f]] || '').trim(); };
      var cur = g('currency').toUpperCase();
      out.push({ id: '', name: name, company: g('company'), email: g('email'), phone: g('phone'), address: g('address'), currency: CURRENCIES.indexOf(cur) >= 0 ? cur : '', taxId: g('taxId'), notes: '' });
    });
    return out;
  }
  function importTransactions(rows, defaultCurrency) {
    if (rows.length < 2) return [];
    var map = mapHeaders(rows[0]), out = [];
    if (map.amount === undefined || map.date === undefined) return [];
    rows.slice(1).forEach(function (r) {
      var g = function (f) { return map[f] === undefined ? '' : String(r[map[f]] || '').trim(); };
      var raw = g('amount').replace(/[^0-9.,\-]/g, ''); if (/,\d{1,2}$/.test(raw) && raw.indexOf('.') < 0) raw = raw.replace(',', '.'); raw = raw.replace(/,/g, '');
      var amt = Number(raw), date = normDate(g('date')); if (!amt || !date) return;
      var kind = /exp|out|مصروف|dépense|gasto|ausgabe|gider/i.test(g('kind')) || amt < 0 ? 'expense' : 'income';
      var cur = g('currency').toUpperCase();
      out.push({ id: '', kind: kind, amount: Math.abs(amt), currency: CURRENCIES.indexOf(cur) >= 0 ? cur : defaultCurrency, date: date, category: kind === 'expense' ? (g('category') || 'other').toLowerCase() : '', clientId: '', note: g('note') });
    });
    return out;
  }

  /* Minimal XLSX writer (zip, stored, no compression). sheets: [{name, rows:[[cell,...]]}] */
  var CRC = null;
  function crc32(buf) {
    if (!CRC) { CRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF; for (var i = 0; i < buf.length; i++) crc = CRC[(crc ^ buf[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(s) { return typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s) : Uint8Array.from(Buffer.from(s, 'utf8')); }
  function zipStore(files) {
    var parts = [], central = [], offset = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; } function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = utf8(f.name), data = utf8(f.data), crc = crc32(data);
      var head = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(Uint8Array.from(head), name, data);
      central.push({ name: name, crc: crc, size: data.length, offset: offset });
      offset += head.length + name.length + data.length;
    });
    var cdStart = offset;
    central.forEach(function (c) {
      var h = [].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c.crc), u32(c.size), u32(c.size), u16(c.name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(c.offset));
      parts.push(Uint8Array.from(h), c.name); offset += h.length + c.name.length;
    });
    var end = [].concat(u32(0x06054b50), u16(0), u16(0), u16(central.length), u16(central.length), u32(offset - cdStart), u32(cdStart), u16(0));
    parts.push(Uint8Array.from(end));
    var total = parts.reduce(function (s, p) { return s + p.length; }, 0), out = new Uint8Array(total), pos = 0;
    parts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }
  function xmlEsc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  function colName(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function buildXlsx(sheets) {
    var files = [];
    files.push({ name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' });
    files.push({ name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' });
    files.push({ name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + xmlEsc(s.name.replace(/[\\\/\?\*\[\]:]/g, '').slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' });
    files.push({ name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' });
    files.push({ name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>' });
    sheets.forEach(function (s, i) {
      var rows = s.rows.map(function (r, ri) {
        return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
          var ref = colName(ci) + (ri + 1), st = ri === 0 && s.header !== false ? ' s="1"' : '';
          if (v === null || v === undefined || v === '') return '';
          if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>';
          return '<c r="' + ref + '" t="inlineStr"' + st + '><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('');
      files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' + rows + '</sheetData></worksheet>' });
    });
    return zipStore(files);
  }

  function fillTemplate(str, vars) { return String(str || '').replace(/\{\{(\w+)\}\}/g, function (m, k) { return vars[k] != null && vars[k] !== '' ? vars[k] : '________'; }); }

  /* ===== v3: fees, profit, budget, streaks, ratings, ICS, FX snapshots, imports, PIN ===== */

  /* Platform/bank fee on an income entry: percent of the amount plus a fixed amount in the entry's currency. */
  function txFee(tx) { return round2((Number(tx.amount) || 0) * (Number(tx.feePct) || 0) / 100 + (Number(tx.feeFixed) || 0)); }
  function txNet(tx) { return round2((Number(tx.amount) || 0) - txFee(tx)); }

  /* Real profit per client and per project: income net of payout fees, minus tagged expenses, minus a tax reserve (settings.taxEstRate). */
  function profitDetail(state, from, to) {
    var base = state.settings.baseCurrency, rates = ratesOf(state.settings), taxRate = Number(state.settings.taxEstRate) || 0;
    var byClient = {}, byProject = {};
    function row(map, id) { if (!id) return null; return map[id] || (map[id] = { id: id, income: 0, fees: 0, expense: 0, hours: 0 }); }
    (state.transactions || []).forEach(function (t) {
      if (!t.date || (from && t.date < from) || (to && t.date > to)) return;
      if (t.kind === 'income') {
        var gross = convert(t.amount, t.currency, base, rates), fee = convert(txFee(t), t.currency, base, rates);
        [row(byClient, t.clientId), row(byProject, t.projectId)].forEach(function (r) { if (r) { r.income += gross; r.fees += fee; } });
      } else {
        var amt = convert(t.amount, t.currency, base, rates);
        [row(byClient, t.clientId), row(byProject, t.projectId)].forEach(function (r) { if (r) r.expense += amt; });
      }
    });
    var pc = {}; (state.projects || []).forEach(function (p) { pc[p.id] = p.clientId; });
    (state.timeEntries || []).forEach(function (e) {
      if (!e.end || !e.projectId) return;
      var d = todayISO(new Date(e.start)); if ((from && d < from) || (to && d > to)) return;
      var h = entryHours(e), rp = row(byProject, e.projectId), rc = row(byClient, pc[e.projectId]);
      if (rp) rp.hours += h; if (rc) rc.hours += h;
    });
    function finish(map) {
      return Object.keys(map).map(function (k) {
        var r = map[k];
        r.income = round2(r.income); r.fees = round2(r.fees); r.netIncome = round2(r.income - r.fees); r.expense = round2(r.expense); r.hours = round2(r.hours);
        var before = round2(r.netIncome - r.expense);
        r.taxReserve = round2(Math.max(0, before) * taxRate / 100);
        r.profit = round2(before - r.taxReserve);
        r.hourly = r.hours > 0 ? round2(r.profit / r.hours) : 0;
        return r;
      }).sort(function (a, b) { return b.profit - a.profit; });
    }
    return { byClient: finish(byClient), byProject: finish(byProject) };
  }

  /* Monthly budget mode: fixed costs + savings target + income goal, income so far, and how many more working days are needed. */
  function budgetStatus(state, month) {
    var set = state.settings, base = set.baseCurrency;
    var costs = (set.budgetItems || []).reduce(function (s, b) { return s + (Number(b.amount) || 0); }, 0);
    var savings = Number(set.savingsMonthly) || 0, goal = Number(set.goalMonthly) || 0;
    var need = round2(costs + savings + goal);
    var income = monthlyReport(state, month).incomeBase;
    var remaining = round2(Math.max(0, need - income));
    var daily = Number(set.budgetDaily) || 0;
    if (!(daily > 0)) {
      var startKey = month + '-01', inc = 0, days = {};
      for (var j = 1; j <= 3; j++) inc += monthlyReport(state, addMonths(startKey, -j).slice(0, 7)).incomeBase;
      (state.timeEntries || []).forEach(function (e) { if (e.end) days[todayISO(new Date(e.start))] = 1; });
      var wd = Object.keys(days).length;
      if (inc > 0 && wd > 0) daily = round2(inc / 3 / Math.min(wd / 3, 31));
    }
    return { base: base, costs: round2(costs), savings: savings, goal: goal, need: need, income: income, remaining: remaining, daily: daily, daysMissing: remaining <= 0 ? 0 : (daily > 0 ? Math.ceil(remaining / daily) : null) };
  }

  /* Work-day streak: consecutive days (ending today or yesterday) that have at least one finished time entry. */
  function workStreak(state, today) {
    today = today || todayISO();
    var days = {};
    (state.timeEntries || []).forEach(function (e) { if (e.end) days[todayISO(new Date(e.start))] = 1; });
    (state.tasks || []).forEach(function (tk) { if (tk.status === 'done' && tk.doneDate) days[tk.doneDate] = 1; });
    var cur = days[today] ? today : addDays(today, -1), n = 0;
    while (days[cur]) { n++; cur = addDays(cur, -1); }
    return n;
  }

  /* Payment punctuality for one client: invoices fully paid, how many on time vs late, average days late. Score 0-5. */
  function clientPunctuality(state, clientId, today) {
    today = today || todayISO();
    var onTime = 0, late = 0, lateDays = 0, unpaid = 0;
    (state.documents || []).forEach(function (d) {
      if (d.type !== 'invoice' || d.clientId !== clientId || d.status === 'draft') return;
      var t = docTotals(d, today);
      if (t.payable <= 0) return;
      if (t.due > 0) { if (d.dueDate && d.dueDate < today) { unpaid++; late++; lateDays += daysBetween(d.dueDate, today); } return; }
      var last = ''; (d.payments || []).forEach(function (p) { if (p.kind !== 'credit' && p.date > last) last = p.date; });
      if (last && d.dueDate && last > d.dueDate) { late++; lateDays += daysBetween(d.dueDate, last); } else onTime++;
    });
    var total = onTime + late;
    var score = total === 0 ? null : Math.round(5 * (onTime + Math.max(0, late - lateDays / Math.max(1, late) / 15)) / total * 10) / 10;
    return { onTime: onTime, late: late, unpaid: unpaid, avgLate: late ? Math.round(lateDays / late) : 0, score: score };
  }

  /* Client hours report: rows of finished entries per client/project between two dates, with value at the project rate. */
  function hoursReport(state, from, to) {
    var rows = [], byClient = {};
    (state.timeEntries || []).forEach(function (e) {
      if (!e.end) return;
      var d = todayISO(new Date(e.start)); if ((from && d < from) || (to && d > to)) return;
      var p = null; for (var i = 0; i < (state.projects || []).length; i++) if (state.projects[i].id === e.projectId) p = state.projects[i];
      var h = entryHours(e), val = p ? round2(h * (Number(p.rate) || 0)) : 0;
      rows.push({ date: d, projectId: e.projectId, clientId: p ? p.clientId : '', hours: round2(h), desc: e.desc || '', billable: !!e.billable, value: val, currency: p ? p.currency : '' });
      if (p && p.clientId) { var r = byClient[p.clientId] || (byClient[p.clientId] = { clientId: p.clientId, hours: 0, value: {} }); r.hours = round2(r.hours + h); if (val) r.value[p.currency] = round2((r.value[p.currency] || 0) + val); }
    });
    rows.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return { rows: rows, byClient: Object.keys(byClient).map(function (k) { return byClient[k]; }) };
  }

  /* ICS (iCalendar) export of every dated item between two ISO dates. */
  function buildICS(state, from, to, stamp) {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nilowave//Nilo Freelance//EN', 'CALSCALE:GREGORIAN'];
    var dt = function (iso) { return iso.replace(/-/g, ''); };
    var escT = function (s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); };
    function ev(uid, date, summary) {
      lines.push('BEGIN:VEVENT', 'UID:' + uid + '@nilo-freelance', 'DTSTAMP:' + (stamp || dt(todayISO())) + 'T000000Z', 'DTSTART;VALUE=DATE:' + dt(date), 'DTEND;VALUE=DATE:' + dt(addDays(date, 1)), 'SUMMARY:' + escT(summary), 'END:VEVENT');
    }
    var inRange = function (d) { return d && d >= from && d <= to; };
    (state.tasks || []).forEach(function (x) { if (x.status !== 'done' && inRange(x.due)) ev('task-' + x.id, x.due, x.title); });
    (state.projects || []).forEach(function (p) { if (p.status !== 'done' && inRange(p.deadline)) ev('proj-' + p.id, p.deadline, p.name); });
    (state.documents || []).forEach(function (d) {
      if (d.type === 'invoice' && d.status !== 'draft' && effectiveStatus(d) !== 'paid' && inRange(d.dueDate)) ev('inv-' + d.id, d.dueDate, d.number);
      if (d.type === 'invoice' && d.recurring && d.recurring.active && inRange(d.recurring.next)) ev('rec-' + d.id, d.recurring.next, d.number);
    });
    (state.leads || []).forEach(function (l) { if (l.stage !== 'won' && l.stage !== 'lost' && inRange(l.followUp)) ev('lead-' + l.id, l.followUp, l.name); });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  /* FX snapshot frozen on a document at issue: converts doc currency into base at the saved rate, never the live one. */
  function fxSnapshot(settings) { return { date: todayISO(), base: settings.baseCurrency, rates: Object.assign({}, ratesOf(settings)) }; }
  function fxAt(amount, from, snap) {
    if (!snap || !snap.rates) return null;
    return convert(amount, from, snap.base, snap.rates);
  }

  /* Payment QR payload: first saved payment method that has a payment link. */
  function payQr(settings) {
    var ms = (settings.payMethods || []).filter(function (m) { return m.link && String(m.link).trim(); });
    if (ms.length) { var m = ms[0]; return { type: m.type, data: String(m.link).trim() }; }
    /* No payment link saved: encode the InstaPay address itself so a scanner can read it as text. */
    var ip = (settings.payMethods || []).filter(function (m) { return m.type === 'instapay' && m.value && String(m.value).trim(); });
    if (ip.length) return { type: 'instapay', data: String(ip[0].value).trim() };
    return null;
  }

  /* Client portal: encode a read-only snapshot into the share link itself. No server: the link carries the data. */
  /* v8: business identity for a client - the main profile, or the optional second one. */
  function profileOf(state, clientId) {
    var set = state.settings, c = null;
    (state.clients || []).forEach(function (x) { if (x.id === clientId) c = x; });
    var p2 = set.profile2 || {};
    if (c && Number(c.profileId) === 1 && p2.enabled && String(p2.businessName || '').trim()) {
      return { businessName: p2.businessName || '', logo: p2.logo || '', email: p2.email || '', phone: p2.phone || '', address: p2.address || '', website: p2.website || '', taxId: p2.taxId || '', paymentDetails: p2.paymentDetails || '' };
    }
    return { businessName: set.businessName || '', logo: set.logo || '', email: set.email || '', phone: set.phone || '', address: set.address || '', website: set.website || '', taxId: set.taxId || '', paymentDetails: set.paymentDetails || '' };
  }
  /* v8: monthly retainer drawdown for a client - hours used this month across their projects. */
  function retainerStatus(state, clientId, month, now) {
    var c = null;
    (state.clients || []).forEach(function (x) { if (x.id === clientId) c = x; });
    if (!c || !(Number(c.retainerHours) > 0)) return null;
    month = month || todayISO().slice(0, 7);
    var pids = {}; (state.projects || []).forEach(function (p) { if (p.clientId === clientId) pids[p.id] = 1; });
    var used = 0;
    (state.timeEntries || []).forEach(function (e) {
      if (!pids[e.projectId]) return;
      if (todayISO(new Date(e.start)).slice(0, 7) !== month) return;
      used += entryHours(e, now);
    });
    var hours = Number(c.retainerHours);
    var remaining = round2(Math.max(0, hours - used));
    return { hours: hours, used: round2(used), remaining: remaining, pct: Math.min(100, Math.round(used / hours * 100)), low: remaining / hours <= 0.25, fee: Number(c.retainerFee) || 0, currency: c.currency || '' };
  }
  /* v8: proposal price range from its tiers. */
  function proposalTotals(p) {
    var prices = (p.tiers || []).map(function (x) { return Number(x.price) || 0; }).filter(function (x) { return x > 0; });
    if (!prices.length) return { min: 0, max: 0 };
    return { min: Math.min.apply(null, prices), max: Math.max.apply(null, prices) };
  }
  function portalBuild(state, clientId) {
    var set = state.settings, c = null;
    (state.clients || []).forEach(function (x) { if (x.id === clientId) c = x; });
    if (!c) return null;
    var prof = profileOf(state, clientId);
    var docs = (state.documents || []).filter(function (d) { return d.clientId === clientId && d.status !== 'draft'; });
    docs.sort(function (a, b) { return a.issueDate < b.issueDate ? 1 : -1; });
    docs = docs.slice(0, 12).map(function (d) {
      var tt = docTotals(d);
      return { number: d.number, type: d.type, issueDate: d.issueDate, dueDate: d.dueDate, currency: d.currency,
        total: tt.total, paid: tt.paid, due: tt.due, status: d.status };
    });
    var pay = (set.payMethods || []).filter(function (m) { return m.value && String(m.value).trim(); }).map(function (m) {
      return { type: m.type, value: String(m.value).trim(), link: String(m.link || '').trim() };
    });
    return { v: 1, app: 'Nilo Freelance', business: prof.businessName || '', email: prof.email || '', phone: prof.phone || '',
      client: { name: c.name || '', company: c.company || '' }, docs: docs, pay: pay, gen: todayISO(), lang: set.docLang || 'en' };
  }
  function b64urlEncode(str) {
    var b = btoa(unescape(encodeURIComponent(str)));
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    return decodeURIComponent(escape(atob(s)));
  }
  function portalEncode(obj) { return b64urlEncode(JSON.stringify(obj)); }
  function portalDecode(s) { try { var o = JSON.parse(b64urlDecode(String(s || ''))); return o && o.app === 'Nilo Freelance' ? o : null; } catch (e) { return null; } }


  /* External import presets: Wave, FreshBooks, generic spreadsheet. Header rows as exported by each tool. */
  var IMPORT_PRESETS = {
    wave_clients: { name: ['customer name', 'name'], company: ['customer name', 'business name'], email: ['email'], phone: ['phone', 'mobile', 'toll free'], currency: ['currency'], address: ['address line 1', 'address'], taxId: ['account number'] },
    wave_invoices: { date: ['invoice date', 'date'], amount: ['amount due', 'invoice total', 'total'], name: ['customer', 'customer name'], number: ['invoice num', 'invoice number'], currency: ['currency'] },
    fb_clients: { name: ['organization', 'first name'], company: ['organization'], email: ['email'], phone: ['work phone', 'home phone', 'mobile phone'], address: ['street', 'bus street'], currency: ['currency code', 'currency'] },
    fb_expenses: { date: ['date'], amount: ['amount'], category: ['category'], note: ['notes', 'description', 'merchant'], vendor: ['vendor'] },
    fb_time: { date: ['date'], hours: ['hours'], note: ['notes'], project: ['project'], name: ['client'] }
  };
  function presetMap(preset, header) {
    var p = IMPORT_PRESETS[preset]; if (!p) return null;
    var lower = header.map(function (h) { return String(h).trim().toLowerCase(); }), map = {};
    Object.keys(p).forEach(function (f) { p[f].forEach(function (h) { var i = lower.indexOf(h); if (i >= 0 && map[f] === undefined) map[f] = i; }); });
    return map;
  }
  function importWithPreset(preset, rows, defaultCurrency) {
    if (rows.length < 2) return { clients: [], transactions: [], timeEntries: [], invoices: [] };
    var map = presetMap(preset, rows[0]), out = { clients: [], transactions: [], timeEntries: [], invoices: [] };
    if (!map) return out;
    var g = function (r, f) { return map[f] === undefined ? '' : String(r[map[f]] || '').trim(); };
    if (/clients/.test(preset)) {
      rows.slice(1).forEach(function (r) {
        var nm = g(r, 'name') || g(r, 'company'); if (!nm) return;
        var cur = g(r, 'currency').toUpperCase();
        out.clients.push({ id: '', name: nm, company: g(r, 'company') === nm ? '' : g(r, 'company'), email: g(r, 'email'), phone: g(r, 'phone'), address: g(r, 'address'), currency: CURRENCIES.indexOf(cur) >= 0 ? cur : defaultCurrency, taxId: g(r, 'taxId'), notes: '' });
      });
    } else if (preset === 'wave_invoices') {
      rows.slice(1).forEach(function (r) {
        var amt = Number(g(r, 'amount').replace(/[^0-9.\-]/g, '')), date = normDate(g(r, 'date')); if (!amt || !date) return;
        var cur = g(r, 'currency').toUpperCase();
        out.invoices.push({ clientName: g(r, 'name'), number: g(r, 'number'), amount: Math.abs(amt), currency: CURRENCIES.indexOf(cur) >= 0 ? cur : defaultCurrency, date: date });
      });
    } else if (preset === 'fb_time') {
      rows.slice(1).forEach(function (r) {
        var hrs = Number(g(r, 'hours').replace(',', '.')), date = normDate(g(r, 'date')); if (!hrs || !date) return;
        out.timeEntries.push({ clientName: g(r, 'name'), projectName: g(r, 'project'), date: date, hours: hrs, note: g(r, 'note') });
      });
    } else {
      rows.slice(1).forEach(function (r) {
        var raw = g(r, 'amount').replace(/[^0-9.,\-]/g, ''); if (/,\d{1,2}$/.test(raw) && raw.indexOf('.') < 0) raw = raw.replace(',', '.'); raw = raw.replace(/,/g, '');
        var amt = Number(raw), date = normDate(g(r, 'date')); if (!amt || !date) return;
        out.transactions.push({ id: '', kind: 'expense', amount: Math.abs(amt), currency: defaultCurrency, date: date, category: (g(r, 'category') || 'other').toLowerCase(), clientId: '', note: [g(r, 'vendor'), g(r, 'note')].filter(Boolean).join(' · ') });
      });
    }
    return out;
  }

  /* Exchange rates typed or pasted by the user: a JSON object, or one line per
     currency ("EGP 50", "1 USD = 50 EGP"). Nothing here goes to the network. */
  function parseRates(text) {
    var out = {}, t = String(text || '').trim();
    if (!t) return out;
    if (t.charAt(0) === '{') {
      try {
        var j = JSON.parse(t);
        Object.keys(j).forEach(function (k) {
          var v = Number(j[k]);
          if (/^[A-Za-z]{3}$/.test(k) && v > 0) out[k.toUpperCase()] = v;
        });
        return out;
      } catch (e) { return out; }
    }
    t.split(/[\n,;]+/).forEach(function (line) {
      var codes = line.match(/[A-Za-z]{3}/g) || [];
      var num = line.match(/[0-9]+(?:[.,][0-9]+)?/);
      if (!codes.length || !num) return;
      var v = Number(String(num[0]).replace(',', '.'));
      if (!(v > 0)) return;
      var code = (codes.length > 1 ? codes[codes.length - 1] : codes[0]).toUpperCase();
      out[code] = v;
    });
    return out;
  }

  /* PIN lock + encrypted backup (WebCrypto, PBKDF2 + AES-GCM). Works in the browser and in Node >= 19. */
  function u8ToB64(u8) { if (typeof Buffer !== 'undefined') return Buffer.from(u8).toString('base64'); var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function b64ToU8(b) { if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b, 'base64')); var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function subtleCrypto() { var c = (typeof globalThis !== 'undefined' && globalThis.crypto) || (typeof self !== 'undefined' && self.crypto); return c && c.subtle; }
  var PIN_ITER = 120000;
  function deriveBits(pin, saltB64, iter) {
    var sub = subtleCrypto(); if (!sub) return Promise.reject(new Error('no webcrypto'));
    var enc = new TextEncoder();
    return sub.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return sub.deriveBits({ name: 'PBKDF2', salt: b64ToU8(saltB64), iterations: iter || PIN_ITER, hash: 'SHA-256' }, k, 256);
    }).then(function (b) { return new Uint8Array(b); });
  }
  function sha256Hex(u8) {
    return subtleCrypto().digest('SHA-256', u8).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function makeLock(pin) {
    var salt = new Uint8Array(16); (typeof globalThis !== 'undefined' ? globalThis.crypto : self.crypto).getRandomValues(salt);
    var saltB64 = u8ToB64(salt);
    return deriveBits(pin, saltB64, PIN_ITER).then(sha256Hex).then(function (v) { return { salt: saltB64, iter: PIN_ITER, verifier: v }; });
  }
  function checkPin(pin, lock) {
    if (!lock || !lock.salt) return Promise.resolve(false);
    return deriveBits(pin, lock.salt, lock.iter).then(sha256Hex).then(function (v) { return v === lock.verifier; }).catch(function () { return false; });
  }
  function encryptJSON(pin, obj) {
    var salt = new Uint8Array(16), iv = new Uint8Array(12), cr = typeof globalThis !== 'undefined' ? globalThis.crypto : self.crypto;
    cr.getRandomValues(salt); cr.getRandomValues(iv);
    var saltB64 = u8ToB64(salt);
    return deriveBits(pin, saltB64, PIN_ITER).then(function (bits) {
      return subtleCrypto().importKey('raw', bits, { name: 'AES-GCM' }, false, ['encrypt']);
    }).then(function (k) {
      return subtleCrypto().encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj)));
    }).then(function (ct) {
      return { app: 'nilo-freelance', enc: 1, iter: PIN_ITER, salt: saltB64, iv: u8ToB64(iv), data: u8ToB64(new Uint8Array(ct)) };
    });
  }
  function decryptJSON(pin, payload) {
    if (!payload || payload.enc !== 1) return Promise.reject(new Error('not encrypted'));
    return deriveBits(pin, payload.salt, payload.iter).then(function (bits) {
      return subtleCrypto().importKey('raw', bits, { name: 'AES-GCM' }, false, ['decrypt']);
    }).then(function (k) {
      return subtleCrypto().decrypt({ name: 'AES-GCM', iv: b64ToU8(payload.iv) }, k, b64ToU8(payload.data));
    }).then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); });
  }

  /* Digits and money */
  function localizeDigits(str, mode) {
    if (mode !== 'arabic') return str;
    return String(str).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }).replace(/\./g, '٫').replace(/,/g, '٬');
  }
  function ar2en(str) {
    return String(str == null ? '' : str)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); })
      .replace(/[\u066B]/g, '.').replace(/[\u066C\u060C]/g, '');
  }
  var VEIL = false;
  function formatMoney(amount, currency, lang, digits) {
    if (VEIL) return '•••';
    var dec = D.DECIMALS && D.DECIMALS[currency] !== undefined ? D.DECIMALS[currency] : 2;
    var n = dec === 0 ? Math.round(Number(amount) || 0) : round2(amount);
    if (lang === 'ar' || lang === 'ur') {
      var s = n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      var cur = lang === 'ar' && D.AR_SYMBOLS && D.AR_SYMBOLS[currency] ? D.AR_SYMBOLS[currency] : (D.SYMBOLS && D.SYMBOLS[currency]) || currency;
      return localizeDigits(s, digits) + ' ' + cur;
    }
    if (lang === 'en' || !lang) {
      var s2 = n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }), sym = D.SYMBOLS && D.SYMBOLS[currency];
      return (sym ? sym : currency + ' ') + s2;
    }
    try {
      return new Intl.NumberFormat((D.LOCALES[lang] || 'en-US') + '-u-nu-latn', { style: 'currency', currency: currency, minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
    } catch (e) { return currency + ' ' + n.toFixed(dec); }
  }
  function formatHours(h) { var total = Math.round(h * 60); return Math.floor(total / 60) + ':' + pad(total % 60); }

  function validateState(s) {
    return !!(s && typeof s === 'object' && s.settings && Array.isArray(s.clients) && Array.isArray(s.projects) && Array.isArray(s.documents) && Array.isArray(s.transactions) && Array.isArray(s.timeEntries));
  }

  var api = {
    CURRENCIES: CURRENCIES, round2: round2, uid: uid, todayISO: todayISO, addDays: addDays, addMonths: addMonths, advanceDate: advanceDate, daysBetween: daysBetween,
    ratesOf: ratesOf, convert: convert, docTotals: docTotals, effectiveStatus: effectiveStatus, nextNumber: nextNumber, entryHours: entryHours,
    generateRecurring: generateRecurring, generateRecurringExpenses: generateRecurringExpenses, monthlyReport: monthlyReport, yearSeries: yearSeries, quarterSummary: quarterSummary, taxEstimate: taxEstimate,
    clientProfit: clientProfit, forecast: forecast, rateCalc: rateCalc, projectPrice: projectPrice, mileageAmount: mileageAmount, calendarEvents: calendarEvents,
    toCSV: toCSV, parseCSV: parseCSV, importClients: importClients, importTransactions: importTransactions, buildXlsx: buildXlsx, crc32: crc32,
    fillTemplate: fillTemplate, localizeDigits: localizeDigits, ar2en: ar2en, formatMoney: formatMoney, setVeil: function (v) { VEIL = !!v; }, isVeil: function () { return VEIL; }, formatHours: formatHours, validateState: validateState,
    txFee: txFee, txNet: txNet, profitDetail: profitDetail, budgetStatus: budgetStatus, workStreak: workStreak, clientPunctuality: clientPunctuality,
    hoursReport: hoursReport, buildICS: buildICS, fxSnapshot: fxSnapshot, fxAt: fxAt, payQr: payQr, portalBuild: portalBuild, portalEncode: portalEncode, portalDecode: portalDecode,
    importWithPreset: importWithPreset, parseRates: parseRates, makeLock: makeLock, checkPin: checkPin, encryptJSON: encryptJSON, decryptJSON: decryptJSON,
    profileOf: profileOf, retainerStatus: retainerStatus, proposalTotals: proposalTotals
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NiloCore = api;
})(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this));
