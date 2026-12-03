/* v5 e2e: navigation bar (top bar search+menu, drawer, grouped sidebar), global search, highlight, i18n. */
const puppeteer = require('puppeteer-core');
const path = require('path');
let passed = 0;
function ok(m) { passed++; console.log('ok ' + m); }
function assert(c, m) { if (!c) { console.error('FAIL: ' + m); process.exit(1); } }
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'], headless: 'new' });
  const base = 'file://' + path.resolve(__dirname, '..', 'index.html');
  const errors = [];
  async function open(q, vp) {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.setViewport(vp || { width: 390, height: 844 });
    await p.goto(base + q, { waitUntil: 'networkidle0' }); await wait(400);
    return p;
  }
  const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await wait(400); };
  const freshSearch = async (p, q) => { // re-enter #/search with a clean box even if already there
    await p.evaluate(() => { const i = document.getElementById('v5-q'); if (i) { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); } else { location.hash = '#/search'; } });
    await wait(250); await p.type('#v5-q', q); await wait(300);
  };

  // 1. Top bar at 390px: brand + search + menu buttons
  let p = await open('?sample=en#/dashboard');
  let bar = await p.evaluate(() => {
    const top = document.querySelector('.top');
    return {
      visible: !!top && getComputedStyle(top).display !== 'none',
      search: !!top.querySelector('a[href="#/search"]'),
      menu: !!top.querySelector('[data-act="v5-menu"]')
    };
  });
  assert(bar.visible && bar.search && bar.menu, JSON.stringify(bar)); ok('mobile top bar has brand, search button and menu button');

  // 2. Drawer opens, shows all 14 sections grouped, closes via X
  await p.click('[data-act="v5-menu"]'); await wait(350);
  let drawer = await p.evaluate(() => {
    const d = document.getElementById('v5-drawer');
    return {
      open: d.classList.contains('open'),
      links: d.querySelectorAll('.d-item').length,
      groups: Array.from(d.querySelectorAll('.nav-grp')).map(x => x.textContent),
      dsearch: !!d.querySelector('.dsearch')
    };
  });
  assert(drawer.open && drawer.links === 16 && drawer.dsearch, JSON.stringify(drawer)); ok('drawer opens with all 16 sections + search entry');
  assert(drawer.groups.join(',') === 'Work,Money,Clients,More', JSON.stringify(drawer.groups)); ok('drawer groups sections (Work, Money, Clients, More)');
  await p.click('.drawer-h [data-act="v5-menu-close"]'); await wait(250);
  assert(await p.evaluate(() => !document.getElementById('v5-drawer').classList.contains('open')), 'still open'); ok('drawer closes via X');

  // 3. Drawer backdrop closes
  await p.click('[data-act="v5-menu"]'); await wait(300);
  await p.evaluate(() => document.querySelector('.drawer-bg').click()); await wait(250);
  assert(await p.evaluate(() => !document.getElementById('v5-drawer').classList.contains('open')), 'backdrop'); ok('drawer closes via backdrop');

  // 4. Drawer link navigates and drawer is gone after render
  await p.click('[data-act="v5-menu"]'); await wait(300);
  await p.evaluate(() => { document.querySelectorAll('#v5-drawer .d-item')[2].click(); }); await wait(500);
  let afterNav = await p.evaluate(() => ({ hash: location.hash, open: document.getElementById('v5-drawer').classList.contains('open') }));
  assert(afterNav.hash === '#/documents' && !afterNav.open, JSON.stringify(afterNav)); ok('drawer link navigates and drawer resets after render');

  // 5. Desktop sidebar: grouped headings + search item
  p = await open('?sample=en#/dashboard', { width: 1280, height: 900 });
  let side = await p.evaluate(() => {
    const s = document.querySelector('.side');
    return {
      groups: s.querySelectorAll('.nav-grp').length,
      searchItem: !!s.querySelector('a[href="#/search"]'),
      items: s.querySelectorAll('.nav-item').length
    };
  });
  assert(side.groups === 4 && side.searchItem && side.items === 17, JSON.stringify(side)); ok('desktop sidebar has search item + 16 grouped sections');

  // 6. Search page renders, input present, hint shown
  await go(p, '#/search');
  let sp = await p.evaluate(() => ({
    input: !!document.getElementById('v5-q'),
    hint: document.getElementById('v5-res').textContent.includes('Nothing leaves your device')
  }));
  assert(sp.input && sp.hint, JSON.stringify(sp)); ok('search page renders with input and privacy hint');

  // 7. Global search finds a client by name (live typing, grouped results)
  const cName = await p.evaluate(() => NiloStore.state.clients[0].name);
  await p.type('#v5-q', cName.split(' ')[0]); await wait(300);
  let res = await p.evaluate(() => ({
    cards: document.querySelectorAll('#v5-res .card').length,
    clientRow: !!document.querySelector('#v5-res a[href^="#/client/"]')
  }));
  assert(res.clientRow, JSON.stringify(res)); ok('typing a client name finds the client with a link to their profile');

  // 8. Result navigates to client profile
  await p.evaluate(() => document.querySelector('#v5-res a[href^="#/client/"]').click()); await wait(500);
  assert(await p.evaluate(() => location.hash.indexOf('#/client/') === 0), 'hash'); ok('client result opens the client profile');

  // 9. Search finds documents, transactions, tasks, pages
  await go(p, '#/search');
  const docNum = await p.evaluate(() => NiloStore.state.documents[0].number);
  await p.type('#v5-q', String(docNum)); await wait(300);
  assert(await p.evaluate(() => !!document.querySelector('#v5-res a[href^="#/doc/"]')), 'doc'); ok('search finds an invoice by number');
  await freshSearch(p, 'settings');
  let pages = await p.evaluate(() => {
    const card = document.querySelector('#v5-res .card');
    return { head: card && card.querySelector('h3').textContent, row: !!document.querySelector('#v5-res a[href="#/settings"]') };
  });
  assert(pages.head === 'Pages' && pages.row, JSON.stringify(pages)); ok('search finds app pages by name (settings)');
  await go(p, '#/search');
  const txNote = await p.evaluate(() => (NiloStore.state.transactions.find(x => x.note) || {}).note || '');
  if (txNote) {
    await freshSearch(p, txNote.split(' ')[0]);
    assert(await p.evaluate(() => !!document.querySelector('#v5-res a[href^="#/money/"]')), 'tx'); ok('search finds a money transaction');
  }
  await go(p, '#/search');
  const taskTitle = await p.evaluate(() => (NiloStore.state.tasks[0] || {}).title || '');
  if (taskTitle) {
    await freshSearch(p, taskTitle.split(' ')[0]);
    assert(await p.evaluate(() => !!document.querySelector('#v5-res a[href^="#/tasks/"]')), 'task'); ok('search finds a task');
  }

  // 10. Money result opens the money view and flashes the row
  if (txNote) {
    await go(p, '#/search');
    await freshSearch(p, txNote.split(' ')[0]);
    await p.evaluate(() => document.querySelector('#v5-res a[href^="#/money/"]').click()); await wait(500);
    let flash = await p.evaluate(() => ({ hash: location.hash.slice(0, 7), flashed: !!document.querySelector('.flash') }));
    assert(flash.hash === '#/money' && flash.flashed, JSON.stringify(flash)); ok('money result opens Money view and highlights the record');
  }

  // 11. No-match state
  await go(p, '#/search');
  await freshSearch(p, 'zzzzqqqq');
  assert(await p.evaluate(() => document.getElementById('v5-res').textContent.includes('No matches')), 'no match'); ok('no-match query shows empty state');

  // 12. Arabic: normalization matches alef forms and hamza; RTL drawer slides from the left
  p = await open('?sample=ar#/dashboard');
  const arClient = await p.evaluate(() => NiloStore.state.clients[0].name);
  const variant = arClient.replace(/[أإآ]/g, 'ا');
  await go(p, '#/search');
  await freshSearch(p, variant.split(' ')[0]);
  assert(await p.evaluate(() => !!document.querySelector('#v5-res a[href^="#/client/"]')), 'ar client'); ok('Arabic search matches alef/hamza variants (' + arClient + ')');
  await go(p, '#/dashboard');
  await p.click('[data-act="v5-menu"]'); await wait(350);
  let rtl = await p.evaluate(() => {
    const d = document.querySelector('.drawer');
    const r = d.getBoundingClientRect();
    return { left: Math.round(r.left), rtl: document.documentElement.dir === 'rtl', label: document.querySelector('#v5-drawer .nav-grp').textContent };
  });
  assert(rtl.rtl && rtl.left <= 1 && rtl.label === 'العمل', JSON.stringify(rtl)); ok('RTL drawer docks to the left with Arabic group labels');

  // 13. v5 strings exist in all 8 languages
  const langs = await p.evaluate(() => ['ar', 'en', 'fr', 'es', 'de', 'tr', 'hi', 'ur'].map(l => ({
    l, miss: ['menu', 'searchAll', 'searchHint', 'noMatches', 'pages', 'grpWork', 'grpMoney'].filter(k => NiloI18n.t(k, l) === k)
  })).filter(x => x.miss.length));
  assert(langs.length === 0, JSON.stringify(langs)); ok('all 6 v5 strings present in all 8 languages');

  // 13b. About/Founder page: studio, founder, contact links, advisor, social block
  await go(p, '#/about');
  let ab = await p.evaluate(() => {
    const b = document.body.textContent;
    return {
      founder: b.includes('Mohamed AbdelRaheem'),
      advisor: b.includes('محمد رأفت'),
      wa: !!document.querySelector('a[href="https://wa.me/201098905760"]'),
      ig: !!document.querySelector('a[href="https://www.instagram.com/raheem_universe/"]'),
      li: !!document.querySelector('a[href="https://www.linkedin.com/in/mohamed-abdel-raheem-6b4094292/"]'),
      yt: !!document.querySelector('a[href="https://www.youtube.com/@Nilowave"]'),
      tt: !!document.querySelector('a[href="https://www.tiktok.com/@nilowave.studio"]'),
      ln: !!document.querySelector('a[href="https://www.linkedin.com/company/nilowave"]'),
      pin: !!document.querySelector('a[href="https://www.pinterest.com/nilowave/"]'),
      igStudio: !!document.querySelector('a[href="https://www.instagram.com/nilowave.studio/"]'),
      studio: b.includes('الستوديو')
    };
  });
  assert(Object.keys(ab).every(k => ab[k]), JSON.stringify(ab)); ok('about page has studio, founder, WhatsApp/Instagram/LinkedIn contacts, advisor and 5 studio socials');
  const abLangs = await p.evaluate(() => ['ar', 'en', 'fr', 'es', 'de', 'tr', 'hi', 'ur'].map(l => ({
    l, miss: ['theStudio', 'theFounder', 'contact', 'studioQuote', 'studioAbout', 'founderBio', 'advisorName', 'advisorRole', 'advisorDesc', 'followNilowave'].filter(k => NiloI18n.t(k, l) === k)
  })).filter(x => x.miss.length));
  assert(abLangs.length === 0, JSON.stringify(abLangs)); ok('about/founder strings present in all 8 languages');

  // 14. Version bumps
  assert(await p.evaluate(() => NiloData.VERSION === '7.2.0'), 'VERSION'); ok('app version is 7.2.0');

  // 15. Print view unaffected: no drawer/top in print shell
  const docId = await p.evaluate(() => NiloStore.state.documents[0].id);
  await go(p, '#/print/doc/' + docId);
  let pr = await p.evaluate(() => ({
    drawer: !!document.getElementById('v5-drawer'),
    top: !!document.querySelector('.top'),
    paper: !!document.querySelector('.paper')
  }));
  assert(!pr.drawer && !pr.top && pr.paper, JSON.stringify(pr)); ok('print invoice has no drawer or top bar');

  // 16. No horizontal overflow at 390px on dashboard + search
  p = await open('?sample=ar#/dashboard');
  let ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert(ov <= 0, 'overflow ' + ov); ok('no horizontal overflow at 390px (dashboard, Arabic)');
  await go(p, '#/search');
  ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert(ov <= 0, 'overflow ' + ov); ok('no horizontal overflow at 390px (search)');

  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('no page errors');
  console.log('PASS e2e-v5: ' + passed + ' checks');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
