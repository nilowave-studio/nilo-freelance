const puppeteer = require('puppeteer-core');
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
  const base = 'http://127.0.0.1:8901/index.html';
  async function open(q) { const p = await browser.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 }); await p.goto(base + q, { waitUntil: 'networkidle0' }); await wait(600); return p; }
  // briefs (AR default + create one)
  let p = await open('?sample=ar#/briefs');
  await p.click('[data-act="v9-brief-new"]'); await wait(300);
  await p.evaluate(() => { document.querySelector('[name=title]').value = 'بريف عميل جديد'; });
  await p.screenshot({ path: '/tmp/v9-brief-modal.png' });
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(400);
  await p.screenshot({ path: '/tmp/v9-briefs.png', fullPage: true });
  const blink = await p.evaluate(() => { document.querySelector('[data-act="v9-brief-link"]').click(); return null; });
  await wait(300);
  const link = await p.evaluate(() => document.querySelector('.sheet input[readonly]').value);
  const bp = await browser.newPage(); await bp.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await bp.goto(link, { waitUntil: 'networkidle0' }); await wait(600);
  await bp.screenshot({ path: '/tmp/v9-brief-form.png', fullPage: true });
  await bp.evaluate(() => { const f = document.getElementById('v9-brief-form'); f.elements.name.value = 'كريم عادل'; f.elements.type.value = 'شعار وهوية'; });
  await bp.evaluate(() => { document.querySelector('#v9-brief-form .btn.primary').click(); }); await wait(400);
  await bp.screenshot({ path: '/tmp/v9-brief-done.png', fullPage: true });
  await bp.close();
  // proposal acceptance
  p = await open('?sample=ar#/proposals');
  await p.click('[data-act="v8-new-prop"]'); await wait(300);
  await p.evaluate(() => {
    const set = (n, v) => { const el = document.querySelector('[name="' + n + '"]'); if (el) el.value = v; };
    set('title', 'هوية بصرية لمطعم'); set('intro', 'شكراً لوقتك اليوم.'); set('tier_name_0', 'أساسي'); set('tier_price_0', '12000');
  });
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(400);
  await p.click('[data-act="v8-share-prop"]'); await wait(300);
  const plink = await p.evaluate(() => document.querySelector('.sheet input[readonly]').value);
  const pp = await browser.newPage(); await pp.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await pp.goto(plink, { waitUntil: 'networkidle0' }); await wait(600);
  await pp.evaluate(() => { document.getElementById('v9-acc').scrollIntoView({ block: 'start' }); }); await wait(300);
  await pp.evaluate(() => {
    document.getElementById('v9-acc-name').value = 'كريم عادل';
    const cv = document.getElementById('v9-acc-pad'), ctx = cv.getContext('2d');
    ctx.lineWidth = 3; ctx.strokeStyle = '#0B1220'; ctx.beginPath(); ctx.moveTo(30, 140); ctx.bezierCurveTo(90, 40, 160, 190, 240, 90); ctx.stroke(); cv._ink = true;
  });
  await pp.screenshot({ path: '/tmp/v9-accept.png' });
  await pp.evaluate(() => { document.getElementById('v9-acc-go').click(); }); await wait(400);
  await pp.evaluate(() => { document.getElementById('v9-acc-done').scrollIntoView({ block: 'center' }); }); await wait(200);
  await pp.screenshot({ path: '/tmp/v9-accept-done.png' });
  await pp.close();
  // client page
  p = await open('?sample=ar#/clients');
  await p.evaluate(() => { const c = NiloStore.state.clients[0]; location.hash = '#/client/' + c.id; }); await wait(400);
  await p.click('[data-act="v9-log-add"]'); await wait(300);
  await p.evaluate(() => { document.querySelector('.sheet [name=text]').value = 'مكالمة افتتاحية، اتفقنا على النطاق'; });
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(300);
  await p.click('[data-act="v9-rev-add"]'); await wait(300);
  await p.evaluate(() => { document.querySelector('.sheet [name=comment]').value = 'شغل ممتاز وتسليم أسرع من المتوقع'; });
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(300);
  await p.evaluate(() => { document.querySelectorAll('.card')[document.querySelectorAll('.card').length - 2].scrollIntoView({ block: 'start' }); }); await wait(200);
  await p.screenshot({ path: '/tmp/v9-client.png' });
  await browser.close();
  console.log('shots done');
})().catch(e => { console.error(e); process.exit(1); });
