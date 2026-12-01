// Home screen as a returning player and as a brand-new player sees it (full page + what pops up). usage: node homecap52.js <tall|wide|pc> <tag>
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const mode=process.argv[2]||'tall',tag=process.argv[3]||'h';
const VP={pc:{width:1000,height:620},tall:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1},wide:{width:844,height:390,isMobile:true,hasTouch:true,isLandscape:true,deviceScaleFactor:1}}[mode];
const FS=path.resolve('node_modules/@fontsource');
const fontCss=()=>['jua/index.css','fredoka/500.css','fredoka/700.css'].map(f=>fs.readFileSync(path.join(FS,f),'utf8').replace(/url\(\.\/files\//g,'url(https://fonts.gstatic.com/__fs/'+f.split('/')[0]+'/files/')).join('\n');
const ALL=['basic','balanced','fast','defense','strong','king','macaroni','royal'];
const VET=JSON.stringify({v:10,news18:true,points:1840,types:ALL,type:'fast',squad:['strong','defense',null],tut:{done:true,asked:true},rl:{intro:1},
  login:{d:3,last:Math.floor(Date.now()/864e5),cyc:0,tot:3},stats:{played:24,wins:14,goals:61,tourClears:1},profile:{name:'펭귄 감독'},set:{quality:'low',lang:'ko'}});
(async()=>{
  const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:VP});
  const run=async(name,save)=>{
    const page=await browser.newPage();const logs=[];page.on('pageerror',e=>logs.push(e.message));
    await page.setRequestInterception(true);
    page.on('request',r=>{const u=r.url();
      if(u.includes('three.min.js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync('node_modules/three/build/three.min.js')});
      if(u.startsWith('https://fonts.googleapis.com/'))return r.respond({status:200,contentType:'text/css',body:fontCss()});
      if(u.startsWith('https://fonts.gstatic.com/__fs/')){return r.respond({status:200,contentType:'font/woff2',body:fs.readFileSync(path.join(FS,u.split('/__fs/')[1]))});}
      if(u.startsWith('file:'))return r.continue();r.abort();});
    await page.evaluateOnNewDocument(()=>{window.PH_NODAILY=1;});await page.evaluateOnNewDocument(s=>{if(s)localStorage.setItem('penguinHockey.v1',s);else localStorage.clear();},save);
    await page.goto('file://'+path.resolve('../penguin-hockey-improved.html'),{waitUntil:'load'});await wait(3000);
    await page.screenshot({path:'shots/'+tag+'_'+mode+'_'+name+'_a.jpg',type:'jpeg',quality:78});
    await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(건너뛰기|Skip)$/.test(b.textContent.trim()));b&&b.click();});await wait(600);
    await page.screenshot({path:'shots/'+tag+'_'+mode+'_'+name+'_b.jpg',type:'jpeg',quality:78});
    await page.screenshot({path:'shots/'+tag+'_'+mode+'_'+name+'_full.jpg',type:'jpeg',quality:70,fullPage:true});
    const info=await page.evaluate(()=>{const on=[...document.querySelectorAll('.on,[open]')].filter(e=>e.offsetParent&&/dlg|ov|modal|pop|Dlg/i.test(e.id+e.className)).map(e=>e.id||e.className).slice(0,8);
      const sc=document.querySelector('#sHome')||document.querySelector('.screen.on');const h=sc?sc.scrollHeight:0;
      const btn=[...document.querySelectorAll('#sHome button,#sHome .tile,#sHome [data-go]')].filter(e=>e.offsetParent).length;return {on,h,btn};});
    console.log(name,JSON.stringify(info),logs.join('|'));
    await page.close();
  };
  await run('vet',VET);await run('new','');
  await browser.close();
})();
