/* v10 e2e: subscriptions hub (create, renew, dashboard due card, WA remind), income source +
   deductible fields in tx form, reports source comparison + deductible card, recurring-draft
   dashboard alert, install banner suppressed on shared client pages, 12 languages clean. */
const puppeteer = require('puppeteer-core');
const path = require('path');
let passed = 0;
function ok(m) { passed++; console.log('ok ' + m); }
function assert(c, m) { if (!c) { console.error('FAIL: ' + m); process.exit(1); } }
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'], headless: 'new' });
  const base = process.env.NF_BASE || ('file://' + path.resolve(__dirname, '..', 'index.html'));
  const errors = [];
  async function open(q) {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.setViewport({ width: 390, height: 844 });
    await p.goto(base + q, { waitUntil: 'networkidle0' }); await wait(450);
    return p;
  }

  // 1. All 12 languages load clean
  for (const l of ['ar', 'en', 'fr', 'es', 'de', 'tr', 'hi', 'ur', 'pt', 'it', 'ru', 'zh']) {
    const pl = await open('?sample=' + l + '#/dashboard');
    const h1 = await pl.evaluate(() => (document.querySelector('h1') || {}).textContent || '');
    assert(h1.trim().length > 0, 'lang ' + l + ' empty');
    await pl.close();
  }
  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('12 languages load clean');

  // 2. Subscriptions: empty state, create, renew, dashboard due card
  let p = await open('?sample=en#/subs');
  assert(await p.evaluate(() => document.body.textContent.includes('No subscriptions yet')), 'subs empty state'); ok('subs empty state');
  await p.click('[data-act="v10-sub-new"]'); await wait(300);
  await p.evaluate(() => {
    document.querySelector('[name=name]').value = 'Hosting renewal';
    document.querySelector('[name=amount]').value = '1200';
    const n = document.querySelector('[name=next]'); n.value = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
    document.querySelector('[name=active]').checked = true;
    document.querySelector('.sheet [type=submit], .sheet .btn.primary').click();
  }); await wait(400);
  assert(await p.evaluate(() => document.body.textContent.includes('Hosting renewal')), 'sub saved'); ok('sub created');
  const before = await p.evaluate(() => NiloStore.state.subs[0].next);
  await p.click('[data-act="v10-sub-renew"]'); await wait(300);
  const after = await p.evaluate(() => NiloStore.state.subs[0].next);
  assert(after > before, 'renew advanced next'); ok('sub renew advances next date');
  await p.evaluate(() => { NiloStore.state.subs[0].next = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10); NiloStore.save(); location.hash = '#/dashboard'; }); await wait(500);
  assert(await p.evaluate(() => document.body.textContent.includes('Renewals due soon')), 'dashboard due card'); ok('dashboard renewals card');
  await p.close();

  // 3. Recurring drafts dashboard alert
  p = await open('?sample=en#/dashboard');
  await p.evaluate(() => {
    NiloStore.state.documents.push({ id: 'rtest1', type: 'invoice', status: 'draft', fromRecurring: true, number: 'R-1', clientId: NiloStore.state.clients[0].id, currency: 'EGP', items: [{ desc: 'x', qty: 1, price: 100 }], issueDate: '2026-12-01', dueDate: '2026-12-15', payments: [] });
    NiloStore.save(); NiloUI.render();
  }); await wait(400);
  assert(await p.evaluate(() => document.body.textContent.includes('waiting to be sent')), 'recurring drafts card'); ok('recurring drafts alert');
  await p.close();

  // 4. tx form: source select on income, deductible on expense
  p = await open('?sample=en#/money');
  await p.click('[data-act="new-tx"][data-kind="income"]'); await wait(300);
  assert(await p.evaluate(() => !!document.querySelector('select[name=source]')), 'income source select'); ok('income source field');
  await p.evaluate(() => document.querySelector('.sheet .btn.ghost, .sheet [data-act="m-close"], .sheet .x') && (document.querySelector('.sheet').style.display = 'none'));
  await p.evaluate(() => { document.getElementById('modal').classList.remove('open'); }); await wait(200);
  await p.click('[data-act="new-tx"][data-kind="expense"]'); await wait(300);
  assert(await p.evaluate(() => !!document.querySelector('input[name=deductible]')), 'deductible checkbox'); ok('expense deductible flag');
  await p.close();

  // 5. Reports: source comparison + deductible card
  p = await open('?sample=en#/reports');
  await p.evaluate(() => {
    const s = NiloStore.state, y = new Date().getFullYear();
    s.transactions.push({ id: 't1', kind: 'income', amount: 1000, currency: s.settings.baseCurrency, date: y + '-06-01', source: 'upwork', note: '', feePct: 0, feeFixed: 0 });
    s.transactions.push({ id: 't2', kind: 'income', amount: 3000, currency: s.settings.baseCurrency, date: y + '-06-02', source: 'direct', note: '', feePct: 0, feeFixed: 0 });
    s.transactions.push({ id: 't3', kind: 'expense', amount: 500, currency: s.settings.baseCurrency, date: y + '-06-03', deductible: true, category: 'software', note: '' });
    NiloStore.save(); NiloUI.render();
  }); await wait(500);
  const txt = await p.evaluate(() => document.body.textContent);
  assert(txt.includes('Income by source'), 'source card'); ok('reports income-by-source card');
  assert(txt.includes('Tax-deductible expenses'), 'deductible card'); ok('reports deductible card');
  await p.close();

  // 6. Install banner: shows in app, suppressed on shared client pages
  p = await open('?sample=en#/dashboard');
  await p.evaluate(() => window.dispatchEvent(new Event('beforeinstallprompt'))); await wait(300);
  assert(await p.evaluate(() => !!document.getElementById('install-banner')), 'banner in app'); ok('install banner still works in app');
  await p.close();
  for (const hash of ['#/pview/abc', '#/brief/xyz', '#/portal/qrs']) {
    p = await open('?sample=en' + hash);
    await p.evaluate(() => window.dispatchEvent(new Event('beforeinstallprompt'))); await wait(400);
    assert(!(await p.evaluate(() => !!document.getElementById('install-banner'))), 'banner suppressed on ' + hash);
    await p.close();
  }
  ok('install banner suppressed on shared client pages');

  assert(errors.length === 0, 'late page errors: ' + errors.join(' | '));
  console.log('PASS ' + passed + ' checks');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
