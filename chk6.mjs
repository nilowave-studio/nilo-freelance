import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/tmp/sealw2/', PORT=8145;
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg'};
const srv=createServer(async(q,r)=>{try{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=join(ROOT,normalize(p));r.writeHead(200,{'content-type':T[extname(f)]||'application/octet-stream'}).end(await readFile(f));}catch{r.writeHead(404).end('nf');}});
await new Promise(r=>srv.listen(PORT,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage();
  await page.setViewport({width:w,height:h,deviceScaleFactor:3});
  await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=ar#/briefs`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1400));
  const clicked=await page.evaluate(()=>{const btn=document.querySelector('[data-act="v9-brief-new"]'); if(btn){btn.click();return true;} return false;});
  await new Promise(r=>setTimeout(r,900));
  const n=await page.evaluate(()=>document.querySelectorAll('.chip-check input[type=checkbox]').length);
  console.log(tag,'clicked',clicked,'chip-checks',n);
  if(n){ const el=await page.evaluateHandle(()=>{const c=document.querySelector('.chip-check input[type=checkbox]');return c.closest('.chip-check')||c.parentElement;});
    await el.asElement().screenshot({path:`/tmp/c6-${tag}-chip-off.png`});
    await page.evaluate(()=>{const c=document.querySelector('.chip-check input[type=checkbox]'); if(!c.checked){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));}});
    await new Promise(r=>setTimeout(r,300));
    const el2=await page.evaluateHandle(()=>{const c=document.querySelector('.chip-check input[type=checkbox]');return c.closest('.chip-check')||c.parentElement;});
    await el2.asElement().screenshot({path:`/tmp/c6-${tag}-chip-on.png`});
    const fv=await page.evaluate(()=>{const c=document.querySelector('.chip-check input[type=checkbox]'); c.focus(); const cs=getComputedStyle(c); return {matches:c.matches(':focus-visible'), outline:cs.outlineWidth+' '+cs.outlineColor, active:document.activeElement===c};});
    console.log(tag,'focus-visible',JSON.stringify(fv));
    const box=await page.evaluate(()=>{const c=document.querySelector('.chip-check input[type=checkbox]');const r=c.getBoundingClientRect();return{x:Math.round(r.x),y:Math.round(r.y)};});
    await page.screenshot({path:`/tmp/c6-${tag}-focus.png`,clip:{x:Math.max(0,box.x-30),y:Math.max(0,box.y-25),width:240,height:80}});
  }
  await page.close();
}
await b.close(); srv.close();
