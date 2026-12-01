// v53 screens: hubs, event cup, guide, 경기 screen. usage: node live53.js <tall|wide|pc> <lang> <tag>
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const mode=process.argv[2]||'tall',lang=process.argv[3]||'ko',tag=process.argv[4]||'l53';
const VP={pc:{width:1000,height:620},tall:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1},wide:{width:844,height:390,isMobile:true,hasTouch:true,isLandscape:true,deviceScaleFactor:1}}[mode];
const FS=path.resolve('node_modules/@fontsource');
const fontCss=()=>['jua/index.css','fredoka/500.css','fredoka/700.css'].map(f=>fs.readFileSync(path.join(FS,f),'utf8').replace(/url\(\.\/files\//g,'url(https://fonts.gstatic.com/__fs/'+f.split('/')[0]+'/files/')).join('\n');
const ALL=['basic','balanced','fast','defense','strong','king','macaroni','royal'];
const VET=JSON.stringify({v:10,news18:true,points:1840,types:ALL,type:'fast',squad:['strong','defense',null],tut:{done:true,asked:true},rl:{intro:1},
  login:{d:3,last:Math.floor(Date.now()/864e5),cyc:0,tot:3},stats:{played:24,wins:14,goals:61,tourClears:1},profile:{name:'펭귄 감독'},set:{quality:'low',lang}});
(async()=>{
  const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:VP});
  const page=await browser.newPage();const logs=[];page.on('pageerror',e=>logs.push(e.message));
  await page.setRequestInterception(true);
  page.on('request',r=>{const u=r.url();
    if(u.includes('three.min.js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync('node_modules/three/build/three.min.js')});
    if(u.startsWith('https://fonts.googleapis.com/'))return r.respond({status:200,contentType:'text/css',body:fontCss()});
    if(u.startsWith('https://fonts.gstatic.com/__fs/')){return r.respond({status:200,contentType:'font/woff2',body:fs.readFileSync(path.join(FS,u.split('/__fs/')[1]))});}
    if(u.startsWith('file:'))return r.continue();r.abort();});
  await page.evaluateOnNewDocument(s=>{window.PH_NODAILY=1;window.PH_GUIDE=1;if(!sessionStorage.getItem('__s')){localStorage.setItem('penguinHockey.v1',s);sessionStorage.setItem('__s','1');}},VET);
  await page.goto('file://'+path.resolve('../penguin-hockey-improved.html')+'?lang='+lang,{waitUntil:'load'});await wait(3000);
  const E=(f,...a)=>page.evaluate(f,...a);const shot=n=>page.screenshot({path:'shots/'+tag+'_'+mode+'_'+lang+'_'+n+'.jpg',type:'jpeg',quality:80});
  const tap=async sel=>{const b=await E(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},sel);if(!b)return false;if(VP.hasTouch)await page.touchscreen.tap(b.x,b.y);else await page.mouse.click(b.x,b.y);await wait(450);return true;};
  await tap('[data-hub="team"]');await shot('1_team');
  await tap('#hubTeam .hm-stk');await wait(400);await shot('2_stick_guide');
  await E(()=>{const b=document.getElementById('guideOk');b&&b.click();});await wait(200);
  await E(()=>window.__PH.phBack());await wait(500);await shot('3_back_to_hub');
  await E(()=>window.__PH.hubClose());await tap('[data-hub="shop"]');await shot('4_shop');
  await E(()=>window.__PH.hubClose());await tap('#hmCup');await wait(300);await E(()=>{const b=document.getElementById('guideOk');b&&b.click();});await wait(200);await shot('5_cup');
  await E(()=>window.__PH.goScreen('sMode'));await wait(300);await shot('6_mode_guide');
  console.log('done',logs.join(' | ')||'no page errors');await browser.close();
})();
