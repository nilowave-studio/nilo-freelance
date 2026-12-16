const puppeteer = require('puppeteer-core'); const path = require('path');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--allow-file-access-from-files'], headless: 'new' });
  const p = await b.newPage();
  p.on('pageerror', e => console.log('PAGEERR:', e.message));
  await p.setViewport({ width: 390, height: 844, isMobile: true });
  const base = 'file://' + path.resolve('index.html');
  await p.goto(base + '?sample=en#/dashboard', { waitUntil: 'networkidle0' });
  await p.goto(base + '#/dashboard', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  async function docShot(hash, file) {
    await p.evaluate(h => { location.hash = h; }, hash);
    await new Promise(r => setTimeout(r, 500));
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(file, 'overflow:', ov);
    await p.screenshot({ path: '/tmp/shots/' + file, fullPage: true });
  }
  const ids = await p.evaluate(() => ({
    inv: NiloStore.state.documents.find(x => x.type === 'invoice').id,
    quote: (NiloStore.state.documents.find(x => x.type === 'quote') || {}).id || '',
    agr: NiloStore.state.agreements[0].id,
    tx: NiloStore.state.transactions.find(t => t.kind === 'income').id
  }));
  await docShot('#/print/doc/' + ids.inv, 'pf-invoice-390.png');
  if (ids.quote) await docShot('#/print/doc/' + ids.quote, 'pf-quote-390.png');
  await docShot('#/print/agreement/' + ids.agr, 'pf-agreement-390.png');
  await docShot('#/print/receipt/' + ids.tx, 'pf-receipt-390.png');
  await docShot('#/print/accountant/' + new Date().getFullYear(), 'pf-accountant-390.png');
  await p.evaluate(() => { location.hash = '#/pricing'; });
  await new Promise(r => setTimeout(r, 400));
  for (const [k, v] of [['basic','5000'],['standard','9000'],['premium','15000']]) {
    await p.$eval('[data-v3price="' + k + '"][data-k="price"]', (el, val) => { el.value = val; el.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    await new Promise(r => setTimeout(r, 150));
  }
  await p.$eval('[data-v3price="standard"][data-k="features"]', el => { el.value = 'Logo + brand guide\n2 revision rounds\nSource files'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await docShot('#/print/pricing/x', 'pf-pricing-390.png');
  await docShot('#/print/hours/x', 'pf-hours-390.png');
  await docShot('#/print/form/x', 'pf-form-390.png');
  await b.close();
})();
