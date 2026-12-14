// v54: weekly fixes (2026-11-30 port + 2026-12-07)
const errs=[];console.error=(...a)=>errs.push(String(a[0]&&a[0].stack||a[0]).slice(0,300));
const PH=require('./harness.js');const {G,save}=PH;
let fails=0,passes=0;const ok=(c,m)=>{if(c)passes++;else fails++;console.log((c?'PASS ':'FAIL ')+m);};
const {LV,SOC}=PH;const w=PH.weekNow();
// ---- 📅 last week's reward waits for the friends' scores ----
const k=PH.wkCur();k.w=w-1;k.s=12;k.cl=0;PH.wkCur();
SOC.inbox.fr={A:1,B:1};SOC.users={};
ok(!PH.wkReady()&&PH.wkReward()===null,'friends not loaded yet → no reward offered (was: "1위 +'+LV.wk.part+' P")');
const p0=save.points;ok(!PH.wkClaim()&&save.points===p0&&PH.liveS().wk.cl!==w-1,'a tap before they load pays nothing and keeps the reward');
SOC.users.A={n:'A',st:{w:w-1,ws:30}};ok(PH.wkReward()===null,'one friend still missing → still waiting');
SOC.users.B={n:'B',st:{w:w-1,ws:5}};const rw=PH.wkReward();
ok(PH.wkReady()&&rw&&rw.place===2&&rw.part===3&&rw.p===LV.wk.rew[1],'all loaded → the real place: 2nd of 3 → '+LV.wk.rew[1]+'P ('+JSON.stringify(rw)+')');
ok(PH.wkClaim()&&save.points===p0+LV.wk.rew[1],'claimed: paid the shown '+LV.wk.rew[1]+'P');
SOC.inbox.fr={};SOC.users={};const k2=PH.liveS().wk;k2.cl=0;ok(PH.wkReady()&&PH.wkReward()&&PH.wkReward().p===LV.wk.part,'no friends → nothing to wait for (thank-you '+LV.wk.part+'P)');
if(errs.length)console.log('errors:',errs.slice(0,3));
ok(!errs.length,'no errors');
console.log('TOTAL v54test: '+passes+' passed, '+fails+' failed');process.exit(fails?1:0);
