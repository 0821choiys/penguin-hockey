// Model lab: the penguins with the CURRENT v43 model (hat lab v53) into the built game (no rebuild).
// usage: node mlab.js [tag] [views]   views: close,all,hats,match,goalie (default all of them) → shots/mlab/<tag>_<view>.png
const chromium=require('@sparticuz/chromium');const puppeteer=require('puppeteer-core');const fs=require('fs'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const TAG=process.argv[2]||'lab',VIEWS=(process.argv[3]||'close,all,hats,match').split(',');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'shots','mlab');fs.mkdirSync(OUT,{recursive:true});
const FS=path.resolve(__dirname,'node_modules/@fontsource');
function html(){let s=fs.readFileSync(path.join(ROOT,'penguin-hockey-improved.html'),'utf8');
  for(const [a,b,f] of [['/*PKM:js*/','/*PKM:jsend*/','v43_model.js'],['/*P3:js*/','/*P3:jsend*/','v41_card.js']]){const i=s.indexOf(a),j=s.indexOf(b);if(i<0||j<0)throw new Error('marker '+a);s=s.slice(0,i+a.length)+fs.readFileSync(path.join(ROOT,f),'utf8')+s.slice(j);}
  return s;}
(async()=>{const b=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],executablePath:await chromium.executablePath(),headless:'shell',defaultViewport:{width:1200,height:800,deviceScaleFactor:1}});
  const p=await b.newPage();const logs=[];p.on('pageerror',e=>logs.push(e.message));p.on('console',m=>{if(m.type()==='error')logs.push(m.text().slice(0,200));});
  const URL='file://'+path.join(ROOT,'penguin-hockey-improved.html');
  await p.setRequestInterception(true);p.on('request',r=>{const u=r.url();if(u.split('?')[0]===URL)return r.respond({status:200,contentType:'text/html; charset=utf-8',body:html()});if(u.startsWith('file:'))return r.continue();r.abort();});
  await p.evaluateOnNewDocument(()=>{window.PH_NODAILY=1;localStorage.setItem('penguinHockey.v1',JSON.stringify({v:10,news18:true,tut:{done:true,asked:true},set:{quality:'ultra',tod:'day',cond:false,events:false,items:false,rules:'off'}}));});
  await p.goto(URL,{waitUntil:'load'});await wait(2500);
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;document.querySelectorAll('.screen').forEach(e=>e.classList.remove('on'));});
  const stage=(list,cam,vp)=>p.evaluate((list,cam)=>{const P=window.__PH;if(window.__ab)for(const o of window.__ab)P.scene.remove(o);window.__ab=[];
    for(const it of list){const g=P.buildPenguin(it.k,it.team||'blue',it.hat||'none',{num:it.num||7,goalie:!!it.goalie});g.root.position.set(it.x,0,it.z||0);g.root.rotation.y=it.ry||0;
      g.stick.visible=false;P.scene.add(g.root);window.__ab.push(g.root);}
    const c=P.camera;c.position.set(cam[0],cam[1],cam[2]);c.lookAt(cam[3],cam[4],cam[5]);c.fov=cam[6]||40;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();
    for(let i=0;i<3;i++)P.shFit&&P.shFit();P.renderer.render(P.scene,c);},list,cam);
  const shot=async n=>{await wait(120);await p.screenshot({path:path.join(OUT,TAG+'_'+n+'.png')});console.log('saved',n);};
  const H=['party','crown','propeller','santa','tophat','earmuff','flower','viking'];
  await p.setViewport({width:1600,height:520});
  await stage(H.map((h,i)=>({k:['basic','king','macaroni','fast','royal','strong','little','balanced'][i]||'basic',x:(i-(H.length-1)/2)*1.45,ry:.35,hat:h,team:i%2?'red':'blue'})),[0,2.0,7.2,0,1.25,0,44]);await shot('limhats');
  await p.setViewport({width:1200,height:600});
  await stage(['santa','viking','earmuff'].map((h,i)=>({k:'basic',x:(i-1)*1.6,ry:-.6+i*.6,hat:h})),[0,1.9,4.4,0,1.3,0,40]);await shot('limclose');
  console.log('done',logs.join(' | ')||'ok');await b.close();})();
