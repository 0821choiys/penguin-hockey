/* ================= v55: penguins only from 뽑기 / 이적시장 · more head decorations · shape trails ================= */
// Owner 2026-12-15: "펭귄을 이적시장이나 뽑기말고 못사게하고 스킨하고 트레일 더 만들어". Picked in the question: reward penguins stay
// (fish-pass card slots, 대표 선발전 first win, tier-season reward); "스킨" = more head decorations like the hats; trails = different SHAPES.
// ---------- 🐧 no more buying a penguin with points (squad chips, select screen, any caller) ----------
const TYPE_GET=()=>__L('펭귄은 뽑기나 이적시장에서만 얻을 수 있어요');
function typeBuyBlocked(list,k){if(list!=='types'||save.types.includes(k))return false;
  flashMsg(TYPES[k]&&TYPES[k].exclusive?__L('🔒 개발자 티어(레이팅 2100) 달성 또는 설정의 코드 입력으로 얻을 수 있어요'):'🥚 '+TYPE_GET());try{SFX.ui();}catch(e){}return true;}
{const o=sqBuy;sqBuy=function(list,k){if(typeBuyBlocked(list,k))return false;return o.apply(this,arguments);};}
{const o=buyConfirm;buyConfirm=function(b,list,k){if(typeBuyBlocked(list,k))return;return o.apply(this,arguments);};}
{const o=tryUse;tryUse=function(list,k){if(typeBuyBlocked(list,k))return;return o.apply(this,arguments);};}
// the select screen still lists every penguin: a locked one says where it comes from instead of a price
{const o=renderSelect;renderSelect=function(){const r=o.apply(this,arguments);try{document.querySelectorAll('#typeList .card.lock').forEach(c=>{const k=c.dataset.type,s=c.querySelector('.cs');
  if(s&&TYPES[k]&&!TYPES[k].exclusive)s.textContent='🔒 '+__L('뽑기 · 이적시장');});}catch(e){}return r;};}
