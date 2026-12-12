/* ================= v53: a simpler home · ⭐ weekly event cup · 📅 weekly friend ranking · ⏳ season-limited items · first-open guides =================
   owner, 2026-12-01: "주기적인 새 콘텐츠 이거하고 튜토리얼을 더 자세하게 하고 메인 화면이 너무 복잡해"
   picked: home = 3 big buttons (빠른 경기 · 원정 + 티어 · 이번 주 이벤트) + dock 경기 · 내 팀 · 뽑기 · 상점 · 설정;
   new content = weekly event cup + weekly friend ranking + season-limited items; tutorial = more controls + a guide the first time a menu opens.
   Everything here is points only, nothing random, nothing paid; every number on screen comes from LV. */
const LV={
  cup:{pay:[30,40,50,60,80],clear:150,st:[1,3,4,6,8],diff:['easy','easy','normal','normal','hard']},   // stage rewards, cup bonus, opponent grade (runOpp stage), difficulty
  wk:{win:3,draw:1,cup:2,rew:[300,150,100],need:[2,3,4],part:50},   // weekly score; last week's places among friends (who scored) → reward, and how many must have played
  lim:['propeller','santa','tophat','earmuff','flower','viking'],   // one limited hat + trail per fish-pass season (in this order, then again)
  limE:{propeller:'🚁',santa:'🎅',tophat:'🎩',earmuff:'🎧',flower:'🌸',viking:'🪖'}
};
const CUPS=[
  {k:'blizzard',e:'❄️',n:'눈보라 컵'},{k:'golden',e:'🥇',n:'골든 퍽 컵'},{k:'thin',e:'🧊',n:'살얼음 컵'},{k:'night',e:'🌙',n:'한밤의 컵'},
  {k:'first3',e:'⚡',n:'선착 골 컵'},{k:'behind',e:'⏱️',n:'역전 컵'},{k:'fast',e:'💨',n:'스피드 컵'},{k:'wall',e:'🧱',n:'철벽 컵'},{k:'sniper',e:'🎯',n:'저격수 컵'}
];
// weeks start on Monday (the fish-pass epoch 2026-10-26 is a Monday): week 1 = that week
function weekNow(){return Math.max(1,Math.floor((dayNum()-SEASON.epoch)/7)+1);}
function weekLeft(){return 7-(((dayNum()-SEASON.epoch)%7)+7)%7;}
function cupDef(w){const L=CUPS;return L[(((w||weekNow())-1)%L.length+L.length)%L.length];}
function cupName(c){return c.k==='first3'?fmtL('{n}골 먼저 컵',{n:RUN.first}):c.n;}
function liveS(){const L=save.live||(save.live={cup:{w:0,st:1,done:false,tro:0},wk:{w:0,s:0,pw:0,ps:0,cl:0},guide:{},lim:0});return L;}
function cupCur(){const c=liveS().cup,w=weekNow();if(c.w!==w){c.w=w;c.st=1;c.done=false;}return c;}
function wkCur(){const k=liveS().wk,w=weekNow();
  if(k.w!==w){if(k.w===w-1){k.pw=k.w;k.ps=k.s;}else{k.pw=w-1;k.ps=0;}k.w=w;k.s=0;}return k;}
// ---------- ⭐ the weekly event cup: 5 matches with this week's twist, a reward per stage, a trophy for the 5th ----------
function cupSize(){return Math.max(1,Math.min(4,save.set.size|0||3));}
function cupCfg(){const c=cupCur(),C=cupDef(c.w),s=Math.min(5,c.st),m=C.k,first=m==='first3';
  return {mode:'cup',size:cupSize(),time:first?0:Math.min(save.set.time||RUN.time,RUN.time),diff:LV.cup.diff[s-1],oppTypes:runOpp(LV.cup.st[s-1],cupSize()),
    oppName:cupName(C),label:cupName(C),cond:RUN_MOD[m]&&RUN_MOD[m].cond?RUN_MOD[m].cond:null,cup:{st:s,mod:m,w:c.w},
    tag:C.e+' '+cupName(C)+' · '+fmtL('{s}단계',{s})};}
function cupGo(){const c=cupCur();if(c.done)return;persist();SFX.init();SFX.ui();startMatch(cupCfg());}
function cupMatchStart(cfg){
  if(!cfg||cfg.mode!=='cup'||!cfg.cup||!G.mine)return;G.runGT=0;const r={st:1,mod:cfg.cup.mod,boss:false};
  const theirs=G.pengs.filter(p=>p.team===G.mine.opp&&!p.goalie),tm=runTheirs(r);
  if(Object.keys(tm).length)for(const p of theirs)p.tt=runTT(ttOf(p),tm);
  const go=G.pengs.find(p=>p.goalie&&p.team===G.mine.opp);if(go&&r.mod==='wall')runGk(go,1-RUN.mod.wall/100);
  if(r.mod==='behind'){G.mine.opp.score+=1;if(G.hype)G.hype.wasBehind=true;}
  if(r.mod==='golden'&&!save.set.events)G.evT=1e9;
  updateScoreHud();}
// the result: paid like the run's stage reward (shown row = paid), once per match
function cupAfter(R,win){if(R.cup)return R.cup;const cfg=G.cfg,c=cupCur(),o={st:cfg.cup.st,pay:0,clear:false,win};R.cup=o;
  if(win&&cfg.cup.w===c.w&&cfg.cup.st===c.st&&!c.done){o.pay=LV.cup.pay[c.st-1];if(c.st>=5){o.pay+=LV.cup.clear;o.clear=true;c.done=true;c.tro++;}else c.st++;persist();}
  return o;}
