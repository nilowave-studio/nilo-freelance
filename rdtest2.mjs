import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/tmp/pub2', PORT=8132;
const CSP="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'";
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.woff':'font/woff'};
const srv=createServer(async(q,r)=>{try{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=join(ROOT,normalize(p));const b=await readFile(f);r.writeHead(200,{'content-type':T[extname(f)]||'application/octet-stream','content-security-policy':CSP}).end(b);}catch{r.writeHead(404,{'content-security-policy':CSP}).end('nf');}});
await new Promise(r=>srv.listen(PORT,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage(); const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,160)); });
  await page.setViewport({width:w,height:h,deviceScaleFactor:2});
  await page.goto(`http://127.0.0.1:${PORT}/stories/hatshepsut/`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,6000));
  const st=await page.evaluate(()=>{
    const rows=document.getElementById('rows'), imgs=[...document.images];
    return { status:(document.getElementById('statusLabel')||{}).textContent,
      rowsChildren: rows?rows.children.length:-1,
      rowsText: rows?rows.innerText.replace(/\s+/g,' ').slice(0,120):'',
      imgs: imgs.length, imgsLoaded: imgs.filter(i=>i.naturalWidth>0).length,
      sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth };
  });
  await page.screenshot({path:`/tmp/rd2-${tag}.png`});
  await page.evaluate(()=>{ const bk=document.getElementById('book'); if(bk) bk.click(); });
  await new Promise(r=>setTimeout(r,2500));
  const st2=await page.evaluate(()=>{ const rows=document.getElementById('rows'); return { rowsChildren:rows?rows.children.length:-1, text:rows?rows.innerText.replace(/\s+/g,' ').slice(0,150):'', bookClass:(document.getElementById('book')||{}).className||'' }; });
  await page.screenshot({path:`/tmp/rd2-${tag}-open.png`});
  console.log(tag,'BEFORE',JSON.stringify(st));
  console.log(tag,'AFTER ',JSON.stringify(st2));
  console.log(tag,'ERRS',errs.length?errs.slice(0,4):'none');
  await page.close();
}
await b.close(); srv.close();
