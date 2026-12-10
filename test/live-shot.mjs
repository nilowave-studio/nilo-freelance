import puppeteer from 'puppeteer-core';
const URL='https://nilowave-studio.github.io/nilo-freelance/index.html';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
for(const [w,h,name] of [[1280,900,'live-print-1280'],[390,844,'live-print-390']]){
  const page=await b.newPage();
  const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await page.setViewport({width:w,height:h,deviceScaleFactor:2});
  await page.goto(URL+'#/clients',{waitUntil:'networkidle0'});
  await page.evaluate(()=>{
    NiloStore.upsert('clients',{id:'c1',name:'Acme Client',currency:'USD'});
    NiloStore.upsert('documents',{id:'d1',type:'invoice',number:'INV-9',clientId:'c1',projectId:'',currency:'USD',
      items:[{id:'i1',desc:'Design work',qty:2,price:500}],discountType:'percent',discountValue:0,taxRate:0,
      issueDate:'2026-12-01',dueDate:'2026-12-15',payments:[],status:'sent',notes:'',lang:'en',isNew:false,
      taxName:'',withholdingRate:0,lateFeeType:'percent',lateFeeValue:0,schedule:[],recurring:null,internalNotes:'pays late'});
    NiloStore.save();
  });
  await page.goto(URL+'#/doc/d1',{waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,900));
  const clicked=await page.evaluate(()=>{const b=document.querySelector('[data-act="ex-go"]');if(b){b.click();return true;}return false;});
  await new Promise(r=>setTimeout(r,1200));
  const info=await page.evaluate(()=>({url:location.hash,wm:document.querySelectorAll('.wm-row span').length,paper:!!document.querySelector('.paper'),
    internal:document.body.innerText.includes('pays late'),ver:(document.body.innerText.match(/v9\.9\.[0-9]+[^\s]*/)||[''])[0]}));
  await page.screenshot({path:`/downloads/${name}.png`,fullPage:true});
  console.log(name,JSON.stringify({clicked,...info}),'errors:',errs.length?errs:'none');
  await page.close();
}
await b.close();
