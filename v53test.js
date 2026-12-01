// v53 (owner, 2026-12-01): weekly event cup, weekly friend score / reward, season-limited items, simpler home, first-open guides, save
const errs=[];console.error=(...a)=>errs.push(String(a[0]&&a[0].stack||a[0]).slice(0,300));
const PH=require('./harness.js');const {G,save}=PH;const cp=require('child_process');
let fails=0,passes=0;const ok=(c,m)=>{if(c)passes++;else fails++;console.log((c?'PASS ':'FAIL ')+m);};
save.set.rules='off';save.set.items=false;save.set.events=false;save.set.cond=false;save.set.masc='off';save.set.size=3;
const {LV,CUPS,SOC}=PH;
const day=PH.dayNum?PH.dayNum():null;
// ---- weeks + rotation ----
const w=PH.weekNow();ok(w>=1&&PH.weekLeft()>=1&&PH.weekLeft()<=7,'week '+w+' · '+PH.weekLeft()+' days left (Monday start)');
ok(PH.cupDef(1).k===CUPS[0].k&&PH.cupDef(CUPS.length+1).k===CUPS[0].k&&PH.cupDef(2).k===CUPS[1].k,'the cups rotate week by week ('+CUPS.length+' twists, then again)');
ok(CUPS.every(c=>PH.RUN_MOD[c.k]),'every cup twist is a real run twist (the same code makes it happen)');
// ---- a cup run: 5 stages, the shown reward = what is paid ----
const L=PH.liveS();L.cup={w:0,st:1,done:false,tro:0};const c=PH.cupCur();
ok(c.w===w&&c.st===1&&!c.done,'a new week starts the cup at stage 1');
const cfg=PH.cupCfg();ok(cfg.mode==='cup'&&cfg.cup.st===1&&cfg.diff===LV.cup.diff[0]&&cfg.oppTypes.length===3&&cfg.size===3,'stage 1: '+cfg.diff+', 3 a side, opponents '+cfg.oppTypes.join('+'));
function play(win,draw){const c0=PH.cupCfg();PH.startMatch(c0);for(let i=0;i<20;i++)PH.step(1/60);
  G.mine.score=win?3:draw?1:0;G.mine.opp.score=win?0:draw?1:2;const p0=save.points;PH.endMatch();for(let i=0;i<200&&!G.result;i++)PH.step(1/60);
  try{PH.showResultScreen();}catch(e){}const R=G.result;return {R,paid:save.points-p0,cfg:c0};}
