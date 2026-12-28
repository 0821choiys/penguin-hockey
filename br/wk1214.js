// weekly 2026-12-14 checks. node wk1214.js <pc|tall|wide|wideS> <lang>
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
async function shot2(page,n){fs.mkdirSync('shots/wk1214',{recursive:true});await page.screenshot({path:'shots/wk1214/'+mode+'_'+lang+'_'+n+'.jpg',type:'jpeg',quality:80});}
// a label is "broken" when it runs onto more lines than its words need: a CJK word split mid-word, or a Latin word cut
const lines=`(el)=>{const r=document.createRange();r.selectNodeContents(el);const ys=new Set([...r.getClientRects()].filter(q=>q.width>0).map(q=>Math.round(q.top)));return ys.size;}`;
(async()=>{
  const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:VP});
  const ALL=['basic','balanced','fast','defense','strong','king','macaroni','royal'];
  const VET=JSON.stringify({v:10,news18:true,points:1840,types:ALL,type:'fast',squad:['strong','defense',null],tut:{done:true,asked:true},rl:{intro:1},live:{guide:{sMenu:1,sCup:1,sMode:1,hubTeam:1,hubShop:1}},
    login:{d:3,last:Math.floor(Date.now()/864e5),cyc:0,tot:3},stats:{played:24,wins:14,goals:61},profile:{name:'펭귄 감독'},set:{quality:'low',lang}});
  const page=await open(browser,VET);const E=(f,...a)=>page.evaluate(f,...a);
  // 1) 내 팀 / 상점 sheets: every tile name on one line (landscape phones split 「スティック工房」 into 「スティッ / ク工房」)
  for(const k of ['team','shop']){
    await E(k=>window.__PH.hubOpen(k),k);await wait(500);
    const r=await E((k,L)=>{const n=eval(L),sh=document.getElementById(k==='team'?'hubTeam':'hubShop');
      return [...sh.querySelectorAll('.hm-cta .btn.hm-b')].filter(b=>b.offsetParent).map(b=>{const t=b.querySelector('.tx b')||b.querySelector('.tx')||b;const tb=t.getBoundingClientRect(),bb=b.getBoundingClientRect();const tn=[...t.childNodes].find(c=>c.nodeType===3&&c.textContent.trim());const sp=document.createElement('span');if(tn){tn.replaceWith(sp);sp.appendChild(tn);}const el1=[...t.children].find(c=>c.offsetParent&&c.textContent.trim());const nn=tn?n(sp):el1?n(el1):n(t);if(tn)sp.replaceWith(tn);
        return {t:t.textContent.trim().slice(0,24),n:nn,inside:tb.right<=bb.right+1&&tb.bottom<=bb.bottom+1,h:Math.round(bb.height)};});},k,lines);
    ok(r.length>0&&r.every(x=>x.n===1&&x.inside),k+' sheet: each tile name on one line, inside its tile '+JSON.stringify(r.map(x=>x.t+':'+x.n+(x.inside?'':'!out'))));
    await shot2(page,'hub_'+k);
    await E(()=>window.__PH.hubClose&&window.__PH.hubClose());await wait(300);
  }
  // 2) result title: never split mid-word (「1ステージ突 / 破！」)
  await E(()=>window.__PH.goScreen('sCup'));await wait(500);
  await E(()=>window.__PH.cupGo());await wait(600);
  await E(()=>{const G=window.__PH.G;G.mine.score=2;G.mine.opp.score=0;window.__PH.endMatch();});
  for(let i=0;i<120;i++)await E(()=>{for(let k=0;k<2;k++)window.__PH.step(1/60);});await wait(600);
  const t=await E(L=>{const n=eval(L),t=document.querySelector('#rTitle');return {ui:window.__PH.G.ui,txt:t.textContent,n:n(t),cut:t.scrollWidth>t.clientWidth+1,fs:getComputedStyle(t).fontSize,pts:(()=>{const p=document.getElementById('pts'),a=p&&p.getBoundingClientRect();if(!a||!a.width)return false;return [...document.querySelectorAll('#sResult .btn')].some(b=>{const q=b.getBoundingClientRect();return q.width&&q.left<a.right&&a.left<q.right&&q.top<a.bottom&&a.top<q.bottom;});})()};},lines);
  ok(!t.pts,'result buttons stay clear of the points pill');
  ok(t.ui==='sResult'&&t.n===1&&!t.cut,'result title on one line, not cut ('+t.txt+' · '+t.n+' lines · '+t.fs+')');
  await shot2(page,'result');
  ok(page.logs.length===0,'no page errors '+page.logs.join(' | '));
  console.log('TOTAL wk1214 '+mode+' '+lang+': '+pass+' passed, '+fail+' failed');await browser.close();process.exit(fail?1:0);
})();
