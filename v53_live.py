# v53 (owner, 2026-12-01): "주기적인 새 콘텐츠 · 튜토리얼을 더 자세하게 · 메인 화면이 너무 복잡해" — v53_live.js / .css (+ tutorial.js)
R("/* ================= INIT ================= */", rdm('v53_live.js') + "\n/* ================= INIT ================= */")
_st_end53 = s.rfind("</style>", 0, s.find("</head>"))
s = s[:_st_end53] + rd('v53_live.css') + "\n" + s[_st_end53:]

# ---- the home: take the tiles out of the grid, keep them (with their badges) for the two sheets ----
def _cut53(start):
    global s
    i = s.find(start); assert i >= 0 and s.count(start) == 1, start
    j = s.find('</button>', i) + len('</button>')
    t = s[i:j]; s = s[:i] + s[j:]
    return t
_MK = _cut53('<button class="btn mkbtn hm-b hm-tile" data-go="sMarket">')
_cut53('<button class="btn hm-modes hm-b hm-row" data-go="sMode">')
_PS = _cut53('<button class="btn hm-pass hm-b hm-tile" data-go="sPass" id="menuPass"')
_STK = _cut53('<button class="btn hm-stk hm-b hm-tile" data-go="sStick">')
_KIT = _cut53('<button class="btn hm-kit hm-b hm-tile" data-go="sKit">')
_CHEV = '<i class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></i>'
R('<button class="btn rkbtn hm-b hm-tile" data-go="sRanked">',
  '<button class="btn hm-run hm-b hm-tile" id="hmRun" data-go="sRun"><i class="ic">🧊</i><span class="tx"><b>펭귄 원정</b><small id="hmRunSub">이길수록 강해지는 연속 도전</small></span></button>\n      '
  '<button class="btn rkbtn hm-b hm-tile" data-go="sRanked">')
_hd = s.find('<div class="hm-duo">'); assert _hd > 0 and s.count('<div class="hm-duo">') == 1
_hk = s.rfind('</div>', 0, _hd); assert _hk > s.find('<div class="hm-cta">')
s = s[:_hk] + '  <button class="btn hm-cup hm-b hm-row" id="hmCup" data-go="sCup"><i class="ic">⭐</i><span class="tx"><b>이번 주 이벤트<em id="cupBadge"></em></b><small id="cupSub"></small></span>' + _CHEV + '</button>\n    ' + s[_hk:]
# the dock: 경기 · 내 팀 · 친구 · 뽑기 · 상점 · 설정 (owner 2026-12-01: "친구는 좀 따로 빼줘" → 친구 has its own button, out of 경기 모드) (목표 → 경기 screen, 프로필 → 내 팀 + the club chip, 게임 방법 → 설정)
_di = s.find('<nav class="dock" aria-label="메뉴">'); _dj = s.find('</nav>', _di) + len('</nav>'); assert _di > 0 and _dj > _di
_old_dock = s[_di:_dj]
def _ico53(go):
    k = _old_dock.find('data-go="' + go + '"'); a = _old_dock.find('<i>', k); b = _old_dock.find('</i>', a) + 4
    return _old_dock[a:b]
