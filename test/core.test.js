const assert = require('assert');
const C = (require('../js/data.js'), require('../js/core.js'));
let n = 0; function t(name, fn) { fn(); n++; console.log('ok', name); }

t('totals with percent discount and tax', () => {
  const r = C.docTotals({ items: [{ qty: 2, price: 500 }, { qty: 1, price: 250.5 }], discountType: 'percent', discountValue: 10, taxRate: 14, payments: [{ amount: 100 }] });
  assert.strictEqual(r.subtotal, 1250.5);
  assert.strictEqual(r.discount, 125.05);
  assert.strictEqual(r.taxable, 1125.45);
  assert.strictEqual(r.tax, 157.56);
  assert.strictEqual(r.total, 1283.01);
  assert.strictEqual(r.due, 1183.01);
});
t('fixed discount capped', () => {
  const r = C.docTotals({ items: [{ qty: 1, price: 100 }], discountType: 'fixed', discountValue: 500, taxRate: 0 });
  assert.strictEqual(r.total, 0);
});
t('rounding of 0.1+0.2 style values', () => {
  const r = C.docTotals({ items: [{ qty: 3, price: 0.1 }, { qty: 1, price: 0.2 }] });
  assert.strictEqual(r.subtotal, 0.5);
});
t('convert', () => {
  assert.strictEqual(C.convert(10, 'USD', 'EGP', 50), 500);
  assert.strictEqual(C.convert(500, 'EGP', 'USD', 50), 10);
  assert.strictEqual(C.convert(7, 'EGP', 'EGP', 50), 7);
});
t('numbering', () => {
  const docs = [{ type: 'invoice', number: 'INV-2026-007' }, { type: 'quote', number: 'QT-2026-009' }];
  assert.strictEqual(C.nextNumber(docs, 'invoice', 'INV', 2026), 'INV-2026-008');
  assert.strictEqual(C.nextNumber(docs, 'invoice', 'INV', 2027), 'INV-2027-001');
});
t('status', () => {
  const inv = { type: 'invoice', status: 'sent', dueDate: '2026-01-10', items: [{ qty: 1, price: 100 }], payments: [] };
  assert.strictEqual(C.effectiveStatus(inv, '2026-01-11'), 'overdue');
  assert.strictEqual(C.effectiveStatus(inv, '2026-01-09'), 'sent');
  inv.payments = [{ amount: 40 }];
  assert.strictEqual(C.effectiveStatus(inv, '2026-01-09'), 'partial');
  inv.payments = [{ amount: 100 }];
  assert.strictEqual(C.effectiveStatus(inv, '2026-02-09'), 'paid');
});
t('monthly report', () => {
  const state = {
    settings: { baseCurrency: 'EGP', usdRate: 50 },
    transactions: [
      { kind: 'income', amount: 100, currency: 'USD', date: '2026-03-05', clientId: 'a' },
      { kind: 'income', amount: 2000, currency: 'EGP', date: '2026-03-20', clientId: 'b' },
      { kind: 'expense', amount: 300, currency: 'EGP', date: '2026-03-21', category: 'software' },
      { kind: 'expense', amount: 10, currency: 'USD', date: '2026-04-01', category: 'software' }
    ],
    timeEntries: [{ start: new Date(2026, 2, 3, 9).getTime(), end: new Date(2026, 2, 3, 12, 30).getTime(), billable: true, projectId: 'p' }],
    projects: [], clients: []
  };
  const r = C.monthlyReport(state, '2026-03');
  assert.strictEqual(r.incomeBase, 7000);
  assert.strictEqual(r.expenseBase, 300);
  assert.strictEqual(r.net, 6700);
  assert.strictEqual(r.income.USD, 100);
  assert.strictEqual(r.totalHours, 3.5);
  assert.strictEqual(C.yearSeries(state, 2026)[3].expense, 500);
});
t('csv escaping', () => {
  assert.strictEqual(C.toCSV([['a', 'b,c', 'd"e']]), '\uFEFFa,"b,c","d""e"');
});
t('money formatting', () => {
  assert.strictEqual(C.formatMoney(1234.5, 'EGP', 'en'), 'EGP 1,234.50');
  assert.strictEqual(C.formatMoney(1234.5, 'EGP', 'ar', 'arabic'), '١٬٢٣٤٫٥٠ ج.م');
  assert.strictEqual(C.formatHours(3.5), '3:30');
});

