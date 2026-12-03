/* v7 LIVE verification on GitHub Pages. Run AFTER deploy propagation. */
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
    await p.goto(LIVE + q, { waitUntil: 'networkidle0' }); await wait(700);
    return p;
  }
  const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await wait(500); };

  // 0. Live files are v7
  const swp = await browser.newPage();
  const swSrc = await swp.goto('https://nilowave-studio.github.io/nilo-freelance/sw.js?v=7').then(r => r.text());
  assert(swSrc.includes('nilo-freelance-v7.2.0') && swSrc.includes('home.js'), 'live sw still old');
  ok('live service worker is v7.2.0 and caches js/home.js');
  await swp.close();

  // 1. Home is the live landing screen (AR, 390px)
  let p = await open('?v=7&sample=ar');
  let hm = await p.evaluate(() => ({
    hero: !!document.querySelector('.nh-hero'), rays: !!document.querySelector('.nh-rays'),
    kicker: (document.querySelector('.nh-kicker') || {}).textContent || '',
    title: (document.querySelector('.nh-title') || {}).textContent || '',
    cards: document.querySelectorAll('.nh-card').length,
    tab: (document.querySelector('.tab.active span') || {}).textContent || '',
    dir: document.documentElement.dir,
    bodyAnim: getComputedStyle(document.body).animationName,
    ov: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  assert(hm.hero && hm.rays && hm.cards === 6 && hm.dir === 'rtl' && hm.ov === 0, JSON.stringify(hm));
  assert(hm.kicker.indexOf('النيل') >= 0 && hm.tab === 'البداية', JSON.stringify(hm));
  assert(hm.bodyAnim === 'none', 'body motif should step back on home: ' + hm.bodyAnim);
  ok('live AR home: hero, rays, 6 tools, البداية tab, RTL, no overflow');
  await p.screenshot({ path: '/tmp/shots/live7-home-ar-390.png' });

  // 2. Live motion layer
  let mo = await p.evaluate(() => ({
    rays: getComputedStyle(document.querySelector('.nh-rays')).animationName,
    sun: getComputedStyle(document.querySelector('.nh-sun')).animationName,
    wave: getComputedStyle(document.querySelector('#nh-bg .nb-l')).animationName
  }));
  assert(mo.rays === 'raysSpin' && mo.sun === 'sunBreath' && (mo.wave === 'nbSlide' || mo.wave === 'nbSlideR'), JSON.stringify(mo));
  ok('live motion: raysSpin + sunBreath + waveFlow');

  // 3. Dashboard intact, global drift back on inner pages
  await go(p, '#/dashboard');
  let db = await p.evaluate(() => ({
    h1: document.querySelector('h1').textContent,
    anim: getComputedStyle(document.body).animationName,
    routeIn: !!document.querySelector('#app .content.route-in')
  }));
  assert(/الرئيسية|Dashboard/.test(db.h1) && db.anim === 'waveDrift' && db.routeIn, JSON.stringify(db));
  ok('dashboard intact: waveDrift back, route transition fired');

  // 4. EN desktop home
  let pe = await open('?v=7&sample=en', { width: 1280, height: 800 });
  let en = await pe.evaluate(() => ({
    title: (document.querySelector('.nh-title') || {}).textContent || '',
    kicker: (document.querySelector('.nh-kicker') || {}).textContent || '',
    serif: getComputedStyle(document.querySelector('.nh-title')).fontFamily,
    ov: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  assert(en.title.indexOf('in full flow.') >= 0 && en.kicker === 'FROM THE LAND OF THE NILE TO THE WORLD', JSON.stringify(en));
  assert(en.ov === 0, 'desktop overflow ' + en.ov);
  ok('live EN desktop home: site headline + kicker, no overflow');
  await pe.screenshot({ path: '/tmp/shots/live7-home-en-1280.png' });
  await pe.close();

  // 5. Reduced motion respected live
  let pr = await open('?v=7&sample=en');
  await pr.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await go(pr, '#/dashboard'); await go(pr, '#/home');
  let rm = await pr.evaluate(() => ({
    rays: getComputedStyle(document.querySelector('.nh-rays')).animationName,
    routeIn: !!document.querySelector('#app .content.route-in'),
    hero: !!document.querySelector('.nh-hero')
  }));
  assert(rm.rays === 'none' && !rm.routeIn && rm.hero, JSON.stringify(rm));
  ok('live prefers-reduced-motion: animation off, home intact');
  await pr.close();

  assert(errors.length === 0, 'page errors: ' + errors.join(' | '));
  ok('no live page errors');
  console.log('v7 LIVE passed:', passed);
  await browser.close();
  process.exit(0);
})().catch(e => { console.error('FAIL: ' + e.message); process.exit(1); });
