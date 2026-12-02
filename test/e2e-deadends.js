/* Dead-end audit test (390px, empty profile): timer without project, manual entry, project without client,
   agreement flow creates a client inline, invoice editor creates a client inline. */
const puppeteer = require('puppeteer-core');
const path = require('path');
const assert = require('assert');
const exe = process.env.CHROME || '/usr/bin/google-chrome';
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--allow-file-access-from-files'], headless: 'new' });
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('dialog', d => d.accept());
  await p.setViewport({ width: 390, height: 844 });
  await p.goto(url + '#/time', { waitUntil: 'networkidle0' });
  const click = async sel => { await p.click(sel); await wait(150); };
  const state = () => p.evaluate(() => JSON.parse(JSON.stringify(NiloStore.state)));
  const setVal = async (sel, v) => { await p.$eval(sel, (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v); };
  let n = 0; const ok = m => { n++; console.log('ok', m); };
  const shot = f => p.screenshot({ path: '/tmp/shots/' + f });

  // 1. timer starts with NO project and NO clients at all
  let s = await state(); assert.strictEqual(s.projects.length, 0); assert.strictEqual(s.clients.length, 0);
  const selText = await p.$eval('#t-proj', el => el.options[0].textContent);
  assert(/بدون مشروع|No project/.test(selText)); ok('timer dropdown offers no-project option, got: ' + selText);
  await setVal('#t-desc', 'Graphics card');
  await click('[data-act=start-timer]');
  s = await state();
  assert.strictEqual(s.timeEntries.length, 1); assert.strictEqual(s.timeEntries[0].projectId, ''); assert.strictEqual(s.timeEntries[0].end, 0);
  ok('timer started with no project (no dead-end toast)');
  await shot('deadend-1-timer-running-390.png');
  await click('[data-act=stop-timer]');
  s = await state(); assert(s.timeEntries[0].end > 0); ok('timer stopped, entry saved');

  // 2. inline add-project from the timer card works with zero clients
  await click('[data-act=quick-project]');
  assert(await p.$('.sheet')); ok('quick-project modal opens with zero clients');
  await setVal('.sheet [name=name]', 'Side gig');
  await click('.sheet button[type=submit]');
  s = await state(); assert.strictEqual(s.projects.length, 1); assert.strictEqual(s.projects[0].clientId, ''); ok('project created with no client');
  const optTxt = await p.$$eval('#t-proj option', os => os.map(o => o.textContent).join(' | '));
  assert(/Side gig/.test(optTxt) && /بدون مشروع|No project/.test(optTxt)); ok('new project + no-project both in timer dropdown');
  await shot('deadend-2-timer-with-project-390.png');

  // 3. manual time entry allowed without picking a project
  await click('[data-act=manual-time]');
  await setVal('.sheet [name=hh]', '2');
  await click('.sheet button[type=submit]');
  s = await state(); assert.strictEqual(s.timeEntries.filter(e => e.end).length, 2); ok('manual entry saved without project');

  // 4. agreements: no dead end — asks for a client inline, then continues
  await p.evaluate(() => { location.hash = '#/agreements'; }); await wait(200);
  await click('[data-act=new-agr]');
  let sheetTxt = await p.$eval('.sheet-h h3', el => el.textContent);
  assert(/عميل|client|Client/.test(sheetTxt)); ok('new-agr with zero clients opens client form first, got: ' + sheetTxt);
  await setVal('.sheet [name=name]', 'Acme');
  await click('.sheet button[type=submit]');
  await wait(200);
  sheetTxt = await p.$eval('.sheet-h h3', el => el.textContent);
  assert(/اتفاق|greement/.test(sheetTxt)); ok('agreement modal follows client creation, got: ' + sheetTxt);
  const kindOpts = await p.$$eval('.sheet [name=kind] option', os => os.map(o => o.value));
  ['proposal', 'service', 'nda', 'change', 'ip', 'milestone', 'cancel'].forEach(k => assert(kindOpts.includes(k), 'kind ' + k));
  ok('all 7 agreement kinds incl. ip/milestone/cancel');
  assert(await p.$('.sheet [name=country]')); ok('jurisdiction select present');
  await click('.sheet button[type=submit]');
  await wait(250);
  s = await state(); assert.strictEqual(s.agreements.length, 1); ok('agreement created');

  // 5. invoice editor: inline client creation
  await p.evaluate(() => { location.hash = '#/doc/new-invoice'; }); await wait(250);
  assert(await p.$('[data-act=doc-new-client]')); ok('invoice editor has inline add-client');
  await click('[data-act=doc-new-client]');
  await setVal('.sheet [name=name]', 'Inline Co');
  await click('.sheet button[type=submit]');
  await wait(200);
  const draftClient = await p.evaluate(() => NiloUI.getDraft().clientId);
  s = await state();
  assert(draftClient && s.clients.some(c => c.id === draftClient)); ok('new client selected in the draft invoice');
  await p.$eval('.item .i-desc', el => { el.value = 'Design work'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.$eval('.item [data-k=price]', el => { el.value = '500'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await click('[data-act=doc-save]');
  await wait(250);
  s = await state(); assert.strictEqual(s.documents.length, 1); ok('invoice saved end-to-end');
  await shot('deadend-3-invoice-saved-390.png');

  assert.deepStrictEqual(errors, []); ok('no page errors');
  console.log(n + ' dead-end tests passed');
  await b.close();
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
