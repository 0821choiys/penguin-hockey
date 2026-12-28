# 간단한 홈 · 주간 이벤트 컵 · 주간 친구 순위 · 시즌 한정 · 튜토리얼 확장 (v53, v1.10.0, 2026-12-01)

Owner (2026-12-01): "주기적인 새 콘텐츠 이거하고 튜토리얼을 더 자세하게 하고 메인 화면이 너무 복잡해".
Picked in the question: home = **큰 버튼 3개** (빠른 경기 · 원정 + 티어 · 이번 주 이벤트, dock 경기 · 내 팀 · 뽑기 · 상점 · 설정);
tutorial = **조작 더 배우기** + **메뉴 처음 열 때 안내**; new content = **주간 이벤트 컵** + **주간 친구 랭킹** + **시즌 한정 아이템**.

Code: `v53_live.js` / `.css` / `.py`; translations `i18n/en/x53.py` + 14 static strings. Tests: `v53test.js` (Node, 52), `tuttest.js` (11 steps),
`br/v53live.js <pc|tall|wide|wideS> <lang>` (30), screenshots `br/live53.js`, `br/homecap52.js`, hats `br/hat53.js`.

## Home
- Logo, 빠른 경기 (unchanged), then 🧊 펭귄 원정 (`#hmRun`, sub = run state / best) + 🏅 티어 게임 side by side, then ⭐ 이번 주 이벤트 (`#hmCup`: cup, stage, days left; NEW / 🎁 badge).
- Dock of six (`.dock5`): 🏒 경기 (→ 모든 경기 모드; `#goalBadge` moved here) · 👕 내 팀 · 👥 친구 (owner the same day: "친구는 좀 따로 빼줘"; badge = requests + gifts + invites, `#dotFr`; the 친구 card left 경기 모드, its back goes home) · 🥚 뽑기 (스카우트) · 🛍️ 상점 · ⚙️ 설정.
- While a sheet is open the points chip drops under it and the sheet header shows the points (`.hs-pts`), so the ✕ is never covered. Landscape: the event row sits under 원정 + 티어, beside 빠른 경기.
- 내 팀 / 상점 = sheets inside `#sMenu` (`.hm-sheet`, so the old tiles keep their `#sMenu` look and their badges):
  내 팀 = 팀 편성 · 스틱 공방 · 유니폼 · 구단 프로필; 상점 = 생선 패스 · 이적시장 · ⏳ 시즌 한정 (`#limBox`). A red dot on the dock when a tile inside has a badge.
- Back from a screen opened in a sheet returns to the home with that sheet open (`liveHubRet`); Android back closes the sheet first (`phBack` wrapper).
- 오늘의 목표 = first card of 경기 (`#modeGoals`); 게임 방법 = a row in 설정; 프로필 = 내 팀 + the club chip. `#menuRun`, `#menuGoals`, `#menuStats` stay (hidden) for old code.

## ⭐ Weekly event cup (`LV.cup`, `CUPS`)
- Weeks start Monday (`weekNow` from the fish-pass epoch 2026-10-26). 9 cups rotate: 눈보라 · 골든 퍽 · 살얼음 · 한밤 · N골 먼저 · 역전 · 스피드 · 철벽 · 저격수 —
  each is a run twist (`RUN_MOD`), applied by the same code (`runTheirs`, `runGk`, cond, golden timer, first-to-N).
- 5 stages: difficulty easy · easy · normal · normal · hard, opponents `runOpp([1,3,4,6,8][st])`; rewards 30 · 40 · 50 · 60 · 80 P + 150 P and a 🏆 for the 5th.
  Retry as often as you like; once won nothing more is paid that week. Paid as the result's extra row (shown = paid).

## 📅 Weekly friend score (`LV.wk`)
- Win 3 · draw 1 · cup win +2, in quick / tour / run / cup / ranked / friend / trial (not practice / tutorial). Resets Monday; last week kept (`pw`, `ps`).
- Sent with the friend profile (`users/{uid}.st.w/ws/pw/ps` via `socStats`). The cup screen shows this week's friends; a stale week counts 0.
- Last week's reward (once): among friends who scored — 1st 300 P (≥ 2 players), 2nd 150 P (≥ 3), 3rd 100 P (≥ 4), otherwise 50 P if you scored. Needs Google sign-in.

## ⏳ Season-limited items
- One hat + one trail per fish-pass season, in this order: 프로펠러 모자 · 산타 모자 · 실크햇 · 귀마개 · 꽃 화관 · 바이킹 투구 (+ trails 호박빛 · 크리스마스 · 새해 금빛 · 오로라 · 벚꽃 · 깊은 바다).
  Hat 200 P, trail 150 P, double tap to buy, only during their season; owned forever. In `HATS` / `TRAILS` literals (`lim:1`) so loadSave keeps them;
  hidden from the squad lists until owned. Models in the `buildHat` wrapper (same head coordinates as the old hats).

