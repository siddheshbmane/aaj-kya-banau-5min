# Aaj Kya Banau? — 5-Min Wala

Personal web app for a tired weekday evening (esp. Tue / Thu / Sat, gym evenings).

## Problem

Wife comes home tired from work. User is at gym Tue/Thu/Sat evening and does not want to waste her time/energy on cooking decisions. Existing free apps (SuperCook, What I Can Cook With) exist, but they return long lists of normal 30+ minute recipes. Nobody serves: decision-ready Top-3, literally no-cook / ≤5 min, tasty Indian chaat-style food, with spices & bottled sauces assumed available.

## Approved choices (2026-12-15)

- Build a personal app (not just bookmark an existing app)
- Veg / Egg / Non-Veg toggle, remembers last choice
- Hinglish + simple English UI

## Design

1. Big diet toggle: Veg | Egg | Non-Veg
2. "Ghar mein abhi kya hai?" — tap chips for limited fresh items only
   (sabzi, fruit, dahi/paneer/protein, egg/leftover chicken, crunch/staples).
   Boiled/cooked items are labelled as such (boiled chana, boiled egg,
   leftover cooked chicken, leftover rice/roti).
3. Pantry assumed ON by default: salt, chaat masala, bhuna jeera, lal mirch,
   garam masala, kala namak, amchur, sugar, oil/ghee, hari & imli chutney,
   mayo, ketchup, schezwan sauce. Each can be turned OFF once if a bottle is
   empty; the choice is remembered. She never has to add spices.
4. Matching: a recipe is an exact "Abhi Banao" match only if every fresh
   ingredient is selected AND every required pantry item is ON.
   Ranking: exact first, then most selected ingredients used, then least time.
   Yesterday's dish (`lastMade`) is deprioritised.
5. Output: Top 3 exact matches ("Abhi Banao"), then "1 cheez kam hai" matches
   (missing 1–2). Each card: time, no-cook/5-min badge, diet badge, ingredients
   she has, max 4 steps, 1 taste tip, servings 2.
6. No account / no server in v1: kitchen, diet, pantry, favourites and
   last-made persist in browser localStorage. Works as a phone web page;
   can be added to home screen.

## Honest limits

- True no-cook non-veg is limited to already-cooked items (leftovers, boiled
  egg). Raw meat is never suggested as a 5-minute no-cook recipe.
- Curated library (~34 recipes) trades SuperCook's millions of recipes for
  guaranteed ≤5-min tasty Indian options.
- Quantities/expiry are not tracked in v1 — chips mean "hai / ready hai".

## Recipe library

Veg chaats & assemblies: bhel puri, sev puri, papdi/dahi chaat, dahi puri,
sprouts, chana, peanut, roasted chana, matar, rajma, aloo, corn, schezwan corn,
paneer chaat/bhel/sandwich, Bombay veg sandwich, kachumber, kheera dahi,
beetroot-carrot raita, dahi rice, fruit chaat, dahi bread chaat, roti roll.
Egg: masala egg chaat, egg bhel, egg sandwich, Indian deviled egg.
Non-veg: leftover chicken chaat, chicken bhel, chicken sandwich.
