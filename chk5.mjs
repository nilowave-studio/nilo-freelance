import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/tmp/sealw2/', PORT=8144;
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg'};
const srv=createServer(async(q,r)=>{try{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=join(ROOT,normalize(p));r.writeHead(200,{'content-type':T[extname(f)]||'application/octet-stream'}).end(await readFile(f));}catch{r.writeHead(404).end('nf');}});
await new Promise(r=>srv.listen(PORT,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const shoot=async(page,sel,file)=>{ const h=await page.evaluateHandle(s=>{const c=document.querySelector(s);return c?(c.closest('label')||c.parentElement):null;},sel); const el=h.asElement(); if(!el){console.log('miss',sel);return;} await el.screenshot({path:file}); };
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage();
  await page.setViewport({width:w,height:h,deviceScaleFactor:3});
  await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=ar#/expenses`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1500));
  const n1=await page.evaluate(()=>document.querySelectorAll('.chip-check input[type=checkbox]').length);
  if(n1){ await page.evaluate(()=>{const c=document.querySelector('.chip-check input[type=checkbox]'); if(!c.checked){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));}}); await new Promise(r=>setTimeout(r,300)); await shoot(page,'.chip-check input[type=checkbox]',`/tmp/c5-${tag}-chip.png`); }
  console.log(tag,'chip-checks',n1);
  await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=ar#/settings`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1500));
  const n2=await page.evaluate(()=>document.querySelectorAll('input[type=checkbox]').length);
  console.log(tag,'settings boxes',n2);
  let found=false;
  for(let i=0;i<60;i++){ await page.keyboard.press('Tab'); const t=await page.evaluate(()=>{const a=document.activeElement;return !!(a&&a.tagName==='INPUT'&&a.type==='checkbox');}); if(t){found=true;break;} }
  if(found){ const box=await page.evaluate(()=>{const a=document.activeElement;const r=a.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y)};});
    await page.screenshot({path:`/tmp/c5-${tag}-focus.png`,clip:{x:Math.max(0,box.x-40),y:Math.max(0,box.y-25),width:260,height:80}}); }
  console.log(tag,'focus reachable by Tab',found);
  await page.evaluate(()=>{ const c=document.querySelector('input[type=checkbox]'); if(!c) return; const d=c.cloneNode(true); d.checked=true; d.disabled=true; (c.closest('label')||c).after(d); });
  await new Promise(r=>setTimeout(r,200));
  const dis=await page.evaluateHandle(()=>document.querySelectorAll('input[type=checkbox]')[1]||null);
  if(dis.asElement()) await dis.asElement().screenshot({path:`/tmp/c5-${tag}-disabled.png`});
  await page.close();
}
await b.close(); srv.close();