## Tutorial (11 steps)
- New after 패스: 펭귄 교체 (Switch → white ring), 패스 요청 (an AI mate holds the puck; Pass = call → it passes), 퍽 뺏기 (a still red skater `tutDummy` holds it).
  The tutorial match has `tutOpp:1` (one red skater that never moves on its own, parked in our corner outside its step). The end card lists 뺏기 / 패스 요청 and how to play goalie.
- First-open guides = spotlight coach marks like other mobile games (owner 2026-12-01 evening: "튜토리얼 메뉴 설명을 다른 게임처럼 — 잘 검색하고 반영해"):
  the screen dims except ONE real control (`.gd-hole`, pulsing ice-blue ring), a bouncing 👆 points at it, 코치 펭 (the player's own penguin portrait from `p3Shot`, 🐧 fallback)
  explains it in a speech bubble placed below / above / beside so it never covers the lit control.
  Owner the same evening: "직접눌러서 하게 해야지" → there is no 다음 button: four invisible blockers around the hole let ONLY the lit control take taps;
  pressing it does its real job (opens the 내 팀 sheet, switches a tab, takes the free draw, starts the screen's match) and the next tip follows; a tap elsewhere only shakes the bubble.
  Steps are [selector, text, condition]; only harmless controls (tabs, sheets, free draws when 🎁 is there, the screen's own start button) — nothing that spends points or changes the squad.
  One tip at a time (coach-mark guidance: never several at once). `GUIDE[screen] = [[selector, text], …]`; hidden controls are skipped; re-placed on scroll / resize.
  Home tour (press 내 팀 → press 스틱 공방 → 스틱 공방's own tips: press the other part → press today's free draw) starts once nothing covers the home (`gdHomeTry`); screens: 뽑기, 팀 편성, 스틱 공방, 유니폼,
  이적시장, 생선 패스, 티어 게임, 원정, 이벤트, 친구, 경기 — once each, after the tutorial was answered. Automated browsers skip them unless `window.PH_GUIDE=1`.

## Save (additive)
`save.live = {cup:{w,st,done,tro}, wk:{w,s,pw,ps,cl}, guide:{sX:1}, lim}` — sanitised in loadSave.

## Weekly fixes 2026-12-07 (`v54_weekly.js` / `.css`)
- 📅 Last week's reward waits until every friend's score has loaded (`wkReady`); before, the ⭐ screen offered "1위 +50 P" while the friends were still "…" and a tap closed the week's reward for good. The screen repaints once they arrive (`socPaint` hook).
- ⭐ Landscape phones: ▶ moves into the top row (like 원정), cup + route on the left, this week's friends on the right (`cupCols` wraps them; `display:contents` in portrait / PC, so those stay as before).
- 🏅 The coach bar is re-placed whenever the home shows / the window changes (`coachLater`) and tries more spots (compact beside the club chip, under it, under the points, then `mini` without the streak chip), so it never covers the logo on landscape phones.

## Weekly self-critique 2026-12-12 (1.10.4 / 25, on top of the 2026-12-07 weekly)
Found by playing fresh / veteran saves on tall, wide, wideS and pc (screenshots) + AI-vs-AI sim (3 matches: 7.7 goals, 0 stuck, 0 errors) + all unit suites:
1. **New player who skips the tutorial never got the home tour.** `gdHomeTry` returned at once while the welcome question was open (`guideOn()` is false until it is answered)
   → it keeps trying while the question is up, and 건너뛰기 (`#tutNo`) restarts it; one shared timer (`gdHomeTry.t`).
2. **Landscape result title cut with "…"** (「1ステ…」) → `resFit` shrinks it to fit (min 16 px), then two short lines.
3. **Achievement toast covered the result title** right at the win → `body.ph-res #achPop` sits above the buttons in portrait (the reward is a result row anyway).
(The landscape event screen was found again — already fixed by the 2026-12-07 weekly's `cupCols`.)
Test: `br/wk1212.js <tall|wide|wideS|pc> <lang>`.
Not changed (noted): the welcome text still lists 이동 · 슛 · 패스 · 특수 기술 only (the tutorial also teaches 교체 · 패스 요청 · 뺏기).

## Weekly self-critique 2026-12-14 (1.10.5 / 26, on top of the 2026-12-12 weekly)
Found by screenshots on pc / tall / wide / wideS in ko / en / zh / ja + AI-vs-AI sim (4 matches, rules full: 8.25 goals, 0 stuck, 0 errors) + all unit suites:
1. **Landscape 내 팀 / 상점 sheets broke tile names mid-word** (「スティッ / ク工房」, 「ニシンパ / ス」, "Herring / Pass"): 4 tiles in a row and a 620 px grid
   → two columns over the full card width, names on one line (`v54_weekly.css`).
2. **Landscape result title wrapped mid-word** (「1ステージ突 / 破！」 on 740×360): the button row kept 112 px for the points pill, which the result screen hides
   → the row uses that room, buttons a little slimmer; the title stays one line at 28 px.
3. **`tuttest` failed once in the weekly run** (4 checks, the tutorial did not finish; 0 of 22 reruns): the scripted player never picked up a puck knocked loose in 뺏기,
   so that step took up to 25 s → it picks it up now (≤ 11 s), and the test prints the step it is stuck on if it ever stays.
Test: `br/wk1214.js <pc|tall|wide|wideS> <lang>`.
Noted, not changed (owner's call): the 🎅 산타 모자 / 크리스마스 trail are season 2's items, and season 2 ends 2026-12-20 — before Christmas; season 3 (12-21 → 01-17) sells 🎩 / 새해 금빛.
Also noted: on 740×360 in Japanese the quick-match subtitle leaves 「し」 alone on its second line (the quick-match button is not restyled by rule).

## Weekly self-critique 2026-12-21 (1.11.1 / 27, v55 + the 2026-12-14 weekly together)
Starting point: five open PRs, none merged. v55 (`feat/style-2026-12-15`, 1.11.0) and the 2026-12-14 weekly (1.10.5) both branched from the 2026-12-12 weekly and
**both used versionCode 26** — Play takes only one AAB per code, and whichever was uploaded would have lacked the other's changes. This branch merges the
2026-12-14 weekly into v55 (no code conflicts; only the version lines) and is 1.11.1 (27). Merging this PR alone brings in #7 – #11.
Found by the unit suites, browser checks on pc / tall / wide / wideS (+ 360×640) in ko / en / zh / ja and AI-vs-AI sims (4 matches, rules full: 6.75 goals, 0 stuck, 0 errors):
1. **Portrait 내 팀 / 상점 sheets split tile names mid-word** (`wk1214.js tall zh|ja|en` failed: 「クラブプロ / フィー / ル」, 「比目鱼通 / 行证」, "Olive / Flounder / Pass" —
   season 3, which began today, has a longer fish name). Two tiles a row left a name only ≈ 87 px beside its icon. The 2026-12-14 fix covered landscape only.
   → On portrait phones (≤ 520 px wide) the sheets list one tile per row (58 px high); every name and its line fit, the card still fits on 360×640.
2. **Home tile 「ペンギン遠征」 split into 「ペンギン遠 / 征」** on portrait phones in Japanese → `hmFit` shrinks a home / sheet tile name only when its longest word
   (a whole CJK run) is wider than the tile (never under 13 px; here 18 → 15.5 px); names that break between words (English) are left alone.
3. **`v17test` soak failed once** ("soak normal", 1 of 85) and passed on the rerun and in 5 more soak matches; the message did not say which part failed
   → it now names it (NaN / outside the rink by N m / not finished).
Season 3 (2026-12-21 → 2027-01-17) started during the run and was checked on screen: pass at tier 0 · D-28 with the new fish, ⏳ shop sells 🎩 / 새해 금빛,
ranked S3 · 28 days, the event cup moved to the 🎯 sniper cup (7 days).
Test: `br/wk1221.js <pc|tall|small|wide|wideS> <lang>` (every word of every home / sheet tile name on one line, inside its tile; names ≥ 13 px; sheets on screen).

### Weekly 2026-12-28 (1.11.2 / 28, on top of the 2026-12-21 weekly — merging this PR alone brings in #7 – #12)
Found by the unit suites (with the Firebase emulators), 35 browser checks + the reruns, screenshots and AI-vs-AI sims (4 matches, rules full: 7.75 goals, 0 stuck, 0 errors):
1. **팀 편성 → 꾸미기: the row names vanished.** Since v55 the hat and trail rows hold 16+ chips and each name (모자 / 트레일 / 펭귄 해금) sat in the vertical middle of its tall row,
   usually scrolled out of view — the trail chips ran straight into the penguin chips with no name in sight. → names sit at the top of their row and stay in view (`position:sticky`).
2. **Portrait result: the achievement toast hid the main button.** 2026-12-12 moved it to a fixed 104 px above the bottom; on 🧊 원정 / ⭐ 컵 results the buttons sit higher, so
   「🎁 강화 선택」 was covered for 2.6 s per achievement. → `achPlace` lifts it above every result button it would touch (still lets taps through; landscape unchanged).
3. **Portrait result title split mid-word in Japanese** (「ステージ 1突 / 破！」 at 390 px; `resFit` only handled landscape). → `resFitP`: a title that needs two lines shrinks to fit one
   (≥ 22 px, measured on the text itself — `scrollWidth` hides a centred line's overflow), a title still too long wraps as before.
4. `hmFit` ran only from requestAnimationFrame: a frame that never came left 「ペンギン遠 / 征」 (seen in `v53live.js` shots). A timer runs it too.
5. Test: `v36ctl.js tall zh` failed 3 of 3 — a random hit had left our penguin on the ice and Dash is (correctly) ignored while down; the test now stands it up first.
Test: `br/wk1228.js <pc|tall|small|wide|wideS> <lang>` (row names in view at every scroll point, toast clear of every result button and the title, result title on one line in portrait, home tile name without animation frames).
