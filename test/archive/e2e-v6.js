/* v6 e2e: Nilowave theme layer (dark-only, screen-only), self-hosted serif, motion (count-up,
   bar fill, drift, reveal, reduced-motion), install prompt, under-development badge, print +
   light theme unaffected, no overflow. Clicks are evaluate-based (headless multi-page p.click kills targets). */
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
  async function open(q, vp, ua) {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(e.message));
    if (ua) await p.setUserAgent(ua);
    await p.setViewport(vp || { width: 390, height: 844 });
    await p.goto(base + q, { waitUntil: 'networkidle0' }); await wait(400);
    return p;
  }
  const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await wait(400); };
  const click = (p, sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) throw new Error('no ' + s); el.click(); }, sel);

  // 1. Dark theme at 390px
  let p = await open('?sample=en#/dashboard');
  let th = await p.evaluate(() => {
    const card = document.querySelector('.card'), cs = getComputedStyle(card);
    const h1 = document.querySelector('h1');
    return {
      radius: cs.borderRadius, border: cs.borderColor, bg: cs.backgroundImage.slice(0, 30),
      bodyBg: getComputedStyle(document.body).backgroundImage.includes('url('),
      wave: getComputedStyle(h1, '::after').content !== 'none',
      theme: document.documentElement.dataset.theme
    };
  });
  assert(th.radius === '18px' && th.border === 'rgba(201, 162, 75, 0.26)' && th.bg.startsWith('linear-gradient') && th.bodyBg && th.wave && th.theme === 'dark', JSON.stringify(th));
  ok('dark theme: 18px gold-bordered cards, waves canvas, gold wave underline');

  // 2. Motion present: body wave drift, sun pulse layer, card reveal
  let mo = await p.evaluate(() => ({
    bodyAnim: getComputedStyle(document.body).animationName,
    sun: getComputedStyle(document.body, '::after').animationName,
    cardAnim: getComputedStyle(document.querySelector('.content .card')).animationName
  }));
  assert(mo.bodyAnim === 'waveDrift' && mo.sun === 'sunPulse' && mo.cardAnim === 'cardIn', JSON.stringify(mo));
  ok('motion: wave drift + sun pulse + card reveal active');

  // 3. Count-up + bar fill ran (guards set), final values intact
  await wait(1100);
  let cu = await p.evaluate(() => {
    const b = document.querySelector('.stat b');
    const bar = document.querySelector('.bar i');
    return { anim: b && b.dataset.anim, text: b && b.textContent, barAnim: bar && bar.dataset.anim, barW: bar && bar.style.width };
  });
  assert(cu.anim === '1' && /4,000\.00/.test(cu.text) && cu.barAnim === '1' && cu.barW === '20%', JSON.stringify(cu));
  ok('numbers count up and goal bar fills, ending at real values');

  // 4. Reduced motion: animations off, JS animations skipped
  let pr = await open('?sample=en#/dashboard');
  await pr.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await go(pr, '#/money'); await go(pr, '#/dashboard');
  let rm = await pr.evaluate(() => ({
    bodyAnim: getComputedStyle(document.body).animationName,
    skipped: !document.querySelector('.stat b').dataset.anim,
    flag: NiloInstall.reducedMotion()
  }));
  assert(rm.bodyAnim === 'none' && rm.skipped && rm.flag === true, JSON.stringify(rm));
  ok('prefers-reduced-motion: no animations, JS motion skipped');
  await pr.close();

  // 5. Serif brand EN / Cairo AR; light theme untouched
  const brandEN = await p.evaluate(() => getComputedStyle(document.querySelector('.top .brand-m b')).fontFamily);
  assert(brandEN.includes('Cormorant Garamond'), brandEN); ok('Latin brand wordmark in Cormorant Garamond');
  let par = await open('?sample=ar#/dashboard');
  const both = await par.evaluate(() => {
    const ar = getComputedStyle(document.querySelector('.top .brand-m b')).fontFamily;
    document.documentElement.dataset.theme = 'light';
    const cs = getComputedStyle(document.querySelector('.card'));
    const out = { ar, bg: cs.backgroundImage, color: cs.backgroundColor };
    document.documentElement.dataset.theme = 'dark';
    return out;
  });
  assert(both.ar.includes('Cairo'), both.ar); ok('Arabic brand wordmark keeps Cairo');
  assert(both.bg === 'none' && both.color === 'rgb(255, 255, 255)', JSON.stringify(both)); ok('light theme unaffected by v6 layer');
  await par.close();

  // 6. Install banner: shows, dismiss hides + persists
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle0' }); await wait(2200);
  let ib = await p.evaluate(() => {
    const b = document.getElementById('install-banner');
    return b && { text: b.textContent.includes('Install Nilo Freelance'), btn: !!b.querySelector('[data-act="install-now"]'), x: !!b.querySelector('[data-act="install-dismiss"]') };
  });
  assert(ib && ib.text && ib.btn && ib.x, JSON.stringify(ib)); ok('install banner shows with title, install button and dismiss');
  await click(p, '[data-act="install-dismiss"]'); await wait(200);
  let dis = await p.evaluate(() => !document.getElementById('install-banner') && localStorage.getItem('nilo-install-dismissed') === '1' && NiloInstall.show() === false);
  assert(dis, 'dismiss'); ok('dismiss hides the banner and persists (does not re-show)');

  // 7. Fallback instructions (no native prompt)
  await p.evaluate(() => { localStorage.removeItem('nilo-install-dismissed'); NiloInstall.show(); });
  await wait(150); await click(p, '[data-act="install-now"]'); await wait(300);
  let gm = await p.evaluate(() => {
    const m = document.querySelector('.modal');
    return { open: m && m.textContent.includes('How to install'), steps: m ? m.querySelectorAll('.ib-steps li').length : 0 };
  });
  assert(gm.open && gm.steps === 3, JSON.stringify(gm)); ok('fallback: generic 3-step install instructions modal');
  await p.evaluate(() => { const b = document.querySelector('.modal .btn'); if (b) b.click(); }); await wait(200);

  // 8. iOS Safari steps
  let pi = await open('?sample=en#/dashboard', { width: 390, height: 844 }, 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await pi.evaluate(() => { localStorage.clear(); NiloInstall.show(); });
  await click(pi, '[data-act="install-now"]'); await wait(300);
  let im = await pi.evaluate(() => {
    const m = document.querySelector('.modal');
    return { ios: NiloInstall.isIOS(), share: m && m.textContent.includes('Share button'), steps: m ? m.querySelectorAll('.ib-steps li').length : 0 };
  });
  assert(im.ios && im.share && im.steps === 3, JSON.stringify(im)); ok('iOS Safari gets Share > Add to Home Screen steps');
  await pi.close();

  // 9. Installed detection hides banner
  const inst = await p.evaluate(() => {
    NiloInstall.hide();
    localStorage.setItem('nilo-installed', '1');
    const shown = NiloInstall.show();
    localStorage.removeItem('nilo-installed'); localStorage.removeItem('nilo-install-dismissed');
    return shown === false && !document.getElementById('install-banner');
  });
  assert(inst, 'installed'); ok('banner stays hidden once installed');

  // 10. Under-development badge: top bar + About
  const badge = await p.evaluate(() => !!document.querySelector('.top .dev-badge'));
  assert(badge, 'top badge'); ok('under-development badge in the top bar');
  await go(p, '#/about');
  const abBadge = await p.evaluate(() => !!document.querySelector('.about-card .dev-badge'));
  assert(abBadge, 'about badge'); ok('under-development badge on the About page');

  // 11. Print unaffected
  await p.evaluate(() => NiloInstall.show());
  await p.emulateMediaType('print');
  const prt = await p.evaluate(() => ({
    bodyBg: getComputedStyle(document.body).backgroundImage,
    banner: (b => b ? getComputedStyle(b).display : 'gone')(document.getElementById('install-banner')),
    wave: getComputedStyle(document.querySelector('h1'), '::after').content,
    sun: getComputedStyle(document.body, '::after').content
  }));
  await p.emulateMediaType('screen');
  assert(prt.bodyBg === 'none' && prt.banner === 'none' && prt.wave === 'none' && prt.sun === 'none', JSON.stringify(prt)); ok('print output identical to v5 (no theme, no banner, no decor)');

  // 12. No overflow with banner at 390px
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert(ov === 0, 'overflow ' + ov); ok('no horizontal overflow at 390px with banner');

  // 13. Strings in all 8 languages
  const langs = await p.evaluate(() => ['ar', 'en', 'fr', 'es', 'de', 'tr', 'hi', 'ur'].map(l => ({
    l, miss: ['installApp', 'installFast', 'installNow', 'installHow', 'gotIt', 'iosStep1', 'iosStep2', 'iosStep3', 'genStep1', 'genStep2', 'genStep3', 'devBadge'].filter(k => NiloI18n.t(k, l) === k)
  })).filter(x => x.miss.length));
  assert(langs.length === 0, JSON.stringify(langs)); ok('v6 strings present in all 8 languages');

  // 14. Version + SW shell
  assert(await p.evaluate(() => NiloData.VERSION === '7.2.0'), 'VERSION'); ok('app version is 7.2.0');
  const swSrc = await p.evaluate(() => fetch('sw.js').then(r => r.text()));
  assert(swSrc.includes('nilo-freelance-v7.2.0') && swSrc.includes('theme.css') && swSrc.includes('app7.js') && swSrc.includes('home.js') && swSrc.includes('cormorant-garamond'), 'sw'); ok('service worker caches v7.2.0 shell incl. theme, app7, home and serif fonts');

  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('no page errors');
  console.log(passed + ' v6 e2e checks passed');
  await browser.close();
  process.exit(0);
})().catch(e => { console.error('FAIL: ' + e.message); process.exit(1); });
