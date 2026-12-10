import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [w,h,tag] of [[1280,800,'1280'],[390,844,'390']]) {
  const page=await b.newPage();
  await page.setViewport({width:w,height:h,deviceScaleFactor:2});
  await page.goto('https://nilowave.pages.dev/stories/hatshepsut/',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,6000));
  const st=await page.evaluate(()=>{
    const st=document.getElementById('stage'), vp=document.getElementById('viewport'), rows=document.getElementById('rows');
    const cs=getComputedStyle(st);
    return { open:cs.getPropertyValue('--open').trim(), flip:cs.getPropertyValue('--flip').trim(),
      cls:st.className, vpScroll: vp?vp.scrollHeight:0, vpClient: vp?vp.clientHeight:0,
      stageH: Math.round(st.getBoundingClientRect().height) };
  });
  console.log(tag,JSON.stringify(st));
  await page.close();
}
await b.close();
