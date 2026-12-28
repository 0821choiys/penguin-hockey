# Penguins only from 뽑기 / 이적시장 · more decorations · shape trails (v55, v1.11.0, 2026-12-15)

Owner (2026-12-15): "펭귄을 이적시장이나 뽑기말고 못사게하고 스킨하고 트레일 더 만들어".
Picked in the question: reward penguins **stay** (fish-pass card slots, 대표 선발전 first win, tier-season reward); "스킨" = **more decorations like the hats**;
trails = **different shapes** (not only colours).

Code: `v55_style.js` / `.css` / `.py` (after v54); translations `i18n/en/x55.py`. Tests: `v55test.js` (Node, 23), `br/v55style.js <tall|wide|wideS|pc> <lang>` (11),
lab `br/style55.js <tag>` (decorations front / side / close-up + every trail shape on the ice → `br/shots/s55`).

## 🐧 No buying a penguin with points
- `typeBuyBlocked` guards `sqBuy`, `buyConfirm` and `tryUse` for `types`: an unowned penguin is never sold, whoever calls (squad chips, the old select screen).
- 팀 편성 → 꾸미기 → 펭귄 해금 chips show "🥚 뽑기 · 이적시장" (no price); a tap says so and opens 스카우트. The select screen's locked cards say the same.
- Still giving penguins: 뽑기 (+ 합성), 이적시장, fish-pass card slots, 대표 선발전 first win, tier-season reward, 개발자 tier / code (큰바다쇠오리). `TYPES[k].cost` stays (used elsewhere as a value).

## 🎩 8 decorations (in `HATS`, points, always on sale)
야구모자 60 · 리본 50 · 선글라스 80 · 헤드폰 100 · 순록 뿔 120 · 해적 모자 140 · 카우보이 모자 140 · 마법사 모자 160 P.
Models in the `buildHat` wrapper (`DECO`), same head coordinates as the old hats (+z = face); team colour on the cap crown, shades frame, headphone cups, antler band, cowboy / wizard band.

## ✨ 8 shape trails (in `TRAILS`, points, always on sale)
⭐ 별가루 120 · 💗 하트 120 · 🔥 불꽃 160 · 💦 거품 100 · ⚡ 번개 160 · 🎵 음표 120 · ❄️ 눈송이 100 · ✨ 반짝이 200 P (rainbow colours).
- Own particle system (`shInit`: 420 points, one 4×2 canvas atlas, rotation per particle, normal blending with a soft dark rim so pale shapes still read on white ice).
- Behaviour per shape `TR_PH` (gravity, life, size, spin, drag): stars / snowflakes drift down, hearts / notes float and sway, flames rise and shrink, bubbles grow and pop, bolts flicker, sparkles twinkle.
- Emitted behind OUR skaters only (your penguin most), from speed 4.5; the trail's colour still tints the ice spray for everyone as before; bursts (goals, big hits) throw a few shapes too.
- Lighter on weak phones: 절약 ×0.6, 초저사양 half (like the other particles).
- 꾸미기 chips of shape trails have a light outline (`.sq-shape`).

## Save
Additive only: the new keys sit in the `HATS` / `TRAILS` literals, so loadSave keeps them; old saves load unchanged.