// ---------- 🎩 more decorations (built like the old hats: +z = the face, head centre ≈ (0, 1.45, 0), crown top ≈ 1.82) ----------
const DECO=['cap','bow','shades','phones','antler','pirate','cowboy','wizard'];
{const o=buildHat;buildHat=function(key,col){
  if(!DECO.includes(key))return o.apply(this,arguments);
  const g=new T.Group(),M=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r==null?.6:r,metalness:m||0}),add=(m,x,y,z,rx,ry,rz)=>{m.position.set(x,y,z);if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;g.add(m);return m;};
  if(key==='cap'){const mt=teamMat(col,.7),wh=M(0xf4f6fa,.8);   // 야구모자: crown in the team colour, white front panel + brim
    const cap=new T.Mesh(new T.SphereGeometry(.39,28,14,0,TAU,0,Math.PI*.5),mt);cap.scale.y=.7;add(cap,0,1.56,0);
    const fr=new T.Mesh(new T.SphereGeometry(.392,16,10,Math.PI*.33,Math.PI*.34,Math.PI*.08,Math.PI*.36),wh);fr.scale.y=.7;add(fr,0,1.56,0);
    const br=new T.Mesh(new T.CylinderGeometry(.27,.27,.03,24,1,false,-Math.PI*.5,Math.PI),mt);br.scale.z=1.05;add(br,0,1.57,.22,-.12);
    g.add(ell(wh,.05,.035,.05,0,1.84,0,8));}
  else if(key==='bow'){const pk=M(0xff6fa8,.55),dk=M(0xd94784,.6);   // 리본: a big ribbon bow on one side
    for(const s of[-1,1])add(ell(pk,.15,.1,.06,0,0,0,14),.14+s*.15,1.8,.12,0,0,s*.35);
    add(ell(dk,.055,.06,.06,0,0,0,10),.14,1.8,.13);
    for(const s of[-1,1]){const t=new T.Mesh(new T.BoxGeometry(.07,.2,.02),pk);add(t,.14+s*.06,1.68,.13,0,0,s*.35);}}
  else if(key==='shades'){const fr=teamMat(col,.35,.2),ln=new T.MeshStandardMaterial({color:0x0d1016,roughness:.1,metalness:.5,transparent:true,opacity:.86});   // 선글라스: two round lenses over the eyes, arms back to the ears
    for(const s of[-1,1]){const L=new T.Group();L.position.set(s*.265,1.445,.335);L.rotation.y=s*.62;g.add(L);
      const lens=new T.Mesh(new T.CylinderGeometry(.115,.115,.03,22),ln);lens.rotation.x=Math.PI/2;L.add(lens);
      const rim=new T.Mesh(new T.TorusGeometry(.117,.018,8,24),fr);L.add(rim);
      const arm=new T.Mesh(new T.BoxGeometry(.022,.022,.36),fr);add(arm,s*.355,1.47,.1,0,s*.12,0);}
    const br=new T.Mesh(new T.TorusGeometry(.07,.016,6,12,Math.PI),fr);add(br,0,1.46,.4);}
  else if(key==='phones'){const dk=M(0x23272f,.35,.4),mt=teamMat(col,.4,.25);   // 헤드폰: a band over the head, big cups on the sides
    const a=new T.Mesh(new T.TorusGeometry(.4,.038,10,30,Math.PI),dk);add(a,0,1.48,0);
    for(const s of[-1,1]){const c=new T.Mesh(new T.CylinderGeometry(.15,.15,.11,22),mt);add(c,s*.41,1.45,0,0,0,Math.PI/2);
      const p=new T.Mesh(new T.CylinderGeometry(.1,.1,.03,18),dk);add(p,s*.47,1.45,0,0,0,Math.PI/2);}}
  else if(key==='antler'){const br=M(0x8a5a35,.75),bd=teamMat(col,.6);   // 순록 뿔: a band + two branched antlers
    const b=new T.Mesh(new T.TorusGeometry(.37,.035,8,28,Math.PI),bd);add(b,0,1.5,0);
    for(const s of[-1,1]){const at=(h,r,x,y,z,rz,rx)=>{const c=new T.Mesh(new T.CylinderGeometry(r*.6,r,h,8),br);add(c,x,y,z,rx||0,0,rz);};
      at(.34,.035,s*.3,1.88,0,-s*.35);at(.17,.025,s*.42,2.0,0,-s*1.1);at(.15,.022,s*.3,2.06,.06,s*.2,.4);at(.12,.02,s*.24,1.88,.08,s*.5,.6);}}
  else if(key==='pirate'){const bk=M(0x17181d,.6),tr=M(0xe8c46a,.35,.5),wh=M(0xf4f4f0,.7);   // 해적 모자: a black bicorne, trim and a skull badge
    const h=ell(bk,.52,.2,.3,0,1.74,0,24);g.add(h);h.castShadow=true;
    const top=ell(bk,.3,.17,.27,0,1.86,0,20);g.add(top);
    const rim=new T.Mesh(new T.TorusGeometry(.5,.016,6,36),tr);rim.scale.set(1,.58,1);add(rim,0,1.78,0,Math.PI/2);
    g.add(ell(wh,.06,.065,.03,0,1.84,.27,10));for(const s of[-1,1])g.add(ell(bk,.016,.016,.01,s*.022,1.85,.297,6));
    for(const s of[-1,1]){const bn=new T.Mesh(new T.BoxGeometry(.13,.018,.012),wh);add(bn,0,1.77,.285,0,0,s*.6);}}
  else if(key==='cowboy'){const br=M(0x8b5a2b,.8),dk=M(0x5a3818,.7);   // 카우보이 모자: dented crown, brim curled up at the sides, band
    const c=new T.Mesh(new T.CylinderGeometry(.24,.28,.3,24),br);add(c,0,1.84,0);
    g.add(ell(br,.24,.07,.22,0,1.99,0,16));g.add(ell(dk,.04,.035,.18,0,2.02,0,8));
    const b=new T.Mesh(new T.CylinderGeometry(.285,.285,.06,24,1,true),teamMat(col,.5));add(b,0,1.73,0);
    const brim=new T.Mesh(new T.CylinderGeometry(.5,.5,.025,32),br);add(brim,0,1.7,0);
    for(const s of[-1,1]){const cu=new T.Mesh(new T.TorusGeometry(.11,.024,6,14,Math.PI),br);add(cu,s*.47,1.8,0,Math.PI/2,0,s>0?-Math.PI/2:Math.PI/2);}}
  else if(key==='wizard'){const pu=M(0x3b2a8a,.75),ye=M(0xffd34d,.4,.2);   // 마법사 모자: a tall bent cone with stars and a wide brim
    const brim=new T.Mesh(new T.CylinderGeometry(.46,.46,.025,30),pu);add(brim,0,1.68,0);
    const c1=new T.Mesh(new T.ConeGeometry(.3,.5,24,1,true),pu);add(c1,0,1.93,0);
    const c2=new T.Mesh(new T.ConeGeometry(.13,.3,16),pu);add(c2,-.055,2.24,-.01,0,0,.5);
    const band=new T.Mesh(new T.CylinderGeometry(.285,.3,.06,24,1,true),teamMat(col,.5));add(band,0,1.72,0);
    for(const [x,y,z,s] of [[.14,1.95,.18,.035],[-.12,2.05,.12,.03],[.03,2.15,.08,.025],[-.19,1.83,.2,.03]])g.add(ell(ye,s,s,s*.4,x,y,z,8));}
  return g;};}
