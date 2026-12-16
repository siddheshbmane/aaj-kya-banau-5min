# UI Audit & Overhaul Contract — Aaj Kya Banau?

Date: 2026-12-16. Skills applied: ui-ux-pro-max, ui-styling, frontend-design, frontend-ui-engineering.
References studied (patterns only, no layouts/branding copied):
- Banani/Mobbin-style libraries — Airbnb (search-first pill, filter chips, clean result cards),
  Things 3 (calm typography hierarchy, check-state clarity, one primary action),
  Calm (soft warm surfaces, low visual noise, friendly rounded cards).
- Medium roundup of free reference libraries — Screenlane (tag/filter by screen element),
  Design Spells (micro-interactions), Interface Index (component-level patterns),
  Chamjo (Asia-market apps), UXArchive (flow-based screens).

## Screens / states audited

1. Home "Aaj Kya": app bar, gym banner, Step 1 diet selector, Step 2 search + chips + selected tray, Kitchen/pantry accordion, CTA, results (exact / almost / empty / closest), Favourites (list + empty), ⓘ info sheet, bottom tab bar.

## Findings (before overhaul)

| # | Severity | Finding |
|---|---|---|
| 1 | High | Egg-selected diet button: white text on turmeric `#d98e04` ≈ 2.7:1 contrast — fails WCAG AA |
| 2 | High | UI chrome used emojis as icons (search, tabs, logo, badges) — inconsistent rendering/sizing across phones |
| 3 | Medium | Selected-tray chips 40px tall — below 44px touch-target guideline |
| 4 | Medium | Search input had aria-label but no programmatically associated visible/sr label |
| 5 | Medium | Info sheet: no scroll-lock, no focus trap, no aria-expanded on trigger |
| 6 | Medium | App-bar subtitle truncated ("…Tasty Ind…") once ⓘ button was added; title has no ellipsis guard at 320px |
| 7 | Medium | Pantry checkboxes relied on implicit labels only (no `for`/`id`) |
| 8 | Low | System font stack everywhere — generic look, no display character (frontend-design red flag) |
| 9 | Low | Favourite heart outline `#b9a888` too low contrast; search placeholder `#a68d68` ≈ 3:1 |
| 10 | Low | No micro-animation on sheet entry; transitions 80ms (below 150ms guidance) |

Already good (kept): no horizontal scroll at 390px, ≥44px primary targets, live regions
(search status, selection count, results), focus-visible rings, reduced-motion support,
empty/error states, Hinglish + English labels, localStorage privacy.

## Design contract

- **Job of the screen:** tired user, phone in one hand, answer "what can I make?" in under a minute.
- **Primary action:** tap/search ingredients → Top-3 recipes. Everything else is behind tabs/ⓘ.
- **Direction:** "Warm Indian kitchen notebook, modern app" — cream paper + spice-dot texture,
  chilli-red primary, turmeric accent, coriander-green success. Fraunces (display serif) for
  titles/recipe names, Manrope for UI/body. Flat surfaces, hairline borders, one soft shadow per card.
- **Rejected:** purple/blue AI gradients, glassmorphism, landing-page hero/marketing sections,
  emoji-as-UI-icon, hiding selection state, extra taps to reach results.
- **Responsive rules:** app column ≤430px; works at 320 / 390 / 1280; no horizontal scroll;
  body text ≥16px on mobile inputs (prevents iOS zoom); targets ≥44px.
- **States to always keep:** empty (no selection), no-search-match, almost (1–2 missing),
  favourites empty, sheet open/closed, diet pressed states with text (not colour-only).

## Overhaul implemented

- Typography: Fraunces + Manrope via Google Fonts (display=swap, system fallbacks).
- Icons: inline SVG set (bowl logo, search, info, heart, close, tab icons cupboard/heart/bowl);
  food emojis remain only *inside ingredient chips* as content pictograms, not UI chrome.
- Contrast: egg-selected = dark ink on turmeric; muted text darkened; placeholder darkened;
  favourite-heart outline darkened; diet dots are decoration, labels carry the meaning.
- A11y: sr-only label for search, pantry `for`/`id`, info-sheet scroll-lock + focus trap +
  `aria-expanded`, cursor:pointer on all interactives, 150ms transitions, sheet slide-in
  (disabled under prefers-reduced-motion).
- Layout: app-bar subtitle removed (no truncation at 320px), tray chips back to 44px,
  recipe cards get a diet-colour edge, pantry rows highlight when ON.