_SHIRT = _ico53('sSquad'); _EGG = _ico53('sScout'); _GEAR = _ico53('sSet'); _PROF = _ico53('sProfile')
_STICK = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 3 11.6 15.2H5.6a1.6 1.6 0 0 0 0 3.2h7.6L19.8 4.6"/><ellipse cx="17.2" cy="19" rx="3.2" ry="1.4"/></svg></i>'
_PEOPLE = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.6" cy="9.4" r="2.6"/><path d="M15.4 14.3c2.6-.4 4.6 1.2 5.1 4.2"/></svg></i>'
_BAG = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.2h14l-1.1 12.3H6.1z"/><path d="M9 8.2V6.6a3 3 0 0 1 6 0v1.6"/></svg></i>'
s = s[:_di] + ('<nav class="dock dock5" aria-label="메뉴">\n'
  '    <button data-go="sMode">' + _STICK + '<span>경기</span><b id="goalBadge"></b></button>\n'
  '    <button data-hub="team" aria-haspopup="dialog">' + _SHIRT + '<span>내 팀</span><b class="dk-dot" id="dotTeam"></b></button>\n'
  '    <button data-go="sFriend">' + _PEOPLE + '<span>친구</span><b class="dk-dot dk-n" id="dotFr"></b></button>\n'
  '    <button data-go="sScout">' + _EGG + '<span>뽑기</span></button>\n'
  '    <button data-hub="shop" aria-haspopup="dialog">' + _BAG + '<span>상점</span><b class="dk-dot" id="dotShop"></b></button>\n'
  '    <button data-go="sSet">' + _GEAR + '<span>설정</span></button>\n'
  '  </nav>\n'
  '  <div class="hm-sheet" id="hubTeam" aria-hidden="true"><div class="hs-card" role="dialog" aria-label="내 팀"><div class="hs-h"><b>👕 내 팀</b><span class="hs-pts"></span><button class="hs-x" aria-label="닫기">✕</button></div><div class="hm-cta">\n'
  '      <button class="btn hm-sq hm-b hm-tile" data-go="sSquad">' + _SHIRT.replace('<i>', '<i class="ic">') + '<span class="tx"><b>팀 편성</b><small>펭귄 · 포지션 · 꾸미기</small></span></button>\n'
  '      ' + _STK + '\n      ' + _KIT + '\n'
  '      <button class="btn hm-prof hm-b hm-tile" data-go="sProfile">' + _PROF.replace('<i>', '<i class="ic">') + '<span class="tx"><b>구단 프로필</b><small>기록 · 순위</small></span></button>\n'
  '    </div></div></div>\n'
  '  <div class="hm-sheet" id="hubShop" aria-hidden="true"><div class="hs-card" role="dialog" aria-label="상점"><div class="hs-h"><b>🛍️ 상점</b><span class="hs-pts"></span><button class="hs-x" aria-label="닫기">✕</button></div><div class="hm-cta">\n'
  '      ' + _PS + '\n      ' + _MK + '\n'
  '    </div><div class="lim-box" id="limBox"></div></div></div>') + s[_dj:]
# ---- ⭐ the event screen, the guide card, 목표 on top of 경기, 게임 방법 in 설정 ----
R('<div class="screen" id="sSet">', '<div class="screen" id="sCup">\n  <div class="panel pfix cup-panel"><h2>⭐ 이번 주 이벤트</h2><div class="pbody" id="cupBody"></div><div id="cupFoot"></div><div class="row" style="margin-top:8px"><button class="btn small" data-go="sMenu">뒤로</button></div></div>\n</div>\n<div id="guideDlg" aria-hidden="true"></div>\n\n<div class="screen" id="sSet">')
R('<div class="mode" data-mode="quick"><i>⚡</i><b>빠른 경기</b><span>바로 경기 시작</span></div>',
  '<div class="mode" data-go="sGoals" id="modeGoals"><i>🎯</i><b>오늘의 목표<em id="modeGoalBadge"></em></b><span>매일 바뀌는 미션과 보상</span></div>\n      <div class="mode" data-mode="quick"><i>⚡</i><b>빠른 경기</b><span>바로 경기 시작</span></div>')
