/* End-to-end test: drives the real UI in headless Chrome. Run: npm i puppeteer-core && node test/e2e.js */
const puppeteer = require('puppeteer-core');
const path = require('path');
const assert = require('assert');
const exe = process.env.CHROME || '/usr/bin/google-chrome';
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--allow-file-access-from-files'], headless: 'new' });
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('dialog', d => d.accept());
  await p.setViewport({ width: 1100, height: 900 });
  await p.goto(url + '#/dashboard', { waitUntil: 'networkidle0' });
  const click = async sel => { await p.click(sel); await wait(120); };
  const state = () => p.evaluate(() => JSON.parse(JSON.stringify(NiloStore.state)));
  const setVal = async (sel, v) => { await p.$eval(sel, (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v); };
  let n = 0; const ok = m => { n++; console.log('ok', m); };

  // empty state shows welcome
  assert((await p.content()).includes('welcome')); ok('empty state welcome card');

  // client
  await p.evaluate(() => { location.hash = '#/clients'; }); await wait(150);
  await click('[data-act=new-client]');
  await setVal('.sheet [name=name]', 'Test Client'); await setVal('.sheet [name=currency]', 'USD');
  await click('.sheet button[type=submit]');
  let s = await state(); assert.strictEqual(s.clients.length, 1); assert.strictEqual(s.clients[0].currency, 'USD'); ok('client created');

  // project
  await p.evaluate(() => { location.hash = '#/projects'; }); await wait(150);
  await click('[data-act=new-project]');
  await setVal('.sheet [name=name]', 'Site build'); await setVal('.sheet [name=rate]', '40'); await setVal('.sheet [name=currency]', 'USD');
  await click('.sheet button[type=submit]');
  s = await state(); assert.strictEqual(s.projects.length, 1); ok('project created');

  // manual time entry 2h30
  await p.evaluate(() => { location.hash = '#/time'; }); await wait(150);
  await click('[data-act=manual-time]');
  await setVal('.sheet [name=hh]', '2'); await setVal('.sheet [name=mm]', '30');
  await click('.sheet button[type=submit]');
  s = await state(); assert.strictEqual(s.timeEntries.length, 1); assert.strictEqual(Math.round((s.timeEntries[0].end - s.timeEntries[0].start) / 60000), 150); ok('manual time entry 2:30');

  // timer start/stop persists as running entry
  await click('[data-act=start-timer]');
  s = await state(); assert(s.timeEntries.some(e => !e.end)); ok('timer started');
  await p.reload({ waitUntil: 'networkidle0' }); await wait(600);
  s = await state(); assert(s.timeEntries.some(e => !e.end), 'running timer survives reload'); ok('running timer survives reload (data persisted in IndexedDB)');
  await click('[data-act=stop-timer]');
  s = await state(); assert(s.timeEntries.every(e => e.end)); ok('timer stopped');

  // invoice from unbilled hours
  await p.evaluate(() => { location.hash = '#/doc/new-invoice'; }); await wait(200);
  await setVal('[data-d=clientId]', s.clients[0].id); await wait(200);
  await setVal('[data-d=projectId]', s.projects[0].id); await wait(200);
  assert((await p.content()).includes('data-act="add-unbilled"')); await click('[data-act=add-unbilled]');
  await setVal('[data-d=taxRate]', '14');
  await click('[data-act=doc-save]'); await wait(300);
  s = await state(); const inv = s.documents[0];
  assert.strictEqual(inv.type, 'invoice'); assert.strictEqual(inv.currency, 'USD');
  assert.strictEqual(inv.items[0].qty, 2.5); assert.strictEqual(inv.items[0].price, 40);
  assert(s.timeEntries.filter(e => e.billable)[0].billed); ok('invoice created from unbilled hours (2.5h x $40), hours marked billed');
  const tot = await p.evaluate(id => NiloCore.docTotals(NiloStore.find('documents', id)), inv.id);
  assert.strictEqual(tot.total, 114); ok('total with 14% tax = 114.00');

  // payment creates income
  await click('[data-act=add-payment]');
  await setVal('.sheet [name=amount]', '50'); await click('.sheet button[type=submit]'); await wait(200);
  s = await state(); assert.strictEqual(s.documents[0].payments.length, 1); assert.strictEqual(s.transactions.filter(t => t.kind === 'income' && t.amount === 50).length, 1);
  ok('partial payment recorded and income entry created');
  assert.strictEqual(await p.evaluate(id => NiloCore.effectiveStatus(NiloStore.find('documents', id)), inv.id), 'partial'); ok('status partial');

  // print view renders and Arabic doc shapes
  await p.evaluate(id => { NiloStore.find('documents', id).lang = 'ar'; location.hash = '#/print/doc/' + id; }, inv.id); await wait(300);
  assert((await p.content()).includes('p-tbl')); ok('print view renders');

  // expense
  await p.evaluate(() => { location.hash = '#/money'; }); await wait(150);
  await click('[data-act=new-tx][data-kind=expense]');
  await setVal('.sheet [name=amount]', '300'); await setVal('.sheet [name=currency]', 'EGP'); await setVal('.sheet [name=category]', 'software');
  await click('.sheet button[type=submit]'); s = await state(); assert.strictEqual(s.transactions.filter(t => t.kind === 'expense').length, 1); ok('expense added');

  // report
  const rep = await p.evaluate(() => NiloCore.monthlyReport(NiloStore.state, NiloCore.todayISO().slice(0, 7)));
  assert.strictEqual(rep.income.USD, 50); assert.strictEqual(rep.expense.EGP, 300); assert.strictEqual(rep.incomeBase, 2500); assert.strictEqual(rep.net, 2200); ok('monthly report math (50 USD @50 = 2500 EGP, net 2200)');

  // language switch flips direction
  await p.evaluate(() => { location.hash = '#/settings'; }); await wait(150);
  await setVal('#settings-form [name=lang]', 'en'); await p.$eval('#settings-form', f => f.requestSubmit()); await wait(200);
  assert.strictEqual(await p.evaluate(() => document.documentElement.dir), 'ltr'); ok('English switches to LTR');

  // backup/restore round trip
  const snap = await state();
  await p.evaluate(() => { const e = NiloStore.emptyState(); NiloStore.replace(e); }); 
  await p.evaluate(s => { NiloStore.replace(s); }, snap); s = await state(); assert.strictEqual(s.documents.length, 1); ok('restore round trip');

  // reload persists
  await p.reload({ waitUntil: 'networkidle0' }); await wait(500);
  s = await state(); assert.strictEqual(s.documents.length, 1); assert.strictEqual(s.clients.length, 1); ok('data persists across reload');

  assert.deepStrictEqual(errors, []); ok('no page errors');
  console.log(n + ' e2e checks passed');
  await b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