function cupResult(R,win,draw){const o=cupAfter(R,win),C=cupDef(G.cfg.cup.w),go=()=>goScreen('sCup'),btns=[];
  const x={extra:o.pay,extraName:o.pay?fmtL('{e} {n} {s}단계 보상',{e:C.e,n:cupName(C),s:o.st})+(o.clear?' + '+__L('🏆 우승'):''):'',title:'',note:'',btns};
  if(o.clear){x.title=__L('🏆 이벤트 컵 우승!');x.note=fmtL('다음 컵은 월요일에 열려요: {e} {n}',{e:cupDef(G.cfg.cup.w+1).e,n:cupName(cupDef(G.cfg.cup.w+1))});btns.push([__L('⭐ 이벤트'),go]);}
  else if(win&&o.pay){x.title=fmtL('{s}단계 돌파!',{s:o.st});x.note=fmtL('다음은 {n}단계 · 보상 +{p} P',{n:o.st+1,p:LV.cup.pay[o.st]+(o.st+1>=5?LV.cup.clear:0)});btns.push([__L('▶ 다음 단계'),go]);}
  else{x.title=draw?__L('무승부…'):__L('아쉬워요!');x.note=__L('몇 번이든 다시 도전할 수 있어요');btns.push([__L('▶ 다시 도전'),go]);}
  return x;}
// ---------- 📅 weekly score (friends compare it; it starts again every Monday) ----------
const WK_MODES=['quick','tour','run','cup','ranked','friend','trial'];
function wkAdd(cfg,win,draw){if(!cfg||!WK_MODES.includes(cfg.mode)||cfg.tutorial)return 0;const k=wkCur();
  const p=win?LV.wk.win+(cfg.mode==='cup'?LV.wk.cup:0):draw?LV.wk.draw:0;if(p){k.s+=p;persist();try{if(typeof socOn==='function'&&socOn()&&SOC.code)socPush(false).catch(()=>{});}catch(e){}}return p;}
function wkOf(st,which){const w=weekNow(),want=which==='last'?w-1:w;if(!st)return 0;
  if((st.w|0)===want)return Math.max(0,st.ws|0);if((st.pw|0)===want)return Math.max(0,st.ps|0);return 0;}
function wkMine(which){const k=wkCur();return which==='last'?(k.pw===weekNow()-1?k.ps:0):k.s;}
function wkRows(which){const rows=[{k:'me',n:socName(),v:wkMine(which),me:true}];
  for(const f of Object.keys((SOC.inbox&&SOC.inbox.fr)||{})){const u=SOC.users[f];rows.push({k:f,n:(u&&u.n)||'…',v:wkOf(u&&u.st,which)});}
  rows.sort((a,b)=>(b.v-a.v)||(a.me?-1:b.me?1:0));return rows;}
// last week's reward: a place among friends who scored (needs that many players), otherwise a thank-you for playing
function wkReward(){const k=wkCur(),last=weekNow()-1;if(last<1||k.cl===last)return null;const mine=wkMine('last');if(mine<=0)return null;
  const rows=wkRows('last'),part=rows.filter(r=>r.v>0).length,place=1+rows.filter(r=>!r.me&&r.v>mine).length;
  const p=place<=3&&part>=LV.wk.need[place-1]?LV.wk.rew[place-1]:LV.wk.part;return {place,part,p,last};}
function wkClaim(){const r=wkReward();if(!r)return false;save.points+=r.p;liveS().wk.cl=r.last;persist();$('#ptsN').textContent=save.points;
  SFX.win();hypeToast(fmtL('📅 지난주 {r}위 · +{p} P',{r:r.place,p:r.p}));return true;}
// ---------- ⏳ season-limited hat + trail (bought with points during their fish-pass season; yours forever) ----------
function limCur(){const i=((seasonNow()-1)%LV.lim.length+LV.lim.length)%LV.lim.length;return {h:LV.lim[i],t:'lim'+(i+1),e:LV.limE[LV.lim[i]]};}
let limArm='';
function limBuy(list,k,btn){const T0=list==='hats'?HATS:TRAILS,cost=T0[k].cost;
  if(!save[list].includes(k)){
    const cur=limCur();if(k!==cur.h&&k!==cur.t)return false;   // only this season's
    if(save.points<cost){lackMsg(cost);SFX.ui();return false;}
    if(limArm!==k){limArm=k;flashMsg(fmtL('{p}P를 사용해 구매할까요? 한 번 더 누르면 구매해요 (보유 {h}P)',{p:cost,h:save.points}));if(btn){btn.classList.add('arm');btn.textContent=__L('한 번 더 눌러 구매');}SFX.ui();return false;}
    limArm='';save.points-=cost;save[list].push(k);SFX.win();hypeToast('✨ '+fmtL('「{n}」을 얻었어요!',{n:T0[k].name}));
  }
  if(list==='hats')save.hat=k;else save.trail=k;persist();$('#ptsN').textContent=save.points;document.querySelectorAll('.hs-pts').forEach(e=>e.textContent='⭐ '+save.points+' P');limRender();return true;}
