import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = '/tmp/sealw2/';
const PORT = 8123;
const TYPES = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.mp4':'video/mp4','.jpg':'image/jpeg' };
const server = createServer(async (req,res)=>{ try{ let p=decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const f=join(ROOT,normalize(p)); const b=await readFile(f); res.writeHead(200,{'content-type':TYPES[extname(f)]||'application/octet-stream'}).end(b);}catch{res.writeHead(404).end('nf');}});
await new Promise(r=>server.listen(PORT,r));

const browser = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars'] });
const shots = [
  ['privacy','#/privacy'],
  ['vault','#/vault'],
  ['more','#/more'],
];
for (const [name,hash] of shots) {
  const page = await browser.newPage();
  const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text()); });
  await page.setViewport({width:390,height:844,deviceScaleFactor:2});
  await page.goto(`http://127.0.0.1:${PORT}/index.html${hash}`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1200));
  const info = await page.evaluate(()=>({ sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth, text:(document.querySelector('#view')||document.body).innerText.slice(0,300) }));
  await page.screenshot({path:`/tmp/seal-390-${name}.png`, fullPage:false});
  console.log(name, JSON.stringify(info).slice(0,420), 'ERRS', errs.length?errs:'none');
  await page.close();
}
// panic veil: open dashboard then triple-click logo / Ctrl+Shift+L
const page = await browser.newPage();
await page.setViewport({width:390,height:844,deviceScaleFactor:2});
const errs=[]; page.on('pageerror',e=>errs.push(e.message));
await page.goto(`http://127.0.0.1:${PORT}/index.html#/dashboard`,{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1000));
await page.keyboard.down('Control'); await page.keyboard.down('Shift'); await page.keyboard.press('KeyL'); await page.keyboard.up('Shift'); await page.keyboard.up('Control');
await new Promise(r=>setTimeout(r,700));
const veil = await page.evaluate(()=>({ bodyText: document.body.innerText.slice(0,200), veilEl: !!document.querySelector('[class*=veil],[id*=veil],[class*=panic],[id*=panic]') }));
await page.screenshot({path:'/tmp/seal-390-panic.png'});
console.log('panic', JSON.stringify(veil).slice(0,300), 'ERRS', errs.length?errs:'none');
await browser.close(); server.close();
