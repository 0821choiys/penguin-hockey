# v55 (owner 2026-12-15): penguins only from 뽑기 / 이적시장 (rewards stay), 8 more head decorations, 8 shape trails. See style-v55.md.
_st_end55 = s.rfind("</style>", 0, s.find("</head>"))
s = s[:_st_end55] + rd('v55_style.css') + "\n" + s[_st_end55:]
R("/* ================= INIT ================= */", rdm('v55_style.js') + "\n/* ================= INIT ================= */")
# literals (loadSave keeps only keys it knows): new decorations after 왕관, shape trails after 무지개
R("crown:{name:'왕관',cost:120},", "crown:{name:'왕관',cost:120},cap:{name:'야구모자',cost:60},bow:{name:'리본',cost:50},shades:{name:'선글라스',cost:80},phones:{name:'헤드폰',cost:100},antler:{name:'순록 뿔',cost:120},pirate:{name:'해적 모자',cost:140},cowboy:{name:'카우보이 모자',cost:140},wizard:{name:'마법사 모자',cost:160},")
R("rainbow:{name:'무지개',cost:150,col:null},", "rainbow:{name:'무지개',cost:150,col:null},sh_star:{name:'⭐ 별가루',cost:120,col:[1,.86,.35]},sh_heart:{name:'💗 하트',cost:120,col:[1,.45,.66]},sh_fire:{name:'🔥 불꽃',cost:160,col:[1,.55,.2]},sh_bub:{name:'💦 거품',cost:100,col:[.55,.85,1]},sh_bolt:{name:'⚡ 번개',cost:160,col:[.55,.8,1]},sh_note:{name:'🎵 음표',cost:120,col:[.72,.55,1]},sh_flake:{name:'❄️ 눈송이',cost:100,col:[.8,.93,1]},sh_spark:{name:'✨ 반짝이',cost:200,col:null},")
R("window.__PH={doPull,pullOnce,", "window.__PH={doPull,pullOnce,DECO,TR_SH,TR_PH,trShape,shEmit,shStep,typeBuyBlocked,sqBuy,renderSqStyle,")
