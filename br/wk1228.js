// weekly 2026-12-28 checks. node wk1228.js <pc|tall|small|wide|wideS> <lang>
//  1) 팀 편성 → 꾸미기: every row name (모자 / 트레일 / 펭귄 해금) is in view next to its chips wherever the list is scrolled
//  2) result screen: the achievement toast covers no result button (portrait 🧊 원정 win: it used to hide 「선택 강화」)
//  3) home: hmFit also runs without animation frames (「ペンギン遠征」 not split when rAF never fires)
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const mode=process.argv[2]||'tall',lang=process.argv[3]||'ko';
const VP={small:{width:360,height:640,isMobile:true,hasTouch:true},pc:{width:1000,height:620},tall:{width:390,height:844,isMobile:true,hasTouch:true},wide:{width:844,height:390,isMobile:true,hasTouch:true,isLandscape:true},wideS:{width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true}}[mode];
const FS=path.resolve(__dirname,'node_modules/@fontsource');
const fontCss=()=>['jua/index.css','fredoka/500.css','fredoka/700.css'].map(f=>fs.readFileSync(path.join(FS,f),'utf8').replace(/url\(\.\/files\//g,'url(https://fonts.gstatic.com/__fs/'+f.split('/')[0]+'/files/')).join('\n');
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+m);};
const OUT=path.join(__dirname,'shots','wk1228');fs.mkdirSync(OUT,{recursive:true});
async function open(browser,seed,noRaf){const page=await browser.newPage();const logs=[];page.on('pageerror',e=>logs.push(e.message));
  await page.setRequestInterception(true);
  page.on('request',r=>{const u=r.url();
    if(u.includes('three.min.js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js'))});
    if(u.startsWith('https://fonts.googleapis.com/'))return r.respond({status:200,contentType:'text/css',body:fontCss()});
    if(u.startsWith('https://fonts.gstatic.com/__fs/'))return r.respond({status:200,contentType:'font/woff2',body:fs.readFileSync(path.join(FS,u.split('/__fs/')[1]))});
    if(u.startsWith('file:'))return r.continue();r.abort();});
  await page.evaluateOnNewDocument((s,nr)=>{window.PH_NODAILY=1;if(nr)window.requestAnimationFrame=()=>0;localStorage.setItem('penguinHockey.v1',s);},seed,!!noRaf);
  await page.goto('file://'+(process.env.PH_HTML||path.resolve(__dirname,'../penguin-hockey-improved.html'))+'?lang='+lang,{waitUntil:'load'});await wait(2500);
  await page.evaluate(()=>document.fonts.ready);page.logs=logs;return page;}
