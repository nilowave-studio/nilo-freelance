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
console.log(n + ' tests passed');