// ---------- ✨ shape trails: stars, hearts, flames, bubbles, bolts, notes, snowflakes, sparkles behind our skaters ----------
const TR_SH={sh_star:0,sh_heart:1,sh_fire:2,sh_bub:3,sh_bolt:4,sh_note:5,sh_flake:6,sh_spark:7};
// per shape: gravity (+ = rises), life (s), size, spin (rad/s), drag
const TR_PH=[{g:-2.2,l:.9,s:.26,r:2.2,d:1.2},{g:.9,l:1.0,s:.26,r:.6,d:1.6},{g:2.6,l:.55,s:.3,r:0,d:2},{g:1.3,l:1.1,s:.24,r:0,d:1.8},
  {g:0,l:.32,s:.32,r:0,d:3},{g:1.1,l:1.0,s:.27,r:.8,d:1.6},{g:-.9,l:1.1,s:.26,r:1.2,d:1.4},{g:0,l:.6,s:.28,r:1.5,d:2.4}];
const NSH=420,shPos=new Float32Array(NSH*3),shCol=new Float32Array(NSH*3),shSz=new Float32Array(NSH),shAl=new Float32Array(NSH),shKind=new Float32Array(NSH),shRot=new Float32Array(NSH),
  shVel=new Float32Array(NSH*3),shLife=new Float32Array(NSH),shMax=new Float32Array(NSH),shS0=new Float32Array(NSH),shSpin=new Float32Array(NSH);
let shHead=0,shN=0,shMesh=null;
function shAtlas(){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),C=128;
  const cell=(i,draw)=>{x.save();x.translate((i%4)*C+C/2,Math.floor(i/4)*C+C/2);x.lineJoin='round';x.lineCap='round';x.beginPath();draw(x);
    x.lineWidth=9;x.strokeStyle='rgba(60,70,90,.55)';x.stroke();x.fillStyle='#fff';x.fill();x.restore();};
  const star=(n,R,r)=>q=>{for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,d=i%2?r:R;q.lineTo(Math.cos(a)*d,Math.sin(a)*d);}q.closePath();};
  cell(0,star(5,52,22));
  cell(1,q=>{q.moveTo(0,46);q.bezierCurveTo(-60,4,-40,-50,0,-22);q.bezierCurveTo(40,-50,60,4,0,46);q.closePath();});
  cell(2,q=>{q.moveTo(0,-54);q.bezierCurveTo(26,-18,44,0,38,22);q.bezierCurveTo(32,48,-32,48,-38,22);q.bezierCurveTo(-44,0,-26,-18,0,-54);q.closePath();});
  {x.save();x.translate(3*C+C/2,C/2);x.beginPath();x.arc(0,0,44,0,Math.PI*2);x.lineWidth=11;x.strokeStyle='rgba(60,70,90,.45)';x.stroke();x.lineWidth=7;x.strokeStyle='#fff';x.stroke();
    x.fillStyle='rgba(255,255,255,.22)';x.fill();x.beginPath();x.ellipse(-16,-18,12,7,-.7,0,Math.PI*2);x.fillStyle='#fff';x.fill();x.restore();}
  cell(4,q=>{q.moveTo(10,-56);q.lineTo(-30,6);q.lineTo(-2,6);q.lineTo(-14,56);q.lineTo(30,-10);q.lineTo(2,-10);q.closePath();});
  cell(5,q=>{q.ellipse(-18,30,20,15,-.4,0,Math.PI*2);q.moveTo(-1,28);q.lineTo(-1,-46);q.lineTo(34,-30);q.lineTo(34,-14);q.lineTo(9,-26);q.lineTo(9,28);q.closePath();});
  {x.save();x.translate(2*C+C/2,C+C/2);x.lineCap='round';for(const [w,s] of [[13,'rgba(60,70,90,.5)'],[7,'#fff']]){x.lineWidth=w;x.strokeStyle=s;x.beginPath();
      for(let i=0;i<6;i++){const a=i*Math.PI/3,cx=Math.cos(a),sy=Math.sin(a);x.moveTo(0,0);x.lineTo(cx*50,sy*50);
        for(const t of [.5,.75]){const px=cx*50*t,py=sy*50*t,b=16*(1.1-t);x.moveTo(px,py);x.lineTo(px+Math.cos(a+.8)*b,py+Math.sin(a+.8)*b);x.moveTo(px,py);x.lineTo(px+Math.cos(a-.8)*b,py+Math.sin(a-.8)*b);}}x.stroke();}x.restore();}
  cell(7,star(4,56,12));
  const t=new T.CanvasTexture(c);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t;}