function limRender(){const el=$('#limBox');if(!el)return;const c=limCur(),left=seasonLeft(seasonNow());liveS().lim=seasonNow();
  const item=(list,k,ico)=>{const T0=list==='hats'?HATS:TRAILS,t=T0[k],own=save[list].includes(k),on=(list==='hats'?save.hat:save.trail)===k;
    const col=list==='trails'&&t.col?'rgb('+t.col.map(v=>Math.round(v*255)).join(',')+')':'';
    return '<div class="lim-it'+(own?' own':'')+'"><i class="lim-ic"'+(col?' style="--lc:'+col+'"':'')+'>'+ico+'</i><span><b>'+t.name+'</b><small>'+(list==='hats'?__L('한정 모자'):__L('한정 트레일'))+'</small></span>'
      +'<button class="btn small'+(own?'':' primary')+'" data-lim="'+list+':'+k+'">'+(own?(on?__L('사용 중'):__L('사용')):'⭐ '+t.cost+'P')+'</button></div>';};
  el.innerHTML='<div class="lim-h"><b>'+__L('⏳ 이번 시즌 한정')+'</b><span>'+fmtL('{d}일 남음 · 시즌이 끝나면 다른 아이템으로 바뀌어요',{d:left})+'</span></div>'
    +item('hats',c.h,c.e)+item('trails',c.t,'✨');limArm='';
  el.querySelectorAll('[data-lim]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [l,k]=b.dataset.lim.split(':');limBuy(l,k,b);});
  liveDots();}
// the new hats, drawn like the others (same head coordinates as beanie / party / crown)
{const o=buildHat;buildHat=function(key,col){
  if(!LV.limE[key])return o.apply(this,arguments);
  const g=new T.Group(),M=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r==null?.6:r,metalness:m||0});
  if(key==='santa'){const red=M(0xd8283a,.7),wh=M(0xffffff,.9);
    const c=new T.Mesh(new T.ConeGeometry(.31,.56,22),red);c.position.set(.04,1.86,-.02);c.rotation.z=-.42;c.castShadow=true;g.add(c);
    const b=new T.Mesh(new T.TorusGeometry(.3,.075,10,26),wh);b.rotation.x=Math.PI/2;b.position.y=1.62;g.add(b);
    g.add(ell(wh,.085,.085,.085,.27,2.06,-.02,10));}
  else if(key==='tophat'){const bk=M(0x17181d,.45);
    const c=new T.Mesh(new T.CylinderGeometry(.21,.23,.38,22),bk);c.position.y=1.9;c.castShadow=true;g.add(c);
    const br=new T.Mesh(new T.CylinderGeometry(.36,.36,.03,26),bk);br.position.y=1.71;g.add(br);
    const band=new T.Mesh(new T.CylinderGeometry(.232,.232,.07,22,1,true),teamMat(col,.5));band.position.y=1.76;g.add(band);}
  else if(key==='earmuff'){const mt=teamMat(col,.85),wh=M(0xf4f6fa,.95);
    const a=new T.Mesh(new T.TorusGeometry(.38,.028,8,28,Math.PI),M(0x2a2f3a,.4,.3));a.position.y=1.48;g.add(a);
    for(const s of[-1,1]){g.add(ell(mt,.1,.14,.14,s*.39,1.47,0,12));g.add(ell(wh,.06,.1,.1,s*.44,1.47,0,10));}}
  else if(key==='flower'){const lf=M(0x3f9a4a,.7),cols=[0xff8fb1,0xffd34d,0xffffff,0xa98bff,0xff9f43];
    const r=new T.Mesh(new T.TorusGeometry(.33,.03,8,30),lf);r.rotation.x=Math.PI/2;r.position.y=1.66;g.add(r);
    for(let i=0;i<7;i++){const a=i/7*TAU,x=Math.cos(a)*.33,z=Math.sin(a)*.33,pm=M(cols[i%cols.length],.7);
      for(let j=0;j<5;j++){const b=j/5*TAU;g.add(ell(pm,.045,.022,.045,x+Math.cos(b)*.05,1.69,z+Math.sin(b)*.05,8));}
      g.add(ell(M(0xffc53d,.5),.025,.025,.025,x,1.71,z,6));}}
  else if(key==='viking'){const mtl=M(0xb8c2cf,.42,.3),horn=M(0xf2e6c8,.6);
    const cap=new T.Mesh(new T.SphereGeometry(.4,26,14,0,TAU,0,Math.PI*.5),mtl);cap.scale.y=.74;cap.position.y=1.55;cap.castShadow=true;g.add(cap);
    const band=new T.Mesh(new T.TorusGeometry(.4,.035,8,28),MAT.gold);band.rotation.x=Math.PI/2;band.position.y=1.56;g.add(band);
    const rib=new T.Mesh(new T.TorusGeometry(.4,.025,8,28,Math.PI),MAT.gold);rib.position.y=1.55;rib.scale.y=.74;rib.rotation.y=Math.PI/2;g.add(rib);
    for(const s of[-1,1]){const h=new T.Mesh(new T.ConeGeometry(.07,.34,12),horn);h.position.set(s*.43,1.78,0);h.rotation.z=-s*.75;h.castShadow=true;g.add(h);}}
  else if(key==='propeller'){const mt=teamMat(col,.55),ye=M(0xffd34d,.5);
    const cap=new T.Mesh(new T.SphereGeometry(.385,28,14,0,TAU,0,Math.PI*.5),mt);cap.scale.y=.64;cap.position.y=1.56;cap.castShadow=true;g.add(cap);
    for(let i=0;i<4;i++){const s=new T.Mesh(new T.SphereGeometry(.388,8,14,i*TAU/4,TAU/8,0,Math.PI*.5),ye);s.scale.y=.645;s.position.y=1.56;g.add(s);}
    const st=new T.Mesh(new T.CylinderGeometry(.018,.018,.12,8),M(0x2a2f3a,.4));st.position.y=1.86;g.add(st);
    const pr=new T.Group();pr.position.y=1.92;pr.name='prop';for(const s of[-1,1]){const b=new T.Mesh(new T.BoxGeometry(.3,.012,.07),M(s>0?0xff5a6e:0x5fd0ff,.5));b.position.x=s*.15;pr.add(b);}g.add(pr);}
  return g;};}
