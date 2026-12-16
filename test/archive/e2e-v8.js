/* v8 e2e: proposals (create, detail, print, share link), retainers (dashboard card), second
   business identity on printed documents, trends card, quick actions, 12 languages load clean. */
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
  async function go(p, h) { await p.evaluate(x => { location.hash = x; }, h); await wait(350); }

  // 1. All 12 languages load with no page error
  for (const l of ['ar', 'en', 'fr', 'es', 'de', 'tr', 'hi', 'ur', 'pt', 'it', 'ru', 'zh']) {
    const pl = await open('?sample=' + l + '#/dashboard');
    const h1 = await pl.evaluate(() => (document.querySelector('h1') || {}).textContent || '');
    assert(h1.trim().length > 0, 'lang ' + l + ' empty dashboard');
    await pl.close();
  }
  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('all 12 languages load clean');

  // 2. Create a proposal through the UI
  let p = await open('?sample=en#/proposals');
  let list = await p.evaluate(() => document.body.textContent.includes('No proposals yet'));
  assert(list, 'empty proposals list missing'); ok('proposals view renders empty state');
  await p.click('[data-act="v8-new-prop"]'); await wait(300);
  await p.evaluate(() => {
    const set = (n, v) => { const el = document.querySelector('[name="' + n + '"]'); el.value = v; };
    set('title', 'Website redesign');
    set('intro', 'Thanks for the chat, here is my proposal.');
    set('scope', 'Design\nBuild\nLaunch');
    set('timeline', 'Week 1: design\nWeek 2-3: build');
    set('tier_name_0', 'Basic'); set('tier_price_0', '800'); set('tier_desc_0', 'One page');
    set('tier_name_1', 'Full'); set('tier_price_1', '2400'); set('tier_desc_1', 'Five pages');
    document.querySelector('#modal form .btn.primary').click();
  }); await wait(500);
  let detail = await p.evaluate(() => ({
    hash: location.hash,
    hasTitle: document.body.textContent.includes('Website redesign'),
    hasTiers: document.body.textContent.includes('Basic') && document.body.textContent.includes('Full'),
    number: (document.body.textContent.match(/PR-\d{4}-\d{3}/) || [''])[0]
  }));
  assert(detail.hash.startsWith('#/proposal/') && detail.hasTitle && detail.hasTiers && detail.number, JSON.stringify(detail)); ok('proposal created, detail view shows tiers and PR number');
  const propId = detail.hash.split('/')[2];

  // 3. Proposal print view renders the paper with tiers
  await go(p, '#/print/proposal/' + propId);
  let pr = await p.evaluate(() => ({
    paper: !!document.querySelector('.paper'),
    tiers: document.querySelectorAll('.p-tier').length,
    print: document.body.classList.contains('is-print'),
    text: document.body.textContent
  }));
  assert(pr.paper && pr.tiers === 2 && pr.print && pr.text.includes('Website redesign'), JSON.stringify({ tiers: pr.tiers })); ok('proposal print view renders with both price options');
  await p.screenshot({ path: '/tmp/v8-print-proposal.png' });

  // 4. Share link renders a self-contained read-only page
  const shareUrl = await p.evaluate(id => {
    const C = NiloCore, S = NiloStore;
    const prop = S.find('proposals', id);
    const prof = C.profileOf(S.state, prop.clientId);
    const c = S.find('clients', prop.clientId) || {};
    const payload = { v: 1, app: 'Nilo Freelance', kind: 'proposal', title: prop.title, number: prop.number, issueDate: prop.issueDate, validUntil: prop.validUntil, currency: prop.currency, intro: prop.intro, scope: prop.scope, timeline: prop.timeline, tiers: prop.tiers, notes: prop.notes, business: prof.businessName, email: prof.email, phone: prof.phone, website: prof.website, client: { name: c.name || '', company: c.company || '' }, gen: C.todayISO(), lang: 'en' };
    return '#/pview/' + C.portalEncode(payload);
  }, propId);
  await go(p, shareUrl);
  let pv = await p.evaluate(() => ({
    paper: !!document.querySelector('.paper'),
    tiers: document.querySelectorAll('.p-tier').length,
    noNav: !document.querySelector('.side'),
    text: document.body.textContent
  }));
  assert(pv.paper && pv.tiers === 2 && pv.noNav && pv.text.includes('Website redesign'), JSON.stringify({ tiers: pv.tiers })); ok('share link renders read-only proposal without app shell');
  await p.screenshot({ path: '/tmp/v8-pview.png' });

  // 5. Convert to quote creates a quote for the same client
  await go(p, '#/proposal/' + propId);
  await p.evaluate(() => document.querySelector('[data-act="v8-prop-quote"]').click()); await wait(350);
  await p.evaluate(() => document.querySelector('#modal form .btn.primary').click()); await wait(450);
  let conv = await p.evaluate(() => ({
    hash: location.hash,
    quotes: NiloStore.state.documents.filter(d => d.type === 'quote').length,
    hasPropTitle: NiloStore.state.documents.some(d => d.type === 'quote' && d.items.some(i => i.desc.indexOf('Website redesign') === 0))
  }));
  assert(conv.hash.startsWith('#/doc/') && conv.hasPropTitle, JSON.stringify(conv)); ok('convert to quote creates a quote draft from the proposal');

  // 6. Retainer: dashboard card shows remaining hours
  await p.evaluate(() => {
    const s = NiloStore.state;
    s.clients[0].retainerHours = 20; s.clients[0].retainerFee = 1500;
    NiloStore.save(); NiloUI.render();
  }); await wait(250);
  await go(p, '#/dashboard');
  let ret = await p.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.card h3')).map(x => x.textContent);
    return { has: cards.includes('Retainer'), body: document.body.textContent };
  });
  assert(ret.has && ret.body.includes('this month'), JSON.stringify({ has: ret.has })); ok('dashboard retainer card shows remaining hours');

  // 7. Second business identity: settings card, assign client, printed invoice carries it
  await go(p, '#/settings');
  let set2 = await p.evaluate(() => ({
    card: !!document.getElementById('profile2-form'),
    enable: !!document.querySelector('[name="p2_enabled"]')
  }));
  assert(set2.card && set2.enable, 'profile2 card missing'); ok('settings shows the second identity card');
  await p.evaluate(() => {
    const el = n => document.querySelector('[name="' + n + '"]');
    el('p2_enabled').checked = true; el('p2_businessName').value = 'Second Brand Co';
    document.querySelector('#profile2-form .btn.primary').click();
  }); await wait(450);
  let inv = await p.evaluate(() => {
    const s = NiloStore.state;
    const d = s.documents.find(x => x.type === 'invoice');
    d.clientId = s.clients[0].id; s.clients[0].profileId = 1;
    NiloStore.save();
    return d.id;
  });
  await go(p, '#/print/doc/' + inv);
  let paper2 = await p.evaluate(() => document.body.textContent);
  assert(paper2.includes('Second Brand Co'), 'second identity not on printed invoice'); ok('printed invoice for profile2 client carries the second identity');
  await p.screenshot({ path: '/tmp/v8-profile2-invoice.png' });

  // 8. Trends card on the dashboard
  await go(p, '#/dashboard');
  let tr = await p.evaluate(() => ({
    has: Array.from(document.querySelectorAll('.card h3')).some(x => x.textContent === 'Trends'),
    bars: document.querySelectorAll('.rb').length
  }));
  assert(tr.has && tr.bars >= 6, JSON.stringify(tr)); ok('dashboard trends card with 6-month bars');
  await p.screenshot({ path: '/tmp/v8-dashboard.png', fullPage: false });

  // 9. Quick actions: ?go=invoice opens the new-invoice form
  let pq = await open('?sample=en&go=invoice#/dashboard');
  await wait(900);
  let qh = await pq.evaluate(() => location.hash);
  assert(qh === '#/doc/new-invoice', 'quick action hash: ' + qh); ok('quick action ?go=invoice opens a new invoice');
  await pq.close();

  // 10. Arabic UI: proposals + retainer in MSA
  let pa = await open('?sample=ar#/proposals');
  let ar = await pa.evaluate(() => ({ h: (document.querySelector('h1') || {}).textContent || '', dir: document.documentElement.dir }));
  assert(ar.h === 'العروض التقديمية' && ar.dir === 'rtl', JSON.stringify(ar)); ok('Arabic proposals view in MSA, RTL');
  await pa.screenshot({ path: '/tmp/v8-ar-proposals.png' });
  await pa.close();

  // 11. One new language end to end (Chinese dashboard + nav)
  let pz = await open('?sample=zh#/dashboard');
  let zh = await pz.evaluate(() => (document.querySelector('h1') || {}).textContent || '');
  assert(zh === '工作台', 'zh h1: ' + zh); ok('Chinese UI renders');
  await pz.screenshot({ path: '/tmp/v8-zh-dashboard.png' });
  await pz.close();

  assert(errors.length === 0, 'late page errors: ' + errors.join(' | '));
  console.log(passed + ' e2e checks passed');
  await browser.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