(async()=>{
  const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:VP});
  const SAVE=JSON.stringify({v:10,news18:true,points:3000,types:['basic','fast'],type:'fast',squad:['basic',null,null],tut:{done:true,asked:true},rl:{intro:1},
    live:{guide:{sMenu:1,sSquad:1,sScout:1,sMode:1,sRun:1,hubTeam:1,hubShop:1,sCup:1}},login:{d:3,last:Math.floor(Date.now()/864e5),cyc:0,tot:3},
    stats:{played:24,wins:14,goals:61},profile:{name:'Ann'},set:{quality:'low',lang,cond:false,events:false,items:false,rules:'off',masc:'off',motion:true,size:2}});
  // ---- 1 + 2: animation frames stopped (SwiftShader is slow; the game is stepped by hand) ----
  let page=await open(browser,SAVE,true);let E=(f,...a)=>page.evaluate(f,...a);
  const shot=n=>page.screenshot({path:path.join(OUT,mode+'_'+lang+'_'+n+'.jpg'),type:'jpeg',quality:80});
  await E(()=>window.__PH.goScreen('sSquad'));await wait(700);
  const rows=await E(()=>[...document.querySelectorAll('#sqStyle .sq-st-row')].map((r,i)=>({i,l:(r.querySelector('.sq-st-l')||{}).textContent||'',n:r.querySelectorAll('.sq-chip').length})).filter(r=>r.n>4));
  ok(rows.length>=2,'꾸미기 has the long rows ('+rows.map(r=>r.l+':'+r.n).join(', ')+')');
  // scroll each long row's chips through the view: whenever chips of a row are on screen, that row's name must be on screen too, at the top of the visible part
  const bad=[];
  for(const r of rows){for(const f of [0,.35,.7,1]){const o=await E((i,f)=>{const row=document.querySelectorAll('#sqStyle .sq-st-row')[i],ch=[...row.querySelectorAll('.sq-chip')],c=ch[Math.min(ch.length-1,Math.floor(f*(ch.length-1)))];
      c.scrollIntoView({block:'center'});
      let sc=row.parentElement;while(sc&&sc!==document.body&&!(sc.scrollHeight>sc.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(sc).overflowY)))sc=sc.parentElement;
      const vr=sc&&sc!==document.body?sc.getBoundingClientRect():{top:0,bottom:innerHeight};const top=Math.max(0,vr.top),bot=Math.min(innerHeight,vr.bottom);
      const lb=row.querySelector('.sq-st-l').getBoundingClientRect(),cr=c.getBoundingClientRect();
      return {l:row.querySelector('.sq-st-l').textContent,f,chipIn:cr.top>=top-1&&cr.bottom<=bot+1,lblIn:lb.top>=top-1&&lb.bottom<=bot+1&&lb.height>0,lt:Math.round(lb.top),ct:Math.round(cr.top),vt:Math.round(top)};},r.i,f);
    if(o.chipIn&&!o.lblIn)bad.push(o);}}
  ok(bad.length===0,'every row name stays in view while its chips are on screen'+(bad.length?' '+JSON.stringify(bad.slice(0,3)):''));
  await E(()=>{const c=document.querySelector('#sqStyle [data-sqbuy]')||document.querySelector('[data-sqtrail="sh_spark"]');c&&c.scrollIntoView({block:'center'});});await wait(200);await shot('1_squad');
  // a 🧊 run win → result; an achievement pops
  await E(()=>window.__PH.goScreen('sMode'));await wait(300);
  for(const id of ['modeRun','runStart','runGo']){await E(i=>{const b=document.getElementById(i);b&&b.click();},id);await wait(id==='runGo'?1500:500);}
  const go=true;
  const started=await E(()=>window.__PH.G.cfg&&window.__PH.G.cfg.mode);ok(go&&started==='run','a 🧊 run match starts ('+started+')');
  await E(()=>{const P=window.__PH,G=P.G;G.mine.score=3;G.mine.opp.score=1;P.endMatch();for(let i=0;i<400&&!(G.result&&G.result.paid);i++)P.step(1/30);});await wait(600);
  const toast=async()=>E(()=>{const el=document.getElementById('achPop'),W=innerWidth,cs=getComputedStyle(el),w=el.offsetWidth,h=el.offsetHeight,rt=parseFloat(cs.right)||14;
    const bot=parseFloat(cs.bottom),top=isNaN(bot)||cs.bottom==='auto'?parseFloat(cs.top):innerHeight-bot-h,a={l:W-rt-w,r:W-rt,t:top,b:top+h};
    const hits=[...document.querySelectorAll('#sResult button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&Math.min(a.r,r.right)-Math.max(a.l,r.left)>2&&Math.min(a.b,r.bottom)-Math.max(a.t,r.top)>2;}).map(b=>b.innerText.replace(/\s+/g,' ').slice(0,18));
    const t=document.getElementById('rTitle').getBoundingClientRect();
    return {on:el.classList.contains('on'),ui:window.__PH.G.ui,hits,box:[a.l,a.t,a.r,a.b].map(Math.round),inView:a.t>=0&&a.b<=innerHeight,title:Math.min(a.b,t.bottom)-Math.max(a.t,t.top)>2&&Math.min(a.r,t.right)-Math.max(a.l,t.left)>2};});
  await E(()=>{const P=window.__PH;P.achQ.push({ico:'🧱',name:'Test',pts:40});P.achNext();});await wait(500);
  let T=await toast();
  ok(T.ui==='sResult'&&T.on,'the result screen is up and an achievement toast shows');
  ok(T.hits.length===0&&T.inView,'the toast covers no result button, inside the screen '+JSON.stringify(T));
  ok(!T.title,'…and not the result title (2026-12-12) '+JSON.stringify(T.box));
  // the result title: one line when it can be (portrait JA 「ステージ 1突 / 破！」 split mid-word)
  await wait(400);
  const RT=await E(()=>{const t=document.getElementById('rTitle'),rg=document.createRange();rg.selectNodeContents(t);const tops=new Set([...rg.getClientRects()].filter(q=>q.width>1).map(q=>Math.round(q.top/4)));
    return {txt:t.textContent.trim(),lines:tops.size,fs:getComputedStyle(t).fontSize,w:t.clientWidth,tw:Math.round(rg.getBoundingClientRect().width)};});
  ok(RT.lines===1||VP.height<=520,'result title on one line (the game fits it by itself) '+JSON.stringify(RT));
  await page.evaluate(()=>{for(const a of document.getAnimations()){try{a.finish();}catch(e){}}});await shot('2_result');
  ok(page.logs.length===0,'no page errors '+page.logs.slice(0,3).join(' | '));
  await page.close();
  // ---- 3: home with animation frames that never come ----
  if(VP.width<=520){page=await open(browser,SAVE,true);E=(f,...a)=>page.evaluate(f,...a);await E(()=>window.__PH.goScreen('sMenu'));await wait(900);
    const h=await E(()=>{const b=document.querySelector('#hmRun .tx>b');if(!b)return null;const txt=[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim();
      const longest=txt.split(/[\s\u200b]+/).sort((a,c)=>c.length-a.length)[0]||'';const s=document.createElement('span');s.style.cssText='white-space:nowrap;font:inherit;letter-spacing:inherit';s.textContent=longest;b.appendChild(s);
      const w=s.getBoundingClientRect().width;s.remove();return {txt,longest,w:Math.round(w),av:b.clientWidth,fs:getComputedStyle(b).fontSize};});
    ok(h&&h.w<=h.av+1,'home 🧊 tile name: the longest word fits on one line without animation frames '+JSON.stringify(h));
    await shot('3_home');await page.close();}
  await browser.close();
  console.log('TOTAL wk1228 '+mode+' '+lang+': '+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
