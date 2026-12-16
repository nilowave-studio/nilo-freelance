/* v4 e2e: WhatsApp share with portal link, InstaPay QR fallback, recurring expenses, client portal, in-app update UI, migration. */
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
    await p.setViewport(vp || { width: 1280, height: 900 });
    await p.goto(base + q, { waitUntil: 'networkidle0' }); await wait(400);
    return p;
  }
  const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await wait(400); };

  // 1. Migration v3 -> v4: recurring array added, data kept
  let p = await open('?sample=en#/dashboard');
  let mig = await p.evaluate(() => {
    const old = JSON.parse(JSON.stringify(NiloStore.state)); old.version = 3; delete old.recurring;
    const m = NiloStore.migrate(old);
    return { v: m.version, rec: Array.isArray(m.recurring), clients: m.clients.length, docs: m.documents.length };
  });
  assert(mig.v === 4 && mig.rec && mig.clients > 0 && mig.docs > 0, JSON.stringify(mig)); ok('migration v3 -> v4 adds recurring, keeps clients and documents');
  assert(mig.rec && mig.v === 4, ''); 
  const sampleRec = await p.evaluate(() => (NiloStore.state.recurring || []).length);
  assert(sampleRec === 2, 'sample recurring ' + sampleRec); ok('sample data has 2 recurring expenses');

  // 2. Recurring expenses materialize on boot
  p = await open('?sample=en#/dashboard');
  await p.goto(base + '#/dashboard', { waitUntil: 'networkidle0' }); await wait(500);
  await p.evaluate(() => { NiloStore.state.recurring[0].next = NiloCore.todayISO(); NiloStore.save(); });
  await wait(700);
  await p.reload({ waitUntil: 'networkidle0' }); await wait(600);
  const after = await p.evaluate(() => {
    const r = NiloStore.state.recurring[0];
    return { n: NiloStore.state.transactions.filter(x => x.recurringId === r.id).length, next: r.next };
  });
  assert(after.n === 1 && after.next > new Date().toISOString().slice(0, 10), JSON.stringify(after)); ok('recurring expense materializes on boot and advances next date');

  // 3. Money view shows recurring card; add + delete via UI acts
  p = await open('?sample=en#/money');
  let has = await p.evaluate(() => document.body.textContent.includes('Recurring expenses') && document.body.textContent.includes('Software subscription'));
  assert(has, 'recurring card'); ok('money view lists recurring expenses');
  await p.evaluate(() => NiloUI.acts['v4-rec-add']());
  await wait(300);
  await p.evaluate(() => {
    const m = document.querySelector('.sheet');
    m.querySelector('[name=name]').value = 'Coworking desk';
    m.querySelector('[name=amount]').value = '1500';
    m.querySelector('[name=next]').value = NiloCore.todayISO();
    (m.requestSubmit ? m.requestSubmit() : m.querySelector('[type=submit]').click());
  });
  await wait(400);
  const added = await p.evaluate(() => (NiloStore.state.recurring || []).some(r => r.name === 'Coworking desk'));
  assert(added, 'add recurring'); ok('add recurring expense via modal');
  const delId = await p.evaluate(() => NiloStore.state.recurring.find(r => r.name === 'Coworking desk').id);
  await p.evaluate(id => { NiloUI.acts['v4-rec-del']({ dataset: { id } }); }, delId); await wait(300);
  await p.evaluate(() => { const m = document.querySelector('.sheet'); (m.querySelector('[type=submit]') || m.querySelector('.btn.primary')).click(); }); await wait(400);
  const gone = await p.evaluate(() => !(NiloStore.state.recurring || []).some(r => r.name === 'Coworking desk'));
  assert(gone, 'delete recurring'); ok('delete recurring expense');

  // 4. Share modal v4: portal link row + WhatsApp carries payment details + portal link
  p = await open('?sample=en#/documents');
  await p.evaluate(() => NiloUI.acts['share-doc']({ dataset: { id: 'd1' } })); await wait(300);
  let share = await p.evaluate(() => {
    const m = document.querySelector('.sheet');
    return { portalBtn: !!m.querySelector('[data-act="v4-copy-portal"]'), payBtn: !!m.querySelector('[data-act="v4-copy-pay"]'),
      link: (m.querySelector('[data-act="v4-copy-portal"]') || { dataset: {} }).dataset.link || '' };
  });
  assert(share.portalBtn && share.payBtn && share.link.includes('#/portal/'), JSON.stringify(share)); ok('share modal shows portal link + copy buttons');
  const wa = await p.evaluate(() => {
    let url = ''; const old = window.open; window.open = u => { url = u; return null; };
    NiloUI.acts['msg-wa']({ dataset: { id: 'd1' } });
    window.open = old; return url;
  });
  assert(wa.startsWith('https://wa.me/201110000001?text='), wa.slice(0, 80)); ok('WhatsApp opens to the client phone with prepared message');
  const waDec = decodeURIComponent(wa);
  assert(waDec.includes('#/portal/') && waDec.includes('InstaPay') || waDec.includes('instapay'), 'wa payload'); ok('WhatsApp message carries payment details + portal link');

  // 5. InstaPay QR fallback: no links anywhere, instapay method set -> QR on invoice print
  p = await open('?sample=en#/settings');
  await p.evaluate(() => { NiloStore.state.settings.payMethods.forEach(m => { m.link = ''; }); NiloStore.save(); });
  const q = await p.evaluate(() => NiloCore.payQr(NiloStore.state.settings));
  assert(q && q.type === 'instapay' && q.data.includes('@'), JSON.stringify(q)); ok('payQr falls back to InstaPay address when no payment link');
  await go(p, '#/print/doc/d1');
  const hasQr = await p.evaluate(() => !!document.querySelector('.p-qr'));
  assert(hasQr, 'instapay qr on print'); ok('printed invoice shows InstaPay QR');

  // 6. Portal: build link, open it, read-only render, local store untouched, RTL
  p = await open('?sample=en#/dashboard');
  const link = await p.evaluate(() => {
    const payload = NiloCore.portalBuild(NiloStore.state, 'c1');
    return '#/portal/' + NiloCore.portalEncode(payload);
  });
  assert(link.length > 40, 'link'); ok('portal link builds for client c1');
  await go(p, link);
  const pv = await p.evaluate(() => ({
    isPrint: document.body.classList.contains('is-print'),
    text: document.body.textContent,
    nav: !!document.querySelector('.tabbar, nav.tabbar'),
    hash: location.hash.slice(0, 12)
  }));
  assert(pv.isPrint && !pv.nav, 'shell'); ok('portal renders read-only without app navigation');
  assert(pv.text.includes('Layla Mansour') && pv.text.includes('INV-2026-001') && pv.text.includes('omar@instapay'), pv.text.slice(0, 200)); ok('portal shows client, invoices and payment details');
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert(ov <= 4, 'portal overflow ' + ov); ok('portal fits without horizontal overflow (desktop width)');
  // Arabic portal
  const linkAr = await p.evaluate(() => {
    NiloStore.state.settings.docLang = 'ar';
    const payload = NiloCore.portalBuild(NiloStore.state, 'c1');
    return '#/portal/' + NiloCore.portalEncode(payload);
  });
  await go(p, linkAr);
  const dir = await p.evaluate(() => document.querySelector('.paper').getAttribute('dir'));
  assert(dir === 'rtl', 'rtl ' + dir); ok('portal renders RTL for Arabic');
  await go(p, '#/dashboard');
  const back = await p.evaluate(() => !document.body.classList.contains('is-print') && !!document.querySelector('.tabbar, nav, [data-go]'));
  assert(back, 'back to app'); ok('leaving the portal restores the normal app shell');
  // bad link
  await go(p, '#/portal/garbage$$$');
  const bad = await p.evaluate(() => document.body.textContent.includes('invalid'));
  assert(bad, 'bad link'); ok('damaged portal link shows a clear error');

  // 6b. Portal link as the FIRST page load (cold open)
  const cold = await browser.newPage();
  cold.on('pageerror', e => errors.push(e.message));
  await cold.setViewport({ width: 390, height: 844, isMobile: true });
  await cold.goto(base + '?sample=en#/dashboard', { waitUntil: 'networkidle0' }); await wait(500);
  const coldLink = await cold.evaluate(() => location.origin + location.pathname + '#/portal/' + NiloCore.portalEncode(NiloCore.portalBuild(NiloStore.state, 'c1')));
  await cold.goto(coldLink, { waitUntil: 'networkidle0' }); await wait(900);
  const coldOk = await cold.evaluate(() => !!document.querySelector('.paper') && document.body.textContent.includes('Layla Mansour') && !document.querySelector('.tabbar'));
  assert(coldOk, 'cold open portal'); ok('portal link opened cold (first load) renders the portal');
  await cold.close();

  // 7. Mobile 390px: money recurring card + portal + share modal fit
  p = await open('?sample=ar#/money', { width: 390, height: 844, isMobile: true });
  let ov2 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert(ov2 === 0, 'money overflow ' + ov2); ok('money view with recurring card fits 390px (Arabic)');
  const link2 = await p.evaluate(() => '#/portal/' + NiloCore.portalEncode(NiloCore.portalBuild(NiloStore.state, 'c1')));
  await go(p, link2);
  ov2 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert(ov2 === 0, 'portal overflow ' + ov2); ok('portal fits 390px');
  await p.screenshot({ path: '/tmp/shots/v4-portal-390.png', fullPage: true });
  await go(p, '#/money');
  await p.screenshot({ path: '/tmp/shots/v4-money-390.png' });
  await p.evaluate(() => NiloUI.acts['share-doc']({ dataset: { id: 'd1' } })); await wait(300);
  await p.screenshot({ path: '/tmp/shots/v4-share-390.png' });
  ov2 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert(ov2 === 0, 'share overflow ' + ov2); ok('share modal fits 390px');

  // 8. In-app update UI: settings card + banner
  p = await open('?sample=en#/settings');
  const upd = await p.evaluate(() => document.body.textContent.includes('Updates') && document.body.textContent.includes('7.2.0'));
  assert(upd, 'settings updates card'); ok('settings shows Updates card with current version');
  await p.evaluate(() => NiloUI.showUpdateBanner()); await wait(200);
  const banner = await p.evaluate(() => { const b = document.getElementById('upd-banner'); return b && b.textContent.includes('Update available'); });
  assert(banner, 'banner'); ok('update banner renders with one-tap update button');
  await p.screenshot({ path: '/tmp/shots/v4-update-390.png' });
  const swSrc = await p.evaluate(() => fetch('sw.js').then(r => r.text()));
  assert(swSrc.includes("SKIP_WAITING") && swSrc.includes('nilo-freelance-v8.0.3'), 'sw'); ok('service worker handles SKIP_WAITING and caches v8.0.3 shell');

  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('no page errors');
  console.log(passed + ' v4 e2e checks passed');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