function shInit(){if(shMesh)return shMesh;const g=new T.BufferGeometry(),at=(a,n)=>{const b=new T.BufferAttribute(a,n);b.setUsage&&b.setUsage(T.DynamicDrawUsage);return b;};
  g.setAttribute('position',at(shPos,3));g.setAttribute('color',at(shCol,3));g.setAttribute('size',at(shSz,1));g.setAttribute('alpha',at(shAl,1));g.setAttribute('kind',at(shKind,1));g.setAttribute('rot',at(shRot,1));
  for(let i=0;i<NSH;i++)shPos[i*3+1]=-50;
  const m=new T.ShaderMaterial({uniforms:{uScale:pU.uScale,map:{value:shAtlas()}},transparent:true,depthWrite:false,
    vertexShader:'attribute float size;attribute float alpha;attribute float kind;attribute float rot;attribute vec3 color;varying vec3 vC;varying float vA;varying float vK;varying float vR;uniform float uScale;void main(){vC=color;vA=alpha;vK=kind;vR=rot;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=max(1.0,size*uScale/-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform sampler2D map;varying vec3 vC;varying float vA;varying float vK;varying float vR;void main(){vec2 p=gl_PointCoord-0.5;float c=cos(vR),s=sin(vR);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y)+0.5;if(p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0)discard;vec2 uv=(vec2(mod(vK,4.0),floor(vK/4.0))+p)/vec2(4.0,2.0);vec4 t=texture2D(map,uv);if(t.a<0.02)discard;gl_FragColor=vec4(vC*t.rgb,t.a*vA);}'});
  shMesh=new T.Points(g,m);shMesh.frustumCulled=false;shMesh.renderOrder=6;scene.add(shMesh);return shMesh;}
function shEmit(k,x,y,z,vx,vy,vz,c,sz){if(gqX()<0&&Math.random()<.5)return;shInit();const i=shHead;shHead=(shHead+1)%NSH;const P=TR_PH[k];
  shPos[i*3]=x;shPos[i*3+1]=y;shPos[i*3+2]=z;shVel[i*3]=vx;shVel[i*3+1]=vy;shVel[i*3+2]=vz;shKind[i]=k;shRot[i]=k===2||k===3||k===4?0:rnd(-.6,.6);shSpin[i]=P.r*(Math.random()<.5?-1:1);
  const l=P.l*rnd(.8,1.2);shLife[i]=l;shMax[i]=l;shS0[i]=(sz||1)*P.s*rnd(.8,1.15);
  if(k===7||!c){const h=Math.random(),cc=trailTmp.setHSL(h,.9,.68);shCol[i*3]=cc.r;shCol[i*3+1]=cc.g;shCol[i*3+2]=cc.b;}else{shCol[i*3]=c[0];shCol[i*3+1]=c[1];shCol[i*3+2]=c[2];}
  shN=Math.min(NSH,shN+1);}
