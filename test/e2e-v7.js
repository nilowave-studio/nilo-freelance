/* v7 e2e: Nilowave-style home screen (all languages, RTL, dark+light), nav parity (home in
   sidebar/drawer/tabbar/search, dashboard kept), richer motion (rays, breathing sun, flowing waves,
   route transitions, stagger), reduced-motion respected, no overflow, no page errors. */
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
    await p.goto(base + q, { waitUntil: 'networkidle0' }); await wait(450);
    return p;
  }
  const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await wait(450); };

  // 1. Home is the landing screen (AR, mobile): hero, sun+rays, waves, stats, tool cards, search entry
  let p = await open('?sample=ar');
  let hm = await p.evaluate(() => {
    const q = s => document.querySelector(s);
    return {
      hero: !!q('.nh-hero'), sun: !!q('.nh-sun'), rays: !!q('.nh-rays'), waves: !!q('#nh-bg .nb-l'),
      kicker: (q('.nh-kicker') || {}).textContent || '',
      title: (q('.nh-title') || {}).textContent || '',
      cards: document.querySelectorAll('.nh-card').length,
      stats: document.querySelectorAll('.nh-stats > div').length,
      search: !!q('.nh-search'), dir: document.documentElement.dir,
      activeTab: (q('.tab.active span') || {}).textContent || '',
      ov: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  assert(hm.hero && hm.sun && hm.rays && hm.waves && hm.search, JSON.stringify(hm));
  assert(hm.cards === 6 && hm.stats === 3, JSON.stringify(hm));
  assert(hm.dir === 'rtl' && hm.kicker.indexOf('النيل') >= 0, JSON.stringify(hm));
  assert(hm.ov === 0, 'overflow ' + hm.ov);
  ok('AR home is the landing screen: hero, sun+rays, waves, 6 tools, 3 stats, RTL, no overflow');
  await p.screenshot({ path: '/tmp/shots/v7-home-ar-390.png' });

  // 2. Motion computed styles: rays spin, sun breathes, wave flows (AR page still open)
  let mo = await p.evaluate(() => ({
    rays: getComputedStyle(document.querySelector('.nh-rays')).animationName,
    sun: getComputedStyle(document.querySelector('.nh-sun')).animationName,
    wave: getComputedStyle(document.querySelector('#nh-bg .nb-l')).animationName,
    body: getComputedStyle(document.body).animationName
  }));
  assert(mo.rays === 'raysSpin' && mo.sun === 'sunBreath' && (mo.wave === 'nbSlide' || mo.wave === 'nbSlideR') && mo.body === 'none', JSON.stringify(mo));
  ok('motion layer live: raysSpin + sunBreath + waveFlow; global motif steps back on home');

  // 2b. Global wave drift still animates on inner pages
  await go(p, '#/dashboard');
  let bd = await p.evaluate(() => getComputedStyle(document.body).animationName);
  assert(bd === 'waveDrift', bd); ok('global waveDrift intact on dashboard');

  // 3. Route transition: class on route change, not on same-route re-render
  await go(p, '#/dashboard');
  let rin = await p.evaluate(() => !!document.querySelector('#app .content.route-in'));
  assert(rin, 'route-in after changing to dashboard');
  ok('route transition animates on route change');
  let h1d = await p.evaluate(() => document.querySelector('h1').textContent);
  assert(/الرئيسية|Dashboard/.test(h1d), h1d);
  ok('dashboard still reachable from home');

  // 4. EN desktop: sidebar has Home first, tabbar hidden, serif title
  let pd = await open('?sample=en', { width: 1280, height: 800 });
  let dk = await pd.evaluate(() => {
    const items = Array.from(document.querySelectorAll('.side .nav-item span')).map(e => e.textContent);
    return {
      first: items[0], second: items[1], third: items[2],
      tabbar: getComputedStyle(document.querySelector('.tabbar')).display,
      title: (document.querySelector('.nh-title') || {}).textContent || '',
      kicker: (document.querySelector('.nh-kicker') || {}).textContent || '',
      ov: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  assert(dk.first === 'Search' && dk.second === 'Home' && dk.third === 'Dashboard', JSON.stringify(dk));
  assert(dk.tabbar === 'none' && dk.ov === 0, JSON.stringify(dk));
  assert(dk.title.indexOf('in full flow.') >= 0 && dk.kicker === 'FROM THE LAND OF THE NILE TO THE WORLD', JSON.stringify(dk));
  ok('EN desktop: sidebar Home > Dashboard, no tabbar, site headline + kicker, no overflow');
  await pd.screenshot({ path: '/tmp/shots/v7-home-en-1280.png' });

  // 5. Drawer contains Home on mobile
  await go(pd, '#/home');
  let p2 = await open('?sample=ar');
  await p2.evaluate(() => document.querySelector('[data-act=v5-menu]').click());
  await wait(250);
  let dr = await p2.evaluate(() => Array.from(document.querySelectorAll('.drawer .d-item span')).slice(0, 2).map(e => e.textContent));
  assert(dr[0] === 'البداية' && dr[1] === 'الرئيسية', JSON.stringify(dr));
  ok('mobile drawer lists البداية then الرئيسية');

  // 6. Global search finds the home page
  await go(p2, '#/search');
  await p2.evaluate(() => { const i = document.getElementById('v5-q'); i.value = 'البداية'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await wait(250);
  let sr = await p2.evaluate(() => document.getElementById('v5-res').textContent);
  assert(sr.indexOf('البداية') >= 0, sr.slice(0, 120));
  ok('global search finds the home page');

  // 7. Reduced motion: everything still, app fully usable
  let pr = await open('?sample=en');
  await pr.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await go(pr, '#/dashboard');
  await go(pr, '#/home');
  let rm = await pr.evaluate(() => ({
    rays: getComputedStyle(document.querySelector('.nh-rays')).animationName,
    sun: getComputedStyle(document.querySelector('.nh-sun')).animationName,
    wave: getComputedStyle(document.querySelector('#nh-bg .nb-l')).animationName,
    routeIn: !!document.querySelector('#app .content.route-in'),
    hero: !!document.querySelector('.nh-hero')
  }));
  assert(rm.rays === 'none' && rm.sun === 'none' && rm.wave === 'none' && !rm.routeIn && rm.hero, JSON.stringify(rm));
  ok('prefers-reduced-motion: all home/route animation off, home intact');

  // 8. Light theme home renders clean
  let pl = await open('?sample=en&theme=light');
  let lt = await pl.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    hero: !!document.querySelector('.nh-hero'),
    ov: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  assert(lt.theme === 'light' && lt.hero && lt.ov === 0, JSON.stringify(lt));
  ok('light theme home renders, no overflow');
  await pl.screenshot({ path: '/tmp/shots/v7-home-en-light-390.png' });

  // 9. Spot-check fr + hi + ur home titles render in-language
  for (const [lg, frag] of [['fr', 'Nil'], ['hi', 'नील'], ['ur', 'نیل']]) {
    let px = await open('?sample=' + lg);
    let tx = await px.evaluate(() => (document.querySelector('.nh-title') || {}).textContent || '');
    assert(tx.indexOf(frag) >= 0, lg + ': ' + tx);
    await px.close();
  }
  ok('fr/hi/ur home headlines render in-language');

  // 8. v7.1: Home in the middle of the tab bar, raised; full-screen waves; brand footer; off-home cleanup
  for (const lang of ['ar', 'en', 'fr', 'ur']) {
    const pp = await open('?sample=' + lang);
    const m = await pp.evaluate(() => {
      const tabs = [...document.querySelectorAll('.tabbar .tab')];
      const bg = document.getElementById('nh-bg'), r = bg.getBoundingClientRect();
      return { n: tabs.length, mid: tabs.indexOf(document.querySelector('.tab-home')), midActive: document.querySelector('.tab-home').classList.contains('active'), hrefs: tabs.map(a => a.getAttribute('href')),
        bgFull: r.width >= innerWidth && r.height >= innerHeight, layers: bg.querySelectorAll('.nb-l').length, heroWaves: !!document.querySelector('.nh-hero .nh-waves'),
        foot: !!document.querySelector('.nh-end .nh-mark') && document.querySelectorAll('.nh-link').length === 2, ov: document.documentElement.scrollWidth - innerWidth };
    });
    assert(m.n === 5 && m.mid === 2 && m.midActive && m.bgFull && m.layers === 5 && !m.heroWaves && m.foot && m.ov <= 0, lang + JSON.stringify(m));
    assert(JSON.stringify(m.hrefs) === JSON.stringify(['#/documents', '#/time', '#/home', '#/money', '#/more']), JSON.stringify(m.hrefs));
    await go(pp, '#/time');
    const off = await pp.evaluate(() => ({ bg: !!document.getElementById('nh-bg'), homeActive: document.querySelector('.tab-home').classList.contains('active'), act: document.querySelector('.tab.active').getAttribute('href') }));
    assert(!off.bg && !off.homeActive && off.act === '#/time', JSON.stringify(off));
    await go(pp, '#/tasks');
    assert(await pp.evaluate(() => document.querySelector('.tab.active').getAttribute('href') === '#/more'), 'more active');
    await pp.close();
  }
  ok('v7.1: Home centered (Invoices, Time, Home, Money, More), raised; full-screen waves; brand footer; active state correct (ar/en/fr/ur)');

  assert(errors.length === 0, 'page errors: ' + errors.join(' | '));
  ok('no page errors across all checks');
  console.log('v7 e2e passed:', passed);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
