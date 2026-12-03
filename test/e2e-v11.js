/* v11 e2e: focus pomodoro timer (render, start/pause/reset, sprint count), project templates
   (project + 3 tasks created), reports forecast + yearly goal + tax summary, 12 languages. */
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
    const pl = await open('?sample=' + l + '#/focus');
    const h1 = await pl.evaluate(() => (document.querySelector('h1') || {}).textContent || '');
    const tm = await pl.evaluate(() => (document.getElementById('pomo-time') || {}).textContent || '');
    assert(h1.trim().length > 0 && /\d\d:\d\d/.test(tm), 'lang ' + l + ' focus broken: ' + h1 + ' / ' + tm);
    await pl.close();
  }
  assert(errors.length === 0, 'page errors: ' + errors.join(' | ')); ok('12 languages focus view clean');

  // Focus timer: start/pause/reset
  let p = await open('?sample=en#/focus');
  assert(await p.evaluate(() => document.getElementById('pomo-time').textContent === '25:00'), 'starts at 25:00'); ok('pomodoro initial 25:00');
  await p.click('[data-act="v11-pomo-toggle"]'); await wait(2300);
  const t1 = await p.evaluate(() => document.getElementById('pomo-time').textContent);
  assert(t1 < '25:00', 'timer counts down, got ' + t1); ok('pomodoro counts down');
  await p.click('[data-act="v11-pomo-toggle"]'); await wait(200);
  const t2 = await p.evaluate(() => document.getElementById('pomo-time').textContent);
  await wait(1500);
  const t3 = await p.evaluate(() => document.getElementById('pomo-time').textContent);
  assert(t2 === t3, 'pause holds at ' + t2); ok('pomodoro pauses');
  await p.click('[data-act="v11-pomo-reset"]'); await wait(200);
  assert(await p.evaluate(() => document.getElementById('pomo-time').textContent === '25:00'), 'reset'); ok('pomodoro resets');
  await p.close();

  // Project template: creates project + 3 tasks
  p = await open('?sample=en#/projects');
  const before = await p.evaluate(() => ({ pr: NiloStore.state.projects.length, tk: NiloStore.state.tasks.length }));
  await p.click('[data-act="v11-tmpl"]'); await wait(300);
  await p.evaluate(() => { document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(400);
  const after = await p.evaluate(() => ({ pr: NiloStore.state.projects.length, tk: NiloStore.state.tasks.length }));
  assert(after.pr === before.pr + 1 && after.tk === before.tk + 3, 'template created project+3 tasks: ' + JSON.stringify({ before, after })); ok('project template creates project + 3 starter tasks');
  const linked = await p.evaluate(() => { const pr = NiloStore.state.projects[NiloStore.state.projects.length - 1]; return NiloStore.state.tasks.filter(x => x.projectId === pr.id).length; });
  assert(linked === 3, 'tasks linked to project'); ok('template tasks linked to project');
  await p.close();

  // Reports: forecast card, yearly goal, tax summary
  p = await open('?sample=en#/reports');
  let txt = await p.evaluate(() => document.body.textContent);
  assert(txt.includes('Forecast at this pace'), 'forecast card'); ok('reports forecast card');
  assert(txt.includes('Tax summary') && txt.includes('Egypt') && txt.includes('Saudi') && txt.includes('UAE'), 'tax summary card'); ok('reports EG/SA/AE tax summary');
  assert(txt.includes('Year goal progress'), 'yearly goal from sample'); ok('yearly goal progress bar');
  await p.evaluate(() => { NiloStore.state.settings.goalYearly = 0; NiloStore.save(); NiloUI.render(); }); await wait(400);
  await p.click('[data-act="v11-goal-edit"]'); await wait(300);
  await p.evaluate(() => { document.querySelector('[name=goalYearly]').value = '240000'; document.querySelector('.sheet [type=submit], .sheet .btn.primary').click(); }); await wait(400);
  txt = await p.evaluate(() => document.body.textContent);
  assert(txt.includes('Year goal progress'), 'yearly goal progress after edit'); ok('yearly goal editable');
  await p.close();

  assert(errors.length === 0, 'late page errors: ' + errors.join(' | '));
  console.log('PASS ' + passed + ' checks');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
