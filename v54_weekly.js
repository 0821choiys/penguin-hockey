/* ================= v54: weekly fixes ================= */
// weekly 2026-12-07: 📅 last week's friend reward was worked out before the friends' scores had arrived. socPaint only repainted the 친구 screen, so the
// ⭐ 이벤트 screen kept showing every friend as "…" with 0 points and offered "🎁 지난주 1위 보상 받기 +50 P"; tapping it paid that and closed the week's reward
// for good — even when the player had really been 1st of 3 (300 P) or 2nd (150 P). Now the reward waits until every friend's score is loaded, and the
// event screen repaints once they are.
let wkStale=false;
function wkReady(){const fr=(typeof SOC!=='undefined'&&SOC.inbox&&SOC.inbox.fr)||{};return Object.keys(fr).every(f=>SOC.users&&SOC.users[f]);}
{const o=wkReward;wkReward=function(){if(!wkReady()){wkStale=true;return null;}return o.apply(this,arguments);};}
{const o=socPaint;socPaint=function(){const r=o.apply(this,arguments);if(G.ui==='sCup'&&wkStale&&wkReady()){wkStale=false;try{renderCup();}catch(e){}}return r;};}
// weekly 2026-12-07: ⭐ the event screen on landscape phones — the ▶ button sat over the friend ranking (the run screen moves its buttons into the top row,
// the cup screen did not) and the right half stayed empty. Now the cup + route are on the left, this week's friends on the right, ▶ in the top row.
function cupCols(){const el=$('#cupBody');if(!el||el.querySelector(':scope>.cup-l'))return;const l=document.createElement('div'),r=document.createElement('div');l.className='cup-l';r.className='cup-r';
  [...el.children].forEach(c=>(c.matches('.cup-hero,.cup-route,.cup-info')?l:r).appendChild(c));el.append(l,r);}
{const o=renderCup;renderCup=function(){const x=o.apply(this,arguments);try{cupCols();}catch(e){}return x;};}
// weekly 2026-12-07: 🏅 the coach bar covered the top of the PENGUIN HOCKEY logo on landscape phones. It was placed once (leagueMenuRefresh), often while the
// home was hidden (back from a match) so the logo had no size and the full bar stayed under the club chip; and since the club chip grew (v52 / v53) the compact
// bar no longer fits beside it, so it fell back to the same spot. Now it is placed whenever the home shows or the window changes, tries more spots, and as a
// last step drops the streak chip (class mini) before it would touch the logo.
coachPlace=function(){const el=$('#coachBar'),mr=$('#menuRank');if(!el)return '';const r=mr&&mr.getBoundingClientRect(),lg=$('#sMenu .logo'),pt=$('#pts');
  const box=x=>{if(!x)return null;const b=x.getBoundingClientRect();return b.width>0&&b.height>0?b:null;},L=box(lg),P=box(pt);
  const hits=()=>{const a=el.getBoundingClientRect();if(a.right>innerWidth-2||a.left<0)return true;return [L,P].some(b=>b&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>4&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4);};
  const below=()=>{el.style.left='';el.style.top=(r&&r.height?Math.round(r.bottom+6):52)+'px';};
  const spots={below,row:()=>{if(!r||!r.width)return false;el.style.top=Math.round(r.top+(r.height-el.offsetHeight)/2)+'px';el.style.left=Math.round(r.right+8)+'px';},
    pts:()=>{if(!P)return false;el.style.top=Math.round(P.bottom+6)+'px';el.style.left=Math.round(P.right-el.offsetWidth)+'px';}};
  const tries=[['','below'],['cmp','row'],['cmp','below'],['cmp','pts'],['cmp mini','row'],['cmp mini','below'],['cmp mini','pts']];
  for(const [c,s] of tries){el.classList.remove('cmp','mini');if(c)el.classList.add(...c.split(' '));if(spots[s]()===false)continue;if(!L||!hits())return c+' '+s;}
  el.classList.remove('cmp','mini');el.classList.add('cmp','mini');below();return 'cmp mini below!';};
function coachLater(){clearTimeout(coachLater.t);requestAnimationFrame(()=>{try{if(G.ui==='sMenu')coachPlace();}catch(e){}});coachLater.t=setTimeout(()=>{try{if(G.ui==='sMenu')coachPlace();}catch(e){}},400);}
{const o=show;show=function(){const r=o.apply(this,arguments);if(G.ui==='sMenu')coachLater();return r;};}
addEventListener('resize',()=>{clearTimeout(coachPlace.rt);coachPlace.rt=setTimeout(()=>{if(G.ui==='sMenu')coachLater();},150);});
try{document.fonts.ready.then(()=>{if(G.ui==='sMenu')coachLater();});}catch(e){}
// weekly 2026-12-21: a home tile name whose longest word is wider than its tile (「ペンギン遠征」 on 390 px split into 「ペンギン遠 / 征」) gets a smaller
// font until that word fits (never under 13 px); names that break between words (English) stay as they are.
function hmFit(){const tok=document.createElement('span');tok.style.cssText='position:absolute;left:-9999px;top:0;white-space:nowrap;visibility:hidden';document.body.appendChild(tok);const out=[];
  try{document.querySelectorAll('#sMenu .hm-cta .btn.hm-b .tx>b').forEach(b=>{b.style.fontSize='';if(!b.offsetParent||!b.clientWidth)return;
    const txt=[...b.childNodes].map(n=>n.nodeType===3?n.textContent:n.id==='psTitle'?n.textContent:'').join(' ');
    const cs=getComputedStyle(b);tok.style.font=cs.font;tok.style.letterSpacing=cs.letterSpacing;let w=0;
    for(const t of txt.split(/[\s\u200b]+/))if(t){tok.textContent=t;w=Math.max(w,tok.getBoundingClientRect().width);}
    const av=b.clientWidth-1,fs=parseFloat(cs.fontSize);if(w>av&&fs>13){const n=Math.max(13,Math.floor(fs*av/w*2)/2);b.style.fontSize=n+'px';out.push(txt.trim()+':'+n);}});}
  finally{tok.remove();}return out;}
function hmFitLater(){requestAnimationFrame(()=>{try{hmFit();}catch(e){}});}
{const o=coachLater;coachLater=function(){const r=o.apply(this,arguments);hmFitLater();return r;};}
{const o=hubOpen;hubOpen=function(){const r=o.apply(this,arguments);hmFitLater();return r;};}
