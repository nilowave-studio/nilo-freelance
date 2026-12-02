/* v6 LIVE verification on GitHub Pages at 390px. Run AFTER deploy propagation. */
const puppeteer = require('puppeteer-core');
let passed = 0;
function ok(m) { passed++; console.log('ok ' + m); }
function assert(c, m) { if (!c) { console.error('FAIL: ' + m); process.exit(1); } }
const wait = ms => new Promise(r => setTimeout(r, ms));
const LIVE = 'https://nilowave-studio.github.io/nilo-freelance/index.html';
const click = (p, sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) throw new Error('no ' + s); el.click(); }, sel);

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
  const errors = [];
  async function open(q, vp) {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.setViewport(vp || { width: 390, height: 844 });
    await p.goto(LIVE + q, { waitUntil: 'networkidle0' }); await wait(600);
    return p;
  }
  const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await wait(450); };

  // 1. Live theme on dashboard (AR): gold cards, wave underline, motion, serif/Cairo brands
  let p = await open('?sample=ar#/dashboard');
  let th = await p.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('.card'));
    return {
      radius: cs.borderRadius, border: cs.borderColor,
      wave: getComputedStyle(document.querySelector('h1'), '::after').content !== 'none',
      bodyAnim: getComputedStyle(document.body).animationName,
      brandAr: getComputedStyle(document.querySelector('.top .brand-m b')).fontFamily.includes('Cairo'),
      ov: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  assert(th.radius === '18px' && th.border === 'rgba(201, 162, 75, 0.26)' && th.wave && th.bodyAnim === 'waveDrift' && th.brandAr && th.ov === 0, JSON.stringify(th));
  ok('live theme: gold cards, wave underline, drift animation, Cairo brand, no overflow');
  await p.screenshot({ path: '/tmp/shots/live6-dashboard-ar-390.png' });

  // 2. Serif brand in EN
  let pe = await open('?sample=en#/dashboard');
  const brandEN = await pe.evaluate(() => getComputedStyle(document.querySelector('.top .brand-m b')).fontFamily);
  assert(brandEN.includes('Cormorant Garamond'), brandEN); ok('live EN brand in self-hosted Cormorant Garamond');
  await pe.screenshot({ path: '/tmp/shots/live6-dashboard-en-390.png' });
  await pe.close();

  // 3. Under-development badge: top bar + About
  const badge = await p.evaluate(() => !!document.querySelector('.top .dev-badge'));
  assert(badge, 'top badge'); ok('live under-development badge in top bar');

  // 4. Install banner appears live, dismiss persists
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle0' }); await wait(2300);
  const ib = await p.evaluate(() => {
    const b = document.getElementById('install-banner');
    return b && b.textContent.includes('Nilo Freelance') && !!b.querySelector('[data-act="install-now"]');
  });
  assert(ib, 'banner'); ok('live install banner appears (auto, after load)');
  await p.screenshot({ path: '/tmp/shots/live6-banner-ar-390.png' });
  await click(p, '[data-act="install-dismiss"]'); await wait(200);
  const dis = await p.evaluate(() => !document.getElementById('install-banner') && localStorage.getItem('nilo-install-dismissed') === '1' && NiloInstall.show() === false);
  assert(dis, 'dismiss'); ok('live banner dismiss persists');

  // 5. Native install prompt fires on live (installability criteria met); iOS gets guided steps
  const native = await p.evaluate(() => NiloInstall.native());
  assert(native === true, 'native prompt not seen'); ok('live fires native beforeinstallprompt (manifest + SW + icons OK)');
  let pi = await open('?sample=ar#/dashboard', null);
  await pi.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await pi.reload({ waitUntil: 'networkidle0' }); await wait(600);
  await pi.evaluate(() => { localStorage.clear(); NiloInstall.show(); });
  await click(pi, '[data-act="install-now"]'); await wait(400);
  // headless Chrome fires beforeinstallprompt even on an iPhone UA: first click consumes the native prompt
  await pi.evaluate(() => NiloInstall.show());
  await click(pi, '[data-act="install-now"]'); await wait(300);
  const gm = await pi.evaluate(() => {
    const m = document.querySelector('.modal');
    return m && m.classList.contains('open') && m.querySelectorAll('.ib-steps li').length === 3;
  });
  assert(gm, 'steps'); ok('live iOS gets guided 3-step Add to Home Screen instructions');
  await pi.screenshot({ path: '/tmp/shots/live6-steps-ar-390.png' });
  await pi.close();

  // 6. About live: founder, advisor, contacts, socials, badge, v6.0.0
  await go(p, '#/about');
  let ab = await p.evaluate(() => {
    const b = document.body.textContent;
    return {
      founder: b.includes('Mohamed AbdelRaheem'), advisor: b.includes('محمد رأفت'),
      wa: !!document.querySelector('a[href="https://wa.me/201098905760"]'),
      socials: ['https://www.youtube.com/@Nilowave', 'https://www.tiktok.com/@nilowave.studio', 'https://www.instagram.com/nilowave.studio/', 'https://www.linkedin.com/company/nilowave', 'https://www.pinterest.com/nilowave/'].filter(u => document.querySelector('a[href="' + u + '"]')).length,
      badge: !!document.querySelector('.about-card .dev-badge'),
      ver: b.includes('6.0.0')
    };
  });
  assert(ab.founder && ab.advisor && ab.wa && ab.socials === 5 && ab.badge && ab.ver, JSON.stringify(ab));
  ok('live About: founder, advisor, contacts, 5 socials, dev badge, v6.0.0');
  await p.screenshot({ path: '/tmp/shots/live6-about-ar-390.png' });

  // 7. Drawer still intact
  await click(p, '[data-act="v5-menu"]'); await wait(400);
  const d = await p.evaluate(() => document.querySelectorAll('#v5-drawer .d-item').length);
  assert(d === 15, 'drawer ' + d); ok('live drawer: 15 sections');

  // 8. SW + static assets on live
  const swSrc = await (await fetch('https://nilowave-studio.github.io/nilo-freelance/sw.js')).text();
  assert(swSrc.includes('nilo-freelance-v6.0.0') && swSrc.includes('theme.css') && swSrc.includes('app7.js') && swSrc.includes('cormorant-garamond'), 'sw');
  ok('live service worker: v6.0.0 cache incl. theme, app7, serif fonts');
  const f = await (await fetch('https://nilowave-studio.github.io/nilo-freelance/fonts/cormorant-garamond-latin-500-normal.woff2')).status;
  assert(f === 200, 'font ' + f); ok('live serif font file served (200)');

  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('no page errors on live');
  console.log(passed + ' v6 LIVE checks passed');
  await browser.close();
  process.exit(0);
})().catch(e => { console.error('FAIL: ' + e.message); process.exit(1); });
