/* v3 end-to-end: lock, QR invoices, receipts, hours, messages, forms, pricing, client profile,
   budget/goal/streak cards, real profit, accountant print, themes, ICS, import presets, RTL x8, mobile. */
const puppeteer = require('puppeteer-core');
const path = require('path');
const assert = require('assert');
const exe = process.env.CHROME || '/usr/bin/google-chrome';
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--allow-file-access-from-files'], headless: 'new' });
  const base = 'file://' + path.resolve(__dirname, '../index.html');
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('dialog', d => d.accept());
  await p.setViewport({ width: 390, height: 844, isMobile: true });
  const go = async h => { await p.evaluate(x => { location.hash = x; }, h); await wait(400); };
  const shot = f => p.screenshot({ path: '/tmp/shots/' + f });
  const state = () => p.evaluate(() => JSON.parse(JSON.stringify(NiloStore.state)));
  let n = 0; const ok = m => { n++; console.log('ok', m); };

  // seed sample data, then reload without the sample param so edits persist
  await p.goto(base + '?sample=en#/dashboard', { waitUntil: 'networkidle0' });
  await p.goto(base + '#/dashboard', { waitUntil: 'networkidle0' });
  await wait(300);

  // --- dashboard v3 cards: budget, yearly goal, streak ---
  let html = await p.content();
  assert(html.includes('Yearly goal') && html.includes('Monthly budget') && html.includes('streak') || html.includes('Work streak')); ok('dashboard: budget + yearly goal + streak cards');
  await shot('v3-dashboard-cards-390.png');

  // --- client profile with rating ---
  await go('#/client/c1');
  html = await p.content();
  assert(html.includes('Client rating') && html.includes('Pays on time') && html.includes('class="stars"')); ok('client profile: rating + punctuality + stars');
  assert(html.includes('Real profit')); ok('client profile: real profit card');
  await shot('v3-client-profile-390.png');

  // --- hours report ---
  await go('#/hours');
  html = await p.content();
  assert(html.includes('Hours report') && html.includes('<td')); ok('hours report view with rows');
  await go('#/print/hours/x');
  html = await p.content();
  assert(html.includes('Hours report') && html.includes('paper')); ok('hours report print view');

  // --- message library ---
  await go('#/messages');
  await wait(150);
  let msg = await p.$eval('#v3-msg', el => el.value);
  assert(msg.length > 40); ok('canned message library renders a message');
  await shot('v3-messages-390.png');

  // --- forms library + print ---
  await go('#/formlib');
  html = await p.content();
  assert(html.includes('form-prev') || html.includes('Quotation')); ok('forms library preview');
  await go('#/print/form/x');
  html = await p.content();
  assert(html.includes('paper')); ok('form print view');

  // --- pricing tool + print ---
  await go('#/pricing');
  await p.$eval('[data-v3price="basic"][data-k="price"]', el => { el.value = '5000'; el.dispatchEvent(new Event('change', { bubbles: true })); });
  await wait(200);
  await p.$eval('[data-v3price="standard"][data-k="price"]', el => { el.value = '9000'; el.dispatchEvent(new Event('change', { bubbles: true })); });
  await wait(200);
  await p.$eval('[data-v3price="premium"][data-k="price"]', el => { el.value = '15000'; el.dispatchEvent(new Event('change', { bubbles: true })); });
  await wait(200);
  html = await p.content();
  assert(/5,000|5٠٠٠|5000/.test(html) && html.includes('tier-card')); ok('pricing tool tiers render');
  await shot('v3-pricing-390.png');
  await go('#/print/pricing/x');
  assert((await p.content()).includes('p-tier')); ok('pricing print view');

  // --- invoice print: QR code + pay link (sample has paypal.me link) ---
  const invId = await p.evaluate(() => { const d = NiloStore.state.documents.find(x => x.type === 'invoice'); return d ? d.id : ''; });
  assert(invId); 
  await go('#/print/doc/' + invId);
  html = await p.content();
  assert(html.includes('p-qr') && html.includes('<svg')); ok('printed invoice shows payment QR');
  assert(html.includes('Scan to pay')); ok('scan-to-pay label');
  await shot('v3-invoice-qr-390.png');

  // --- FX frozen at issue: make a USD invoice, snapshot, print ---
  await go('#/doc/new-invoice');
  await p.$eval('[data-d=clientId]', el => { el.value = 'c2'; el.dispatchEvent(new Event('change', { bubbles: true })); });
  await wait(250);
  await p.$eval('[data-d=currency]', el => { el.value = 'USD'; el.dispatchEvent(new Event('change', { bubbles: true })); });
  await wait(250);
  await p.$eval('.item .i-desc', el => { el.value = 'Consulting'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.$eval('.item [data-k=price]', el => { el.value = '100'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  const fx = await p.evaluate(() => NiloUI.getDraft().fx);
  assert(fx && fx.base === 'EGP' && fx.rates && fx.rates.USD === 1); ok('FX snapshot frozen on draft at issue');
  await p.click('[data-act=doc-save]'); await wait(300);
  const newInv = await p.evaluate(() => { const ds = NiloStore.state.documents; return ds[ds.length - 1].id; });
  await go('#/print/doc/' + newInv);
  html = await p.content();
  assert(html.includes('p-fx') && html.includes('Rate at issue')); ok('printed invoice shows frozen FX rate line');

  // --- receipt print ---
  const txId = await p.evaluate(() => { const x = NiloStore.state.transactions.find(t => t.kind === 'income'); return x.id; });
  await go('#/print/receipt/' + txId);
  html = await p.content();
  if (!html.includes('Payment receipt')) { console.log('DEBUG receipt page hash:', await p.evaluate(() => location.hash)); console.log('DEBUG txId:', txId); console.log('DEBUG snippet:', html.slice(html.indexOf('print-stage'), html.indexOf('print-stage') + 300)); }
  assert(html.includes('Payment receipt') && html.includes('Amount received')); ok('payment receipt print view');
  await shot('v3-receipt-390.png');

  // --- reports: real profit card + accountant print ---
  await go('#/reports');
  html = await p.content();
  assert(html.includes('Real profit') && html.includes('Fees')); ok('reports: real profit table');
  assert(html.includes('Accountant report')); ok('reports: accountant card');
  const yr = new Date().getFullYear();
  await go('#/print/accountant/' + yr);
  html = await p.content();
  assert(html.includes('Total fees') && html.includes('Q1')); ok('accountant annual print: quarters + fees + profit');
  await shot('v3-accountant-390.png');

  // --- themes: all 6 apply ---
  for (const th of ['dark', 'light', 'sand', 'ocean', 'emerald', 'rose']) {
    await p.evaluate(v => { NiloStore.state.settings.theme = v; NiloStore.save(); location.hash = '#/dashboard'; NiloUI.render(); }, th);
    await wait(250);
    const dt = await p.evaluate(() => document.documentElement.getAttribute('data-theme'));
    assert.strictEqual(dt, th); 
    await shot('v3-theme-' + th + '-390.png');
  }
  ok('all 6 themes apply at 390px');

  // --- ICS export string ---
  const ics = await p.evaluate(() => NiloCore.buildICS(NiloStore.state, NiloCore.addMonths(NiloCore.todayISO(), -3), NiloCore.addMonths(NiloCore.todayISO(), 12)));
  assert(ics.startsWith('BEGIN:VCALENDAR') && ics.includes('END:VCALENDAR') && ics.includes('BEGIN:VEVENT')); ok('ICS export builds valid calendar with events');

  // --- import presets ---
  const imp = await p.evaluate(() => {
    const csv = 'Customer Name,Email,Currency\nWave Co,wave@example.com,USD\n';
    const rows = NiloCore.parseCSV(csv);
    return NiloCore.importWithPreset('wave_clients', rows, 'EGP');
  });
  assert.strictEqual(imp.clients.length, 1); assert.strictEqual(imp.clients[0].name, 'Wave Co'); ok('Wave client import preset maps columns');

  // --- PIN lock + encrypted backup round trip ---
  const encOk = await p.evaluate(async () => {
    const pin = '4321';
    const lock = await NiloCore.makeLock(pin);
    const payload = await NiloCore.encryptJSON(pin, NiloStore.state);
    const back = await NiloCore.decryptJSON(pin, payload);
    const bad = await NiloCore.checkPin('0000', lock);
    return NiloCore.validateState(back) && bad === false;
  });
  assert(encOk); ok('PIN lock crypto: encrypt/decrypt round trip, wrong PIN rejected');
  await p.evaluate(async () => { NiloStore.state.settings.lock = await NiloCore.makeLock('1234'); NiloStore.save(); location.reload(); });
  await wait(600);
  assert(await p.$('#lock-ov')); ok('lock overlay blocks the app after reload');
  await shot('v3-lock-390.png');
  await p.type('#lock-pin', '0000'); await p.click('#lock-go'); await wait(300);
  assert(await p.$('#lock-ov')); ok('wrong PIN stays locked');
  await p.$eval('#lock-pin', el => { el.value = ''; });
  await p.type('#lock-pin', '1234'); await p.click('#lock-go'); await wait(400);
  assert(!(await p.$('#lock-ov'))); ok('correct PIN unlocks');
  await p.evaluate(() => { NiloStore.state.settings.lock = null; NiloStore.save(); });

  // --- settings v3 card ---
  await go('#/settings');
  html = await p.content();
  assert(html.includes('v3-settings') && html.includes('Encrypted backup') && html.includes('Import from') && html.includes('Logo size')); ok('settings: v3 card (lock, backup, notifications, budget, profession, imports, themes)');
  await shot('v3-settings-390.png');

  // --- notifications toggle present ---
  assert((await p.content()).includes('data-act="v3-notify"')); ok('notifications toggle present (local reminders)');

  // --- RTL + all 8 languages, mobile overflow ---
  for (const lang of ['ar', 'en', 'fr', 'es', 'de', 'tr', 'hi', 'ur']) {
    await p.evaluate(l => { NiloStore.state.settings.lang = l; NiloStore.save(); location.hash = '#/dashboard'; NiloUI.render(); }, lang);
    await wait(250);
    const dir = await p.evaluate(() => document.documentElement.dir);
    const rtl = await p.evaluate(l => NiloI18n.isRTL(l), lang);
    assert.strictEqual(dir, rtl ? 'rtl' : 'ltr', lang + ' dir');
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert(ov <= 4, lang + ' overflow ' + ov);
  }
  ok('all 8 languages: correct RTL/LTR, no horizontal overflow at 390px');
  for (const r of ['hours', 'messages', 'formlib', 'pricing']) {
    await go('#/' + r);
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert(ov <= 4, r + ' overflow ' + ov);
  }
  ok('new v3 routes: no horizontal overflow at 390px');

  assert.deepStrictEqual(errors, []); ok('no page errors');
  console.log(n + ' v3 e2e checks passed');
  await b.close();
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
