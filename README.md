# Aaj Kya Banau? — 5-Min Wala 🍲

A simple personal web app: she taps what is in the kitchen right now, the app gives the **3 best tasty Indian recipes she can make in ≤5 minutes (mostly no-cook)** — no browsing 400 results while tired.

Built for weeknight evenings (Tue/Thu/Sat gym evenings), when cooking energy is low but food still has to be delicious — chaat-style, chatpata, not diet food.

## How it works

1. **Veg / Egg / Non-Veg** — big toggle on top, remembers last choice.
2. **"Ghar mein abhi kya hai?"** — tap chips for the limited fresh items: sabzi, fruit, dahi/paneer/protein, boiled egg / leftover cooked chicken, and crunch staples (bread, papdi, sev, murmura…). **Or search first**: a big search box filters the chips live — type `tamatar`, `onion`, `dahi`, `anda`, `curd`… (Hinglish + English synonyms). Selected items also collect in a "Select hai" tray at the top, tap ✕ to remove.
   The page is a phone-app shell (max 430px column, sticky app bar, bottom tab bar: Aaj Kya / Kitchen / Favourites, PWA manifest for Add-to-Home-Screen) — made to be opened on a phone with one thumb, not a laptop page.
3. **Spices & bottled sauces are ON by default** — salt, chaat masala, bhuna jeera, chutneys, mayo, ketchup, schezwan… She never adds spices. If a bottle is empty, turn it OFF once; the app remembers.
4. **Top 3 "Abhi Banao"** — only recipes whose fresh ingredients are all tapped *and* whose required pantry items are ON. Then "1 cheez kam hai" suggestions. Each card: time, no-cook/5-min badge, servings for 2, max 4 steps, 1 tasty tip.
5. **Favourite (♥)** a dish, and tap **"Ye banaya"** after cooking — yesterday's dish drops down the ranking.

No account, no server, no login. Kitchen/diet/favourites are saved in the phone browser (`localStorage`) only.

## Run / use it

Just open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

On a phone: open the page over your home Wi-Fi / deploy the folder to any free static host (e.g. Vercel) and **Add to Home Screen**.

## Files

| File | What |
|---|---|
| `index.html` | Page structure (Hinglish + simple English) |
| `styles.css` | Mobile-first styles, big tap targets (≥44px) |
| `recipes.js` | Ingredient chips, pantry defaults, 34 curated recipes |
| `matcher.js` | Pure matching/ranking logic (no DOM) |
| `app.js` | UI wiring + localStorage |
| `tests/matcher.test.js` | Node tests for the matcher (`node tests/matcher.test.js`) |
| `DESIGN.md` | Why this exists, what already exists free (SuperCook, What I Can Cook With…), and the design decisions |

## Honest limits

- Non-veg no-cook = already-cooked items only (boiled egg, leftover cooked chicken). Raw meat is never a 5-minute suggestion.
- 34 curated recipes by design: guaranteed ≤5-min tasty Indian options instead of millions of 30-minute recipes.
- Chips mean "hai / ready hai" (boiled chana, leftover rice…). Quantities and expiry dates are not tracked in v1.

## Tests

```bash
node tests/matcher.test.js
```
