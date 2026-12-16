/* UI wiring for "Aaj Kya Banau? — 5-Min Wala". State lives in localStorage only. */
(function () {
  "use strict";
  var DATA = window.RecipeData;
  var Matcher = window.RecipeMatcher;
  var K = {
    selected: "ajk-v1-selected",
    diet: "ajk-v1-diet",
    pantry: "ajk-v1-pantry",
    favs: "ajk-v1-favs",
    lastMade: "ajk-v1-lastMade"
  };

  function load(key, fallback) {
    try {
      var v = window.localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: app still works */ }
  }
  function todayStr() { return new Date().toISOString().slice(0, 10); }
  function daysAgoStr(n) {
    var d = new Date(Date.now() - n * 86400000);
    return d.toISOString().slice(0, 10);
  }

  var validIds = {};
  DATA.INGREDIENTS.forEach(function (i) { validIds[i.id] = true; });

  var state = {
    selected: new Set(load(K.selected, []).filter(function (id) { return validIds[id]; })),
    diet: ["veg", "egg", "nonveg"].indexOf(load(K.diet, "veg")) >= 0 ? load(K.diet, "veg") : "veg",
    pantryOn: new Set(load(K.pantry, DATA.PANTRY.map(function (p) { return p.id; }))),
    favs: new Set(load(K.favs, [])),
    lastMade: load(K.lastMade, null)
  };

  function persist() {
    save(K.selected, Array.from(state.selected));
    save(K.diet, state.diet);
    save(K.pantry, Array.from(state.pantryOn));
    save(K.favs, Array.from(state.favs));
    save(K.lastMade, state.lastMade);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  /* ---------- Gym banner (Tue=2, Thu=4, Sat=6) ---------- */
  var day = new Date().getDay();
  if ([2, 4, 6].indexOf(day) >= 0) {
    document.getElementById("gymBanner").hidden = false;
  }

  /* ---------- Diet toggle ---------- */
  var dietBtns = Array.prototype.slice.call(document.querySelectorAll(".diet-btn"));
  function renderDiet() {
    dietBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-diet") === state.diet ? "true" : "false");
    });
  }
  dietBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      state.diet = b.getAttribute("data-diet");
      persist(); renderDiet(); renderResults();
    });
  });

  /* ---------- Ingredient chips + search ---------- */
  // Common ways she might type a name — Hinglish, simple English, kitchen words.
  var SYNONYMS = {
    onion: "kanda pyaz onion",
    tomato: "tamatar tomato",
    cucumber: "kheera kakdi cucumber",
    potatoBoiled: "aloo potato boiled aalu",
    lemon: "nimbu lemon",
    coriander: "dhaniya hara dhaniya coriander dhania",
    greenChilli: "hari mirch mirchi green chilli",
    carrot: "gajar carrot",
    capsicum: "shimla mirch capsicum bell pepper",
    beetroot: "chukandar beetroot",
    corn: "makka sweet corn corn",
    apple: "seb apple",
    banana: "kela banana",
    pomegranate: "anaar anar pomegranate",
    grapes: "angoor grapes",
    orange: "santra orange",
    guava: "amrood guava",
    papaya: "papita papaya",
    dahi: "dahi curd yogurt yoghurt",
    paneer: "paneer cottage cheese",
    cheese: "cheese paneer cheese",
    sprouts: "sprouts ankurit moong chana sprouts",
    chanaBoiled: "chana kabuli chana chickpeas boiled",
    matarBoiled: "matar peas matar boiled",
    rajmaBoiled: "rajma kidney beans boiled",
    peanutsRoasted: "moongphali peanut peanuts mungfali",
    roastedChana: "bhuna chana roasted chana gram",
    eggBoiled: "anda egg boiled anda",
    chickenCooked: "chicken murgh leftover paka hua chicken",
    bread: "bread pav bread",
    papdi: "papdi mathri papdi",
    puriReady: "puri golgap paani puri gol puri ready",
    sev: "sev farsan sev bhujia",
    murmura: "murmura puffed rice mamra murmura",
    leftoverRice: "chawal rice leftover bacha hua chawal chaaval",
    leftoverRoti: "roti chapati phulka leftover roti"
  };
  function searchText(item) {
    return (item.label + " " + item.sub + " " + item.id + " " + (SYNONYMS[item.id] || "")).toLowerCase();
  }

  var groupsEl = document.getElementById("ingredientGroups");
  var chipById = {};
  var groupBlocks = []; // { wrap, chips: [{btn, hay}] } — for search filtering
  DATA.GROUPS.forEach(function (g) {
    var items = DATA.INGREDIENTS.filter(function (i) { return i.group === g.id; });
    if (!items.length) return;
    var block = el("div", "group-block");
    block.appendChild(el("h3", "group-title", g.label));
    // group hint text intentionally not shown on main screen (keeps scrolling low);
    // the explanation lives in the ⓘ info sheet.
    var wrap = el("div", "chips");
    var blockChips = [];
    groupBlocks.push({ wrap: block, chips: blockChips });
    items.forEach(function (item) {
      var btn = el("button", "chip");
      btn.type = "button";
      btn.setAttribute("aria-pressed", state.selected.has(item.id) ? "true" : "false");
      btn.appendChild(el("span", null, item.emoji + " " + item.label));
      var sub = el("span", "sub", item.sub);
      btn.appendChild(sub);
      btn.addEventListener("click", function () {
        if (state.selected.has(item.id)) state.selected.delete(item.id);
        else state.selected.add(item.id);
        btn.setAttribute("aria-pressed", state.selected.has(item.id) ? "true" : "false");
        persist(); updateSelBar(); renderResults();
      });
      chipById[item.id] = btn;
      blockChips.push({ btn: btn, hay: searchText(item), id: item.id });
      wrap.appendChild(btn);
    });
    block.appendChild(wrap);
    groupsEl.appendChild(block);
  });

  var selCount = document.getElementById("selCount");
  var activeView = "view-home";
  function updateCtaBar() {
    var wrap = document.getElementById("ctaWrap");
    var btn = document.getElementById("findBtn");
    if (!wrap || !btn) return;
    var n = state.selected.size;
    wrap.hidden = !(activeView === "view-home" && n > 0);
    if (n > 0) {
      btn.textContent = n + (n === 1 ? " cheez select hai" : " cheezein select hain") + " — recipes dekho ↓";
    }
  }
  function updateSelBar() {
    var n = state.selected.size;
    selCount.textContent = n === 0
      ? "Abhi kuch select nahi kiya"
      : n + (n === 1 ? " cheez select ki" : " cheezein select ki") + " — neeche best naam ready hain";
    renderSelectedTray();
    updateCtaBar();
  }

  /* Selected tray: everything she picked, visible at the top, tap ✕ to remove */
  function renderSelectedTray() {
    var tray = document.getElementById("selectedTray");
    var holder = document.getElementById("selectedTrayChips");
    if (!tray || !holder) return;
    holder.innerHTML = "";
    if (!state.selected.size) { tray.hidden = true; return; }
    tray.hidden = false;
    // keep GROUPS order so the tray reads naturally
    DATA.INGREDIENTS.forEach(function (item) {
      if (!state.selected.has(item.id)) return;
      var b = el("button", "tray-chip");
      b.type = "button";
      b.appendChild(el("span", null, item.emoji + " " + item.label + " "));
      b.appendChild(el("span", "x", "✕"));
      b.setAttribute("aria-label", "Hatao: " + item.label);
      b.addEventListener("click", function () {
        state.selected.delete(item.id);
        if (chipById[item.id]) chipById[item.id].setAttribute("aria-pressed", "false");
        persist(); updateSelBar(); renderResults();
      });
      holder.appendChild(b);
    });
  }

  /* Search: type -> only matching chips stay. Empty search -> everything back. */
  var ingSearch = document.getElementById("ingSearch");
  var clearSearchBtn = document.getElementById("clearSearchBtn");
  var searchStatus = document.getElementById("searchStatus");
  var noSearchResults = document.getElementById("noSearchResults");
  // Word-prefix match: "anda" hits Anda, not kanda/chukandar; "tam" still hits Tamatar.
  function tokenMatches(hay, token) {
    var words = hay.split(/[^a-z0-9]+/);
    for (var i = 0; i < words.length; i++) {
      if (words[i] === token || words[i].indexOf(token) === 0) return true;
    }
    return false;
  }
  function applySearch() {
    var q = (ingSearch.value || "").trim().toLowerCase();
    clearSearchBtn.hidden = !q;
    if (!q) {
      groupBlocks.forEach(function (block) {
        block.wrap.hidden = false;
        block.chips.forEach(function (c) { c.btn.hidden = false; });
      });
      searchStatus.hidden = true;
      searchStatus.textContent = "";
      noSearchResults.hidden = true;
      return;
    }
    var tokens = q.split(/\s+/).filter(Boolean);
    var visibleCount = 0;
    groupBlocks.forEach(function (block) {
      var anyVisible = false;
      block.chips.forEach(function (c) {
        var ok = tokens.every(function (t) { return tokenMatches(c.hay, t); });
        c.btn.hidden = !ok;
        if (ok) { anyVisible = true; visibleCount++; }
      });
      block.wrap.hidden = !anyVisible;
    });
    if (visibleCount) {
      searchStatus.textContent = visibleCount + (visibleCount === 1 ? " cheez mili" : " cheezein mili") + " — tap karke select karo";
      searchStatus.hidden = false;
    } else {
      searchStatus.hidden = true;
      searchStatus.textContent = "";
    }
    noSearchResults.hidden = visibleCount !== 0;
  }
  function clearSearch() {
    ingSearch.value = "";
    applySearch();
    ingSearch.focus();
  }
  if (ingSearch) {
    ingSearch.addEventListener("input", applySearch);
    clearSearchBtn.addEventListener("click", clearSearch);
    document.getElementById("noResultsClearBtn").addEventListener("click", clearSearch);
  }
  document.getElementById("clearBtn").addEventListener("click", function () {
    state.selected.clear();
    Object.keys(chipById).forEach(function (id) {
      chipById[id].setAttribute("aria-pressed", "false");
    });
    persist(); updateSelBar(); renderResults();
  });

  /* ---------- Pantry (default ON) ---------- */
  var pantryList = document.getElementById("pantryList");
  DATA.PANTRY.forEach(function (p) {
    var label = el("label", "pantry-item");
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = "pantry-" + p.id;
    label.setAttribute("for", cb.id);
    cb.checked = state.pantryOn.has(p.id);
    cb.setAttribute("aria-label", p.label + " (" + p.sub + ")");
    cb.addEventListener("change", function () {
      if (cb.checked) state.pantryOn.add(p.id); else state.pantryOn.delete(p.id);
      persist(); renderResults();
    });
    var text = el("span");
    text.appendChild(el("span", null, p.label));
    text.appendChild(el("span", "sub", p.sub));
    label.appendChild(cb);
    label.appendChild(text);
    pantryList.appendChild(label);
  });

  /* ---------- Results ---------- */
  var resultsEl = document.getElementById("results");
  var madeMsg = document.getElementById("madeMsg");

  function lastMadeIdForRank() {
    if (!state.lastMade || !state.lastMade.id) return null;
    // deprioritise only if made today or yesterday
    if (state.lastMade.date === todayStr() || state.lastMade.date === daysAgoStr(1)) return state.lastMade.id;
    return null;
  }

  function hasLine(ev) {
    var r = ev.recipe;
    var have = [];
    (r.fresh || []).forEach(function (id) { if (state.selected.has(id)) have.push(DATA.labelOf(id)); });
    (r.anyOf || []).forEach(function (group) {
      var hit = group.filter(function (id) { return state.selected.has(id); });
      if (hit.length) have.push(hit.map(function (id) { return DATA.labelOf(id); }).join(" + "));
    });
    var p = el("p", "has-line");
    var s = el("strong", null, "✓ Tumhare paas hai: ");
    p.appendChild(s);
    p.appendChild(el("span", null, have.length ? have.join(", ") + "  (+ spices/sauces ON)" : "spices/sauces ON"));
    return p;
  }

  function missingLine(ev) {
    var p = el("p", "missing-line");
    p.appendChild(el("strong", null, "Kam hai: "));
    ev.missing.forEach(function (m) {
      var label = m.indexOf("/") >= 0
        ? "koi ek fruit (" + m.split("/").map(function (id) { return DATA.labelOf(id); }).join(" / ") + ")"
        : DATA.labelOf(m);
      p.appendChild(el("span", "missing-chip", label));
      p.appendChild(el("span", null, " "));
    });
    return p;
  }

  function visualFor(r) {
    var id = r.id;
    if (id.indexOf("egg") >= 0) return { emoji: "🍳", bg: "#fff3b0" };
    if (id.indexOf("chicken") >= 0) return { emoji: "🍗", bg: "#fde3d3" };
    if (id.indexOf("fruit") >= 0 || id.indexOf("anaar") >= 0) return { emoji: "🍎", bg: "#ffe3ec" };
    if (id.indexOf("sandwich") >= 0 || id.indexOf("roll") >= 0 || id.indexOf("bread") >= 0) return { emoji: "🥪", bg: "#ffedc9" };
    if (id.indexOf("dahi") >= 0 || id.indexOf("raita") >= 0 || id.indexOf("rice") >= 0) return { emoji: "🥣", bg: "#e2f3e5" };
    if (id.indexOf("corn") >= 0) return { emoji: "🌽", bg: "#fff0b8" };
    if (id.indexOf("paneer") >= 0) return { emoji: "🧀", bg: "#ffe9c9" };
    if (id.indexOf("sprouts") >= 0) return { emoji: "🥗", bg: "#e4f5dc" };
    return { emoji: "🥙", bg: "#ffe9b8" };
  }

  function buildCard(ev, kind) {
    var r = ev.recipe;
    var card = el("article", "card diet-" + r.diet + (kind === "almost" ? " almost" : ""));

    var visual = visualFor(r);
    var media = el("div", "dish-media");
    media.style.background = visual.bg;
    var dishEmoji = el("span", "dish-emoji", visual.emoji);
    dishEmoji.setAttribute("aria-hidden", "true");
    media.appendChild(dishEmoji);
    media.appendChild(el("span", "dish-time", r.mins + " min"));
    card.appendChild(media);

    var head = el("div", "card-head");
    var titleWrap = el("div");
    titleWrap.appendChild(el("h3", null, r.name));
    titleWrap.appendChild(el("p", "sub-line", r.sub));
    head.appendChild(titleWrap);

    var fav = el("button", "fav-btn" + (state.favs.has(r.id) ? " favd" : ""));
    fav.innerHTML = '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.7C6.4 17 3 13.6 3 9.9 3 7.2 5 5 7.7 5c1.7 0 3.4.9 4.3 2.4C12.9 5.9 14.6 5 16.3 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7.1-9 10.8Z"/></svg>';
    fav.type = "button";
    fav.setAttribute("data-fav", r.id);
    fav.setAttribute("aria-label", (state.favs.has(r.id) ? "Favourite se hatao: " : "Favourite banao: ") + r.name);
    fav.setAttribute("aria-pressed", state.favs.has(r.id) ? "true" : "false");
    head.appendChild(fav);
    card.appendChild(head);

    var badges = el("div", "badges");
    badges.appendChild(el("span", "badge", r.mins + " min"));
    badges.appendChild(el("span", "badge", r.mode));
    var dietNames = { veg: "Veg", egg: "Egg", nonveg: "Non-Veg" };
    badges.appendChild(el("span", "badge diet-" + r.diet, dietNames[r.diet] || r.diet));
    badges.appendChild(el("span", "badge", "2 log"));
    card.appendChild(badges);

    if (ev.exact) card.appendChild(hasLine(ev));
    else card.appendChild(missingLine(ev));

    var toggle = el("button", "steps-toggle", "Recipe dekho ↓");
    toggle.type = "button";
    toggle.setAttribute("data-steps-toggle", r.id);
    toggle.setAttribute("aria-expanded", "false");
    card.appendChild(toggle);

    var body = el("div");
    body.hidden = true;
    body.setAttribute("data-steps-body", r.id);
    var ol = el("ol", "steps");
    r.steps.forEach(function (s) { ol.appendChild(el("li", null, s)); });
    body.appendChild(ol);
    var tip = el("p", "tip");
    tip.appendChild(el("strong", null, "Tasty tip: "));
    tip.appendChild(el("span", null, r.tip));
    body.appendChild(tip);
    card.appendChild(body);

    if (ev.exact) {
      var made = el("button", "made-btn", "✓ Ye banaya — kal dobara mat dikhao");
      made.type = "button";
      made.setAttribute("data-made", r.id);
      made.setAttribute("data-made-name", r.name);
      card.appendChild(made);
    }
    return card;
  }

  function emptyState() {
    var box = el("div", "empty");
    box.appendChild(el("p", "big", "↑"));
    box.appendChild(el("p", null, "Pehle upar tap karo — ghar mein abhi kya hai?"));
    var p2 = el("p", null, "Spices ki tension nahi hai, wo ON hain. Sirf sabzi, fruit, dahi/paneer, anda/chicken ya crunch tap karo — phir 3 best naam yahin milenge.");
    box.appendChild(p2);
    return box;
  }

  function renderResults() {
    resultsEl.innerHTML = "";
    if (state.selected.size === 0) {
      resultsEl.appendChild(emptyState());
      renderFavs();
      return;
    }
    var res = Matcher.rank(DATA.RECIPES, {
      diet: state.diet,
      selected: Array.from(state.selected),
      pantryOn: Array.from(state.pantryOn),
      lastMadeId: lastMadeIdForRank()
    });

    var exactTop = res.exact.slice(0, 3);
    if (exactTop.length) {
      resultsEl.appendChild(el("h3", "section-label", "Abhi banao — sab hai tumhare paas"));
      resultsEl.appendChild(el("p", "section-note", "Ye teeno tumhari select ki gayi cheezon + ON spices/sauces se ban jayenge. Bina shopping ke."));
      exactTop.forEach(function (ev) { resultsEl.appendChild(buildCard(ev, "exact")); });
    }

    var almostTop = res.almost.slice(0, 3);
    if (almostTop.length) {
      resultsEl.appendChild(el("h3", "section-label", "1 cheez kam hai — thoda adjust?"));
      resultsEl.appendChild(el("p", "section-note", "Ye bhi tasty honge, bas upar likhi cheez kam hai. Bina uske mat banao, taste kharab hoga."));
      almostTop.forEach(function (ev) { resultsEl.appendChild(buildCard(ev, "almost")); });
    }

    if (!exactTop.length && !almostTop.length && res.all.length) {
      resultsEl.appendChild(el("h3", "section-label", "Sabse paas wala"));
      resultsEl.appendChild(el("p", "section-note", "Select ki cheezon se pura match nahi mila. Ek aur cheez tap karo — jaise nimbu, pyaz ya dahi — aur dobara dekho."));
      resultsEl.appendChild(buildCard(res.all[0], "almost"));
    }
    renderFavs();
  }

  /* Results interactions (details toggle / favourite / made) */
  resultsEl.addEventListener("click", function (e) {
    var t = e.target;
    var favBtn = t.closest ? t.closest("[data-fav]") : null;
    if (favBtn) {
      var id = favBtn.getAttribute("data-fav");
      if (state.favs.has(id)) state.favs.delete(id); else state.favs.add(id);
      persist(); renderResults(); renderFavs();
      return;
    }
    var madeBtn = t.closest ? t.closest("[data-made]") : null;
    if (madeBtn) {
      state.lastMade = { id: madeBtn.getAttribute("data-made"), date: todayStr() };
      persist();
      madeMsg.textContent = "Done ✓ — “" + madeBtn.getAttribute("data-made-name") + "” kal dobara upar nahi dikhega. Aur kuch tap karke dekho.";
      madeMsg.hidden = false;
      renderResults();
      return;
    }
    var tog = t.closest ? t.closest("[data-steps-toggle]") : null;
    if (tog) {
      var rid = tog.getAttribute("data-steps-toggle");
      var body = resultsEl.querySelector('[data-steps-body="' + rid + '"]');
      if (body) {
        var open = tog.getAttribute("aria-expanded") === "true";
        tog.setAttribute("aria-expanded", open ? "false" : "true");
        tog.textContent = open ? "Recipe dekho ↓" : "Recipe band karo ↑";
        body.hidden = open;
      }
    }
  });

  /* ---------- Favourites ---------- */
  var favSection = document.getElementById("favSection");
  var favList = document.getElementById("favList");
  var favEmpty = document.getElementById("favEmpty");
  function renderFavs() {
    favList.innerHTML = "";
    if (!state.favs.size) {
      favSection.hidden = true;
      if (favEmpty) favEmpty.hidden = false;
      return;
    }
    favSection.hidden = false;
    if (favEmpty) favEmpty.hidden = true;
    DATA.RECIPES.filter(function (r) { return state.favs.has(r.id); }).forEach(function (r) {
      var row = el("div", "fav-row");
      row.appendChild(el("span", "nm", r.name + "  ·  " + r.mins + " min · " + r.mode));
      var rm = el("button", "rm", "✕");
      rm.type = "button";
      rm.setAttribute("aria-label", "Favourite se hatao: " + r.name);
      rm.addEventListener("click", function () {
        state.favs.delete(r.id); persist(); renderResults();
      });
      row.appendChild(rm);
      favList.appendChild(row);
    });
  }

  /* ---------- CTA: open Results as its own screen ---------- */
  document.getElementById("findBtn").addEventListener("click", function () {
    if (!state.selected.size) return;
    showView("view-results");
  });

  /* ---------- Bottom tab bar + app bar heart (mobile app feel) ---------- */
  var tabBtns = Array.prototype.slice.call(document.querySelectorAll(".tab-btn"));
  function showView(id) {
    var views = ["view-home", "view-kitchen", "view-favs", "view-results"];
    if (views.indexOf(id) < 0) id = "view-home";
    activeView = id;
    views.forEach(function (v) {
      var viewEl = document.getElementById(v);
      if (viewEl) viewEl.hidden = v !== id;
    });
    tabBtns.forEach(function (b) {
      var on = b.getAttribute("data-target") === id;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    updateCtaBar();
    window.scrollTo({ top: 0, behavior: "auto" });
    if (id === "view-results") renderResults();
  }
  function setActiveTab(btn) {
    tabBtns.forEach(function (b) {
      var on = b === btn;
      b.classList.toggle("is-active", on);
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
  }
  function goTo(id) { showView(id); }
  tabBtns.forEach(function (b) {
    b.addEventListener("click", function () { goTo(b.getAttribute("data-target"), b); });
  });
  var appbarFav = document.getElementById("appbarFav");
  if (appbarFav) {
    appbarFav.addEventListener("click", function () {
      goTo("view-favs");
    });
  }
  var backBtn = document.getElementById("backBtn");
  if (backBtn) {
    backBtn.addEventListener("click", function () { showView("view-home"); });
  }

  /* ---------- Info sheet (ⓘ) ---------- */
  var infoOverlay = document.getElementById("infoOverlay");
  var infoBtn = document.getElementById("infoBtn");
  var infoClose = document.getElementById("infoClose");
  var lastFocused = null;
  function openInfo() {
    if (!infoOverlay) return;
    lastFocused = document.activeElement;
    infoOverlay.hidden = false;
    if (infoBtn) infoBtn.setAttribute("aria-expanded", "true");
    document.documentElement.style.overflow = "hidden";
    if (infoClose) infoClose.focus();
  }
  function closeInfo() {
    if (!infoOverlay) return;
    infoOverlay.hidden = true;
    if (infoBtn) infoBtn.setAttribute("aria-expanded", "false");
    document.documentElement.style.overflow = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  if (infoBtn) infoBtn.addEventListener("click", openInfo);
  if (infoClose) infoClose.addEventListener("click", closeInfo);
  if (infoOverlay) {
    infoOverlay.addEventListener("click", function (e) {
      if (e.target === infoOverlay) closeInfo();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (!infoOverlay || infoOverlay.hidden) return;
    if (e.key === "Escape") { closeInfo(); return; }
    if (e.key !== "Tab") return;
    var focusables = infoOverlay.querySelectorAll("button, [href], input, [tabindex]:not([tabindex='-1'])");
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Init ---------- */
  renderDiet();
  showView("view-home");
  updateSelBar();
  // fresh start for first-time visitors: pre-select nothing, show guidance;
  // returning visitors get their saved kitchen back automatically.
  renderResults();
})();
