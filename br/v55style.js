// v55 browser check: penguins cannot be bought, new decorations + shape trails in 팀 편성, a match with a shape trail. node v55style.js <tall|wide|wideS|pc> <lang>
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const mode=process.argv[2]||'tall',lang=process.argv[3]||'ko';
const VP={pc:{width:1000,height:620},tall:{width:390,height:844,isMobile:true,hasTouch:true},wide:{width:844,height:390,isMobile:true,hasTouch:true,isLandscape:true},wideS:{width:740,height:360,isMobile:true,hasTouch:true,isLandscape:true}}[mode];
const FS=path.resolve('node_modules/@fontsource');const OUT=path.join(__dirname,'shots','s55');fs.mkdirSync(OUT,{recursive:true});
const fontCss=()=>['jua/index.css','fredoka/500.css','fredoka/700.css'].map(f=>fs.readFileSync(path.join(FS,f),'utf8').replace(/url\(\.\/files\//g,'url(https://fonts.gstatic.com/__fs/'+f.split('/')[0]+'/files/')).join('\n');
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+m);};
const SAVE=JSON.stringify({v:10,news18:true,points:3000,types:['basic','fast'],type:'fast',squad:['basic',null,null],tut:{done:true,asked:true},rl:{intro:1},live:{guide:{sMenu:1,sSquad:1,sScout:1,sMode:1}},
  login:{d:3,last:Math.floor(Date.now()/864e5),cyc:0,tot:3},stats:{played:5,wins:3,goals:9},set:{quality:'high',lang}});
(async()=>{
  const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:VP});
  const page=await browser.newPage();const logs=[];page.on('pageerror',e=>logs.push(e.message));
  await page.setRequestInterception(true);
  page.on('request',r=>{const u=r.url();
    if(u.includes('three.min.js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync('node_modules/three/build/three.min.js')});
    if(u.startsWith('https://fonts.googleapis.com/'))return r.respond({status:200,contentType:'text/css',body:fontCss()});
    if(u.startsWith('https://fonts.gstatic.com/__fs/'))return r.respond({status:200,contentType:'font/woff2',body:fs.readFileSync(path.join(FS,u.split('/__fs/')[1]))});
    if(u.startsWith('file:'))return r.continue();r.abort();});
  await page.evaluateOnNewDocument(s=>{window.PH_NODAILY=1;if(!sessionStorage.getItem('__s')){localStorage.setItem('penguinHockey.v1',s);sessionStorage.setItem('__s','1');}},SAVE);
  await page.goto('file://'+path.resolve('../penguin-hockey-improved.html')+'?lang='+lang,{waitUntil:'load'});await wait(2500);
  const E=(f,...a)=>page.evaluate(f,...a);const shot=n=>page.screenshot({path:path.join(OUT,mode+'_'+lang+'_'+n+'.jpg'),type:'jpeg',quality:80});
  const tap=async el=>{if(!(await E(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight-60)e.scrollIntoView({block:'center'});return true;},el)))return false;await wait(500);
    const b=await E(s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},el);
    if(VP.hasTouch)await page.touchscreen.tap(b.x,b.y);else await page.mouse.click(b.x,b.y);await wait(400);return true;};
  // two taps 0.45 s apart (the confirm window is 3 s; closer than ~0.3 s a phone counts a double tap)
  const tap2=async sel=>{await E(s=>document.querySelector(s).scrollIntoView({block:'center'}),sel);await wait(400);
    for(let i=0;i<2;i++){const b=await E(s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},sel);if(VP.hasTouch)await page.touchscreen.tap(b.x,b.y);else await page.mouse.click(b.x,b.y);await wait(450);}};
  await E(()=>{window.requestAnimationFrame=()=>0;});await wait(300);   // SwiftShader is slow: without this two taps land seconds apart
  await E(()=>window.__PH.goScreen('sSquad'));await wait(700);
  const row=await E(()=>{const c=[...document.querySelectorAll('#sqStyle [data-sqbuy]')];return {n:c.length,txt:c.map(x=>x.querySelector('small').textContent),price:c.some(x=>/\d+P/.test(x.textContent))};});
  ok(row.n>0&&!row.price&&row.txt.every(t=>t===row.txt[0]),'펭귄 해금 chips show no price ('+row.n+' × "'+row.txt[0]+'")');
  const p0=await E(()=>window.__PH.save.points);
  const k0=await E(()=>document.querySelector('#sqStyle [data-sqbuy]').dataset.sqbuy);
  await E(()=>document.querySelector('#sqStyle [data-sqbuy]').scrollIntoView({block:'center'}));await wait(200);await shot('1_squad_unlock');
  await tap('#sqStyle [data-sqbuy]');await tap('#sqStyle [data-sqbuy]');
  const a=await E(k=>({ui:window.__PH.G.ui,pts:window.__PH.save.points,own:window.__PH.save.types.includes(k)}),k0);
  ok(a.ui==='sScout'&&a.pts===p0&&!a.own,'tapping a locked penguin opens 뽑기, buys nothing ('+JSON.stringify(a)+')');
  await E(()=>window.__PH.goScreen('sSquad'));await wait(600);
  const ch=await E(()=>{const H=window.__PH.DECO,T=Object.keys(window.__PH.TR_SH);const hat=H.filter(k=>document.querySelector('[data-sqhat="'+k+'"]')).length,tr=T.filter(k=>document.querySelector('[data-sqtrail="'+k+'"]')).length;
    const cut=[...document.querySelectorAll('[data-sqhat],[data-sqtrail]')].filter(b=>b.scrollWidth>b.clientWidth+2).map(b=>b.textContent);return {hat,tr,cut};});
  ok(ch.hat===8&&ch.tr===8,'8 new decorations + 8 shape trails in 꾸미기 ('+ch.hat+' / '+ch.tr+')');ok(ch.cut.length===0,'no chip text cut '+ch.cut.join(' | '));
  // buy a decoration and a shape trail (two taps each), price = code
  for(const [sel,list,k] of [['[data-sqhat="wizard"]','hats','wizard'],['[data-sqtrail="sh_star"]','trails','sh_star']]){
    const q0=await E(()=>window.__PH.save.points),cost=await E((l,k)=>window.__PH[l==='hats'?'HATS':'TRAILS'][k].cost,list,k),shown=await E(s=>document.querySelector(s).textContent,sel);
    ok(shown.includes(cost+'P'),k+' chip shows '+cost+'P');
    await tap2(sel);const r=await E((l,k)=>({own:window.__PH.save[l].includes(k),pts:window.__PH.save.points}),list,k);ok(r.own&&r.pts===q0-cost,'bought '+k+' for '+cost+'P '+JSON.stringify(r)+' q0='+q0);}
  await E(()=>document.querySelector('[data-sqtrail="sh_star"]').scrollIntoView({block:'center'}));await wait(200);await shot('2_squad_style');
  ok(await E(()=>window.__PH.save.hat==='wizard'&&window.__PH.save.trail==='sh_star'),'equipped 마법사 모자 + 별가루');
  // a match: shapes appear behind our skaters
  await E(()=>{window.requestAnimationFrame=()=>0;window.__PH.startMatch({mode:'quick',size:3,time:60,diff:'easy'});});
  const live=await E(()=>{const P=window.__PH,G=P.G;let n=0;for(let i=0;i<200;i++){const p=G.player;p.vx=12;p.vz=3;P.step(1/60);}
    const m=P.scene.children.find(o=>o.isPoints&&o.material&&o.material.uniforms&&o.material.uniforms.map);if(!m)return {m:false};const al=m.geometry.attributes.alpha.array;for(const v of al)if(v>0)n++;
    const c=P.camera;P.renderer.render(P.scene,c);return {m:true,n,vis:m.visible};});
  ok(live.m&&live.vis&&live.n>3,'shape particles live in a match ('+JSON.stringify(live)+')');
  await shot('3_match');
  ok(logs.length===0,'no page errors '+logs.join(' | '));
  console.log('TOTAL v55style '+mode+' '+lang+': '+pass+' passed, '+fail+' failed');await browser.close();process.exit(fail?1:0);
})();