// ---------- the home: 3 big buttons, a dock with 5, two sheets (내 팀 · 상점) that hold what used to be tiles ----------
let liveHub='',liveHubRet='';
function hubOpen(k){const el=$('#hub'+(k==='team'?'Team':'Shop'));if(!el)return;hubClose(true);liveHub=k;el.classList.add('on');el.setAttribute('aria-hidden','false');document.body.classList.add('hub-open');const hp=el.querySelector('.hs-pts');if(hp)hp.textContent='⭐ '+save.points+' P';
  if(k==='shop')limRender();try{hypeMenuRefresh();}catch(e){}liveDots();SFX.ui();}
function hubClose(quiet){document.querySelectorAll('.hm-sheet.on').forEach(e=>{e.classList.remove('on');e.setAttribute('aria-hidden','true');});document.body.classList.remove('hub-open');const was=liveHub;liveHub='';if(was&&!quiet)SFX.ui();return !!was;}
function liveMenu(){
  const c=cupCur(),C=cupDef(c.w),cs=$('#cupSub');
  if(cs)cs.textContent=C.e+' '+cupName(C)+' · '+(c.done?__L('🏆 우승!'):fmtL('{s}/5단계',{s:c.st-1}))+' · '+fmtL('{d}일 남음',{d:weekLeft()});
  const cb=$('#cupBadge');if(cb){const rw=wkReward();cb.textContent=rw&&socOn()&&SOC.code?'🎁':(!c.done&&c.st===1?'NEW':'');}
  const rs=$('#hmRunSub');if(rs){const rc=typeof runCur==='function'?runCur():null,R=save.run||{};
    rs.textContent=rc?(rc.pend?fmtL('{s}단계 · 강화를 골라 주세요',{s:rc.st-1}):fmtL('{s}단계 · 이어하기',{s:rc.st})):(R.best?fmtL('최고 {b}단계',{b:R.best}):__L('이길수록 강해지는 연속 도전'));
    const rt=$('#hmRun');if(rt)rt.classList.toggle('live',!!rc);}
  liveDots();}
function liveDots(){
  const has=s=>{const e=$(s);return !!(e&&e.offsetParent!==undefined&&(e.textContent||'').trim());};
  const t=$('#dotTeam'),s=$('#dotShop');
  if(t)t.classList.toggle('on',has('#stkBadge')||has('#kitBadge'));
  if(s)s.classList.toggle('on',has('#psBadge')||has('#mkBadge')||liveS().lim!==seasonNow());
  const f=$('#dotFr');if(f){let n=0;try{if(typeof socOn==='function'&&socOn()&&SOC.code)n=Object.keys(SOC.inbox.req||{}).length+socGiftsWaiting().length+(SOC.inbox.inv?Object.keys(SOC.inbox.inv).length:0);}catch(e){}f.textContent=n?String(Math.min(n,9)):'';f.classList.toggle('on',n>0);}}
// ---------- ⭐ the event screen ----------
function cupRoute(c){let h='<div class="cup-route">';
  for(let i=1;i<=5;i++){const cls=c.done||i<c.st?'done':i===c.st?'cur':'lock';
    h+='<div class="cr-n '+cls+(i===5?' fin':'')+'"><i>'+(c.done||i<c.st?'✓':i===5?'🏆':i)+'</i><small>+'+(LV.cup.pay[i-1]+(i===5?LV.cup.clear:0))+'</small></div>'+(i<5?'<span class="cr-l'+(c.done||i<c.st?' done':'')+'"></span>':'');}
  return h+'</div>';}
