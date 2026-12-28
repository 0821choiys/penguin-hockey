# v54: weekly fixes (2026-11-30 port onto v53 + 2026-12-07). CSS / JS here; other fixes live in the files of the feature they belong to.
_st_end54 = s.rfind("</style>", 0, s.find("</head>"))
s = s[:_st_end54] + rd('v54_weekly.css') + "\n" + s[_st_end54:]
R("/* ================= INIT ================= */", rdm('v54_weekly.js') + "\n/* ================= INIT ================= */")
R("window.__PH={doPull,pullOnce,", "window.__PH={doPull,pullOnce,wkReady,hmFit,achPlace,achQ,achNext,resFitP,")
