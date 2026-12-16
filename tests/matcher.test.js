/* Node test for matcher.js + recipes.js — run: node tests/matcher.test.js */
"use strict";
const assert = require("assert");
const DATA = require("../recipes.js");
const Matcher = require("../matcher.js");

let passed = 0;
function check(name, fn) {
  try { fn(); passed++; console.log("PASS  " + name); }
  catch (e) { console.error("FAIL  " + name + "\n  " + e.message); process.exitCode = 1; }
}

const ALL_PANTRY = DATA.PANTRY.map((p) => p.id);

// 1. Data integrity: every recipe ingredient exists, steps present, time <= 5
check("all recipe fresh/pantry/optional ids exist in data", () => {
  const fresh = new Set(DATA.INGREDIENTS.map((i) => i.id));
  const pantry = new Set(ALL_PANTRY);
  DATA.RECIPES.forEach((r) => {
    (r.fresh || []).forEach((id) => assert(fresh.has(id), r.id + " fresh missing: " + id));
    (r.optional || []).forEach((id) => assert(fresh.has(id), r.id + " optional missing: " + id));
    (r.pantry || []).forEach((id) => assert(pantry.has(id), r.id + " pantry missing: " + id));
    (r.anyOf || []).forEach((g) => g.forEach((id) => assert(fresh.has(id), r.id + " anyOf missing: " + id)));
    assert(r.steps.length >= 3 && r.steps.length <= 4, r.id + " steps should be 3-4");
    assert(r.mins <= 5, r.id + " must be <=5 min, got " + r.mins);
    assert(r.tip && r.tip.length > 10, r.id + " needs a tasty tip");
  });
});

check("recipe count is a useful library (30+)", () => {
  assert(DATA.RECIPES.length >= 30, "only " + DATA.RECIPES.length + " recipes");
});

// 2. Spices assumed ON: bhel matches with only fresh items, no spices selected
check("bhel matches with fresh items only (pantry ON by default)", () => {
  const res = Matcher.rank(DATA.RECIPES, {
    diet: "veg",
    selected: ["murmura", "onion", "tomato"],
    pantryOn: ALL_PANTRY
  });
  assert(res.exact.some((e) => e.recipe.id === "bhel-puri"), "bhel-puri should be exact");
});

// 3. Turning a pantry bottle OFF breaks that match (goes to almost, missing chutney)
check("pantry OFF removes exact match", () => {
  const pantry = ALL_PANTRY.filter((id) => id !== "hariChutney");
  const res = Matcher.rank(DATA.RECIPES, {
    diet: "veg",
    selected: ["murmura", "onion", "tomato"],
    pantryOn: pantry
  });
  const bhel = res.all.find((e) => e.recipe.id === "bhel-puri");
  assert(!bhel.exact, "bhel should not be exact without hari chutney");
  assert(bhel.missing.includes("hariChutney"), "missing should list hariChutney");
});

// 4. Veg mode never shows egg/nonveg; egg mode never shows meat
check("veg filter excludes egg and nonveg recipes", () => {
  const res = Matcher.rank(DATA.RECIPES, {
    diet: "veg",
    selected: ["eggBoiled", "chickenCooked", "onion", "tomato", "cucumber"],
    pantryOn: ALL_PANTRY
  });
  res.all.forEach((e) => assert(e.recipe.diet === "veg", "leaked " + e.recipe.diet));
});

check("egg mode includes egg but not meat", () => {
  const res = Matcher.rank(DATA.RECIPES, {
    diet: "egg",
    selected: ["eggBoiled", "onion", "tomato", "cucumber"],
    pantryOn: ALL_PANTRY
  });
  assert(res.exact.some((e) => e.recipe.id === "egg-chaat"), "egg-chaat should match in egg mode");
  assert(!res.all.some((e) => e.recipe.diet === "nonveg"), "meat leaked into egg mode");
});

check("nonveg mode can match leftover chicken chaat, veg mode cannot", () => {
  const sel = ["chickenCooked", "onion", "tomato", "cucumber"];
  const nv = Matcher.rank(DATA.RECIPES, { diet: "nonveg", selected: sel, pantryOn: ALL_PANTRY });
  assert(nv.exact.some((e) => e.recipe.id === "chicken-chaat"), "chicken-chaat exact in nonveg");
  const vg = Matcher.rank(DATA.RECIPES, { diet: "veg", selected: sel, pantryOn: ALL_PANTRY });
  assert(!vg.all.some((e) => e.recipe.id === "chicken-chaat"), "chicken-chaat must not appear in veg");
});

// 5. Ranking uses up more selected ingredients first
check("dahi+chana combo ranks dahi-chana chaat above plain kachumber", () => {
  const res = Matcher.rank(DATA.RECIPES, {
    diet: "veg",
    selected: ["dahi", "chanaBoiled", "onion", "cucumber", "tomato"],
    pantryOn: ALL_PANTRY
  });
  const ids = res.exact.map((e) => e.recipe.id);
  assert(ids.includes("dahi-chana-chaat") && ids.includes("kachumber"), "both should be exact: " + ids.join(","));
  assert(ids.indexOf("dahi-chana-chaat") < ids.indexOf("kachumber"), "dahi-chana (uses 4) should outrank kachumber (uses 3)");
});

// 6. anyOf: fruit chaat needs banana + one other fruit
check("fruit chaat anyOf logic", () => {
  const only = Matcher.rank(DATA.RECIPES, { diet: "veg", selected: ["banana"], pantryOn: ALL_PANTRY });
  const fc = only.all.find((e) => e.recipe.id === "fruit-chaat");
  assert(!fc.exact, "banana alone should not be exact");
  const withApple = Matcher.rank(DATA.RECIPES, { diet: "veg", selected: ["banana", "apple"], pantryOn: ALL_PANTRY });
  assert(withApple.exact.some((e) => e.recipe.id === "fruit-chaat"), "banana+apple should match fruit chaat");
});

// 7. lastMade deprioritised within exact tier
check("lastMade is deprioritised", () => {
  const sel = ["dahi", "chanaBoiled", "onion", "cucumber", "tomato"];
  const base = Matcher.rank(DATA.RECIPES, { diet: "veg", selected: sel, pantryOn: ALL_PANTRY });
  const first = base.exact[0].recipe.id;
  const res = Matcher.rank(DATA.RECIPES, { diet: "veg", selected: sel, pantryOn: ALL_PANTRY, lastMadeId: first });
  assert(res.exact[0].recipe.id !== first, "lastMade should not stay first");
});

// 8. Almost tier: missing exactly 1-2
check("almost tier contains only missing 1-2", () => {
  const res = Matcher.rank(DATA.RECIPES, { diet: "veg", selected: ["murmura"], pantryOn: ALL_PANTRY });
  res.almost.forEach((e) => assert(e.missing.length >= 1 && e.missing.length <= 2, "bad almost: " + e.recipe.id));
});

console.log("\n" + passed + " checks passed" + (process.exitCode ? " (with failures above)" : ""));