let r=play(true);ok(r.R&&r.R.cup&&r.R.cup.pay===LV.cup.pay[0]&&r.R.extra===LV.cup.pay[0],'stage 1 win: the result row = +'+LV.cup.pay[0]+'P (paid '+(r.R&&r.R.extra)+')');
ok(PH.cupCur().st===2,'→ stage 2');
const wk0=PH.wkCur().s;
r=play(false);ok(r.R.cup.pay===0&&PH.cupCur().st===2,'a loss pays no stage reward and keeps the stage (retry as often as you like)');
r=play(false,true);ok(PH.wkCur().s===wk0+LV.wk.draw,'a draw adds '+LV.wk.draw+' to the weekly score');
for(const s of[2,3,4]){r=play(true);ok(r.R.cup.pay===LV.cup.pay[s-1]&&PH.cupCur().st===s+1,'stage '+s+' win +'+LV.cup.pay[s-1]+'P');}
const tro0=PH.cupCur().tro;r=play(true);
ok(r.R.cup.clear&&r.R.cup.pay===LV.cup.pay[4]+LV.cup.clear&&PH.cupCur().done&&PH.cupCur().tro===tro0+1,'stage 5 win: +'+(LV.cup.pay[4]+LV.cup.clear)+'P, 🏆, cup done');
ok(r.cfg.diff==='hard','stage 5 is hard');
r=play(true);ok(r.R.cup.pay===0,'once the cup is won nothing more is paid this week');
// next week resets the cup, keeps the trophies
L.cup.w=w-1;ok(PH.cupCur().st===1&&!PH.cupCur().done&&PH.cupCur().tro===tro0+1,'a new week: stage 1 again, trophies kept');
// ---- the twists really happen ----
L.cup={w:0,st:1,done:false,tro:0};PH.cupCur();
const W0=PH.weekNow;
function withCup(k,f){const i=CUPS.findIndex(c=>c.k===k);L.cup.w=PH.weekNow();const real=PH.cupDef;const cf=PH.cupCfg();cf.cup.mod=k;cf.cond=PH.RUN_MOD[k].cond||null;PH.startMatch(cf);for(let j=0;j<5;j++)PH.step(1/60);return f();}
ok(withCup('behind',()=>G.mine.opp.score===1&&G.mine.score===0),'역전 컵: the opponent starts 1:0 up');
ok(Math.abs(PH.runTheirs({st:1,mod:'fast'}).spd-(1+PH.RUN.mod.fast/100))<1e-9&&withCup('fast',()=>G.pengs.filter(p=>p.team===G.mine.opp&&!p.goalie).every(p=>p.tt&&p.tt.spd>0)),'스피드 컵: opponents +'+PH.RUN.mod.fast+'% speed');
ok(withCup('wall',()=>{const g=G.pengs.find(p=>p.goalie&&p.team===G.mine.opp);return g&&g.gkd&&Math.abs(g.gkd.react-G.diff.gk.react*(1-PH.RUN.mod.wall/100))<1e-6;}),'철벽 컵: their goalie reacts '+PH.RUN.mod.wall+'% faster');
ok(withCup('blizzard',()=>G.cfg.cond==='blizzard'),'눈보라 컵: the rink condition is on');
ok(withCup('first3',()=>{G.mine.score=PH.RUN.first;return PH.runFirstDone();}),'선착 골 컵: first to '+PH.RUN.first+' ends the match');
// ---- weekly score + last week's reward among friends ----
const k=PH.wkCur();k.s=0;
PH.wkAdd({mode:'quick'},true,false);ok(PH.wkCur().s===LV.wk.win,'a win = '+LV.wk.win);
PH.wkAdd({mode:'cup'},true,false);ok(PH.wkCur().s===LV.wk.win*2+LV.wk.cup,'a cup win = '+(LV.wk.win+LV.wk.cup));
PH.wkAdd({mode:'practice'},true,false);PH.wkAdd({mode:'quick',tutorial:true},true,false);ok(PH.wkCur().s===LV.wk.win*2+LV.wk.cup,'practice / tutorial do not count');
k.w=w-1;k.s=17;k.cl=0;PH.wkCur();ok(k.w===w&&k.s===0&&k.pw===w-1&&k.ps===17,'Monday: this week starts at 0, last week keeps 17');
const st=PH.socStats();ok(st.w===w&&st.ws===0&&st.pw===w-1&&st.ps===17,'the friend profile carries this week + last week');
SOC.inbox.fr={A:1,B:1,C:1};SOC.users={A:{n:'A',st:{w:w-1,ws:30}},B:{n:'B',st:{w:w,ws:5,pw:w-1,ps:9}},C:{n:'C',st:{w:w-3,ws:99}}};
ok(PH.wkOf(SOC.users.A.st,'last')===30&&PH.wkOf(SOC.users.B.st,'last')===9&&PH.wkOf(SOC.users.C.st,'last')===0&&PH.wkOf(SOC.users.A.st)===0&&PH.wkOf(SOC.users.B.st)===5,'friend scores: stale weeks count 0');
let rw=PH.wkReward();ok(rw&&rw.place===2&&rw.part===3&&rw.p===LV.wk.rew[1],'last week: 2nd of 3 who scored → '+LV.wk.rew[1]+'P ('+JSON.stringify(rw)+')');
SOC.users.B.st.ps=0;rw=PH.wkReward();ok(rw.place===2&&rw.part===2&&rw.p===LV.wk.part,'2nd of only 2 → no place reward (needs '+LV.wk.need[1]+'), thank-you '+LV.wk.part+'P');
SOC.users.A.st.ws=10;rw=PH.wkReward();ok(rw.place===1&&rw.p===LV.wk.rew[0],'1st of 2 → '+LV.wk.rew[0]+'P');
const p0=save.points;ok(PH.wkClaim()&&save.points===p0+LV.wk.rew[0]&&!PH.wkReward()&&!PH.wkClaim(),'claimed once, paid once');
// ---- ⏳ limited items ----
const cur=PH.limCur();ok(PH.HATS[cur.h]&&PH.HATS[cur.h].lim&&PH.TRAILS[cur.t]&&PH.TRAILS[cur.t].lim,'this season: '+cur.h+' + '+cur.t);
ok(LV.lim.every(h=>PH.HATS[h]&&PH.HATS[h].lim)&&LV.lim.every((h,i)=>PH.TRAILS['lim'+(i+1)]),'all 6 limited hats + trails exist');
save.points=1000;save.hats=save.hats.filter(h=>!PH.HATS[h].lim);
ok(!PH.limBuy('hats',cur.h)&&!save.hats.includes(cur.h)&&save.points===1000,'first tap only asks');
ok(PH.limBuy('hats',cur.h)&&save.hats.includes(cur.h)&&save.points===1000-PH.HATS[cur.h].cost&&save.hat===cur.h,'second tap buys for '+PH.HATS[cur.h].cost+'P and wears it');
const other=LV.lim.find(h=>h!==cur.h);ok(!PH.limBuy('hats',other)&&!PH.limBuy('hats',other)&&!save.hats.includes(other),'another season’s hat cannot be bought now');
save.points=10;const tr=cur.t;PH.limBuy('trails',tr);ok(!PH.limBuy('trails',tr)&&!save.trails.includes(tr),'not enough points → nothing bought');
for(const h of LV.lim){let g=null;try{g=PH.buildHat(h,0x2f7bff);}catch(e){}ok(g&&g.children.length>0,'hat '+h+' builds ('+(g?g.children.length:0)+' parts)');}
// ---- home ----
{const html=require('fs').readFileSync(__dirname+'/penguin-hockey-improved.html','utf8'),i=html.indexOf('<nav class="dock dock5"'),dock=html.slice(i,html.indexOf('</nav>',i));
 ok(html.includes('id="hmCup"')&&html.includes('id="hmRun"')&&(dock.match(/<button /g)||[]).length===6&&dock.includes('data-go="sFriend"')&&!html.includes('id="modeFriend"')&&html.includes('id="hubTeam"')&&html.includes('id="hubShop"'),'home: event card, run tile, a dock of 6 with 친구, two sheets; 친구 left 경기 모드');
 const hub=html.slice(html.indexOf('id="hubTeam"'),html.indexOf('id="limBox"'));ok(['data-go="sSquad"','data-go="sStick"','data-go="sKit"','data-go="sProfile"','data-go="sPass"','data-go="sMarket"'].every(x=>hub.includes(x)),'every old home tile is still one tap away inside 내 팀 / 상점');
 ok(html.includes('id="modeGoals"')&&html.includes('data-go="sHow"'),'목표 sits on top of 경기, 게임 방법 in 설정');}
