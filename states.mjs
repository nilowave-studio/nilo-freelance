import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/tmp/sealw2/', PORT=8150;
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg'};
const srv=createServer(async(q,r)=>{try{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=join(ROOT,normalize(p));r.writeHead(200,{'content-type':T[extname(f)]||'application/octet-stream'}).end(await readFile(f));}catch{r.writeHead(404).end('nf');}});
await new Promise(r=>srv.listen(PORT,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage();
  await page.setViewport({width:w,height:h,deviceScaleFactor:3});
  await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=ar#/briefs`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1400));
  await page.evaluate(()=>{const btn=document.querySelector('[data-act="v9-brief-new"]'); if(btn) btn.click();});
  await new Promise(r=>setTimeout(r,900));
  const row=await page.evaluateHandle(()=>{const c=document.querySelector('.chip-check'); return c?c.parentElement:null;});
  if(row.asElement()) await row.asElement().screenshot({path:`/tmp/st-${tag}.png`});
  const info=await page.evaluate(()=>{const cbs=[...document.querySelectorAll('.chip-check input[type=checkbox]')];
    return cbs.map(c=>({on:c.checked,label:(c.parentElement.innerText||'').trim().slice(0,14),bg:getComputedStyle(c).backgroundColor,bd:getComputedStyle(c).borderTopWidth+' '+getComputedStyle(c).borderTopColor}));});
  console.log(tag,JSON.stringify(info.slice(0,3)),'total',info.length);
  await page.evaluate(()=>{
    const host=document.querySelector('.chip-check').parentElement;
    const wrap=document.createElement('div'); wrap.id='shot-states';
    wrap.style.cssText='display:flex;gap:18px;align-items:center;padding:14px 6px;margin-top:10px;flex-wrap:wrap';
    const mk=(txt,chk,dis)=>{const l=document.createElement('label');l.className='chip-check';
      const i=document.createElement('input');i.type='checkbox';i.checked=chk;i.disabled=dis;l.appendChild(i);l.appendChild(document.createTextNode(' '+txt));return l;};
    wrap.appendChild(mk('مقفول ومتعلّم',true,true));
    wrap.appendChild(mk('مقفول وفاضي',false,true));
    host.after(wrap);
  });
  await new Promise(r=>setTimeout(r,250));
  const strip=await page.$('#shot-states');
  if(strip) await strip.screenshot({path:`/tmp/st-${tag}-disabled.png`});
  await page.close();
}
await b.close(); srv.close();
