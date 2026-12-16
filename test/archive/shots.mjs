/* Screenshots and short recordings of the vault screens at desktop and phone
   width. Writes PNGs and MP4s to /downloads for review.
   Usage: node test/shots.mjs */
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8099;
const OUT = '/downloads';
const PASS = 'a long passphrase for the vault 2026';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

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
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=en-US', '--force-device-scale-factor=1']
});

async function record(page, ms, name, w, h, action) {
  const dir = join('/tmp/frames', name);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const client = await page.createCDPSession();
  const frames = [];
  client.on('Page.screencastFrame', (f) => {
    frames.push(f.data);
    client.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 82, maxWidth: w, maxHeight: h, everyNthFrame: 1 });
  await wait(120);
  if (action) await action();
  await wait(ms);
  await client.send('Page.stopScreencast').catch(() => {});
  await client.detach().catch(() => {});
  for (let i = 0; i < frames.length; i++) {
    await writeFile(join(dir, String(i).padStart(4, '0') + '.jpg'), Buffer.from(frames[i], 'base64'));
  }
  const fps = Math.min(30, Math.max(8, Math.round(frames.length / ((ms + 120) / 1000))));
  const out = join(OUT, name + '.mp4');
  const r = spawnSync('/opt/instinct/media/bin/ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps),
    '-i', join(dir, '%04d.jpg'), '-vf', 'format=yuv420p', '-movflags', '+faststart', out]);
  console.log('video', name + '.mp4', frames.length + ' frames', fps + 'fps', r.status === 0 ? 'ok' : 'FFMPEG FAILED');
}

async function run(w, h, dsf, tag, videos) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: dsf });
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const shot = async (n) => { await page.screenshot({ path: join(OUT, `seal-${n}-${tag}.png`) }); console.log('shot', `seal-${n}-${tag}.png`); };

  await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=en#/seal`, { waitUntil: 'networkidle2' });
  await wait(900);
  await shot('1-setup');

  await page.type('#seal-pass', PASS);
  await wait(450);
  await shot('2-strength');

  const next = () => page.evaluate(() => document.querySelector('[data-act="seal-next"]').click());
  if (videos) await record(page, 1500, 'seal-recovery-motion', w, h, next);
  else { await next(); await wait(1400); }
  await shot('3-recovery');

  await page.evaluate(() => { location.hash = '#/print/sealcard'; });
  await wait(700);
  await shot('3b-print-card');
  await page.evaluate(() => { location.hash = '#/seal'; });
  await wait(600);

  const keyChars = await page.evaluate(() => Array.from(document.querySelectorAll('.seal-cert-key b')).map((b) => b.textContent.trim()));
  const positions = await page.evaluate(() => Array.from(document.querySelectorAll('.seal-char span')).map((s) => Number(s.textContent)));
  const chars = keyChars.join('').split('');
  for (let i = 0; i < positions.length; i++) {
    await page.type(`.seal-chars input[data-i="${i}"]`, chars[positions[i] - 1]);
  }
  await wait(200);
  const sealIt = () => page.evaluate(() => document.querySelector('[data-act="seal-do"]').click());
  if (videos) await record(page, 2600, 'seal-stamp-motion', w, h, sealIt);
  else { await sealIt(); await wait(2000); }
  await shot('4-sealed');

  // reload: the lock screen, seal drawing itself in
  const reload = () => page.reload({ waitUntil: 'networkidle2' });
  if (videos) await record(page, 2200, 'seal-lock-motion', w, h, reload);
  else { await reload(); await wait(1800); }
  await wait(600);
  await shot('5-lock');

  await page.type('#seal-unlock-pass', 'not the passphrase');
  await page.click('#seal-unlock-go');
  await wait(500);
  await shot('6-lock-wrong');

  await page.click('#seal-unlock-pass', { clickCount: 3 });
  await page.evaluate(() => { document.getElementById('seal-unlock-pass').value = ''; });
  await page.type('#seal-unlock-pass', PASS);
  const unlock = () => page.click('#seal-unlock-go');
  if (videos) await record(page, 1800, 'seal-unlock-motion', w, h, unlock);
  else { await unlock(); await wait(1500); }
  await wait(900);

  await page.evaluate(() => { location.hash = '#/seal'; });
  await wait(900);
  await shot('7-status');

  if (errs.length) console.log('ERRORS', errs.slice(0, 6));
  else console.log('no page errors at ' + tag);
  await page.close();
  await ctx.close();
}

async function runAr() {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const shot = async (n) => { await page.screenshot({ path: join(OUT, `seal-${n}-ar.png`) }); console.log('shot', `seal-${n}-ar.png`); };
  await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=ar#/seal`, { waitUntil: 'networkidle2' });
  await wait(900);
  console.log('lang', await page.evaluate(() => document.documentElement.lang));
  await shot('1-setup');
  await page.type('#seal-pass', PASS);
  await wait(400);
  await page.evaluate(() => document.querySelector('[data-act="seal-next"]').click());
  await wait(1200);
  await shot('3-recovery');
  const k = await page.evaluate(() => Array.from(document.querySelectorAll('.seal-cert-key b')).map((b) => b.textContent.trim()).join(''));
  const pos = await page.evaluate(() => Array.from(document.querySelectorAll('.seal-char span')).map((s) => Number(s.textContent)));
  for (let i = 0; i < pos.length; i++) await page.type(`.seal-chars input[data-i="${i}"]`, k[pos[i] - 1]);
  await page.evaluate(() => document.querySelector('[data-act="seal-do"]').click());
  await wait(2200);
  await shot('4-sealed');
  await page.reload({ waitUntil: 'networkidle2' });
  await wait(2000);
  await shot('5-lock');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors at ar');
  await page.close(); await ctx.close();
}

await run(1280, 900, 1, '1280', true);
await run(390, 844, 2, '390', false);
await runAr();
await browser.close();
server.close();