t('withholding and payable', () => {
  const r = C.docTotals({ type: 'invoice', items: [{ qty: 1, price: 1000 }], discountType: 'percent', discountValue: 0, taxRate: 14, withholdingRate: 5, payments: [], status: 'sent', dueDate: '2099-01-01' });
  assert.strictEqual(r.total, 1140); assert.strictEqual(r.withholding, 50); assert.strictEqual(r.payable, 1090);
});
t('late fee only after due date and when unpaid', () => {
  const d = { type: 'invoice', items: [{ qty: 1, price: 1000 }], discountType: 'percent', discountValue: 0, taxRate: 0, lateFeeType: 'percent', lateFeeValue: 5, dueDate: '2026-01-10', status: 'sent', payments: [] };
  assert.strictEqual(C.docTotals(d, '2026-01-09').lateFee, 0);
  assert.strictEqual(C.docTotals(d, '2026-01-20').lateFee, 50);
  assert.strictEqual(C.docTotals(Object.assign({}, d, { payments: [{ amount: 1000, date: '2026-01-05' }] }), '2026-01-20').lateFee, 0);
});
t('currency conversion goes through USD', () => {
  const rates = { USD: 1, EUR: 0.9, EGP: 50 };
  assert.strictEqual(Math.round(C.convert(90, 'EUR', 'USD', rates)), 100);
  assert.strictEqual(Math.round(C.convert(90, 'EUR', 'EGP', rates)), 5000);
  assert.strictEqual(C.convert(10, 'EGP', 'EGP', rates), 10);
});
t('rate calculator and project price', () => {
  const r = C.rateCalc({ target: 20000, expenses: 3000, taxPct: 15, hoursPerWeek: 30, weeksOff: 5, nonBillablePct: 25 });
  assert(Math.abs(r.hourly - 307.05) < 0.1, String(r.hourly));
  assert.strictEqual(C.projectPrice({ hours: 20, rate: 100, bufferPct: 15, fixedCosts: 50 }).total, 2350);
  assert.strictEqual(C.mileageAmount(120, 4.5), 540);
});
t('recurring invoices are generated once per period', () => {
  const st = { documents: [{ id: 'a', type: 'invoice', number: 'INV-2026-001', items: [{ qty: 1, price: 100 }], payments: [], status: 'sent', issueDate: '2026-01-01', dueDate: '2026-01-15', recurring: { active: true, every: 'month', next: '2026-02-01' } }], settings: { invoicePrefix: 'INV', defaultDueDays: 14 } };
  const made = C.generateRecurring(st, '2026-03-05');
  assert.strictEqual(made.length, 2, 'Feb and Mar');
  assert.strictEqual(C.generateRecurring(st, '2026-03-05').length, 0);
});
t('CSV parsing handles quotes, BOM and semicolons', () => {
  const rows = C.parseCSV('\uFEFFname;email\n"Smith; Jo";jo@x.com\n');
  assert.deepStrictEqual(rows[1], ['Smith; Jo', 'jo@x.com']);
  const cl = C.importClients(C.parseCSV('Name,Email,Currency\nAnna,a@x.com,EUR\n'));
  assert.strictEqual(cl.length, 1); assert.strictEqual(cl[0].name, 'Anna');
});
t('xlsx opens in ExcelJS with the right cells', () => {
  const u8 = C.buildXlsx([{ name: 'Summary', rows: [['Label', 'Value'], ['Total', 12.5], ['Arabic', 'مرحبا']] }, { name: 'Empty', rows: [] }]);
  assert.strictEqual(Buffer.from(u8).slice(0, 2).toString(), 'PK');
  require('fs').writeFileSync('/tmp/core-test.xlsx', Buffer.from(u8));
  let ExcelJS; try { ExcelJS = require('exceljs'); } catch (e) { console.log('skip exceljs read (not installed)'); return; }
  const wb = new ExcelJS.Workbook();
  wb.xlsx.readFile('/tmp/core-test.xlsx').then(() => {
    const ws = wb.getWorksheet('Summary');
    assert.strictEqual(ws.getCell('B2').value, 12.5); assert.strictEqual(ws.getCell('B3').value, 'مرحبا'); console.log('ok xlsx read by exceljs');
  }).catch(e => { console.error('FAIL exceljs', e.message); process.exit(1); });
});
t('proposalTotals price range', () => {
  assert.deepStrictEqual(C.proposalTotals({ tiers: [{ price: 500 }, { price: 1200 }, { price: 3000 }] }), { min: 500, max: 3000 });
  assert.deepStrictEqual(C.proposalTotals({ tiers: [] }), { min: 0, max: 0 });
  assert.deepStrictEqual(C.proposalTotals({ tiers: [{ price: 0 }] }), { min: 0, max: 0 });
});
t('profileOf falls back and switches to profile2', () => {
  const state = { settings: { businessName: 'Main Co', email: 'm@x.com', profile2: { enabled: true, businessName: 'Second Co', logo: 'L2', email: 's@x.com' } }, clients: [{ id: 'c1', profileId: 1 }, { id: 'c2' }] };
  assert.strictEqual(C.profileOf(state, 'c1').businessName, 'Second Co');
  assert.strictEqual(C.profileOf(state, 'c1').logo, 'L2');
  assert.strictEqual(C.profileOf(state, 'c2').businessName, 'Main Co');
  state.settings.profile2.enabled = false;
  assert.strictEqual(C.profileOf(state, 'c1').businessName, 'Main Co');
});
t('retainerStatus draws down hours this month', () => {
  const month = C.todayISO().slice(0, 7);
  const state = { settings: {}, clients: [{ id: 'c1', retainerHours: 10, retainerFee: 1000 }],
    projects: [{ id: 'p1', clientId: 'c1' }],
    timeEntries: [{ projectId: 'p1', start: Date.parse(month + '-05T10:00:00'), end: Date.parse(month + '-05T13:00:00') },
                  { projectId: 'p1', start: Date.parse('2020-01-05T10:00:00'), end: Date.parse('2020-01-05T15:00:00') }] };
  const r = C.retainerStatus(state, 'c1');
  assert.strictEqual(r.hours, 10); assert.strictEqual(r.used, 3); assert.strictEqual(r.remaining, 7); assert.strictEqual(r.low, false);
  state.clients[0].retainerHours = 4;
  const r2 = C.retainerStatus(state, 'c1');
  assert.strictEqual(r2.remaining, 1); assert.strictEqual(r2.low, true);
  assert.strictEqual(C.retainerStatus(state, 'nobody'), null);
  assert.strictEqual(C.retainerStatus({ settings: {}, clients: [{ id: 'c3' }], projects: [], timeEntries: [] }, 'c3'), null);
});
console.log(n + ' tests passed');
