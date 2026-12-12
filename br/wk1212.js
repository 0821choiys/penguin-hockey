// weekly 2026-12-12 checks. node wk1212.js <tall|wide|wideS> <lang>
//  1) a new player who skips the tutorial gets the home tour  2) landscape event screen: ▶ covers nothing, two columns
//  3) landscape result title is not cut with "…"  4) the achievement toast stays off the result title
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const mode=process.argv[2]||'tall',lang=process.argv[3]||'ko';
const VP={pc:{width:1000,height:620},tall:{width:390,height:844,isMobile:true,hasTouch:true},wide:{width:844,height:390,isMobile:true,hasTouch:true,isLandscape:true},wideS:{width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true}}[mode];
const FS=path.resolve('node_modules/@fontsource');
const fontCss=()=>['jua/index.css','fredoka/500.css','fredoka/700.css'].map(f=>fs.readFileSync(path.join(FS,f),'utf8').replace(/url\(\.\/files\//g,'url(https://fonts.gstatic.com/__fs/'+f.split('/')[0]+'/files/')).join('\n');
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+m);};
async function open(browser,seed){const page=await browser.newPage();const logs=[];page.on('pageerror',e=>logs.push(e.message));
  await page.setRequestInterception(true);
  page.on('request',r=>{const u=r.url();
    if(u.includes('three.min.js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync('node_modules/three/build/three.min.js')});
    if(u.startsWith('https://fonts.googleapis.com/'))return r.respond({status:200,contentType:'text/css',body:fontCss()});
    if(u.startsWith('https://fonts.gstatic.com/__fs/'))return r.respond({status:200,contentType:'font/woff2',body:fs.readFileSync(path.join(FS,u.split('/__fs/')[1]))});
    if(u.startsWith('file:'))return r.continue();r.abort();});
  await page.evaluateOnNewDocument(s=>{window.PH_GUIDE=1;if(s){window.PH_NODAILY=1;localStorage.setItem('penguinHockey.v1',s);}},seed);
  await page.goto('file://'+path.resolve('../penguin-hockey-improved.html')+'?lang='+lang,{waitUntil:'load'});await wait(2500);page.logs=logs;return page;}
const tapP=async(page,sel)=>{const b=await page.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.offsetParent)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},sel);if(!b)return false;if(VP.hasTouch)await page.touchscreen.tap(b.x,b.y);else await page.mouse.click(b.x,b.y);return true;};
(async()=>{
  const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:VP});
  // 1) fresh install, wait on the welcome question, then skip
  let page=await open(browser,null);
  ok(await page.evaluate(()=>document.getElementById('tutAsk').classList.contains('on')),'welcome question is up');
  await wait(4000);ok(!(await page.evaluate(()=>document.getElementById('guideDlg').classList.contains('on'))),'no tour over the question');
  ok(await tapP(page,'#tutNo'),'건너뛰기');for(let i=0;i<16&&!(await page.evaluate(()=>document.getElementById('guideDlg').classList.contains('on')));i++)await wait(500);await wait(400);
  const g=await page.evaluate(()=>{const d=document.getElementById('guideDlg'),h=d.querySelector('.gd-hole'),t=document.querySelector('.dock5 [data-hub="team"]');if(!h)return {on:d.classList.contains('on')};
    const a=h.getBoundingClientRect(),b=t.getBoundingClientRect();return {on:d.classList.contains('on'),lit:a.left<=b.left+1&&a.right>=b.right-1&&a.top<=b.top+1&&a.bottom>=b.bottom-1};});
  if(!g.on)console.log('dbg',await page.evaluate(()=>{const q=document.querySelector('.dock5 [data-hub="team"]'),r=q.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return JSON.stringify({ask:document.getElementById('tutAsk').className,t:t&&(t.id+'.'+t.className),r:[r.left,r.top,r.width],on:[...document.querySelectorAll('.on')].map(e=>e.id).join()});}));
  ok(g.on&&g.lit,'home tour starts after skipping, 내 팀 is lit '+JSON.stringify(g));
  ok(await tapP(page,'.dock5 [data-hub="team"]'),'press 내 팀');await wait(700);
  ok(await page.evaluate(()=>document.body.classList.contains('hub-open')),'the sheet really opened');
  ok(page.logs.length===0,'no page errors '+page.logs.join(' | '));await page.close();
  // 2–4) veteran
  const ALL=['basic','balanced','fast','defense','strong','king','macaroni','royal'];
  const VET=JSON.stringify({v:10,news18:true,points:1840,types:ALL,type:'fast',squad:['strong','defense',null],tut:{done:true,asked:true},rl:{intro:1},live:{guide:{sMenu:1,sCup:1,sMode:1}},
    login:{d:3,last:Math.floor(Date.now()/864e5),cyc:0,tot:3},stats:{played:24,wins:14,goals:61},profile:{name:'펭귄 감독'},set:{quality:'low',lang}});
  page=await open(browser,VET);const E=(f,...a)=>page.evaluate(f,...a);
  await E(()=>window.__PH.goScreen('sCup'));await wait(600);
  const c=await E(()=>{const R=s=>{const e=document.querySelector(s);return e?e.getBoundingClientRect():null;},f=R('#cupGo'),l=R('.cup-l'),r=R('.cup-r'),b=R('#sCup .pbody');
    const hit=(a,b)=>a&&b&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
    const kids=[...document.querySelectorAll('#cupBody .cup-l>*,#cupBody .cup-r>*')].filter(e=>hit(f,e.getBoundingClientRect())).map(e=>e.className);
    return {kids,two:l&&r&&r.left>=l.right-1,inView:f&&f.bottom<=innerHeight&&f.top>=0,lowR:r&&r.bottom<=b.bottom+1};});
  ok(c.inView&&c.kids.length===0,'▶ stage button covers nothing '+JSON.stringify(c.kids));
  if(VP.height<=520)ok(c.two,'landscape: cup left, friends right');
  // result title + toast
  await E(()=>window.__PH.cupGo());await wait(600);
  await E(()=>{const G=window.__PH.G;G.mine.score=2;G.mine.opp.score=0;window.__PH.endMatch();});
  for(let i=0;i<120;i++)await E(()=>{for(let k=0;k<2;k++)window.__PH.step(1/60);});await wait(500);
  const t=await E(()=>{const t=document.querySelector('#rTitle'),a=document.getElementById('achPop');a.className='on';a.innerHTML='<i>🏆</i><div><small>x</small><b>test</b></div><span>+10P</span>';
    const r=t.getBoundingClientRect(),p=a.getBoundingClientRect();return {ui:window.__PH.G.ui,cut:t.scrollWidth>t.clientWidth+1,over:r.left<p.right&&p.left<r.right&&r.top<p.bottom&&p.top<r.bottom,txt:t.textContent};});
  ok(t.ui==='sResult'&&!t.cut,'result title fits ('+t.txt+')');ok(!t.over,'achievement toast is off the title');
  await E(()=>window.__PH.goScreen('sMenu'));await wait(200);ok(!(await E(()=>document.body.classList.contains('ph-res'))),'result class cleared');
  ok(page.logs.length===0,'no page errors '+page.logs.join(' | '));
  console.log('TOTAL wk1212 '+mode+' '+lang+': '+pass+' passed, '+fail+' failed');await browser.close();process.exit(fail?1:0);
})();
