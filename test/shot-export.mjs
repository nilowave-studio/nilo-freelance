import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8090;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/' || p === '') p = '/index.html';
    const f = join(ROOT, normalize(p));
    if (!f.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }).end(await readFile(f));
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.setViewport({ width: 1280, height: 1200, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${PORT}/index.html#/clients`, { waitUntil: 'networkidle0' });
await page.evaluate(() => {
  NiloStore.upsert('clients', { id: 'c1', name: 'Acme Client', currency: 'USD' });
  NiloStore.upsert('documents', { id: 'd1', type: 'invoice', number: 'INV-7', clientId: 'c1', projectId: '', currency: 'USD',
    items: [{ id: 'i1', desc: 'Design work', qty: 2, price: 500 }], discountType: 'percent', discountValue: 0, taxRate: 0,
    issueDate: '2026-12-01', dueDate: '2026-12-15', payments: [], status: 'sent', notes: '', lang: 'en', isNew: false,
    taxName: '', withholdingRate: 0, lateFeeType: 'percent', lateFeeValue: 0, schedule: [], recurring: null });
  NiloStore.state.settings.businessName = 'Nile Studio';
  NiloStore.save();
});
await new Promise((r) => setTimeout(r, 400));
const docId = await page.evaluate(() => { const d = (NiloStore.state.documents || []).find(x => x.type === 'invoice'); return d ? d.id : null; });
console.log('docId', docId);
await page.goto(`http://127.0.0.1:${PORT}/index.html#/doc/${docId}`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 600));
const has = await page.evaluate(() => ({ card: !!document.querySelector('.ex-card'), to: (document.getElementById('ex-to') || {}).value, wm: (document.getElementById('ex-wm') || {}).checked }));
console.log('export card:', JSON.stringify(has));
await page.click('[data-act="ex-go"]');
await new Promise((r) => setTimeout(r, 900));
const print = await page.evaluate(() => ({ url: location.hash, wm: document.querySelectorAll('.wm-layer span').length, paper: !!document.querySelector('.paper') }));
console.log('print page:', JSON.stringify(print), 'errors:', errs.length ? errs : 'none');
await page.screenshot({ path: '/downloads/export-watermark-1280.png', fullPage: true });
await browser.close(); server.close();