function wkHtml(){const T0=__L('📅 이번 주 친구 순위');
  let h='<div class="wk-h"><b>'+T0+'</b><span>'+fmtL('승리 {w}점 · 무승부 {d}점 · 이벤트 컵 승리 +{c}점 · 월요일에 새로 시작',{w:LV.wk.win,d:LV.wk.draw,c:LV.wk.cup})+'</span></div>';
  if(!socOn()){return h+'<div class="wk-login"><span>'+fmtL('내 점수 {s}점',{s:wkMine()})+' · '+__L('구글 로그인을 하면 친구와 순위를 겨뤄요')+'</span><button class="btn small" id="wkLogin">'+__L('로그인')+'</button></div>';}
  if(!SOC.code){if(!SOC.busy)setTimeout(socStart,0);return h+'<div class="fr-wait"><i class="fr-dot"></i>'+__L('불러오는 중…')+'</div>';}
  socUsers(false);const rows=wkRows();let place=0,prev=-1;
  h+='<div class="soc-rk">'+rows.slice(0,8).map((r,i)=>{if(r.v!==prev){place=i+1;prev=r.v;}
    return '<div class="soc-rkr'+(r.me?' me':'')+'"><span class="soc-rkn">'+(place<=3&&r.v>0?['🥇','🥈','🥉'][place-1]:place)+'</span><span class="soc-n">'+escH(r.n)+(r.me?' <small>('+__L('나')+')</small>':'')+'</span><b>'+fmtL('{s}점',{s:r.v})+'</b></div>';}).join('')+'</div>';
  if(rows.length<2)h+='<div class="soc-ok">'+__L('친구를 추가하면 여기서 이번 주 점수를 겨뤄요')+'</div>';
  const rw=wkReward();if(rw)h+='<button class="btn primary wk-claim" id="wkClaim">'+fmtL('🎁 지난주 {r}위 보상 받기 +{p} P',{r:rw.place,p:rw.p})+'</button>';
  h+='<div class="wk-rew">'+fmtL('지난주 순위 보상 (점수를 낸 친구 중): 1위 {a}P ({na}명 이상) · 2위 {b}P ({nb}명 이상) · 3위 {c}P ({nc}명 이상) · 그 밖에 점수가 있으면 {p}P',
    {a:LV.wk.rew[0],b:LV.wk.rew[1],c:LV.wk.rew[2],na:LV.wk.need[0],nb:LV.wk.need[1],nc:LV.wk.need[2],p:LV.wk.part})+'</div>';
  return h;}
function renderCup(){const el=$('#cupBody'),ft=$('#cupFoot');if(!el)return;const c=cupCur(),C=cupDef(c.w),N=cupDef(c.w+1),k=C.k;
  let h='<div class="cup-hero"><div class="ch-e">'+C.e+'</div><div class="ch-t"><b>'+cupName(C)+'</b><span>'+runModIco(k)+' '+runModDesc(k)+'</span></div><div class="ch-d">'+fmtL('{d}일<br>남음',{d:weekLeft()})+'</div></div>';
  h='<div class="cup-l">'+h+cupRoute(c);
  h+='<div class="cup-info">'+(c.done?'<b>'+__L('🏆 이번 주 컵 우승!')+'</b> ':'')+fmtL('단계 보상 {a} P · 우승 보너스 +{b} P',{a:LV.cup.pay.join(' · '),b:LV.cup.clear})
    +'<br>'+fmtL('지금까지 우승 {n}번 · 다음 주: {e} {nm}',{n:c.tro,e:N.e,nm:cupName(N)})+'</div>';
  h+='</div><div class="cup-r">'+wkHtml()+'</div>';
  el.innerHTML=h;
  ft.innerHTML=c.done?'':'<button class="btn primary" id="cupGo">'+fmtL('▶ {s}단계 도전',{s:c.st})+'</button>';
  const g=$('#cupGo');if(g)g.onclick=()=>cupGo();
  const l=$('#wkLogin');if(l)l.onclick=()=>{SFX.ui();try{accOpen();}catch(e){}};
  const w=$('#wkClaim');if(w)w.onclick=()=>{if(wkClaim())renderCup();};
  liveMenu();}
// ---------- first-open guides: spotlight coach marks you DO (owner 2026-12-01: "다른 게임처럼" → "직접 눌러서 하게 해야지") ----------
// The screen dims except ONE real control (pulsing ring + pointing hand); the coach penguin says what to press. Only the lit control takes taps:
// pressing it does what it always does (opens the sheet, switches the tab, draws the free pull…) and the next step follows; a tap anywhere else only nudges.
// 건너뛰기 ends this screen's tips. Steps are [selector, text, condition?]; a step whose control is missing (or whose condition fails) is skipped.
// Only harmless taps: tabs, sheets, free draws, free colours, starting the screen's own match; nothing that spends points or changes the squad.
const GUIDE={
  sMenu:[['.dock5 [data-hub="team"]','팀 편성, 스틱, 유니폼은 내 팀에 있어요. 눌러 보세요!'],['#hubTeam .hm-stk','스틱 공방에 가 볼까요? 눌러 보세요!']],
  sStick:[['.stk-part:not(.on)','스틱은 샤프트와 블레이드 두 부분이에요. 다른 부분을 눌러 보세요'],['#stkBody .gb-b','오늘의 무료 뽑기! 눌러서 재료를 받아 보세요',e=>/🎁/.test(e.textContent)]],
  sScout:[['#scBody .seg button:not(.on)','펭귄 뽑기와 골키퍼 뽑기를 바꿀 수 있어요. 눌러 보세요'],['#scBody .gb-b','오늘의 무료 뽑기! 눌러서 새 친구를 만나 보세요. 등급별 확률은 화면에 그대로 적혀 있어요',e=>/🎁/.test(e.textContent)]],
  sSquad:[['#sqPos button.on','지금 내 포지션이에요. 공격 · 중앙 · 수비 · 골키퍼 중에서 고를 수 있어요. 눌러 보세요'],['#sqBoard','카드를 누른 다음 슬롯을 누르면 그 자리에 배치돼요. 눌러 보세요']],
  sKit:[['#kitTabs button:not(.on)','색깔 말고 무늬 · 마스코트 · 엠블럼도 바꿀 수 있어요 (전부 무료). 눌러 보세요'],['#kit3d','바꾼 유니폼은 여기서 바로 보여요. 눌러 보세요']],
  sMarket:[['#mkTabs button:not(.on)','영입 말고 방출도 할 수 있어요. 눌러 보세요']],
  sPass:[['#psTrack','경기를 하면 생선이 모여 칸이 하나씩 열려요. 무료 줄은 누구나 받아요. 눌러 보세요']],
  sRanked:[['#rkBody .btn.primary','이기면 레이팅이 오르고 지면 내려가요. 눌러서 첫 매칭을 시작해 보세요!']],
  sRun:[['#runStart','이길 때마다 강화 카드 3장 중 하나를 골라요. 눌러서 원정을 떠나 보세요!']],
  sCup:[['#cupGo','이번 주의 특별 규칙 컵! 5단계까지 이기면 우승이에요. 눌러서 도전해 보세요']],
  sFriend:[['.soc-tabs button:not(.on)','친구 목록 · 대전과 협동 방 · 랭킹을 오가요. 눌러 보세요']],
  sMode:[['#modeGoals','매일 바뀌는 미션이에요. 눌러서 오늘의 목표를 확인해 보세요']]
};
function guideOn(){if(typeof navigator!=='undefined'&&navigator.webdriver&&!(typeof window!=='undefined'&&window.PH_GUIDE))return false;return !!(save.tut&&(save.tut.done||save.tut.asked));}
const GDQ={id:'',steps:[],i:0,img:null,el:null,busy:false};
function gdVis(s){const e=[...document.querySelectorAll(s[0])].find(x=>{const r=x.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(x).visibility!=='hidden'&&(!s[2]||s[2](x));});return e||null;}
function gdCoach(){if(GDQ.img!==null)return GDQ.img;GDQ.img='';try{if(typeof p3Shot==='function'){const u=p3Shot(save.type);if(typeof u==='string'&&u.startsWith('data:'))GDQ.img=u;}}catch(e){}return GDQ.img;}
function guideShow(id){const L=liveS(),g=GUIDE[id];if(!g||L.guide[id]||!guideOn())return false;
  const d=$('#guideDlg');if(!d||d.classList.contains('on'))return false;
  if(!g.some(s=>gdVis(s)))return false;
  L.guide[id]=1;persist();GDQ.id=id;GDQ.steps=g;GDQ.i=-1;d.classList.add('on');d.setAttribute('aria-hidden','false');gdNext(true);return true;}
