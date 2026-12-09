/* End-to-end check of the sealed vault in Chrome: set up, seal, lock, unlock,
   recovery key, wipe. Saves screenshots to /downloads for review.
   Usage: node test/e2e-seal.mjs */
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8097;
const OUT = '/downloads';
const PASS = 'a long passphrase for the vault 2026';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/' || p === '') p = '/index.html';
    const file = join(ROOT, normalize(p));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(await readFile(file));
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise((r) => server.listen(PORT, r));
await mkdir(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=en-US']
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1.5 });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (name) => { await page.screenshot({ path: join(OUT, `seal-${name}.png`) }); console.log('shot', `seal-${name}.png`); };
const check = (ok, msg) => { if (!ok) throw new Error('FAILED: ' + msg); console.log('ok', msg); };

// 1. app with sample data, then the vault screen
await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=en`, { waitUntil: 'networkidle2' });
await wait(700);
const clientsBefore = await page.evaluate(() => NiloStore.state.clients.length);
check(clientsBefore > 0, `sample data loaded (${clientsBefore} clients)`);

await page.evaluate(() => { location.hash = '#/seal'; });
await wait(300);
check(await page.$('#seal-pass') !== null, 'setup screen asks for a passphrase');
await shot('1-setup');

// 2. short passphrase is refused
await page.type('#seal-pass', 'short');
await page.evaluate(() => document.querySelector('[data-act="seal-next"]').click());
await wait(200);
const shortErr = await page.$eval('#seal-wiz-err', (el) => el.textContent.trim());
check(shortErr.length > 0, 'a short passphrase is refused: ' + shortErr);
await shot('2-setup-short-refused');

// 3. real passphrase -> recovery key
await page.click('#seal-pass', { clickCount: 3 });
await page.evaluate(() => { document.getElementById('seal-pass').value = ''; });
await page.type('#seal-pass', PASS);
await page.evaluate(() => document.querySelector('[data-act="seal-next"]').click());
await wait(300);
const key = await page.evaluate(() => Array.from(document.querySelectorAll('.seal-cert-key b')).map((b) => b.textContent).join(''));
check(/^[A-Z2-9]{24}$/.test(key), 'recovery key shown once: ' + key.slice(0, 4) + '…');
await shot('3-recovery-key');

// 4. confirm three characters, then seal
const positions = await page.evaluate(() => Array.from(document.querySelectorAll('.seal-char span')).map((s) => Number(s.textContent)));
const inputs = await page.$$('.seal-chars input');
for (let i = 0; i < positions.length; i++) await inputs[i].type(key.charAt(positions[i] - 1));
await shot('4-confirm');
// plant an old plaintext backup under a file-like key, the way an export would sit
await page.evaluate(() => {
  localStorage.setItem('nilo-9.9.0.json', JSON.stringify(NiloStore.state));
  localStorage.setItem('old-dump', JSON.stringify({ clients: NiloStore.state.clients, settings: {} }));
});
await page.evaluate(() => document.querySelector('[data-act="seal-do"]').click());
await wait(2500);
const sealedHeading = await page.$eval('.seal-h1', (el) => el.textContent.trim());
check(/sealed/i.test(sealedHeading), 'vault reports sealed: ' + sealedHeading);
await shot('5-sealed');

// 5. what is actually on disk
const disk = await page.evaluate(() => new Promise((resolve) => {
  const r = indexedDB.open('nilo-freelance', 1);
  r.onsuccess = () => {
    const q = r.result.transaction('kv').objectStore('kv').get('state');
    q.onsuccess = () => resolve({ record: q.result, ls: localStorage.getItem('nilo-freelance-state') });
  };
}));
check(disk.record && disk.record.seal === 1, 'stored record is sealed');
const leftovers = await page.evaluate(() => {
  const out = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i), v = localStorage.getItem(k) || '';
    if (k !== 'nilo-freelance-state' && v.length > 40) out.push(k);
  }
  return out;
});
check(leftovers.length === 0, 'no plaintext dump left in localStorage (' + (leftovers.join(',') || 'none') + ')');
const hints = await page.$$('.seal-page .seal-hint');
check(hints.length === 0, 'sealed screen carries no grey warning paragraph');
check(!!disk.record.data && !!disk.record.iv, 'ciphertext and iv are present');
check(!JSON.stringify(disk.record).includes('Acme'), 'no client name in the stored record');
check(disk.ls === null, 'plaintext localStorage copy removed');
check(disk.record.kdf.iter === 600000, 'PBKDF2 iterations = 600000');

// 6. reload -> lock screen, app content destroyed
await page.reload({ waitUntil: 'networkidle2' });
await wait(800);
const lockState = await page.evaluate(() => ({
  lock: !!document.getElementById('seal-lock'),
  app: (document.getElementById('app') || {}).innerHTML || '',
  bodyHasClient: /Acme|Dashboard|لوحة/.test(document.body.innerText)
}));
check(lockState.lock, 'lock screen after reload');
check(lockState.app.length === 0, 'app DOM is empty behind the lock');
check(!lockState.bodyHasClient, 'no data visible behind the lock');
await shot('6-lock');

// 7. wrong passphrase is refused
await page.type('#seal-unlock-pass', 'definitely not the passphrase');
await page.evaluate(() => document.getElementById('seal-unlock-go').click());
await wait(1200);
const wrong = await page.$eval('#seal-unlock-err', (el) => el.textContent.trim());
check(wrong.length > 0, 'wrong passphrase refused: ' + wrong);
await shot('7-wrong-pass');

// 8. right passphrase opens the vault with the data intact
await page.evaluate(() => { document.getElementById('seal-unlock-pass').value = ''; });
await page.type('#seal-unlock-pass', PASS);
await page.evaluate(() => document.getElementById('seal-unlock-go').click());
await wait(2500);
const after = await page.evaluate(() => ({
  lock: !!document.getElementById('seal-lock'),
  clients: NiloStore.state.clients.length,
  route: location.hash,
  audit: (NiloStore.state.audit || []).map((a) => a.action)
}));
check(!after.lock, 'lock screen gone after unlock');
check(after.clients === clientsBefore, `data intact after unlock (${after.clients} clients)`);
check(after.audit.includes('seal.on') && after.audit.includes('unlock'), 'audit log recorded seal.on and unlock: ' + after.audit.join(','));
await shot('8-unlocked');

// 8b. a write after sealing survives a reload (encrypted write path)
await page.evaluate(() => { NiloStore.upsert('clients', { id: '', name: 'Sealed Co', currency: 'USD' }); return NiloStore.flush(); });
await wait(600);
await page.reload({ waitUntil: 'networkidle2' });
await wait(700);
await page.type('#seal-unlock-pass', PASS);
await page.evaluate(() => document.getElementById('seal-unlock-go').click());
await wait(2500);
const afterWrite = await page.evaluate(() => ({ n: NiloStore.state.clients.length, named: NiloStore.state.clients.some((c) => c.name === 'Sealed Co'), lock: !!document.getElementById('seal-lock') }));
check(!afterWrite.lock && afterWrite.named, 'a client added while sealed survives a reload (' + afterWrite.n + ' clients)');

// 9. lock again, open with the recovery key
await page.evaluate(() => window.NiloSeal.lockNow());
await wait(400);
await page.evaluate(() => document.getElementById('seal-forgot').click());
await wait(200);
await page.type('#seal-unlock-rec', key.toLowerCase());
await page.evaluate(() => document.getElementById('seal-unlock-rec-go').click());
await wait(2500);
const rec = await page.evaluate(() => ({ lock: !!document.getElementById('seal-lock'), clients: NiloStore.state.clients.length, err: (document.getElementById('seal-unlock-err') || {}).textContent, hasRec: !!NiloStore.lockedRecord, lang: (NiloStore.lockedRecord || {}).lang }));
check(!rec.lock && rec.clients > 0, 'recovery key opens the vault ' + JSON.stringify(rec));

// 10. audit chain still verifies
const chain = await page.evaluate(() => NiloSeal.auditVerify(NiloStore.state));
check(chain.ok === true, `audit chain verifies (${chain.count} entries)`);

await browser.close();
server.close();
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
console.log('\nvault e2e passed');
