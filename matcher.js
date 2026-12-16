/* Pure matching logic — no DOM, testable in Node.
   diet: veg -> veg only | egg -> veg+egg | nonveg -> everything */
(function () {
  "use strict";

  var ALLOWED = {
    veg: { veg: true },
    egg: { veg: true, egg: true },
    nonveg: { veg: true, egg: true, nonveg: true }
  };

  function evaluate(recipe, available, selected) {
    var missing = [];
    (recipe.fresh || []).forEach(function (id) {
      if (!available.has(id)) missing.push(id);
    });
    (recipe.anyOf || []).forEach(function (group) {
      var ok = group.some(function (id) { return available.has(id); });
      if (!ok) missing.push(group.join("/"));
    });
    (recipe.pantry || []).forEach(function (id) {
      if (!available.has(id)) missing.push(id);
    });
    var used = (recipe.fresh || []).filter(function (id) { return selected.has(id); }).length;
    (recipe.anyOf || []).forEach(function (group) {
      if (group.some(function (id) { return selected.has(id); })) used += 1;
    });
    var optionalPresent = (recipe.optional || []).filter(function (id) { return selected.has(id); }).length;
    return {
      recipe: recipe,
      missing: missing,
      exact: missing.length === 0,
      used: used,
      optionalPresent: optionalPresent
    };
  }

  function rank(recipes, opts) {
    var diet = opts.diet || "veg";
    var selected = new Set(opts.selected || []);
    var pantryOn = opts.pantryOn || [];
    var available = new Set((opts.selected || []).concat(pantryOn));
    var allowed = ALLOWED[diet] || ALLOWED.veg;

    var evaluated = recipes
      .filter(function (r) { return allowed[r.diet]; })
      .map(function (r) { return evaluate(r, available, selected); });

    evaluated.sort(function (a, b) {
      if (a.exact !== b.exact) return a.exact ? -1 : 1;
      if (a.missing.length !== b.missing.length) return a.missing.length - b.missing.length;
      // deprioritise yesterday's dish, but only within the same quality tier
      var aLast = opts.lastMadeId && a.recipe.id === opts.lastMadeId ? 1 : 0;
      var bLast = opts.lastMadeId && b.recipe.id === opts.lastMadeId ? 1 : 0;
      if (aLast !== bLast) return aLast - bLast;
      if (b.used !== a.used) return b.used - a.used;
      if (b.optionalPresent !== a.optionalPresent) return b.optionalPresent - a.optionalPresent;
      return a.recipe.mins - b.recipe.mins;
    });

    var exact = evaluated.filter(function (e) { return e.exact; });
    var almost = evaluated.filter(function (e) { return !e.exact && e.missing.length >= 1 && e.missing.length <= 2; });
    return { exact: exact, almost: almost, all: evaluated };
  }

  var api = { evaluate: evaluate, rank: rank, ALLOWED: ALLOWED };
  if (typeof window !== "undefined") window.RecipeMatcher = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
