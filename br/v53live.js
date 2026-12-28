// v53 in a real browser: the simpler home (3 big buttons + dock of 5), the 내 팀 / 상점 sheets, ⭐ the weekly event cup (a real match, reward row = paid),
// ⏳ limited items bought with real taps, first-open guides (once), back button order, layout (nothing overlaps / spills), translation.
// usage: node v53live.js <pc|tall|wide|wideS> <lang>
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const mode=process.argv[2]||'tall',lang=process.argv[3]||'ko';
const VP={pc:{width:1000,height:620},tall:{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1},wide:{width:844,height:390,isMobile:true,hasTouch:true,isLandscape:true,deviceScaleFactor:1},
  wideS:{width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true,deviceScaleFactor:1}}[mode];
const FS=path.resolve(__dirname,'node_modules/@fontsource');
const fontCss=()=>['jua/index.css','fredoka/500.css','fredoka/700.css'].map(f=>fs.readFileSync(path.join(FS,f),'utf8').replace(/url\(\.\/files\//g,'url(https://fonts.gstatic.com/__fs/'+f.split('/')[0]+'/files/')).join('\n');
const ALL=['basic','balanced','fast','defense','strong','king','macaroni','royal'];
const SAVE=JSON.stringify({v:10,news18:true,points:1000,types:ALL,type:'fast',squad:['strong','defense',null],tut:{done:true,asked:true},rl:{intro:1},
  login:{d:3,last:Math.floor(Date.now()/864e5),cyc:0,tot:3},stats:{played:24,wins:14,goals:61,tourClears:1},profile:{name:'Ann'},
  set:{quality:'low',lang,cond:false,events:false,items:false,rules:'off',masc:'off',motion:true,size:2}});
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+m);};
(async()=>{
  const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:VP});
  const page=await browser.newPage();const logs=[];page.on('pageerror',e=>logs.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::ERR|Failed to load resource/.test(m.text()))logs.push('CONSOLE '+m.text().slice(0,200));});
  await page.setRequestInterception(true);
  page.on('request',r=>{const u=r.url();
    if(u.includes('three.min.js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js'))});
    if(u.startsWith('https://fonts.googleapis.com/'))return r.respond({status:200,contentType:'text/css',body:fontCss()});
    if(u.startsWith('https://fonts.gstatic.com/__fs/'))return r.respond({status:200,contentType:'font/woff2',body:fs.readFileSync(path.join(FS,u.split('/__fs/')[1]))});
    if(u.startsWith('file:'))return r.continue();r.abort();});
  await page.evaluateOnNewDocument(s=>{window.PH_NODAILY=1;window.PH_GUIDE=1;window.requestAnimationFrame=()=>0;if(!sessionStorage.getItem('__s')){localStorage.setItem('penguinHockey.v1',s);sessionStorage.setItem('__s','1');}},SAVE);
  await page.goto('file://'+path.resolve(__dirname,'../penguin-hockey-improved.html')+'?lang='+lang,{waitUntil:'load'});await wait(3000);
  await page.evaluate(()=>document.fonts.ready);
  const E=(f,...a)=>page.evaluate(f,...a);const OUT=path.join(__dirname,'shots','v53');fs.mkdirSync(OUT,{recursive:true});
  const shot=n=>page.screenshot({path:path.join(OUT,mode+'_'+lang+'_'+n+'.jpg'),type:'jpeg',quality:80});
  const tap=async sel=>{const b=await E(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return {x:r.left+r.width/2,y:r.top+r.height/2,top:!!(t&&(t===e||e.contains(t))),vis:r.width>0&&r.height>0};},sel);
    if(!b||!b.vis)return 'missing';if(VP.hasTouch)await page.touchscreen.tap(b.x,b.y);else await page.mouse.click(b.x,b.y);await wait(380);return b.top?true:'covered';};
  const pump=async s=>{for(let i=0;i<s*30;i++){await E(()=>{for(let k=0;k<2;k++)window.__PH.step(1/60);});}};
  // overlap / spill check of visible elements in a box
  const layout=sel=>E(sel=>{const root=document.querySelector(sel);if(!root)return ['no '+sel];const bad=[];const W=innerWidth,H=innerHeight;
    const els=[...root.querySelectorAll('button')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden');
    for(const e of els){const r=e.getBoundingClientRect();if(r.right>W+1||r.bottom>H+1||r.left<-1||r.top<-1)bad.push('out '+(e.id||e.className).slice(0,30));
      for(const t of e.querySelectorAll('b,small,span'))if(t.scrollWidth>t.clientWidth+2&&getComputedStyle(t).textOverflow!=='ellipsis'&&getComputedStyle(t).overflow!=='visible')bad.push('clip '+t.textContent.slice(0,20));}
    for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i].getBoundingClientRect(),b=els[j].getBoundingClientRect();
      if(els[i].contains(els[j])||els[j].contains(els[i]))continue;const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(ox>2&&oy>2)bad.push('overlap '+(els[i].id||els[i].className).slice(0,20)+' / '+(els[j].id||els[j].className).slice(0,20));}
    return bad;},sel);
  // ---- the home tour: you press the lit control yourself (owner 2026-12-01: menu guides like other games → "직접 눌러서 하게 해야지") ----
  {const on=()=>E(()=>document.getElementById('guideDlg').classList.contains('on'));
   let t0=Date.now();while(Date.now()-t0<6000&&!await on())await wait(200);
   const lit=sel=>E(sel=>{const h=document.querySelector('.gd-hole'),q=document.querySelector(sel),b=document.querySelector('.gd-bub');if(!h||!q||!b)return null;
     const a=h.getBoundingClientRect(),r=q.getBoundingClientRect(),c=b.getBoundingClientRect(),cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
     return {inside:a.left<=cl(r.left,4,innerWidth)+1&&a.top<=cl(r.top,4,innerHeight)+1&&a.right>=cl(r.right,0,innerWidth-4)-1&&a.bottom>=cl(r.bottom,0,innerHeight-4)-1,
       clear:c.bottom<=a.top+1||c.top>=a.bottom-1||c.right<=a.left+1||c.left>=a.right-1,onScreen:c.left>=0&&c.top>=0&&c.right<=innerWidth&&c.bottom<=innerHeight,
       n:b.querySelector('.gd-n').textContent,txt:b.querySelector('p').textContent,next:!!document.getElementById('guideOk')};},sel);
   await wait(400);let g=await lit('.dock5 [data-hub="team"]');
   ok(g&&g.inside,'home tour step 1: the spotlight sits on 내 팀 in the dock');
   ok(g&&g.clear&&g.onScreen,'the coach bubble is on screen and does not cover the lit button');
   ok(g&&!g.next&&/^1 \/ \d+$/.test(g.n),'no 다음 button: you have to press it (“'+(g&&g.txt)+'”)');
   await shot('0_tour');
   const r1=await tap('.hm-quick');
   ok(r1!==true&&await E(()=>window.__PH.G.ui==='sMenu'&&!window.__PH.G.cfg.mode||window.__PH.G.ui==='sMenu')&&await on()&&await E(()=>/^1 \//.test(document.querySelector('.gd-n').textContent)),'tapping anywhere else does nothing (빠른 경기 is blocked, still step 1)');
   ok(await tap('.dock5 [data-hub="team"]')===true,'press the lit 내 팀');await wait(400);
   ok(await E(()=>document.getElementById('hubTeam').classList.contains('on')),'… it really opens the 내 팀 sheet');
   g=await lit('#hubTeam .hm-stk');ok(g&&g.inside&&/^2 \//.test(g.n),'step 2: the spotlight moves to 스틱 공방 inside the sheet');
   await shot('0_tour2');
   ok(await tap('#hubTeam .hm-stk')===true&&await E(()=>window.__PH.G.ui==='sStick'),'press it → 스틱 공방 opens');
   t0=Date.now();while(Date.now()-t0<3000&&!await E(()=>document.getElementById('guideDlg').classList.contains('on')&&/^1 \//.test((document.querySelector('.gd-n')||{}).textContent||'')))await wait(150);await wait(400);
   g=await lit('.stk-part:not(.on)');ok(g&&g.inside,'스틱 공방 continues the tips: the other stick part is lit');
   const part0=await E(()=>document.querySelector('.stk-part.on').textContent);
   await tap('.stk-part:not(.on)');await wait(500);
   ok(await E(p=>document.querySelector('.stk-part.on').textContent!==p,part0),'pressing it really switches the part');
   await shot('3_guide');
   if(await on()){ok(await tap('#guideSkip')===true,'건너뛰기');}
   ok(!await on(),'the tips end');
   await E(()=>window.__PH.goScreen('sMenu'));await wait(2500);
   ok(await E(()=>!document.getElementById('guideDlg').classList.contains('on')&&!document.querySelector('.hm-sheet.on')||!document.getElementById('guideDlg').classList.contains('on')),'the tour does not come back');
   await E(()=>window.__PH.hubClose());}
  // ---- home ----
  const home=await E(()=>{const vis=s=>{const e=document.querySelector(s);return !!(e&&e.offsetParent&&e.getBoundingClientRect().width>0);};
    const d=[...document.querySelectorAll('.dock.dock5 button')].map(b=>b.getBoundingClientRect().top);
    return {quick:vis('.hm-quick'),run:vis('#hmRun'),rk:vis('.rkbtn'),cup:vis('#hmCup'),old:['.mkbtn','#menuPass','.hm-stk','.hm-kit','.hm-modes','#menuGoals'].filter(s=>{const e=document.querySelector('#sMenu .home '+s);return e&&e.offsetParent;}),
      dock:d.length,row:d.length&&Math.max(...d)-Math.min(...d)<4,sub:document.getElementById('cupSub').textContent};});
  ok(home.quick&&home.run&&home.rk&&home.cup,'home: 빠른 경기 · 원정 · 티어 · 이번 주 이벤트 visible');
  ok(home.old.length===0,'the old tiles are off the home screen ('+home.old.join(',')+')');
  ok(home.dock===6&&home.row,'dock: 6 buttons in one row (친구 has its own)');
  ok(/\d/.test(home.sub),'event card: '+home.sub);
  let bad=await layout('#sMenu');ok(bad.length===0,'home layout: nothing overlaps or spills '+bad.slice(0,4).join(' | '));
  await shot('1_home');
  // ---- 내 팀 sheet → 스틱 공방 → guide once → back → sheet again → back → home ----
  ok(await tap('[data-hub="team"]')===true,'tap 내 팀');
  ok(await E(()=>document.getElementById('hubTeam').classList.contains('on')),'the 내 팀 sheet opens');
  bad=await layout('#hubTeam');ok(bad.length===0,'sheet layout '+bad.slice(0,4).join(' | '));
  await shot('2_team');
  ok(await tap('#hubTeam .hm-stk')===true&&await E(()=>window.__PH.G.ui==='sStick'),'스틱 공방 from the sheet');
  ok(await E(()=>!document.getElementById('guideDlg').classList.contains('on')),'tips seen once: no second time');
  await E(()=>window.__PH.phBack());await wait(350);
  ok(await E(()=>window.__PH.G.ui==='sMenu'&&document.getElementById('hubTeam').classList.contains('on')),'back from 스틱 공방 → home with the 내 팀 sheet open again');
  await E(()=>window.__PH.phBack());await wait(250);
  ok(await E(()=>window.__PH.G.ui==='sMenu'&&!document.querySelector('.hm-sheet.on')),'back again closes the sheet');
  await E(()=>window.__PH.goScreen('sMenu'));await wait(250);
  // ---- 상점: limited items ----
  ok(await tap('[data-hub="shop"]')===true&&await E(()=>document.getElementById('hubShop').classList.contains('on')),'상점 sheet');
  const lim=await E(()=>{const P=window.__PH,c=P.limCur(),b=document.querySelector('[data-lim="hats:'+c.h+'"]');return {h:c.h,cost:P.HATS[c.h].cost,txt:b?b.textContent:'',pts:P.save.points};});
  ok(await E(()=>{const x=document.querySelector('#hubShop .hs-x').getBoundingClientRect(),t=document.elementFromPoint(x.left+x.width/2,x.top+x.height/2);return !!(t&&t.closest('.hs-x'));}),'the sheet’s ✕ is not covered (points chip moves into the sheet)');
  ok(lim.txt.includes(String(lim.cost)),'limited hat '+lim.h+' shows its price '+lim.cost+'P ('+lim.txt+')');
  bad=await layout('#hubShop');ok(bad.length===0,'shop layout '+bad.slice(0,4).join(' | '));
  await shot('4_shop');
  await tap('[data-lim="hats:'+lim.h+'"]');ok(await E(h=>!window.__PH.save.hats.includes(h),lim.h),'first tap asks');
  await tap('[data-lim="hats:'+lim.h+'"]');
  const after=await E(h=>({own:window.__PH.save.hats.includes(h),hat:window.__PH.save.hat,pts:window.__PH.save.points}),lim.h);
  ok(after.own&&after.hat===lim.h&&after.pts===lim.pts-lim.cost,'second tap buys + wears it: '+lim.pts+' → '+after.pts+'P');
  await E(()=>window.__PH.hubClose());await wait(1800);   // let the purchase toast fade
  // ---- ⭐ the event cup: a real match, the result row = paid ----
  {const r=await tap('#hmCup');const who=await E(()=>{const e=document.querySelector('#hmCup').getBoundingClientRect();const t=document.elementFromPoint(e.left+e.width/2,e.top+e.height/2);return (t?(t.id||t.className||t.tagName):'none')+' '+Math.round(e.top)+'-'+Math.round(e.bottom)+' ui '+window.__PH.G.ui;});
   ok(r===true&&await E(()=>window.__PH.G.ui==='sCup'),'이번 주 이벤트 → the cup screen ('+r+' · '+who+')');}
  await wait(500);await E(()=>{const d=document.getElementById('guideDlg');d.classList.remove('on');});
  const cs=await E(()=>{const P=window.__PH,L=P.LV;return {nodes:document.querySelectorAll('.cr-n').length,txt:[...document.querySelectorAll('.cr-n small')].map(e=>e.textContent).join(','),want:L.cup.pay.map((p,i)=>'+'+(p+(i===4?L.cup.clear:0))).join(','),go:!!document.getElementById('cupGo')};});
  ok(cs.nodes===5&&cs.txt===cs.want,'5 stages, rewards on screen = code ('+cs.txt+')');
  bad=await layout('#sCup');ok(bad.length===0,'cup layout '+bad.slice(0,4).join(' | '));
  await shot('5_cup');
  // weekly 2026-12-07: on landscape phones ▶ sat over the friend ranking and the right half was empty
  const cov=await E(()=>{const g=document.getElementById('cupGo'),w=document.querySelector('#cupBody .wk-h');if(!g||!w)return 'missing';const a=g.getBoundingClientRect(),b=document.getElementById('cupBody').getBoundingClientRect(),c=w.getBoundingClientRect();
    const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);return (ox>2&&oy>2?'▶ over the body '+Math.round(ox)+'×'+Math.round(oy)+' ':'')+(c.bottom>Math.min(innerHeight,b.bottom)+1?'friends title below the fold ('+Math.round(c.bottom)+')':'');});
  ok(!cov,'cup: ▶ is clear of the cup / friends and the friends title is on screen '+cov);
  ok(await tap('#cupGo')===true,'▶ 1단계 도전');await pump(1);
  ok(await E(()=>window.__PH.G.cfg&&window.__PH.G.cfg.mode==='cup'&&window.__PH.G.cfg.cup.st===1),'a cup match is on');
  const p0=await E(()=>window.__PH.save.points);
  await E(()=>{const G=window.__PH.G;G.mine.score=2;G.mine.opp.score=0;window.__PH.endMatch();});await pump(4);
  const res=await E(()=>{const R=window.__PH.G.result,rows=[...document.querySelectorAll('#sResult .rs-row')].map(e=>e.textContent.replace(/\s+/g,' ').replace(/[\d,]+ ?P$/,'')+'='+((e.querySelector('[data-to]')||{}).dataset||{}).to);return {ui:window.__PH.G.ui,extra:R&&R.extra,total:R&&R.total,rows,st:window.__PH.cupCur().st};});
  const p1=await E(()=>window.__PH.save.points);
  ok(res.extra===await E(()=>window.__PH.LV.cup.pay[0])&&res.st===2,'win → stage reward '+res.extra+'P, stage 2 next');
  ok(res.rows.some(r=>r.endsWith('='+res.extra)&&/1/.test(r)),'the result shows the reward row ('+res.rows.join(' / ').slice(0,160)+')');
  ok(p1-p0===res.total,'paid = result total ('+(p1-p0)+' = '+res.total+')');
  await shot('6_result');
  // ---- 경기 tab: 목표 on top ----
  await E(()=>window.__PH.goScreen('sMenu'));await wait(300);await tap('.dock5 [data-go="sMode"]');
  await wait(500);await E(()=>document.getElementById('guideDlg').classList.remove('on'));
  ok(await E(()=>window.__PH.G.ui==='sMode'&&!!document.querySelector('#modeGoals')&&document.querySelector('.modes .mode')===document.querySelector('#modeGoals')),'경기: 오늘의 목표 is the first card');
  // ---- 친구 has its own dock button (owner 2026-12-01), not in 경기 모드 ----
  ok(await E(()=>!document.querySelector('#sMode #modeFriend')),'친구 is no longer a card in 경기');
  await E(()=>window.__PH.goScreen('sMenu'));await wait(250);
  ok(await tap('.dock5 [data-go="sFriend"]')===true&&await E(()=>window.__PH.G.ui==='sFriend'),'the 친구 dock button opens 친구');
  await wait(500);await E(()=>document.getElementById('guideDlg').classList.remove('on'));
  await E(()=>window.__PH.phBack());await wait(300);ok(await E(()=>window.__PH.G.ui==='sMenu'),'back → home');
  // ---- translation: no Hangul left on these screens ----
  if(lang!=='ko'){const han=await E(()=>{const t=[...document.querySelectorAll('#sMenu .home, .dock5, .hm-sheet, #sCup, #modeGoals')].map(e=>e.innerText).join(' ');const m=t.match(/[가-힣]+/g)||[];return m.filter(x=>x!=='Ann').slice(0,6);});
    ok(han.length===0,'no Korean left in '+lang+' ('+han.join(',')+')');}
  ok(logs.length===0,'no page errors '+logs.slice(0,5).join(' | '));
  console.log('TOTAL v53live '+mode+' '+lang+': '+pass+' passed, '+fail+' failed');await browser.close();process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
