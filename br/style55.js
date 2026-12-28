// v55 lab: new decorations + shape trails on the built game. node style55.js [tag]
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const TAG=process.argv[2]||'s55';const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'shots','s55');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:{width:1200,height:800}});
  const p=await b.newPage();const logs=[];p.on('pageerror',e=>logs.push(e.message));p.on('console',m=>{if(m.type()==='error')logs.push(m.text().slice(0,200));});
  await p.setRequestInterception(true);p.on('request',r=>{const u=r.url();if(u.includes('three.min.js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync('node_modules/three/build/three.min.js')});if(u.startsWith('file:'))return r.continue();r.abort();});
  await p.evaluateOnNewDocument(()=>{window.PH_NODAILY=1;localStorage.setItem('penguinHockey.v1',JSON.stringify({v:10,news18:true,tut:{done:true,asked:true},set:{quality:'ultra',tod:'day',cond:false,events:false,items:false,rules:'off'}}));});
  await p.goto('file://'+path.join(ROOT,'penguin-hockey-improved.html'),{waitUntil:'load'});await wait(2500);
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;document.querySelectorAll('.screen').forEach(e=>e.classList.remove('on'));});
  const stage=(list,cam)=>p.evaluate((list,cam)=>{const P=window.__PH;if(window.__ab)for(const o of window.__ab)P.scene.remove(o);window.__ab=[];
    for(const it of list){const g=P.buildPenguin(it.k,it.team||'blue',it.hat||'none',{num:7});g.root.position.set(it.x,0,it.z||0);g.root.rotation.y=it.ry||0;g.stick.visible=false;P.scene.add(g.root);window.__ab.push(g.root);}
    const c=P.camera;c.position.set(cam[0],cam[1],cam[2]);c.lookAt(cam[3],cam[4],cam[5]);c.fov=cam[6]||40;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();P.shFit&&P.shFit();P.renderer.render(P.scene,c);},list,cam);
  const shot=async n=>{await wait(100);await p.evaluate(()=>{const P=window.__PH;P.renderer.render(P.scene,P.camera);});await p.screenshot({path:path.join(OUT,TAG+'_'+n+'.png')});console.log('saved',n);};
  const H=['cap','bow','shades','phones','antler','pirate','cowboy','wizard'],K=['basic','king','macaroni','fast','royal','strong','little','african'];
  await wait(50);await p.setViewport({width:1600,height:520});
  await stage(H.map((h,i)=>({k:K[i],x:(i-3.5)*1.45,ry:.35,hat:h,team:i%2?'red':'blue'})),[0,2.0,7.2,0,1.25,0,44]);await shot('hats_front');
  await stage(H.map((h,i)=>({k:K[i],x:(i-3.5)*1.45,ry:1.3,hat:h,team:i%2?'red':'blue'})),[0,2.0,7.2,0,1.25,0,44]);await shot('hats_side');
  await wait(50);await p.setViewport({width:1200,height:600});
  await p.evaluate(()=>{const P=window.__PH;for(const q of P.G.pengs)q.mesh&&(q.mesh.root.visible=false);});
  for(const [n,hs] of [['close1',H.slice(0,4)],['close2',H.slice(4)]]){await stage(hs.map((h,i)=>({k:'basic',x:(i-1.5)*1.5,ry:-.45+i*.3,hat:h})),[0,1.9,5.2,0,1.4,-20,38]);await wait(300);await shot(n);}
  // trails: every shape in a row on the ice
  await wait(50);await p.setViewport({width:1400,height:500});
  await p.evaluate(()=>{const P=window.__PH;if(window.__ab)for(const o of window.__ab)P.scene.remove(o);window.__ab=[];
    const keys=Object.keys(P.TR_SH);keys.forEach((k,i)=>{const c=P.TRAILS[k].col;for(let j=0;j<16;j++)P.shEmit(P.TR_SH[k],(i-3.5)*1.6+Math.random()*.6-.3,.3+Math.random()*.9,Math.random()*.8-.4,0,0,0,c,1.3);});
    P.shStep(.12);const c=P.camera;c.position.set(0,2.2,6.5);c.lookAt(0,.7,0);c.fov=48;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();P.renderer.render(P.scene,c);});
  await shot('trails');
  console.log('done',logs.join(' | ')||'ok');await b.close();})();
