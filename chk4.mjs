import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/tmp/sealw2/', PORT=8143;
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg'};
const srv=createServer(async(q,r)=>{try{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=join(ROOT,normalize(p));r.writeHead(200,{'content-type':T[extname(f)]||'application/octet-stream'}).end(await readFile(f));}catch{r.writeHead(404).end('nf');}});
await new Promise(r=>srv.listen(PORT,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage();
  await page.setViewport({width:w,height:h,deviceScaleFactor:3});
  await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=ar#/doc/new-invoice`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1600));
  await page.evaluate(()=>{ const c=document.querySelector('input[type=checkbox]'); if(!c.checked){ c.checked=true; c.dispatchEvent(new Event('change',{bubbles:true})); } });
  await new Promise(r=>setTimeout(r,400));
  const lab=await page.evaluateHandle(()=>{const c=document.querySelector('input[type=checkbox]');return c.closest('label')||c.parentElement;});
  await lab.asElement().screenshot({path:`/tmp/c4-${tag}-on.png`});
  const st=await page.evaluate(()=>{const c=document.querySelector('input[type=checkbox]');const cs=getComputedStyle(c);const bf=getComputedStyle(c,'::before');return {checked:c.checked,bg:cs.backgroundColor,border:cs.borderTopColor,mark:bf.backgroundColor,mt:bf.transform};});
  console.log(tag,JSON.stringify(st));
  await page.close();
}
await b.close(); srv.close();
