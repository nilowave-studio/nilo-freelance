import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/tmp/sealw2/', PORT=8140;
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg'};
const srv=createServer(async(q,r)=>{try{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=join(ROOT,normalize(p));r.writeHead(200,{'content-type':T[extname(f)]||'application/octet-stream'}).end(await readFile(f));}catch{r.writeHead(404).end('nf');}});
await new Promise(r=>srv.listen(PORT,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage(); const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,110)); });
  await page.setViewport({width:w,height:h,deviceScaleFactor:2});
  await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=ar#/doc/new-invoice`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1800));
  const info=await page.evaluate(()=>{
    const cbs=[...document.querySelectorAll('input[type=checkbox]')];
    const c=cbs[0]; if(!c) return {n:0};
    const cs=getComputedStyle(c), bf=getComputedStyle(c,'::before');
    return { n:cbs.length, w:cs.width, h:cs.height, border:cs.borderTopColor, radius:cs.borderTopLeftRadius,
      bg:cs.backgroundColor, checked:c.checked, beforeTransform:bf.transform, sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth };
  });
  console.log(tag,'INFO',JSON.stringify(info));
  // mark one checkbox and focus another by keyboard
  await page.evaluate(()=>{ const cbs=[...document.querySelectorAll('input[type=checkbox]')]; if(cbs[0]&&!cbs[0].checked) cbs[0].click(); if(cbs[1]) cbs[1].focus(); });
  await new Promise(r=>setTimeout(r,400));
  await page.screenshot({path:`/tmp/chk-${tag}.png`});
  console.log(tag,'ERRS',errs.length?errs.slice(0,3):'none');
  await page.close();
}
await b.close(); srv.close();
