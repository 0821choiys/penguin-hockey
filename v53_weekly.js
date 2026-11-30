/* ================= v53: weekly fixes 2026-11-30 ================= */
// Home: the 🧊 펭귄 원정 + 오늘의 목표 cards slid under the bottom dock on short screens — half hidden on a 360×740 phone, almost all on 360×640,
// and in 1366×768 / 1280×720 / 1000×620 browser windows. When they would, they first share one row (as on short PC windows); if even that does not
// fit they are hidden, like on landscape phones (both stay reachable: 🧊 in 모든 경기 모드, 목표 in the dock).
function hmDuoFit(){
  const d=document.querySelector('.hm-duo'),k=document.querySelector('#sMenu .dock')||document.querySelector('.dock');if(!d||!k)return '';
  d.classList.remove('duo-row','duo-off');if(G.ui!=='sMenu'||!d.offsetParent)return '';
  const over=()=>{const a=d.getBoundingClientRect(),b=k.getBoundingClientRect();return a.height>0&&b.height>0&&a.bottom>b.top-4;};
  if(!over())return 'fit';d.classList.add('duo-row');if(!over())return 'row';d.classList.add('duo-off');return 'off';}
function hmDuoLater(){clearTimeout(hmDuoLater.t);try{hmDuoFit();}catch(e){}hmDuoLater.t=setTimeout(()=>{try{hmDuoFit();}catch(e){}},400);}
{const o=show;show=function(){const r=o.apply(this,arguments);if(G.ui==='sMenu')hmDuoLater();return r;};}
addEventListener('resize',()=>{clearTimeout(hmDuoFit.t);hmDuoFit.t=setTimeout(()=>{if(G.ui==='sMenu')hmDuoLater();},150);});
try{document.fonts.ready.then(()=>{if(G.ui==='sMenu')hmDuoLater();});}catch(e){}
