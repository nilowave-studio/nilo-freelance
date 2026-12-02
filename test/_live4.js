const puppeteer = require('puppeteer-core');
const BASE = 'https://nilowave-studio.github.io/nilo-freelance/';
let passed = 0; const ok = m => { passed++; console.log('ok ' + m); };
const assert = (c, m) => { if (!c) { console.error('FAIL: ' + m); process.exit(1); } };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
  const errors = [];
  const vp = { width: 390, height: 844, isMobile: true };

  // 1. Migration on live: v1-shaped state -> v4
  let p = await b.newPage(); await p.setViewport(vp);
  p.on('pageerror', e => errors.push('mig: ' + e.message));
  await p.evaluateOnNewDocument(() => {
    const v1 = { version: 1, settings: { lang: 'en', currency: 'EGP', usdRate: 48.5, taxPct: 14, businessName: 'Migrated User' },
      clients: [{ id: 'c1', name: 'Old Client', email: '', phone: '', company: '', address: '', notes: '', createdAt: '2026-01-01' }],
      projects: [], documents: [], timeEntries: [], transactions: [] };
    localStorage.setItem('nilo-freelance-state', JSON.stringify(v1));
  });
  await p.goto(BASE + '#/clients', { waitUntil: 'networkidle0' }); await wait(1200);
  const mig = await p.evaluate(() => ({ v: NiloStore.state.version, rec: Array.isArray(NiloStore.state.recurring),
    client: NiloStore.state.clients[0] && NiloStore.state.clients[0].name, rate: NiloStore.state.settings.rates.EGP,
    shown: document.body.textContent.includes('Old Client') }));
  assert(mig.v === 4 && mig.rec && mig.client === 'Old Client' && mig.rate === 48.5 && mig.shown, JSON.stringify(mig));
  ok('live migration v1 -> v4: client, custom rate kept, recurring array added, client renders');
  await p.close();

  // 2. Sample on live: share sheet with https portal link, then OPEN the link
  p = await b.newPage(); await p.setViewport(vp);
  p.on('pageerror', e => errors.push('share: ' + e.message));
  await p.goto(BASE + '?sample=en#/documents', { waitUntil: 'networkidle0' }); await wait(700);
  await p.evaluate(() => NiloUI.acts['share-doc']({ dataset: { id: 'd1' } })); await wait(400);
  const link = await p.evaluate(() => (document.querySelector('[data-act="v4-copy-portal"]') || { dataset: {} }).dataset.link || '');
  assert(link.startsWith('https://nilowave-studio.github.io/nilo-freelance/#/portal/'), link.slice(0, 90));
  ok('live share sheet builds a real https portal link');
  console.log('link length:', link.length);
  await p.screenshot({ path: '/tmp/shots/live4-share-390.png' });
  const wa = await p.evaluate(() => { let u = ''; const o = window.open; window.open = x => { u = x; return null; }; NiloUI.acts['msg-wa']({ dataset: { id: 'd1' } }); window.open = o; return u; });
  assert(wa.startsWith('https://wa.me/201110000001?text=') && decodeURIComponent(wa).includes('#/portal/'), wa.slice(0, 90));
  ok('live WhatsApp link targets the client phone with portal link inside');
  // open the portal link in a fresh tab
  const p2 = await b.newPage(); await p2.setViewport(vp);
  p2.on('pageerror', e => errors.push('portal: ' + e.message));
  await p2.goto(link, { waitUntil: 'networkidle0' }); await wait(900);
  const pv = await p2.evaluate(() => ({ text: document.body.textContent, paper: !!document.querySelector('.paper'), ov: document.documentElement.scrollWidth - innerWidth }));
  assert(pv.paper && pv.text.includes('Layla Mansour') && pv.text.includes('INV-2026-001') && pv.text.includes('omar@instapay'), pv.text.slice(0, 160));
  assert(pv.ov === 0, 'portal overflow ' + pv.ov);
  ok('live portal link opens read-only portal (client, invoices, payment details, 0px overflow)');
  await p2.screenshot({ path: '/tmp/shots/live4-portal-390.png', fullPage: true });
  await p2.close();

  // 3. Recurring expenses on live
  await p.goto(BASE + '#/money', { waitUntil: 'networkidle0' }); await wait(700);
  const recShown = await p.evaluate(() => document.body.textContent.includes('Recurring expenses') && document.body.textContent.includes('Software subscription'));
  assert(recShown, 'rec card'); ok('live money view lists recurring expenses');
  await p.screenshot({ path: '/tmp/shots/live4-money-390.png' });
  await p.evaluate(() => { NiloStore.state.recurring[0].next = NiloCore.todayISO(); NiloStore.save(); });
  await wait(700);
  await p.goto(BASE + '#/money', { waitUntil: 'networkidle0' }); await wait(900);
  const made = await p.evaluate(() => { const r = NiloStore.state.recurring[0]; return { n: NiloStore.state.transactions.filter(x => x.recurringId === r.id).length, next: r.next }; });
  assert(made.n === 1 && made.next > new Date().toISOString().slice(0, 10), JSON.stringify(made));
  ok('live recurring expense materialized on open and advanced its date');

  // 4. Update mechanism on live
  const sw = await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    const keys = await caches.keys();
    const src = await fetch('sw.js').then(r => r.text());
    return { active: !!(reg && reg.active), caches: keys, skip: src.includes('SKIP_WAITING'), ver: document.body.textContent.includes('4.0.0') || null };
  });
  assert(sw.active && sw.caches.includes('nilo-freelance-v4.0.0') && sw.skip, JSON.stringify(sw));
  ok('live service worker active on v4.0.0 cache with SKIP_WAITING handler');
  await p.evaluate(() => { location.hash = '#/settings'; }); await wait(600);
  const card = await p.evaluate(() => document.body.textContent.includes('Updates') && document.body.textContent.includes('4.0.0') && document.body.textContent.includes('Check for updates'));
  assert(card, 'updates card'); ok('live settings shows Updates card with v4.0.0 and check button');
  await p.evaluate(() => NiloUI.showUpdateBanner()); await wait(250);
  const banner = await p.evaluate(() => { const b = document.getElementById('upd-banner'); return !!b && b.textContent.includes('Update available'); });
  assert(banner, 'banner'); ok('live update banner renders with one-tap button');
  await p.screenshot({ path: '/tmp/shots/live4-update-390.png' });
  await p.close();

  await b.close();
  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('no page errors on live');
  console.log(passed + ' live v4 checks passed');
})().catch(e => { console.error(e); process.exit(1); });
