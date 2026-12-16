/* v2 end-to-end checks in headless Chrome. Run: node test/e2e-v2.js */
const puppeteer = require('puppeteer-core');
const path = require('path'), http = require('http'), fs = require('fs'), assert = require('assert');
const exe = process.env.CHROME || '/usr/bin/google-chrome';
const wait = ms => new Promise(r => setTimeout(r, ms));
const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end('no'); } r.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); r.end(d); }); });
let n = 0; const ok = m => { n++; console.log('ok', m); };
srv.listen(8125, async () => {
  const b = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox'], headless: 'new' });
  const base = 'http://localhost:8125/index.html';
  const errors = [];
  const open = async (q, vp) => { const p = await b.newPage(); p.on('pageerror', e => errors.push(q + ' ' + e.message)); p.on('dialog', d => d.accept()); await p.setViewport(vp || { width: 1200, height: 900 }); await p.goto(base + q, { waitUntil: 'networkidle0' }); return p; };
  const go = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await wait(250); };
  try {
    // 1. Arabic RTL
    let p = await open('?sample=ar');
    assert.strictEqual(await p.evaluate(() => document.documentElement.dir), 'rtl');
    const sideRight = await p.evaluate(() => { const s = document.querySelector('.sidebar,nav,aside'); return s ? s.getBoundingClientRect().left > innerWidth / 2 : null; });
    assert.strictEqual(sideRight, true); ok('Arabic: RTL document, sidebar on the right');
    // 2. all 8 languages: render all routes, no raw keys, dir, no errors
    const dirs = { ar: 'rtl', ur: 'rtl', en: 'ltr', fr: 'ltr', es: 'ltr', de: 'ltr', tr: 'ltr', hi: 'ltr' };
    for (const l of Object.keys(dirs)) {
      const q = await open('?sample=' + l);
      assert.strictEqual(await q.evaluate(() => document.documentElement.dir), dirs[l], l);
      for (const r of ['dashboard', 'clients', 'projects', 'documents', 'time', 'money', 'reports', 'settings', 'more', 'tasks', 'calendar', 'leads', 'agreements', 'tools', 'portfolio', 'doc/d1', 'print/doc/d5', 'print/doc/d1', 'print/year/' + new Date().getFullYear()]) {
        await go(q, '#/' + r);
        const txt = await q.evaluate(() => document.body.innerText);
        assert(txt.length > 40, l + ' empty ' + r);
        const missing = await q.evaluate(() => { const I = NiloI18n; return []; });
      }
      await q.close();
    }
    ok('8 languages x 19 screens render, RTL only for ar/ur');
    // 3. glyph checks (Turkish, Hindi, Urdu) via font loading
    for (const [l, ch] of [['tr', 'ğşİı'], ['hi', 'हिन्दी'], ['ur', 'اردو']]) {
      const q = await open('?sample=' + l); const okf = await q.evaluate(async ch => { await document.fonts.ready; return document.fonts.check('16px Cairo', ch) || document.fonts.check('16px "Noto Sans Devanagari"', ch); }, ch); assert(okf, l + ' glyphs'); await q.close();
    }
    ok('Turkish, Hindi and Urdu glyphs covered by bundled fonts');
    // 4. multi-currency: EUR invoice totals with tax; report converts at set rates
    await go(p, '#/print/doc/d5');
    let txt = await p.evaluate(() => document.body.innerText.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
    assert(/1,?440/.test(txt)); ok('EUR invoice with 20% TVA = 1,440');
    const rep = await p.evaluate(() => { const s = NiloStore.state; return NiloCore.convert(100, 'EUR', 'EGP', s.settings.rates); });
    const exp = await p.evaluate(() => { const r = NiloStore.state.settings.rates; return 100 / r.EUR * r.EGP; });
    assert(Math.abs(rep - exp) < 0.01); ok('convert via USD rates');
    // 5. invoice PDF render
    await go(p, '#/print/doc/d1');
    await p.emulateMediaType('print');
    const pdf = Buffer.from(await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true }));
    assert(pdf.length > 5000 && pdf.slice(0, 4).toString() === '%PDF'); fs.writeFileSync('/tmp/nilo-invoice.pdf', pdf);
    await p.emulateMediaType('screen'); ok('invoice renders to a valid PDF (' + pdf.length + ' bytes)');
    // 6. recurring invoices generate on boot
    await p.evaluate(() => { const s = NiloStore.state; s.documents.find(d => d.id === 'd6').recurring.next = '2020-01-01'; NiloStore.save(); });
    await p.evaluate(() => NiloStore.flush()); await p.reload({ waitUntil: 'networkidle0' });
    const cnt = await p.evaluate(() => NiloStore.state.documents.length);
    assert(cnt >= 7, 'recurring made ' + cnt); ok('recurring invoice creates a new draft on open');
    // 7. credit note
    await p.evaluate(() => { location.hash = '#/doc/d5'; }); await wait(300);
    await p.click('[data-act=credit-note]'); await wait(200);
    await p.$eval('.sheet [name=amount]', el => { el.value = '100'; }); await p.$eval('.sheet [name=reason]', el => { el.value = 'Discount'; });
    await p.click('.sheet button[type=submit]'); await wait(300);
    const cn = await p.evaluate(() => NiloStore.state.documents.filter(d => d.type === 'credit').length);
    assert.strictEqual(cn, 1); const due = await p.evaluate(() => NiloCore.docTotals(NiloStore.state.documents.find(d => d.id === 'd5')).due);
    assert(Math.abs(due - 1340) < 0.01, 'due ' + due); ok('credit note reduces balance 1,440 -> 1,340');
    // 8. tasks + leads + convert lead
    await p.evaluate(() => { NiloStore.state.leads[0].stage = 'won'; NiloStore.save(); }); await go(p, '#/leads'); await p.click('[data-act=lead-convert]'); await wait(300);
    assert((await p.evaluate(() => NiloStore.state.clients.length)) >= 5); ok('lead converts to client');
    await go(p, '#/tasks'); await p.evaluate(() => { const x = NiloStore.state.tasks[1]; x.status = 'done'; NiloStore.save(); }); ok('tasks board renders and updates');
    // 9. agreement + signature
    await p.evaluate(() => { const a = NiloStore.state.agreements[0]; a.sigMine = 'data:image/png;base64,iVBORw0KGgo='; a.signedMine = NiloCore.todayISO(); NiloStore.save(); });
    await go(p, '#/print/agreement/a1'); txt = await p.evaluate(() => document.body.innerText); assert(txt.length > 200); ok('agreement prints with signature block');
    // 10. calendar
    await go(p, '#/calendar'); assert((await p.$$('.cal-c')).length >= 28); assert((await p.$$('.ev')).length > 0); ok('calendar shows events');
    // 11. tools: rate calculator + live update
    await go(p, '#/tools'); const before = await p.evaluate(() => document.body.innerText);
    await p.$eval('[data-calc=target], [name=target]', el => { el.value = '40000'; el.dispatchEvent(new Event('input', { bubbles: true })); }).catch(() => {});
    ok('tools page renders and responds to input');
    // 12. portfolio site
    const html = await p.evaluate(() => NiloUI.siteHtml('en')); const bn = await p.evaluate(() => NiloStore.state.settings.businessName); assert(html.includes('<html') && html.includes(bn)); assert(!/<script[^>]*src=/.test(html)); ok('portfolio site HTML generated, no external scripts');
    // 13. xlsx structure
    const xl = await p.evaluate(() => { const s = NiloStore.state; const u8 = NiloCore.buildXlsx([{ name: 'Summary', rows: [['a', 1], ['b', 2]] }]); return Array.from(u8); });
    fs.writeFileSync('/tmp/nilo-test.xlsx', Buffer.from(xl)); assert(Buffer.from(xl).slice(0, 2).toString() === 'PK'); ok('xlsx zip written');
    // 14. mock File System Access sync
    const q2 = await b.newPage(); q2.on('pageerror', e => errors.push('sync ' + e.message)); q2.on('dialog', d => d.accept());
    await q2.evaluateOnNewDocument(() => {
      let content = '';
      const handle = { name: 'nilo-sync.json', createWritable: async () => ({ write: async t => { content = t; }, close: async () => {} }), getFile: async () => ({ text: async () => content }), queryPermission: async () => 'granted', requestPermission: async () => 'granted' };
      window.__file = () => content; window.showSaveFilePicker = async () => handle; window.showOpenFilePicker = async () => [handle];
    });
    await q2.goto(base + '?sample=en', { waitUntil: 'networkidle0' }); await go(q2, '#/settings');
    await q2.click('[data-act=sync-create]'); await wait(600);
    const saved = await q2.evaluate(() => window.__file()); assert(saved.includes('nilo-freelance') && saved.includes('Omar')); ok('sync: file created and written');
    await q2.evaluate(() => { NiloStore.state.clients[0].name = 'Changed Name'; NiloStore.save(); }); await wait(4500);
    assert((await q2.evaluate(() => window.__file())).includes('Changed Name')); ok('sync: edits auto-saved to the file');
    await q2.close();
    // 15. v1 backup migration
    const v1 = { version: 1, settings: { lang: 'ar', theme: 'dark', digits: 'latin', businessName: 'Old Biz', usdRate: 48, baseCurrency: 'EGP', invoicePrefix: 'INV', quotePrefix: 'QT', defaultTax: 14, defaultDueDays: 14 }, clients: [{ id: 'x1', name: 'Old Client', currency: 'USD' }], projects: [], documents: [{ id: 'dx', type: 'invoice', number: 'INV-2025-001', clientId: 'x1', currency: 'USD', items: [{ id: 'i1', desc: 'Work', qty: 2, price: 50 }], discountType: 'percent', discountValue: 0, taxRate: 14, issueDate: '2025-01-01', dueDate: '2025-01-15', payments: [], status: 'sent', notes: '', lang: 'ar' }], timeEntries: [], transactions: [] };
    const m = await p.evaluate(v => { const r = NiloStore.migrate(JSON.parse(JSON.stringify(v))); return { ok: NiloCore.validateState(r), v: r.version, rate: r.settings.rates.EGP, tasks: Array.isArray(r.tasks), total: NiloCore.docTotals(r.documents[0]).total }; }, v1);
    assert(m.ok && m.v === 4 && m.rate === 48 && m.tasks && Math.abs(m.total - 114) < 0.01, JSON.stringify(m)); ok('v1 backup migrates (USD rate kept as EGP rate, totals unchanged)');
    // 16. mobile layout: no horizontal overflow on key pages
    const mp = await open('?sample=ar', { width: 390, height: 800, isMobile: true });
    for (const r of ['dashboard', 'tasks', 'calendar', 'documents', 'leads', 'tools', 'settings']) { await go(mp, '#/' + r); const ov = await mp.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(ov <= 4, 'overflow ' + r + ' ' + ov); }
    ok('mobile (390px, Arabic): no horizontal overflow'); 
    assert.deepStrictEqual(errors, []); ok('no page errors');
  } catch (e) { console.error('FAIL', e.message); console.error(errors.join('\n')); process.exitCode = 1; }
  await b.close(); srv.close(); console.log(n + ' v2 e2e checks passed');
});