function gdEnd(){const d=$('#guideDlg');if(d){d.classList.remove('on');d.setAttribute('aria-hidden','true');d.innerHTML='';}GDQ.id='';GDQ.el=null;}
function gdNext(first){if(!GDQ.id)return;if(!first)SFX.ui();
  for(GDQ.i++;GDQ.i<GDQ.steps.length;GDQ.i++){const e=gdVis(GDQ.steps[GDQ.i]);if(e){gdDraw(e);return;}}gdEnd();}
function gdDraw(e){const d=$('#guideDlg'),txt=GDQ.steps[GDQ.i][1];GDQ.el=e;
  e.scrollIntoView({block:'center',inline:'nearest'});
  const img=gdCoach(),n=GDQ.steps.length;
  d.innerHTML='<div class="gd-blk"></div><div class="gd-blk"></div><div class="gd-blk"></div><div class="gd-blk"></div><div class="gd-hole"></div><div class="gd-hand" aria-hidden="true">👆</div>'
    +'<div class="gd-bub" role="dialog" aria-live="polite"><div class="gd-who">'+(img?'<img alt="" src="'+img+'">':'<i>🐧</i>')+'<b>'+__L('코치 펭')+'</b><span class="gd-n">'+(GDQ.i+1)+' / '+n+'</span></div>'
    +'<p>'+txt+'</p><div class="gd-foot"><span class="gd-tip">👆 '+__L('빛나는 곳을 눌러 보세요')+'</span><button class="gd-skip" id="guideSkip">'+__L('건너뛰기')+'</button></div></div>';
  d.querySelectorAll('.gd-blk').forEach(b=>b.onclick=ev=>{ev.stopPropagation();gdNudge();});
  $('#guideSkip').onclick=ev=>{ev.stopPropagation();SFX.ui();gdEnd();};
  requestAnimationFrame(()=>gdPlace(e));setTimeout(()=>gdPlace(e),60);setTimeout(()=>gdPlace(e),320);}
