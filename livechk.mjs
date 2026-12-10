import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage(); const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,110)); });
  await page.setViewport({width:w,height:h,deviceScaleFactor:3});
  await page.goto('https://nilowave.pages.dev/nilo-freelance/#/briefs',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1800));
  await page.evaluate(()=>{const btn=document.querySelector('[data-act="v9-brief-new"]'); if(btn) btn.click();});
  await new Promise(r=>setTimeout(r,900));
  const st=await page.evaluate(()=>{
    const cbs=[...document.querySelectorAll('input[type=checkbox]')];
    const c=cbs[0]; if(!c) return {n:0};
    const cs=getComputedStyle(c);
    return { n:cbs.length, w:cs.width, h:cs.height, border:cs.borderTopColor, bg:cs.backgroundColor,
      version:(document.body.innerText.match(/9\.9\.19[0-9a-z+.]*/i)||[''])[0],
      sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth };
  });
  console.log(tag,JSON.stringify(st),'ERRS',errs.length?errs.slice(0,3):'none');
  const el=await page.evaluateHandle(()=>{const c=document.querySelector('input[type=checkbox]');return c?c.closest('.chip-check'):null;});
  if(el.asElement()) await el.asElement().screenshot({path:`/tmp/live-chk-${tag}.png`});
  await page.close();
}
await b.close();
