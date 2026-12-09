/* Client vault card: renders, exports an encrypted package, and the package
   decrypts back with the password that was typed. */
import { createServer } from 'node:http';
import { readFile, mkdir, rm, readdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { webcrypto } from 'node:crypto';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8093, DL = '/tmp/dl-client';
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
await rm(DL, { recursive: true, force: true }); await mkdir(DL, { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=en-US'] });
const page = await browser.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
const cdp = await page.createCDPSession();
await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL });
await page.setViewport({ width: 1280, height: 1000, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${PORT}/index.html#/clients`, { waitUntil: 'networkidle0' });
await page.evaluate(() => {
  NiloStore.upsert('clients', { id: 'c-test', name: 'Acme Secret Client', email: 'secret@acme.test', phone: '201000000000', currency: 'USD' });
  NiloStore.upsert('documents', { id: 'd1', clientId: 'c-test', number: 'INV-001', type: 'invoice', items: [], status: 'sent' });
  NiloStore.upsert('transactions', { id: 't1', clientId: 'c-test', amount: 1500, currency: 'USD', kind: 'income', date: '2026-12-01' });
  NiloStore.save();
});
await page.goto(`http://127.0.0.1:${PORT}/index.html#/client/c-test`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 700));
const card = await page.evaluate(() => {
  const c = document.querySelector('.sc-card');
  if (!c) return null;
  const r = c.getBoundingClientRect();
  return { found: true, h3: c.querySelector('h3').textContent, chip: c.querySelector('.sc-chip').textContent.trim(), rect: { x: r.x, y: r.y, w: r.width, h: r.height } };
});
console.log('card:', JSON.stringify(card));
if (card) await page.screenshot({ path: '/downloads/client-vault-card-1280.png', clip: { x: Math.max(0, card.rect.x - 10), y: Math.max(0, card.rect.y - 10), width: Math.min(1270, card.rect.w + 20), height: card.rect.h + 20 } });
await page.type('#sc-pw-c-test', 'package-pass-2026');
await page.click('[data-act="sc-export"]');
await new Promise((r) => setTimeout(r, 2500));
const files = await readdir(DL);
console.log('downloaded:', files);
if (files.length) {
  const raw = JSON.parse(await readFile(join(DL, files[0]), 'utf8'));
  const b = (s) => Buffer.from(s, 'base64');
  const base = await webcrypto.subtle.importKey('raw', new TextEncoder().encode('package-pass-2026'), 'PBKDF2', false, ['deriveKey']);
  const key = await webcrypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(raw.kdf.salt), iterations: raw.kdf.iterations, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = await webcrypto.subtle.decrypt({ name: 'AES-GCM', iv: b(raw.cipher.iv) }, key, b(raw.payload));
  const pkg = JSON.parse(new TextDecoder().decode(pt));
  console.log('decrypted:', JSON.stringify({ client: pkg.client.name, docs: pkg.documents.length, tx: pkg.transactions.length, counts: pkg.counts }));
  let wrongOk = false;
  try {
    const k2 = await webcrypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(raw.kdf.salt), iterations: raw.kdf.iterations, hash: 'SHA-256' }, await webcrypto.subtle.importKey('raw', new TextEncoder().encode('wrong-pass-2026'), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    await webcrypto.subtle.decrypt({ name: 'AES-GCM', iv: b(raw.cipher.iv) }, k2, b(raw.payload));
    wrongOk = true;
  } catch { wrongOk = false; }
  console.log('wrong password opens file:', wrongOk);
}
console.log('errors:', errs.length ? errs : 'none');
await browser.close(); server.close();