function gdNudge(){const d=$('#guideDlg'),b=d&&d.querySelector('.gd-bub');if(!b)return;b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge');}
function gdPlace(e){const d=$('#guideDlg');if(!d||!d.classList.contains('on')||!e)return;const r=e.getBoundingClientRect(),W0=innerWidth,H0=innerHeight,pad=6;
  const h=d.querySelector('.gd-hole'),hand=d.querySelector('.gd-hand'),b=d.querySelector('.gd-bub');if(!h||!b)return;
  const L0=Math.max(4,r.left-pad),T0=Math.max(4,r.top-pad),R0=Math.min(W0-4,r.right+pad),B0=Math.min(H0-4,r.bottom+pad);
  Object.assign(h.style,{left:L0+'px',top:T0+'px',width:(R0-L0)+'px',height:(B0-T0)+'px',borderRadius:Math.min(22,parseFloat(getComputedStyle(e).borderTopLeftRadius)||12)+pad+'px'});
  // four blockers around the hole: only the lit control can be pressed
  const bl=d.querySelectorAll('.gd-blk'),box=(el,x,y,w,hh)=>Object.assign(el.style,{left:x+'px',top:y+'px',width:Math.max(0,w)+'px',height:Math.max(0,hh)+'px'});
  box(bl[0],0,0,W0,T0);box(bl[1],0,B0,W0,H0-B0);box(bl[2],0,T0,L0,B0-T0);box(bl[3],R0,T0,W0-R0,B0-T0);
  const bw=Math.min(360,W0-24);b.style.width=bw+'px';const bh=b.offsetHeight;
  let left=Math.max(12,Math.min(W0-bw-12,(L0+R0)/2-bw/2)),top;const below=H0-B0,above=T0;
  if(below>=bh+46)top=B0+40;else if(above>=bh+46)top=T0-bh-40;else top=Math.max(12,Math.min(H0-bh-12,(below>above?B0+12:T0-bh-12)));
  if(top<B0&&top+bh>T0){const sp=W0-R0>L0?'r':'l';left=sp==='r'?Math.min(W0-bw-12,R0+16):Math.max(12,L0-bw-16);top=Math.max(12,Math.min(H0-bh-12,(T0+B0)/2-bh/2));}
  b.style.left=left+'px';b.style.top=top+'px';
  const up=top>B0-2;hand.classList.toggle('up',!up);
  hand.style.left=((L0+R0)/2-16)+'px';hand.style.top=(up?B0-6:T0-34)+'px';}
// the lit control was pressed: let it do its job, then follow it (a new screen brings its own tips)
document.addEventListener('click',ev=>{if(!GDQ.id||!GDQ.el||GDQ.busy)return;if(!(GDQ.el===ev.target||GDQ.el.contains(ev.target)))return;
  const id=GDQ.id;GDQ.busy=true;
  setTimeout(()=>{GDQ.busy=false;if(GDQ.id!==id)return;if(G.ui!==id&&!(id==='sMenu'&&G.ui==='sMenu')){gdEnd();return;}
    if(G.ui!==id){gdEnd();return;}setTimeout(()=>{if(GDQ.id===id)gdNext();},220);},0);},true);
addEventListener('scroll',()=>{if(GDQ.id&&GDQ.el&&GDQ.el.isConnected)gdPlace(GDQ.el);},true);
addEventListener('resize',()=>{if(GDQ.id&&GDQ.el&&GDQ.el.isConnected)gdPlace(GDQ.el);});
// the home tour waits until nothing covers the home (tutorial question, attendance, news)
// weekly 2026-12-12: the welcome question (튜토리얼 시작 / 건너뛰기) used to end the tries at once (guideOn() is false until it is answered),
// so a new player who skipped the tutorial never got the home tour: keep trying while the question is open, and start again when it is answered.
function gdHomeTry(n){if(liveS().guide.sMenu)return;const q=$('.dock5 [data-hub="team"]');
  if(q&&guideOn()&&(!G.ui||G.ui==='sMenu')){const r=q.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(t&&q.contains(t)&&guideShow('sMenu'))return;}
  clearTimeout(gdHomeTry.t);if(n>0)gdHomeTry.t=setTimeout(()=>gdHomeTry(n-1),1500);}
// ---------- hooks ----------
{const o=goScreen;goScreen=function(id){
  if(id==='sMenu'&&liveHubRet){const k=liveHubRet;liveHubRet='';const r=o.apply(this,arguments);hubOpen(k);liveMenu();return r;}
  if(id!=='sMenu')hubClose(true);if(id!=='sResult')document.body.classList.remove('ph-res');
  const r=o.apply(this,arguments);
  if(id==='sMenu')liveMenu();if(id==='sCup')renderCup();
  if(id==='sMode'){const a=$('#goalBadge'),b=$('#modeGoalBadge');if(a&&b)b.textContent=a.style.display==='none'?'':(a.textContent||'');}
  try{if(id==='sMenu'){clearTimeout(gdHomeTry.t);gdHomeTry.t=setTimeout(()=>gdHomeTry(20),700);}else setTimeout(()=>{if(G.ui===id)guideShow(id);},380);}catch(e){}
  return r;};}
{const o=startMatch;startMatch=function(){liveHubRet='';hubClose(true);return o.apply(this,arguments);};}
{const o=runMatchStart;runMatchStart=function(cfg){o.apply(this,arguments);try{cupMatchStart(cfg);}catch(e){}};}
{const o=runStep;runStep=function(dt){o.apply(this,arguments);const c=G.cfg;if(c&&c.mode==='cup'&&c.cup&&c.cup.mod==='golden'){G.runGT-=dt;if(G.runGT<=0){G.runGT=RUN.goldEvery;if(!(G.goldenT>0))evStart('golden');}}};}
{const o=runFirstDone;runFirstDone=function(){if(o.apply(this,arguments))return true;const c=G.cfg;return !!(c&&c.mode==='cup'&&c.cup&&c.cup.mod==='first3'&&G.mine&&(G.mine.score>=RUN.first||G.mine.opp.score>=RUN.first));};}
{const o=showResultScreen;showResultScreen=function(){const R=G.result;if(R&&!R.wk){R.wk=1;try{R.wkP=wkAdd(G.cfg,R.win,R.draw);}catch(e){}}const r=o.apply(this,arguments);
  try{document.body.classList.add('ph-res');resFit();requestAnimationFrame(resFit);setTimeout(resFit,300);}catch(e){}return r;};}
// weekly 2026-12-12: in landscape the result title shares the top row with the buttons and was cut (「1ステ…」): shrink it to fit instead (min 16 px, then two lines)
function resFit(){const t=$('#rTitle');if(!t||G.ui!=='sResult')return;t.style.fontSize='';t.style.whiteSpace='';t.style.lineHeight='';if(innerHeight>520)return;
  let f=parseFloat(getComputedStyle(t).fontSize)||28;while(t.scrollWidth>t.clientWidth+1&&f>16){f-=1;t.style.setProperty('font-size',f+'px','important');}
  if(t.scrollWidth>t.clientWidth+1){t.style.setProperty('font-size','17px','important');t.style.whiteSpace='normal';t.style.lineHeight='1.05';}}   // still too long: two short lines
{const o=socStats;socStats=function(){const s=o.apply(this,arguments),k=wkCur();s.w=k.w;s.ws=k.s;s.pw=k.pw;s.ps=k.ps;return s;};}
{const o=phBack;phBack=function(){try{const d=$('#guideDlg');if(d&&d.classList.contains('on')){gdEnd();return 'ok';}if(G.ui==='sMenu'&&hubClose())return 'ok';}catch(e){}return o.apply(this,arguments);};}
// ---------- 🎓 tutorial steps added in v53: 교체 · 패스 요청 · 뺏기 ----------
// the AI mate, the still red skater (it never moves on its own; it only holds the puck in the 뺏기 step)
function tutMate(){const p=G.player;return p&&G.mine?G.mine.skaters.find(s=>s!==p&&!s.goalie):null;}
function tutDummy(){return G.pengs.find(q=>q.tutDummy)||null;}
function tutPut(q,x,z){q.x=x;q.z=z;q.vx=q.vz=0;if('ox' in q){q.ox=x;q.oz=z;}}
function tutPark(){const q=tutDummy();if(!q||!G.mine)return;const d=G.mine.dir;if(G.carry===q)carryRelease(.3);tutPut(q,-d*(W-5),-(D-3));q.heading=d>0?Math.PI/2:-Math.PI/2;}
function tutGiveTo(q,face){const pk=G.puck,p=G.player;if(!q)return;
  if(face&&p)q.heading=Math.atan2(p.x-q.x,p.z-q.z);
  const f=typeof carryDist==='function'?carryDist(q):1.1;pk.x=q.x+Math.sin(q.heading)*f;pk.z=q.z+Math.cos(q.heading)*f;pk.vx=pk.vz=0;pk.ox=pk.x;pk.oz=pk.z;pk.shot=null;G.carry=q;}
function tutSetCall(){const p=G.player,m=tutMate();if(!p||!m)return;const d=G.mine.dir;
  tutPut(m,clamp(p.x+d*5,-W+3,W-3),clamp(p.z+(p.z>0?-3:3),-D+3,D-3));m.heading=Math.atan2(p.x-m.x,p.z-m.z);tutGiveTo(m,false);TUT.called=false;}
function tutSetPoke(){const p=G.player,q=tutDummy();if(!p||!q)return;const d=G.mine.dir;
  tutPut(q,clamp(p.x+d*4.5,-W+3,W-3),clamp(p.z,-D+3,D-3));tutGiveTo(q,true);TUT.had=false;TUT.d0=Math.max(1,Math.hypot(q.x-p.x,q.z-p.z)-1.4);}
function tutV53Enter(st){if(st.id!=='poke')tutPark();if(st.id==='call')tutSetCall();if(st.id==='poke')tutSetPoke();}
function tutV53Frame(st,p){
  if(st.id==='call'){if(G.callFor&&G.callFor.p===p)TUT.called=true;if(TUT.called&&G.carry===p){tutOk();return 1;}
    if(TUT.t>9&&G.carry!==tutMate()){tutSetCall();tutNote(__L('동료에게 퍽을 다시 줬어요'));TUT.t=0;}return TUT.called?.5:0;}
  const q=tutDummy();if(G.carry&&G.carry===q)TUT.had=true;
  if(TUT.had&&G.carry&&G.carry.team===G.mine){tutOk();return 1;}
  if(TUT.t>12&&!(G.carry&&G.carry===q)){tutSetPoke();tutNote(__L('상대에게 퍽을 다시 줬어요'));TUT.t=0;}
  return q?1-Math.min(1,Math.max(0,Math.hypot(q.x-p.x,q.z-p.z)-1.4)/TUT.d0):0;}
// v53: the red skater of the tutorial stands still (no AI); the Switch button counts for the 교체 step
{const o=aiSkater;aiSkater=function(p,dt){if(p&&p.tutDummy){p.ix=p.iz=0;p.charging=false;return;}return o.apply(this,arguments);};}
{const o=hkSwap;hkSwap=function(){const a=G.player,r=o.apply(this,arguments);if(TUT.active&&G.player!==a)tutEvent('swap');return r;};}
function liveInit(){
  document.querySelectorAll('[data-hub]').forEach(b=>b.addEventListener('click',()=>hubOpen(b.dataset.hub)));
  document.querySelectorAll('.hm-sheet').forEach(sh=>{
    sh.addEventListener('click',e=>{if(e.target===sh||e.target.closest('.hs-x')){hubClose();return;}const g=e.target.closest('[data-go]');if(g)liveHubRet=sh.id==='hubTeam'?'team':'shop';});});
  {const tn=$('#tutNo');if(tn)tn.addEventListener('click',()=>{clearTimeout(gdHomeTry.t);gdHomeTry.t=setTimeout(()=>gdHomeTry(20),600);});}
  liveMenu();gdHomeTry.t=setTimeout(()=>gdHomeTry(20),1500);setInterval(()=>{try{if(G.ui==='sMenu')liveDots();}catch(e){}},3000);}