R('<button class="btn small" id="codeGo">확인</button></div></div>', '<button class="btn small" id="codeGo">확인</button></div></div>\n    <div class="setrow"><div>📖 게임 방법</div><button class="btn small" data-go="sHow">열기</button></div>')
R("'sStick','sKit','sRun'];", "'sStick','sKit','sRun','sCup'];")
# ---- ⏳ the limited hats / trails live in the same lists as the others (loadSave keeps only known keys) ----
R("crown:{name:'왕관',cost:120}};", "crown:{name:'왕관',cost:120},propeller:{name:'프로펠러 모자',cost:200,lim:1},santa:{name:'산타 모자',cost:200,lim:1},tophat:{name:'실크햇',cost:200,lim:1},earmuff:{name:'귀마개',cost:200,lim:1},flower:{name:'꽃 화관',cost:200,lim:1},viking:{name:'바이킹 투구',cost:200,lim:1}};")
R("rainbow:{name:'무지개',cost:150,col:null},", "rainbow:{name:'무지개',cost:150,col:null},lim1:{name:'호박빛',cost:150,col:[1,.6,.2],lim:1},lim2:{name:'크리스마스',cost:150,col:[.95,.28,.32],lim:1},lim3:{name:'새해 금빛',cost:150,col:[1,.88,.5],lim:1},lim4:{name:'오로라',cost:150,col:[.45,1,.8],lim:1},lim5:{name:'벚꽃',cost:150,col:[1,.72,.85],lim:1},lim6:{name:'깊은 바다',cost:150,col:[.2,.55,1],lim:1},")
_nt = s.count("Object.keys(TRAILS).filter(k=>!TRAILS[k].pass||save.trails.includes(k)).map("); assert _nt >= 1, 'trail lists'
s = s.replace("Object.keys(TRAILS).filter(k=>!TRAILS[k].pass||save.trails.includes(k)).map(", "Object.keys(TRAILS).filter(k=>!(TRAILS[k].pass||TRAILS[k].lim)||save.trails.includes(k)).map(")
_nh = s.count("Object.keys(HATS).map("); assert _nh >= 1, 'hat lists'
s = s.replace("Object.keys(HATS).map(", "Object.keys(HATS).filter(k=>!HATS[k].lim||save.hats.includes(k)).map(")
# ---- cup matches play like run matches: events / items / referee as set, the golden-puck twist brings its own pucks ----
RIN('eventsOn', "(c.run&&c.run.mod==='golden'))", "(c.run&&c.run.mod==='golden')||(c.cup&&c.cup.mod==='golden'))")
RIN('eventsOn', "['quick','free','tour','run'].includes(c.mode)", "['quick','free','tour','run','cup'].includes(c.mode)")
RIN('itemsOn', "['quick','free','tour','run'].includes(c.mode)", "['quick','free','tour','run','cup'].includes(c.mode)")
R("RULE_MODES=['quick','ranked','tour','trial','run']", "RULE_MODES=['quick','ranked','tour','trial','run','cup']")
RIN('showResultScreen', "  }else if(cfg.mode==='ranked'){btns.push",
    "  }else if(cfg.mode==='cup'){const x=cupResult(R,win,draw);extra=x.extra;extraName=x.extraName;if(x.title)title=x.title;extraNote=x.note;btns.push(...x.btns);\n  }else if(cfg.mode==='ranked'){btns.push")
# ---- tutorial: one still opponent for the 뺏기 step (it never moves on its own) ----
RIN('setupMatch', "let n=cfg.size;if(!isMine&&cfg.noOpp)n=0;", "let n=cfg.size;if(!isMine&&cfg.noOpp)n=cfg.tutOpp|0;")
RIN('setupMatch', "if(cfg.passiveMates&&isMine&&i>0){p.passive=true;p.role='attacker';}", "if(cfg.passiveMates&&isMine&&i>0){p.passive=true;p.role='attacker';}if(cfg.tutOpp&&!isMine){p.tutDummy=true;p.passive=true;}")
# ---- save (additive) + sanitised load (literals only) ----
R("const save={v:10,", "const save={v:10,live:{cup:{w:0,st:1,done:false,tro:0},wk:{w:0,s:0,pw:0,ps:0,cl:0},guide:{},lim:0},")
R("if(s.gkTip)save.gkTip=1;",
  "if(s.gkTip)save.gkTip=1;"
  "if(s.live&&typeof s.live==='object'){const q=s.live,n=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(+v)||0)),c=q.cup&&typeof q.cup==='object'?q.cup:{},w=q.wk&&typeof q.wk==='object'?q.wk:{},g={};"
  "if(q.guide&&typeof q.guide==='object')for(const k in q.guide)if(/^s[A-Za-z]{2,12}$/.test(k)&&q.guide[k])g[k]=1;"
  "save.live={cup:{w:n(c.w,0,99999),st:n(c.st,1,5),done:c.done===true,tro:n(c.tro,0,99999)},wk:{w:n(w.w,0,99999),s:n(w.s,0,999999),pw:n(w.pw,0,99999),ps:n(w.ps,0,999999),cl:n(w.cl,0,99999)},guide:g,lim:n(q.lim,0,99999)};}")