function shStep(dt){if(!shMesh)return;let live=0;
  for(let i=0;i<NSH;i++){if(shLife[i]<=0){shAl[i]=0;continue;}shLife[i]-=dt;if(shLife[i]<=0){shAl[i]=0;shPos[i*3+1]=-50;continue;}live++;
    const k=shKind[i],P=TR_PH[k],f=shLife[i]/shMax[i],dr=Math.exp(-P.d*dt);
    shVel[i*3]*=dr;shVel[i*3+2]*=dr;shVel[i*3+1]=shVel[i*3+1]*dr+P.g*dt;
    if(k===4){shPos[i*3]+=rnd(-.05,.05);shPos[i*3+2]+=rnd(-.05,.05);}
    if(k===1||k===5)shPos[i*3]+=Math.sin((shMax[i]-shLife[i])*7+i)*.25*dt;
    shPos[i*3]+=shVel[i*3]*dt;shPos[i*3+1]+=shVel[i*3+1]*dt;shPos[i*3+2]+=shVel[i*3+2]*dt;if(shPos[i*3+1]<.05){shPos[i*3+1]=.05;shVel[i*3+1]=0;}
    shRot[i]+=shSpin[i]*dt;
    const grow=k===3?(.7+.5*(1-f)):k===2?(.45+.55*f):k===7?(.5+.5*Math.abs(Math.sin((1-f)*9))):(.6+.4*Math.min(1,f*2.2));
    shSz[i]=shS0[i]*grow;shAl[i]=k===3&&f<.12?f/.12:Math.min(1,f*2.4);}
  const g=shMesh.geometry.attributes;g.position.needsUpdate=g.color.needsUpdate=g.size.needsUpdate=g.alpha.needsUpdate=g.kind.needsUpdate=g.rot.needsUpdate=true;shMesh.visible=live>0;}
function trShape(){const k=TR_SH[save.trail];return k==null?-1:k;}
// our skaters leave the shapes (your penguin most); the ice spray keeps the trail's colour for everyone as before
function shSkaters(){const t=G.mine;return t?G.pengs.filter(p=>p.team===t&&!p.goalie):[];}
{const o=fxUpdate;fxUpdate=function(dt){const r=o.apply(this,arguments);try{const k=trShape();if(k>=0&&G.view==='game'){const c=TRAILS[save.trail].col,low=save.set.quality==='low'?.6:1;
  for(const p of shSkaters()){if(p.fall>0)continue;const sp=Math.hypot(p.vx,p.vz);if(sp<4.5)continue;const me=p===G.player,rate=(me?1.25:.42)*sp*low;
    if(Math.random()<dt*rate){const fx=Math.sin(p.heading),fz=Math.cos(p.heading),sd=rnd(-.25,.25);
      shEmit(k,p.x-fx*.55-fz*sd,rnd(.25,.55),p.z-fz*.55+fx*sd,-p.vx*.08+rnd(-.5,.5),k===0||k===6?rnd(.6,1.4):rnd(.2,.8),-p.vz*.08+rnd(-.5,.5),c,me?1:.85);}}}}catch(e){}return r;};}
{const o=updateParticles;updateParticles=function(dt){const r=o.apply(this,arguments);try{shStep(dt);}catch(e){}return r;};}
// the trail's bursts (goal, big hits) throw a few shapes too
{const o=burst;burst=function(x,z,n,sp){const r=o.apply(this,arguments);try{const k=trShape();if(k>=0){const c=TRAILS[save.trail].col,m=Math.max(2,Math.round(n*.35));
  for(let i=0;i<m;i++){const a=rnd(TAU),s=rnd(.4,1)*(sp||1)*2.4;shEmit(k,x,.3,z,Math.cos(a)*s,rnd(1.5,3.5)*(sp||1),Math.sin(a)*s,c,1.1);}}}catch(e){}return r;};}
// the shop chips say what a shape trail looks like
// 팀 편성 → 꾸미기: the shape trails are marked, and the 펭귄 해금 row points to 뽑기 (no price, a tap opens 스카우트)
{const o=renderSqStyle;renderSqStyle=function(){const r=o.apply(this,arguments);try{
  document.querySelectorAll('[data-sqtrail]').forEach(b=>{if(TR_SH[b.dataset.sqtrail]!=null)b.classList.add('sq-shape');});
  document.querySelectorAll('[data-sqbuy]').forEach(b=>{const sm=b.querySelector('small');if(sm)sm.textContent='🥚 '+__L('뽑기 · 이적시장');b.classList.add('sq-get');
    b.onclick=ev=>{ev.stopPropagation();SFX.ui();flashMsg('🥚 '+TYPE_GET());goScreen('sScout');};});}catch(e){}return r;};}
