import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8086;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/' || p === '') p = '/index.html';
    const f = join(ROOT, normalize(p)); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }).end(await readFile(f));
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(PORT, r));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await b.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
await page.setViewport({ width: 1280, height: 1200, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${PORT}/index.html#/clients`, { waitUntil: 'networkidle0' });
await page.evaluate(() => {
  NiloStore.upsert('clients', { id: 'c1', name: 'Acme Client', currency: 'USD' });
  NiloStore.upsert('documents', { id: 'd1', type: 'invoice', number: 'INV-9', clientId: 'c1', projectId: '', currency: 'USD',
    items: [{ id: 'i1', desc: 'Design work', qty: 1, price: 800 }], discountType: 'percent', discountValue: 0, taxRate: 0,
    issueDate: '2026-12-01', dueDate: '2026-12-15', payments: [], status: 'sent', notes: '', lang: 'en', isNew: false,
    taxName: '', withholdingRate: 0, lateFeeType: 'percent', lateFeeValue: 0, schedule: [], recurring: null,
    internalNotes: 'Client pays late; agreed 10% discount next time.' });
  NiloStore.state.settings.businessName = 'Nile Studio';
  NiloStore.save();
});
await page.goto(`http://127.0.0.1:${PORT}/index.html#/doc/d1`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 800));
await page.click('[data-act="ex-go"]');
await new Promise((r) => setTimeout(r, 900));
const hidden = await page.evaluate(() => ({ url: location.hash, block: document.querySelectorAll('.p-internal').length }));
console.log('default (hidden):', JSON.stringify(hidden));
await page.goto(`http://127.0.0.1:${PORT}/index.html#/doc/d1`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 800));
await page.evaluate(() => { const c = document.getElementById('ex-internal'); if (c) c.checked = false; });
await page.click('[data-act="ex-go"]');
await new Promise((r) => setTimeout(r, 900));
const shown = await page.evaluate(() => ({ url: location.hash, block: document.querySelectorAll('.p-internal').length, txt: (document.querySelector('.p-internal') || {}).innerText }));
console.log('unticked (shown):', JSON.stringify(shown), 'errors:', errs.length ? errs : 'none');
await page.screenshot({ path: '/downloads/internal-note-shown-1280.png' });
await b.close(); server.close();