R("tutMaybeAsk();safe(accInit);safe(socInit);", "tutMaybeAsk();safe(accInit);safe(socInit);safe(liveInit);")
R("window.__PH={doPull,pullOnce,", "window.__PH={doPull,pullOnce,LV,CUPS,weekNow,weekLeft,cupDef,cupName,liveS,cupCur,wkCur,cupCfg,cupGo,cupMatchStart,cupAfter,cupResult,wkAdd,wkOf,wkMine,wkRows,wkReward,wkClaim,limCur,limBuy,limRender,hubOpen,hubClose,liveMenu,liveDots,renderCup,GUIDE,guideShow,HATS,TRAILS,buildHat,showResultScreen,phBack,")
# ---- tutorial: 11 steps (+ 교체 · 패스 요청 · 뺏기), helpers in v53_live.js ----
R("  {id:'dash',t:'대시',",
  "  {id:'swap',t:'펭귄 교체',pc:'<kbd>F</kbd> (또는 <kbd>Tab</kbd>)로 <b>흰 링</b>이 있는 동료로 바꿔 보세요. 흰 링은 퍽에 가장 가까운 동료예요',mo:'<b>교체</b> 버튼으로 <b>흰 링</b>이 있는 동료로 바꿔 보세요. 흰 링은 퍽에 가장 가까운 동료예요',hl:'#tbSwap'},\n"
  "  {id:'call',t:'패스 요청',pc:'동료가 퍽을 가졌어요! <kbd>E</kbd>를 누르면 <b>패스 요청</b> — 동료가 나에게 패스해 줘요',mo:'동료가 퍽을 가졌어요! <b>패스</b> 버튼을 누르면 <b>패스 요청</b> — 동료가 나에게 패스해 줘요',hl:'#tbPass'},\n"
  "  {id:'poke',t:'퍽 뺏기',pc:'빨간 상대가 퍽을 가졌어요. 바짝 다가가 <kbd>Space</kbd>를 누르면 <b>뺏기</b>! 몸으로 부딪혀도 돼요',mo:'빨간 상대가 퍽을 가졌어요. 바짝 다가가 <b>뺏기</b>(슛 버튼)를 누르세요! 몸으로 부딪혀도 돼요',hl:'#tbShoot'},\n"
  "  {id:'dash',t:'대시',")
R("startMatch({mode:'practice',tutorial:true,size:2,time:0,diff:'easy',noOpp:true,goalieOnly:true,noScoreOpp:true,passiveMates:true,tag:'🎓 TUTORIAL'});",
  "startMatch({mode:'practice',tutorial:true,size:2,time:0,diff:'easy',noOpp:true,tutOpp:1,goalieOnly:true,noScoreOpp:true,passiveMates:true,tag:'🎓 TUTORIAL'});")
R("  if(st.puck)tutGivePuck(false);\n  tutRender();", "  if(st.puck)tutGivePuck(false);\n  tutV53Enter(st);\n  tutRender();")
R("  else if(st.id==='power')prog=p.charging?p.charge/.7:0;", "  else if(st.id==='power')prog=p.charging?p.charge/.7:0;\n  else if(st.id==='call'||st.id==='poke')prog=tutV53Frame(st,p);")
R("['선수 교체','교체 버튼']]", "['선수 교체','교체 버튼'],['뺏기','상대가 퍽을 가졌을 때 슛 버튼'],['패스 요청','동료가 퍽을 가졌을 때 패스 버튼']]")
R("['선수 교체','F · 일시정지 P']];", "['선수 교체','F · 일시정지 P'],['뺏기','상대가 퍽을 가졌을 때 Space'],['패스 요청','동료가 퍽을 가졌을 때 E']];")
R("<br>메인 메뉴의 🎯 목표에서 오늘의 미션도 확인해 보세요!</div>';",
  "<br>아래 🏒 경기 탭의 🎯 오늘의 목표에서 오늘의 미션도 확인해 보세요!<br>🥅 골키퍼도 할 수 있어요: 뽑기에서 골키퍼를 얻고 팀 편성 → 내 포지션에서 골키퍼를 고르세요.</div>';")
# 친구 leaves the 경기 모드 list (it has its own dock button)
R('\n      <div class="mode" data-go="sFriend" id="modeFriend"><i>👥</i><b>친구</b><span>친구 추가 · 대전 · 협동</span></div>', '')
R('<button class="btn small" data-go="sMode" id="frBack">', '<button class="btn small" data-go="sMenu" id="frBack">')
