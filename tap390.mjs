import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const page=await b.newPage();
await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await page.goto('https://nilowave.pages.dev/stories/hatshepsut/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,8000));
const before=await page.evaluate(()=>({cls:(document.getElementById('book')||{}).className, hint:(document.body.innerText.match(/دوس|اضغط|افتح|tap|انقر/gi)||[]).join('|')}));
await page.screenshot({path:'/tmp/tap-before.png'});
try { await page.tap('#book'); } catch(e) { await page.click('#book'); }
await new Promise(r=>setTimeout(r,2500));
const after=await page.evaluate(()=>({cls:(document.getElementById('book')||{}).className, rows:(document.getElementById('rows')||{children:[]}).children.length, text:(document.getElementById('rows')||{innerText:''}).innerText.replace(/\s+/g,' ').slice(0,90)}));
await page.screenshot({path:'/tmp/tap-after.png'});
console.log('BEFORE',JSON.stringify(before));
console.log('AFTER ',JSON.stringify(after));
await b.close();
