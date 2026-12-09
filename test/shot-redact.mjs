import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8089;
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
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
await page.setViewport({ width: 1280, height: 1200, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${PORT}/index.html#/reports`, { waitUntil: 'networkidle0' });
await page.evaluate(() => {
  NiloStore.upsert('clients', { id: 'c1', name: 'Acme Client', currency: 'USD' });
  NiloStore.upsert('clients', { id: 'c2', name: 'Beta Client', currency: 'USD' });
  NiloStore.upsert('transactions', { id: 't1', clientId: 'c1', amount: 1000, currency: 'USD', kind: 'income', date: '2026-12-02' });
  NiloStore.upsert('transactions', { id: 't2', clientId: 'c2', amount: 500, currency: 'USD', kind: 'income', date: '2026-12-03' });
  NiloStore.state.settings.businessName = 'Nile Studio';
  NiloStore.save();
  sessionStorage.setItem('nilo.export', JSON.stringify({ to: 'Acme Client', wm: true, hidePrices: false, hideClients: true }));
});
await page.goto(`http://127.0.0.1:${PORT}/index.html#/print/report/2026-12`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 700));
const info = await page.evaluate(() => {
  const t = document.body.innerText;
  return { hasAcme: t.indexOf('Acme Client') >= 0, hasBeta: t.indexOf('Beta Client') >= 0, dots: (t.match(/•••/g) || []).length };
});
console.log('redacted report:', JSON.stringify(info), 'errors:', errs.length ? errs : 'none');
await page.screenshot({ path: '/downloads/report-redacted-1280.png', fullPage: true });
// and without the option
await page.evaluate(() => sessionStorage.removeItem('nilo.export'));
await page.goto(`http://127.0.0.1:${PORT}/index.html#/print/report/2026-12`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 500));
const info2 = await page.evaluate(() => { const t = document.body.innerText; return { hasAcme: t.indexOf('Acme Client') >= 0, hasBeta: t.indexOf('Beta Client') >= 0 }; });
console.log('normal report:', JSON.stringify(info2));
await browser.close(); server.close();
