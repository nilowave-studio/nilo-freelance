import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage(); const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,140)); });
  await page.setViewport({width:w,height:h,deviceScaleFactor:2});
  await page.goto('https://nilowave.pages.dev/stories/hatshepsut/',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,10000));
  const st=await page.evaluate(()=>{
    const rows=document.getElementById('rows');
    return { status:(document.getElementById('statusLabel')||{}).textContent,
      rowsChildren: rows?rows.children.length:-1,
      text: rows?rows.innerText.replace(/\s+/g,' ').slice(0,110):'',
      imgs:[...document.images].length, loaded:[...document.images].filter(i=>i.naturalWidth>0).length,
      build:(document.querySelector('meta[name=build]')||{}).content,
      sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth };
  });
  await page.screenshot({path:`/tmp/live-${tag}.png`});
  console.log(tag, JSON.stringify(st));
  console.log(tag,'ERRS', errs.length?errs.slice(0,3):'none');
  await page.close();
}
await b.close();
