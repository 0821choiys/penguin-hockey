// weekly 2026-12-21 checks. node wk1221.js <pc|tall|small|wide|wideS> <lang>
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const mode=process.argv[2]||'tall',lang=process.argv[3]||'ko';
const VP={small:{width:360,height:640,isMobile:true,hasTouch:true},pc:{width:1000,height:620},tall:{width:390,height:844,isMobile:true,hasTouch:true},wide:{width:844,height:390,isMobile:true,hasTouch:true,isLandscape:true},wideS:{width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true}}[mode];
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
async function shot2(page,n){fs.mkdirSync('shots/wk1221',{recursive:true});await page.screenshot({path:'shots/wk1221/'+mode+'_'+lang+'_'+n+'.jpg',type:'jpeg',quality:80});}
// a label is "broken" when it runs onto more lines than its words need: a CJK word split mid-word, or a Latin word cut
// no word of a tile name is split over two lines: every space-separated word (a whole CJK run) is wrapped in a span and must sit on one line, inside the tile
const split=`(btn)=>{const b=btn.querySelector('.tx>b');if(!b)return null;const out=[];const bb=btn.getBoundingClientRect();
  const nodes=[...b.childNodes].flatMap(n=>n.nodeType===3?[n]:n.id==='psTitle'?[...n.childNodes].filter(c=>c.nodeType===3):[]);
  for(const n of nodes){const words=n.textContent.split(/([\\s\\u200b]+)/);const frag=document.createDocumentFragment(),sp=[];
    for(const w of words){if(!w)continue;if(/^[\\s\\u200b]+$/.test(w)){frag.appendChild(document.createTextNode(w));continue;}const s=document.createElement('span');s.textContent=w;sp.push(s);frag.appendChild(s);}
    const par=n.parentNode,nx=n.nextSibling;par.replaceChild(frag,n);
    for(const s of sp){const rs=[...s.getClientRects()].filter(q=>q.width>0);const ys=new Set(rs.map(q=>Math.round(q.top)));const r=s.getBoundingClientRect();out.push({w:s.textContent,l:ys.size,in:r.right<=bb.right+1&&r.left>=bb.left-1});}
    const first=sp[0]?sp[0]:null;const t=document.createTextNode(n.textContent);if(first)par.insertBefore(t,first);sp.forEach(s=>s.remove());[...par.childNodes].forEach(c=>{if(c.nodeType===3&&c!==t&&/^[\\s\\u200b]*$/.test(c.textContent)&&c.textContent)c.remove();});}
  return out;}`;
(async()=>{
  const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:VP});
  const ALL=['basic','balanced','fast','defense','strong','king','macaroni','royal'];
  const VET=JSON.stringify({v:10,news18:true,points:1840,types:ALL,type:'fast',squad:['strong','defense',null],tut:{done:true,asked:true},rl:{intro:1},live:{guide:{sMenu:1,sCup:1,sMode:1,hubTeam:1,hubShop:1}},
    login:{d:3,last:Math.floor(Date.now()/864e5),cyc:0,tot:3},stats:{played:24,wins:14,goals:61},profile:{name:'펭귄 감독'},set:{quality:'low',lang}});
  const page=await open(browser,VET);const E=(f,...a)=>page.evaluate(f,...a);
  const check=async(sel,name)=>{const r=await E((sel,S)=>{const f=eval(S);return [...document.querySelectorAll(sel)].filter(b=>b.offsetParent).map(b=>({t:(b.querySelector('.tx>b')||b).textContent.trim().slice(0,22),fs:getComputedStyle(b.querySelector('.tx>b')||b).fontSize,ws:f(b)||[]}));},sel,split);
    const bad=r.filter(x=>x.ws.some(w=>w.l!==1||!w.in));
    ok(r.length>0&&!bad.length,name+': no tile name split mid-word, all inside ('+r.length+' tiles)'+(bad.length?' :: '+JSON.stringify(bad.map(x=>x.t+'@'+x.fs+' '+x.ws.map(w=>w.w+':'+w.l+(w.in?'':'!out')).join(','))):''));
    return r;};
  const home=await check('#sMenu>.wrap .hm-cta .btn.hm-b, #sMenu .hm-cta:not(.hm-sheet .hm-cta) .btn.hm-b','home');
  ok(home.every(x=>parseFloat(x.fs)>=13),'home: names never under 13 px '+JSON.stringify(home.map(x=>x.fs)));
  await shot2(page,'home');
  for(const k of ['team','shop']){await E(k=>window.__PH.hubOpen(k),k);await wait(450);await E(()=>document.getAnimations().forEach(a=>{try{a.finish();}catch(e){}}));await wait(100);
    const r=await check('#hub'+(k==='team'?'Team':'Shop')+' .hm-cta .btn.hm-b',k+' sheet');
    const fit=await E(k=>{const sh=document.getElementById(k==='team'?'hubTeam':'hubShop'),c=sh.querySelector('.hs-card').getBoundingClientRect(),last=Math.max(...[...sh.querySelectorAll('.hs-card .hm-b')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect().bottom));return {ok:c.top>=0&&last<=innerHeight-4,t:Math.round(c.top),last:Math.round(last),h:innerHeight};},k);
    ok(fit.ok,k+' sheet: the card and every tile in it are on screen '+JSON.stringify(fit));
    await shot2(page,'hub_'+k);await E(()=>window.__PH.hubClose&&window.__PH.hubClose());await wait(250);}
  ok(page.logs.length===0,'no page errors '+page.logs.slice(0,2).join(' | '));
  console.log('TOTAL wk1221 '+mode+' '+lang+': '+pass+' passed, '+fail+' failed');await browser.close();process.exit(fail?1:0);})();
