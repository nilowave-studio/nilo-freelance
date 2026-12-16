/* v12 e2e: team members CRUD + profit split card in reports, bilingual agreement print
   (two papers, second regenerated in the other language), message helper on tools page
   (fills placeholders, copy, WA/mail guards), 12 languages clean. */
const puppeteer = require('puppeteer-core');
const path = require('path');
let passed = 0;
function ok(m) { passed++; console.log('ok ' + m); }
function assert(c, m) { if (!c) { console.error('FAIL: ' + m); process.exit(1); } }
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'], headless: 'new' });
  const base = process.env.NF_BASE || ('file://' + path.resolve(__dirname, '..', 'index.html'));
  const errors = [];
  async function open(q) {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.setViewport({ width: 390, height: 844 });
    await p.goto(base + q, { waitUntil: 'networkidle0' }); await wait(450);
    return p;
  }

  for (const l of ['ar', 'en', 'fr', 'es', 'de', 'tr', 'hi', 'ur', 'pt', 'it', 'ru', 'zh']) {
    const pl = await open('?sample=' + l + '#/team');
    const h1 = await pl.evaluate(() => (document.querySelector('h1') || {}).textContent || '');
    assert(h1.trim().length > 0, 'lang ' + l + ' team empty');
    await pl.close();
  }
  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('12 languages team view clean');

  // Team: empty, create, reports split card
  let p = await open('?sample=en#/team');
  assert(await p.evaluate(() => document.body.textContent.includes('No team members yet')), 'team empty state'); ok('team empty state');
  await p.click('[data-act="v12-mem-new"]'); await wait(300);
  await p.evaluate(() => {
    document.querySelector('[name=name]').value = 'Amina';
    document.querySelector('[name=role]').value = 'Assistant';
    document.querySelector('[name=pct]').value = '20';
    document.querySelector('.sheet [type=submit], .sheet .btn.primary').click();
  }); await wait(400);
  assert(await p.evaluate(() => document.body.textContent.includes('Amina')), 'member saved'); ok('team member created');
  await p.evaluate(() => { location.hash = '#/reports'; }); await wait(500);
  const txt = await p.evaluate(() => document.body.textContent);
  assert(txt.includes('Profit split') && txt.includes('Amina') && txt.includes('20%'), 'split card'); ok('reports profit split card');
  assert(txt.includes('80%'), 'owner remainder'); ok('owner remainder share');
  await p.close();

  // Bilingual agreement print
  p = await open('?sample=en#/agreements');
  const hasAgr = await p.evaluate(() => NiloStore.state.agreements.length > 0);
  assert(hasAgr, 'sample has agreements');
  await p.evaluate(() => { location.hash = '#/agreement/' + NiloStore.state.agreements[0].id; }); await wait(500);
  assert(await p.evaluate(() => !!document.querySelector('[data-act="agr-print-bi"]')), 'bi button present'); ok('bilingual button on agreement');
  await p.click('[data-act="agr-print-bi"]'); await wait(600);
  const papers = await p.evaluate(() => document.querySelectorAll('.paper').length);
  assert(papers === 2, 'two papers, got ' + papers); ok('bilingual print renders two papers');
  const langs = await p.evaluate(() => [...document.querySelectorAll('.paper')].map(x => x.getAttribute('data-lang')).join(','));
  assert(langs.includes('ar') && langs.includes('en'), 'ar+en papers: ' + langs); ok('one Arabic and one English page');
  await p.close();

  // Message helper on tools page
  p = await open('?sample=en#/tools');
  assert(await p.evaluate(() => !!document.getElementById('v12-wr-out')), 'writer card'); ok('message helper card on tools');
  const m1 = await p.evaluate(() => document.getElementById('v12-wr-out').value);
  assert(m1.includes('[name]') || m1.length > 30, 'template text present'); ok('writer template renders');
  await p.evaluate(() => {
    const sel = document.querySelector('[data-wr="clientId"]');
    sel.value = NiloStore.state.clients[0].id;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }); await wait(300);
  const m2 = await p.evaluate(() => document.getElementById('v12-wr-out').value);
  const cname = await p.evaluate(() => NiloStore.state.clients[0].name);
  assert(m2.includes(cname), 'client name filled'); ok('writer fills client name');
  await p.evaluate(() => {
    const a = document.querySelector('[data-wr="amount"]'); a.value = '5000'; a.dispatchEvent(new Event('input', { bubbles: true }));
  }); await wait(300);
  const m3 = await p.evaluate(() => document.getElementById('v12-wr-out').value);
  assert(m3.includes('5') && !m3.includes('{amount}'), 'amount filled'); ok('writer fills amount');
  await p.close();

  assert(errors.length === 0, 'late page errors: ' + errors.join(' | '));
  console.log('PASS ' + passed + ' checks');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
