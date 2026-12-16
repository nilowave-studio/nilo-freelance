import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8097;
const TYPES = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2' };
const server = createServer(async (req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const f=join(ROOT,normalize(p));res.writeHead(200,{'content-type':TYPES[extname(f)]||'application/octet-stream'}).end(await readFile(f));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(PORT,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
for (const [w,h,name] of [[390,844,'p390-wm'],[1280,900,'p1280-wm']]) {
  const page=await b.newPage();
  const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await page.setViewport({width:w,height:h,deviceScaleFactor:2});
  await page.goto(`http://127.0.0.1:${PORT}/index.html#/clients`,{waitUntil:'networkidle0'});
  await page.evaluate(()=>{NiloStore.upsert('clients',{id:'c1',name:'Acme Client',currency:'USD'});
    NiloStore.upsert('documents',{id:'d1',type:'invoice',number:'INV-9',clientId:'c1',projectId:'',currency:'USD',
      items:[{id:'i1',desc:'Design work',qty:2,price:500}],discountType:'percent',discountValue:0,taxRate:0,
      issueDate:'2026-12-01',dueDate:'2026-12-15',payments:[],status:'sent',notes:'',lang:'en',isNew:false,
      taxName:'',withholdingRate:0,lateFeeType:'percent',lateFeeValue:0,schedule:[],recurring:null,internalNotes:'pays late'});NiloStore.save();});
  await page.goto(`http://127.0.0.1:${PORT}/index.html#/doc/d1`,{waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,800));
  await page.evaluate(()=>{const x=document.querySelector('[data-act="ex-go"]');if(x)x.click();});
  await new Promise(r=>setTimeout(r,1000));
  const info=await page.evaluate(()=>({url:location.hash,wm:document.querySelectorAll('.wm-row span').length,fs:getComputedStyle(document.querySelector('.wm-row span')).fontSize}));
  await page.screenshot({path:`/downloads/${name}.png`,fullPage:true});
  console.log(name,JSON.stringify(info),'errors:',errs.length?errs:'none');
  await page.close();
}
await b.close();server.close();
