/* v5 LIVE verification on GitHub Pages at 390px. */
const puppeteer = require('puppeteer-core');
let passed = 0;
function ok(m) { passed++; console.log('ok ' + m); }
function assert(c, m) { if (!c) { console.error('FAIL: ' + m); process.exit(1); } }
const wait = ms => new Promise(r => setTimeout(r, ms));
const LIVE = 'https://nilowave-studio.github.io/nilo-freelance/index.html';

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
  const errors = [];
  async function open(q, vp) {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.setViewport(vp || { width: 390, height: 844 });
    await p.goto(LIVE + q, { waitUntil: 'networkidle0' }); await wait(500);
    return p;
  }
  const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await wait(450); };

  // 1. Top bar
  let p = await open('?sample=ar#/dashboard');
  let bar = await p.evaluate(() => {
    const top = document.querySelector('.top');
    return { search: !!top.querySelector('a[href="#/search"]'), menu: !!top.querySelector('[data-act="v5-menu"]') };
  });
  assert(bar.search && bar.menu, JSON.stringify(bar)); ok('live top bar has search + menu buttons');
  await p.screenshot({ path: '/tmp/shots/live5-topbar-390.png' });

  // 2. Drawer
  await p.click('[data-act="v5-menu"]'); await wait(400);
  let d = await p.evaluate(() => ({
    links: document.querySelectorAll('#v5-drawer .d-item').length,
    groups: Array.from(document.querySelectorAll('#v5-drawer .nav-grp')).map(x => x.textContent).join('|'),
    left: Math.round(document.querySelector('.drawer').getBoundingClientRect().left)
  }));
  assert(d.links === 15 && d.groups === 'العمل|المال|العملاء|المزيد' && d.left <= 1, JSON.stringify(d)); ok('live drawer: 15 sections, Arabic groups, docked left (RTL)');
  await p.screenshot({ path: '/tmp/shots/live5-drawer-390.png' });

  // 3. Search live
  await p.evaluate(() => document.querySelector('.drawer-bg').click()); await wait(300);
  await go(p, '#/search');
  await p.type('#v5-q', 'ليلى'); await wait(400);
  let sr = await p.evaluate(() => ({
    client: !!document.querySelector('#v5-res a[href^="#/client/"]'),
    doc: !!document.querySelector('#v5-res a[href^="#/doc/"]')
  }));
  assert(sr.client && sr.doc, JSON.stringify(sr)); ok('live search finds client + invoices (Arabic)');
  await p.screenshot({ path: '/tmp/shots/live5-search-390.png' });
  await p.evaluate(() => document.querySelector('#v5-res a[href^="#/client/"]').click()); await wait(500);
  assert(await p.evaluate(() => location.hash.indexOf('#/client/') === 0), 'nav'); ok('live search result opens client profile');

  // 4. About page live
  await go(p, '#/about');
  let ab = await p.evaluate(() => {
    const b = document.body.textContent;
    return {
      founder: b.includes('Mohamed AbdelRaheem'), advisor: b.includes('محمد رأفت'),
      wa: !!document.querySelector('a[href="https://wa.me/201098905760"]'),
      ig: !!document.querySelector('a[href="https://www.instagram.com/raheem_universe/"]'),
      socials: ['https://www.youtube.com/@Nilowave', 'https://www.tiktok.com/@nilowave.studio', 'https://www.instagram.com/nilowave.studio/', 'https://www.linkedin.com/company/nilowave', 'https://www.pinterest.com/nilowave/'].filter(u => document.querySelector('a[href="' + u + '"]')).length,
      ver: b.includes('v5.0.0'),
      ov: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  assert(ab.founder && ab.advisor && ab.wa && ab.ig && ab.socials === 5 && ab.ver && ab.ov === 0, JSON.stringify(ab)); ok('live About: founder, advisor, WhatsApp + Instagram contacts, 5 verified socials, v5.0.0, no overflow');
  await p.screenshot({ path: '/tmp/shots/live5-about-390.png', fullPage: true });

  // 5. SW cache on live
  const swSrc = await (await fetch('https://nilowave-studio.github.io/nilo-freelance/sw.js')).text();
  assert(swSrc.includes('nilo-freelance-v5.0.0') && swSrc.includes('app6.js') && swSrc.includes('SKIP_WAITING'), 'sw'); ok('live service worker: v5.0.0 cache, app6.js, SKIP_WAITING');

  // 6. Migration on live: v1-shaped state migrates, data kept
  p = await open('#/dashboard');
  let mig = await p.evaluate(() => {
    const v1 = { version: 1, settings: { lang: 'ar', theme: 'dark', digits: 'latin', businessName: 'Live Check Biz', usdRate: 48, baseCurrency: 'EGP', invoicePrefix: 'INV', quotePrefix: 'QT', defaultTax: 14, defaultDueDays: 14 }, clients: [{ id: 'x1', name: 'Live Check Client', currency: 'USD' }], projects: [], documents: [], timeEntries: [], transactions: [] };
    const m = NiloStore.migrate(v1);
    return { v: m.version, client: m.clients[0].name, rec: Array.isArray(m.recurring), rate: m.settings.usdRate };
  });
  assert(mig.v === 4 && mig.client === 'Live Check Client' && mig.rec && mig.rate === 48, JSON.stringify(mig)); ok('live migration v1 -> current keeps data, adds recurring');

  // 7. Desktop sidebar on live
  p = await open('?sample=en#/dashboard', { width: 1280, height: 900 });
  let side = await p.evaluate(() => ({
    grp: document.querySelectorAll('.side .nav-grp').length,
    search: !!document.querySelector('.side a[href="#/search"]'),
    items: document.querySelectorAll('.side .nav-item').length
  }));
  assert(side.grp === 4 && side.search && side.items === 16, JSON.stringify(side)); ok('live desktop sidebar: search + 15 grouped sections');

  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('no page errors on live');
  console.log('PASS live5: ' + passed + ' checks');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
