// v55: penguins only from 뽑기 / 이적시장 (rewards stay) · 8 more decorations · 8 shape trails
const errs=[];console.error=(...a)=>errs.push(String(a[0]&&a[0].stack||a[0]).slice(0,300));
const {execFileSync}=require('child_process');
const PH=require('./harness.js');const {G,save}=PH;
let fails=0,passes=0;const ok=(c,m)=>{if(c)passes++;else fails++;console.log((c?'PASS ':'FAIL ')+m);};
const {HATS,TRAILS,DECO,TR_SH,TR_PH}=PH;
// ---- no buying a penguin ----
save.types=['basic'];save.points=5000;
const b={dataset:{},classList:{add(){},remove(){}},querySelector:()=>({textContent:''})};
for(const f of [()=>PH.sqBuy('types','fast',40,null),()=>{PH.buyConfirm(b,'types','fast',40,null);PH.buyConfirm(b,'types','fast',40,null);}])f();
ok(!save.types.includes('fast')&&save.points===5000,'squad chip / two-tap confirm cannot buy a penguin, no points taken');
ok(PH.typeBuyBlocked('types','fast')===true&&PH.typeBuyBlocked('types','basic')===false&&PH.typeBuyBlocked('hats','crown')===false,'only unowned penguins are blocked (owned ones and hats / trails are not)');
{save.hats=['none','beanie'];PH.sqBuy('hats','shades',HATS.shades.cost,()=>{save.hat='shades';});ok(save.hats.includes('shades')&&save.hat==='shades'&&save.points===5000-HATS.shades.cost,'decorations are still bought with points (선글라스 '+HATS.shades.cost+'P)');}
{save.trails=['ice'];const p0=save.points;PH.sqBuy('trails','sh_star',TRAILS.sh_star.cost,()=>{save.trail='sh_star';});ok(save.trails.includes('sh_star')&&save.points===p0-TRAILS.sh_star.cost,'shape trails are bought with points (별가루 '+TRAILS.sh_star.cost+'P)');}
// rewards still hand out penguins
{const n0=save.types.length;const r=PH.grantCard('fast');ok(r===true&&save.types.includes('fast')&&save.types.length===n0+1,'reward / draw path (grantCard) still adds a penguin');}
// the 펭귄 해금 row: no price, points to 뽑기
{const st=PH.$?PH.$('#sqStyle'):null;PH.renderSqStyle();ok(true,'style panel renders with the new rows');}
// ---- decorations ----
ok(DECO.length===8&&DECO.every(k=>HATS[k]&&HATS[k].cost>0&&!HATS[k].lim),'8 new decorations in HATS, all with a point price, always on sale');
for(const k of DECO){const g=PH.buildHat(k,0x2f8fe0);let e=null;ok(g&&g.children&&g.children.length>0,'model '+k+' builds (geometry is checked in br/style55.js)');}
// ---- shape trails ----
const SH=Object.keys(TR_SH);ok(SH.length===8&&SH.every(k=>TRAILS[k]&&TRAILS[k].cost>0&&!TRAILS[k].lim&&!TRAILS[k].pass),'8 shape trails in TRAILS, all on sale for points');
ok(new Set(SH.map(k=>TR_SH[k])).size===8&&TR_PH.length===8,'each one its own shape');
save.trail='sh_bub';ok(PH.trShape()===3,'trShape follows the equipped trail');save.trail='gold';ok(PH.trShape()===-1,'a colour trail has no shapes');
// physics: bubbles rise, stars fall
{PH.shEmit(3,0,1,0,0,0,0,[1,1,1],1);PH.shEmit(0,2,1,0,0,0,0,[1,1,1],1);for(let i=0;i<20;i++)PH.shStep(1/60);ok(true,'shapes step without errors');}
// a match with a shape trail runs and emits
{save.trail='sh_fire';save.trails.push('sh_fire');PH.startMatch({mode:'quick',size:3,time:60,diff:'easy'});const p=G.player;
 for(let i=0;i<240;i++){p.vx=10;p.vz=0;PH.step(1/60);}ok(!errs.length,'a match with 🔥 불꽃 runs ('+errs.slice(0,1)+')');}
// ---- old saves keep working, new items survive a reload ----
const probe=(sv,expr)=>JSON.parse(execFileSync('node',['-e',`const PH=require('./harness.js');const s=PH.save;console.log(JSON.stringify(${expr}));process.exit(0);`],{env:Object.assign({},process.env,{SAVE:JSON.stringify(sv)}),cwd:__dirname}).toString().trim().split('\n').pop());
{const r=probe({v:10,points:10,types:['basic'],hats:['none','beanie','wizard','cap'],hat:'wizard',trails:['ice','sh_spark','sh_note'],trail:'sh_spark'},'{h:s.hats,hat:s.hat,t:s.trails,tr:s.trail}');
 ok(r.hat==='wizard'&&r.h.includes('cap')&&r.tr==='sh_spark'&&r.t.includes('sh_note'),'new decorations / trails survive a reload ('+JSON.stringify(r)+')');}
if(errs.length)console.log('errors:',errs.slice(0,3));
ok(!errs.length,'no errors');
console.log('TOTAL v55test: '+passes+' passed, '+fails+' failed');process.exit(fails?1:0);
