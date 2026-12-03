/* v9 e2e: intake briefs (create, link, standalone form, answers), proposal acceptance card
   on the shared link, reviews + communication log on the client page, 12 languages clean. */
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
  async function open(q, vp) {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.setViewport(vp || { width: 390, height: 844 });
    await p.goto(base + q, { waitUntil: 'networkidle0' }); await wait(450);
    return p;
  }

  // 1. All 12 languages load clean
  for (const l of ['ar', 'en', 'fr', 'es', 'de', 'tr', 'hi', 'ur', 'pt', 'it', 'ru', 'zh']) {
    const pl = await open('?sample=' + l + '#/dashboard');
    const h1 = await pl.evaluate(() => (document.querySelector('h1') || {}).textContent || '');
    assert(h1.trim().length > 0, 'lang ' + l + ' empty');
    await pl.close();
  }
  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('12 languages load clean');

  // 2. Briefs: create + link + standalone form + answers
  let p = await open('?sample=en#/briefs');
  assert(await p.evaluate(() => document.body.textContent.includes('No intake forms yet')), 'briefs empty state'); ok('briefs empty state');
  await p.click('[data-act="v9-brief-new"]'); await wait(300);
  await p.evaluate(() => { document.querySelector('[name=title]').value = 'New client brief'; });
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(400);
  assert(await p.evaluate(() => document.body.textContent.includes('New client brief')), 'brief saved'); ok('brief created');
  await p.click('[data-act="v9-brief-link"]'); await wait(300);
  const blink = await p.evaluate(() => document.querySelector('.sheet input[readonly]').value);
  assert(blink.includes('#/brief/'), 'brief link built'); ok('brief link built');
  const bp = await browser.newPage(); bp.on('pageerror', e => errors.push(e.message));
  await bp.setViewport({ width: 390, height: 844 });
  await bp.goto(blink, { waitUntil: 'networkidle0' }); await wait(500);
  assert(await bp.evaluate(() => !!document.getElementById('v9-brief-form')), 'brief form renders standalone'); ok('brief standalone form');
  await bp.evaluate(() => {
    const f = document.getElementById('v9-brief-form');
    f.elements.name.value = 'Karim Adel'; f.elements.type.value = 'Logo'; f.elements.budget.value = '5000 EGP';
  });
  await bp.evaluate(() => { document.querySelector('#v9-brief-form .btn.primary').click(); }); await wait(300);
  const doneHtml = await bp.evaluate(() => document.getElementById('v9-brief-done').innerHTML);
  assert(!await bp.evaluate(() => document.getElementById('v9-brief-done').hidden), 'brief done shown');
  assert(doneHtml.includes('wa.me') || doneHtml.includes('mailto'), 'brief send buttons'); ok('brief answers + send buttons');
  await bp.close();

  // 3. Proposal acceptance on the shared link
  p = await open('?sample=en#/proposals');
  await p.click('[data-act="v8-new-prop"]'); await wait(300);
  await p.evaluate(() => {
    const set = (n, v) => { const el = document.querySelector('[name="' + n + '"]'); if (el) el.value = v; };
    set('title', 'Brand identity'); set('intro', 'Thanks for the chat.');
    set('tier_name_0', 'Basic'); set('tier_price_0', '400');
  });
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(400);
  await p.click('[data-act="v8-share-prop"]'); await wait(300);
  const plink = await p.evaluate(() => document.querySelector('.sheet input[readonly]').value);
  assert(plink.includes('#/pview/'), 'proposal link');
  const pp = await browser.newPage(); pp.on('pageerror', e => errors.push(e.message));
  await pp.setViewport({ width: 390, height: 844 });
  await pp.goto(plink, { waitUntil: 'networkidle0' }); await wait(500);
  assert(await pp.evaluate(() => !!document.getElementById('v9-acc')), 'acceptance card injected'); ok('acceptance card on proposal link');
  await pp.evaluate(() => {
    document.getElementById('v9-acc-name').value = 'Karim Adel';
    const cv = document.getElementById('v9-acc-pad'), ctx = cv.getContext('2d');
    ctx.lineWidth = 3; ctx.strokeStyle = '#0B1220'; ctx.beginPath(); ctx.moveTo(20, 120); ctx.lineTo(200, 100); ctx.stroke(); cv._ink = true;
  });
  await pp.evaluate(() => { document.getElementById('v9-acc-go').click(); }); await wait(300);
  const accDone = await pp.evaluate(() => { const d = document.getElementById('v9-acc-done'); return d.hidden ? '' : d.innerHTML; });
  assert(accDone.includes('Proposal accepted') && (accDone.includes('wa.me') || accDone.includes('mailto')), 'acceptance recorded with send options'); ok('proposal acceptance flow');
  await pp.close();

  // 4. Reviews + communication log on the client page
  p = await open('?sample=en#/clients');
  await p.evaluate(() => { const c = NiloStore.state.clients[0]; location.hash = '#/client/' + c.id; }); await wait(400);
  assert(await p.evaluate(() => document.body.textContent.includes('Communication log')), 'log card on client page');
  assert(await p.evaluate(() => document.body.textContent.includes('Client reviews')), 'reviews card on client page'); ok('client page cards');
  await p.click('[data-act="v9-log-add"]'); await wait(300);
  await p.evaluate(() => { document.querySelector('.sheet [name=text]').value = 'Kickoff call, agreed on scope'; });
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(400);
  assert(await p.evaluate(() => document.body.textContent.includes('Kickoff call')), 'log entry saved'); ok('communication log entry');
  await p.click('[data-act="v9-rev-add"]'); await wait(300);
  await p.evaluate(() => { document.querySelector('.sheet [name=comment]').value = 'Great work, very fast'; });
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(400);
  assert(await p.evaluate(() => document.body.textContent.includes('Great work, very fast')), 'review saved'); ok('review recorded');
  await p.click('[data-act="v9-rev-ask"]'); await wait(300);
  const askMsg = await p.evaluate(() => (document.querySelector('.sheet [name=msg]') || {}).value || '');
  assert(askMsg.length > 20, 'review request message built'); ok('review request message');

  assert(errors.length === 0, 'page errors: ' + errors.join(' | '));
  console.log('PASS ' + passed + ' checks');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
