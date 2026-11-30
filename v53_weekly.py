# v53: weekly fixes 2026-11-30 (home 🧊 / 목표 cards vs the dock + CSS here; the other fixes live in the files of the feature they belong to:
# v52_social.js gift button + invites after a match, v49_run.css landscape mode cards, v16_i18n.py title fitter, v10_ach.py, v10_fun.py)
_st_end53 = s.rfind("</style>", 0, s.find("</head>"))
s = s[:_st_end53] + rd('v53_weekly.css') + "\n" + s[_st_end53:]
R("/* ================= INIT ================= */", rdm('v53_weekly.js') + "\n/* ================= INIT ================= */")
R("window.__PH={doPull,pullOnce,", "window.__PH={doPull,pullOnce,hmDuoFit,")
