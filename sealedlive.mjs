import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage(); const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,120)); });
  await page.setViewport({width:w,height:h,deviceScaleFactor:2});
  await page.goto('https://nilowave.pages.dev/nilo-freelance/index.html#/settings',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,2500));
  const st=await page.evaluate(()=>{
    const cbs=[...document.querySelectorAll('input[type=checkbox]')];
    const one=cbs[0];
    const cs=one?getComputedStyle(one):null;
    const foot=(document.body.innerText.match(/9\.9\.18[0-9a-z+.]*/i)||[''])[0];
    return { cbs:cbs.length, checked:cbs.filter(c=>c.checked).length,
      bg:cs?cs.backgroundColor:'', accent:cs?cs.accentColor:'', w:cs?cs.width:'',
      version:foot, cache:!!navigator.serviceWorker.controller,
      sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth };
  });
  await page.screenshot({path:`/tmp/sealed-live-${tag}.png`});
  console.log(tag, JSON.stringify(st), 'ERRS', errs.length?errs.slice(0,3):'none');
  await page.close();
}
await b.close();