// ---- save ----
const load=s=>JSON.parse(cp.execFileSync(process.execPath,['-e',"const P=require('./harness.js');process.stdout.write(JSON.stringify({l:P.save.live,h:P.save.hats,t:P.save.trails,hat:P.save.hat}));process.exit(0)"],{cwd:__dirname,env:Object.assign({},process.env,{SAVE:JSON.stringify(s)}),encoding:'utf8',stdio:['ignore','pipe','ignore']}));
const base={v:10,tut:{done:true,asked:true}};
{const a=load(Object.assign({live:{cup:{w,st:9,done:true,tro:3},wk:{w,s:-4,pw:w-1,ps:12,cl:4},guide:{sScout:1,'bad key':1,sCup:0},lim:2},hats:['none','beanie','santa'],hat:'santa',trails:['ice','lim2']},base));
 ok(a.l.cup.st===5&&a.l.cup.done===true&&a.l.cup.tro===3&&a.l.wk.s===0&&a.l.wk.ps===12&&a.l.guide.sScout===1&&!('bad key' in a.l.guide)&&!a.l.guide.sCup,'a saved v53 record loads back (clamped, bad keys dropped)');
 ok(a.h.includes('santa')&&a.hat==='santa'&&a.t.includes('lim2'),'owned limited hat / trail survive a reload');
 const b=load(base);ok(b.l&&b.l.cup.st===1&&b.l.wk.s===0,'an old save → empty v53 record');}
ok(errs.length===0,'no errors '+errs.slice(0,3).join(' | '));
console.log('TOTAL v53test: '+passes+' passed, '+fails+' failed');process.exit(fails?1:0);
