import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/tmp/pub2', PORT=8131;
const CSP = "default-src 'self'; script-src 'self' 'sha256-cvlem2Rlcb+inScVb7910PMAU98gRDEfAIUVUKXOWd4=' 'sha256-+/8mZnkxifRpBg2I5KNVcFGMpVfQMIhVOJY60xHjGpY=' 'sha256-Vdfv83jdX9miN2KywaWa5902uotiYBDuXavDfF4hxD0=' 'sha256-4oP+3tT8dMcGIVd8WRaT6RvTR/7w2kd2zq6flBDggiw=' 'sha256-qBsH99M/jvmrTPZviHX/k8LLgj7r/iU3UPVzDgmTfYE=' 'sha256-mQKM5BPC4wrVZotMTtcAZ8eId4xVkGblEnAQhotoZPM=' 'sha256-b8EYBNHunAiB67AGEtib8HZAxzXmcpYaLhBtNZhODV8=' 'sha256-+sh81oFO7DYJIHjLRb+U9Fo4UYT77QXh+MTbABX79o8=' 'sha256-a4skh664zYGXa2UO/1SLZ3cv3nl9o8JejdiwUUw/6rw=' 'sha256-UzBYDX6+z4vvDabedddXNmv8pMWhvgiO7OgzG3qcPRc=' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; frame-src 'self'; form-action 'self' https://buttondown.com; base-uri 'self'; object-src 'none'; frame-ancestors 'self'";
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.woff':'font/woff'};
const srv=createServer(async(q,r)=>{try{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=join(ROOT,normalize(p));const b=await readFile(f);r.writeHead(200,{'content-type':T[extname(f)]||'application/octet-stream','content-security-policy':CSP}).end(b);}catch{r.writeHead(404,{'content-security-policy':CSP}).end('nf');}});
await new Promise(r=>srv.listen(PORT,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage(); const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{ if(m.type()==='error'||/Content Security Policy|CSP/i.test(m.text())) errs.push(m.type()+': '+m.text().slice(0,200)); });
  await page.setViewport({width:w,height:h,deviceScaleFactor:2});
  await page.goto(`http://127.0.0.1:${PORT}/stories/hatshepsut/`,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,10000));
  const st=await page.evaluate(()=>{
    const rows=document.getElementById('rows'), stage=document.getElementById('stage'), book=document.getElementById('book');
    return { ready: !!window.__ready, rowsChildren: rows?rows.children.length:-1,
      rowsText: rows?rows.innerText.replace(/\s+/g,' ').slice(0,180):'',
      status: (document.getElementById('statusLabel')||{}).textContent,
      bookClass: book?book.className:'', stageH: stage?stage.clientHeight:0,
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
  });
  await page.screenshot({path:`/tmp/rd-fixed-${tag}.png`});
  console.log(tag, JSON.stringify(st));
  console.log(tag,'ERRS', errs.length?errs.slice(0,5):'none');
  await page.close();
}
await b.close(); srv.close();
