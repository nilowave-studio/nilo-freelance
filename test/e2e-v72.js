/* v7.2 e2e: About page brand icons on every link button + proper footer; 8 languages, RTL, dark+light, no overflow. */
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
let passed = 0;
function ok(m) { passed++; console.log('ok ' + m); }
function assert(c, m) { if (!c) { console.error('FAIL: ' + m); process.exit(1); } }
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.env.NF_BASE || ('file://' + path.resolve(__dirname, '..', 'index.html'));
const SHOTS = process.env.NF_SHOTS || '/tmp/shots';
(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'], headless: 'new' });
  const errors = [];
  async function about(lang, theme) {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await p.goto(BASE + (BASE.includes('?') ? '&' : '?') + 'sample=' + lang + '#/about', { waitUntil: 'networkidle0' }); await wait(500);
    if (theme) { await p.evaluate(t => { document.documentElement.setAttribute('data-theme', t); }, theme); await wait(300); }
    await p.evaluate(() => { location.hash = '#/about'; }); await wait(500);
    return p;
  }
  for (const lang of ['en', 'ar', 'fr', 'es', 'de', 'tr', 'hi', 'ur']) {
    const p = await about(lang);
    const r = await p.evaluate(() => {
      const links = [...document.querySelectorAll('.about-card a.btn')];
      return {
        n: links.length,
        allIcon: links.every(a => { const s = a.querySelector('svg.bic path'); const b = s && s.getBoundingClientRect(); return s && s.getAttribute('d').length > 200 && b.width > 8; }),
        labels: links.map(a => a.textContent.trim()).join(','),
        foot: !!document.querySelector('footer.ab-foot'), chips: document.querySelectorAll('.ab-chip').length,
        chipIcons: document.querySelectorAll('.ab-chip svg').length,
        ver: (document.querySelector('.ab-chip span[dir]') || {}).textContent,
        dir: document.documentElement.dir, ow: document.documentElement.scrollWidth - innerWidth
      };
    });
    assert(r.n === 8 && r.allIcon, lang + ' icons: ' + JSON.stringify(r));
    assert(r.foot && r.chips === 3 && r.chipIcons === 3 && /^v8\.0\.3$/.test(r.ver), lang + ' footer: ' + JSON.stringify(r));
    assert(r.ow <= 0, lang + ' overflow ' + r.ow);
    if (lang === 'ar' || lang === 'ur') assert(r.dir === 'rtl', lang + ' rtl');
    ok(lang + ': 8 link buttons with brand icons, 3-chip footer, no overflow' + (r.dir === 'rtl' ? ', RTL' : ''));
    await p.close();
  }
  for (const [lang, th] of [['en', 'dark'], ['en', 'light'], ['ar', 'dark'], ['ar', 'light']]) {
    const p = await about(lang, th);
    const th2 = await p.evaluate(() => document.documentElement.getAttribute('data-theme'));
    for (const [sel, name] of [['.about-card:nth-of-type(2)', 'contact'], ['footer.ab-foot', 'footer']]) {
      await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await wait(200);
    }
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await wait(300);
    await p.evaluate(() => { document.querySelectorAll('.install-banner').forEach(e => e.remove()); window.scrollTo(0, document.body.scrollHeight); }); await wait(300);
    await p.screenshot({ path: `${SHOTS}/v72-about-bottom-${lang}-${th}.png` });
    await p.evaluate(() => { const k = document.querySelectorAll('.about-card')[1]; k.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); }); await wait(300);
    await p.screenshot({ path: `${SHOTS}/v72-about-contact-${lang}-${th}.png` });
    ok(lang + ' ' + th + ' screenshots (theme attr ' + th2 + ')');
    await p.close();
  }
  assert(!errors.length, 'page errors: ' + errors.join(' | '));
  ok('no page errors'); console.log(passed + ' checks passed');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
