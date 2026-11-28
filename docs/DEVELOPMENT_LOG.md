# EMI Nepal — Development Log

This document records every step taken to build the EMI Nepal MVP from the plan in
[`EMI_Nepal_Web_App_Detailed_Plan.md`](../EMI_Nepal_Web_App_Detailed_Plan.md): what was done, the commands run,
the decisions made and why, problems hit, and how they were solved. Add a new dated section for each future
session.

---

## Session 1 — 28 November 2026: Phase 1 MVP

### Summary

Built the full Phase 1 MVP (plan §4, milestones 1–6) plus several Phase 1.1 items (SEO metadata, favicon,
manifest, print view). Result: 79 passing tests, clean type-check, clean lint, production build verified.

| Plan milestone | Status |
|---|---|
| M1 Project foundation | Done |
| M2 Calculation core + tests | Done |
| M3 Calculator form | Done |
| M4 Results, chart, copy/share | Done |
| M5 Amortization schedule | Done |
| M6 Supporting pages & polish | Done (contact email is a placeholder) |
| M7 Deploy & launch | Not started — needs your GitHub/Vercel account and domain |
| M8 PWA & Phase 2 | Not started (manifest added; no service worker yet) |

---

### Step 1 — Inspect the environment

```bash
ls -la; node -v; npm -v; git --version
```

Found: folder contained only the plan; Node v23.11.0, npm 10.9.2, git 2.39.5. Not a git repository.

### Step 2 — Scaffold React + TypeScript + Vite (Milestone 1)

`create-vite` won't scaffold into a non-empty folder without prompting, so it was generated in a temp folder and
moved up:

```bash
npm create vite@6.5.0 emi-tmp -- --template react-ts --no-interactive
mv emi-tmp/* emi-tmp/.gitignore . && rmdir emi-tmp
```

Then: renamed the package to `emi-nepal`, deleted the template demo files (`App.tsx`, `App.css`, `assets/`,
`vite.svg`).

### Step 3 — Install dependencies

Exact versions pinned to stable releases:

```bash
npm install
npm install react-router-dom@7.6.2 lucide-react@0.515.0 recharts@3.1.0
npm install -D tailwindcss@4.1.10 @tailwindcss/vite@4.1.10 vitest@3.2.4 jsdom@26.1.0 \
  @testing-library/react@16.3.0 @testing-library/user-event@14.6.1 \
  @testing-library/jest-dom@6.6.3 @testing-library/dom@10.4.0
```

Result: 0 vulnerabilities.

**Decision — no React Hook Form / Zod.** The plan lists them as "Recommended", and also says "do not add
unnecessary packages". With four inputs, plain `useState` + a pure `validateLoanInput()` is less code, has no
extra bundle weight, and validation is unit-testable without React. Revisit for the Phase 2 comparison form.

**Decision — Tailwind v4** via the `@tailwindcss/vite` plugin (no `tailwind.config.js`; tokens live in CSS
`@theme`).

### Step 4 — Calculation core (Milestone 2)

Files in `src/services/emi/` — pure TypeScript, no React imports:

| File | Contents |
|---|---|
| `types.ts` | `LoanInput`, `LoanType`, `EMIResult`, `AmortizationRow`, `YearSummary`, validation types (per plan §8) |
| `limits.ts` | Max Rs. 100 crore, rate 0–100%, term 1–480 months |
| `validation.ts` | `validateLoanInput()` — field-level messages |
| `emiCalculator.ts` | `monthlyRate`, `calculateRawEMI`, `calculateEMI`, `calculateLoan`, `calculateTotalInterest`, `calculateTotalPayment` |
| `amortization.ts` | `generateAmortizationSchedule`, `summarizeByYear` |

**Decisions**

- *Zero principal policy:* rejected with a validation error (plan §14 asked to choose "reject or return zero").
- *Fractional months:* rejected; but `1.5 years` converts cleanly to 18 months and is accepted.
- *Rounding convention* (plan §8 asked to choose and document one): money tracked as integer paisa; EMI and
  monthly interest rounded to paisa; final installment adjusted so balance is exactly 0; **totals summed from
  the schedule** so they always reconcile with it. Documented in README.
- Invalid input passed directly to calculation functions throws `RangeError` (defensive; the UI validates first).

**Verification of reference values.** Computed independently with Node before writing tests:

```bash
node -e 'const emi=(P,R,n)=>{const r=R/1200;const g=(1+r)**n;return P*r*g/(g-1)}; ...'
# 43391.1617  44424.3943  73376.4574  20637.2327
```

These match commonly published values (e.g. Rs. 5 lakh @ 12% / 12 months = 44,424.39; Rs. 1 crore @ 8% / 30 years
= 73,376.46). The plan's example "≈ 43,391" for Rs. 50 lakh @ 8.5% / 20 years is confirmed: 43,391.16.

### Step 5 — Utilities

| File | Purpose |
|---|---|
| `utils/currency.ts` | `formatNPR` (custom Nepali grouping — does **not** depend on browser locale data, per plan §9), `formatCompactNPR` (thousand / lakh / crore), `groupNepali` |
| `utils/inputParser.ts` | `parseAmount` (handles `Rs.`, `NPR`, commas, `lakh`, `crore`, `cr`, `k`…), `parseDecimal`, `toTermMonths` |
| `utils/tenure.ts` | `formatTenure(18)` → "1 year 6 months" |
| `utils/share.ts` | `buildShareText` from real results, `copyToClipboard` (with legacy fallback), `shareText` (Web Share API → clipboard) |

### Step 6 — Tests and first run

Added `src/test/setup.ts` (jest-dom matchers, cleanup, `ResizeObserver` stub for Recharts) and Vitest config in
`vite.config.ts`. Added scripts `test` and `test:watch`.

**Problem:** 1 of 71 tests failed — "final payment within Rs. 1 of EMI" got Rs. 1.04 on the 240-month loan.
**Cause:** not a bug; paisa-rounding of interest each month accumulates over 240 months.
**Fix:** tolerance changed to a principled bound of Rs. 0.01 × number of months. The README explains it and the
UI shows the final installment when it differs.

### Step 7 — Design tokens and app shell

- `src/index.css`: palette from plan §7 as Tailwind `@theme` tokens, `.card` / `.btn-primary` / `.btn-secondary`
  / `.input` component classes, focus ring, reduced-motion rule, print stylesheet.
- **Problem:** Tailwind v4 cannot `@apply` a custom class (`.btn`) inside another. **Fix:** inlined the base
  button utilities into each button class.
- Chart colors (`#1F5FAD` principal, `#E0891A` interest) were checked with a colorblind-safety palette validator:
  all checks pass (CVD ΔE 29.5). Amber has < 3:1 contrast on white, so the chart always carries direct text
  labels and the schedule table provides the data in text.
- Layout: sticky header with mobile hamburger menu, skip link, footer links, scroll-to-top on route change.
- `usePageMeta` hook sets a unique title/description per route.

### Step 8 — Calculator UI (Milestones 3–5)

- `useCalculator.ts`: holds raw strings, converts to a typed `LoanInput`, validates, calculates, tracks whether
  results are stale after inputs change, resets.
- `CalculatorForm.tsx`: loan-type chips, amount (with live "50 lakh" hint), rate + presets, tenure + Years/Months
  toggle + presets, Calculate/Recalculate and Reset.
- `EMIResultCard.tsx`: large EMI, principal / total interest / total repayment, final-installment rounding note,
  Copy / Share / Print with a live status message.
- `PrincipalInterestChart.tsx`: part-to-whole bar with direct labels and %; yearly stacked bar chart (Recharts)
  with tooltip and legend.
- `AmortizationTable.tsx`: collapsible, monthly/yearly toggle, sticky header, horizontal + vertical scroll on mobile.
- Loan-type presets (`loanTypes.ts`) set an illustrative amount and term only — **no interest rates**, to avoid
  implying lender rates (plan §9).

**Decision — Calculate button, not live calculation.** The plan specifies Calculate/Recalculate. After the first
calculation, editing an input dims the result and shows "Inputs changed — press Recalculate", so stale numbers
are never mistaken for current ones. On mobile, results scroll into view after calculating.

### Step 9 — Pages, routing, static assets (Milestone 6)

- Routes: `/`, `/about`, `/privacy`, `/disclaimer`, `/contact`, `*` (404).
- Disclaimer uses the exact wording from plan §9. Privacy page states no data collection, no analytics.
- `index.html`: SEO title/description, theme color, Open Graph tags, Inter font.
- `public/`: `favicon.svg`, `manifest.webmanifest`, `robots.txt`. `vercel.json`: SPA rewrite.

### Step 10 — Component tests, build, lint

`src/pages/CalculatorPage.test.tsx` covers: default calculation, empty-field errors, negative rate, "12 lakh" +
months + 0%, stale/recalculate, reset, schedule open/close (241 rows), copy to clipboard, loan-type preset.

**Problem:** tests passed but logged `window.matchMedia is not a function` (jsdom lacks it).
**Fix:** `window.matchMedia?.(...)` — also protects very old browsers.

**Problem:** production JS bundle was 680 kB (Vite warning >500 kB) because of Recharts.
**Fix:** lazy-load the chart with `React.lazy` + `Suspense`. Main bundle now 338 kB (107 kB gzip); chart chunk
loads only after the first calculation.

Final verification:

```bash
npm test        # 3 files, 79 tests passed, 0 errors
npm run build   # tsc + vite build OK
npm run lint    # no issues
npx vite preview --port 4173 && curl http://localhost:4173/   # 200, correct <title>
```

### Not done / needs you

1. **Visual check in a real browser and on phones** — run `npm run dev` and try it; automated tests don't check
   appearance.
2. **Contact email** — placeholder `hello@example.com` in `src/pages/StaticPages.tsx`.
3. **Git + deploy** — repository not created or committed yet; Vercel and domain need your accounts.
4. **Canonical URL, `og:url`, sitemap** — need the final domain.
5. **PNG app icons** (192/512) and a service worker for offline/PWA (Milestone 8).

### Files created or changed

```
index.html  vite.config.ts  package.json  vercel.json  README.md  docs/DEVELOPMENT_LOG.md
public/favicon.svg  public/manifest.webmanifest  public/robots.txt
src/main.tsx  src/index.css  src/app/router.tsx  src/test/setup.ts
src/components/usePageMeta.ts  src/components/layout/{Header,Footer,Layout,Logo}.tsx
src/features/calculator/{useCalculator,loanTypes}.ts
src/features/calculator/components/{CalculatorForm,EMIResultCard,PrincipalInterestChart,AmortizationTable}.tsx
src/pages/{CalculatorPage,StaticPages}.tsx  src/pages/CalculatorPage.test.tsx
src/services/emi/{index,types,limits,validation,emiCalculator,amortization}.ts  src/services/emi/emiCalculator.test.ts
src/utils/{currency,inputParser,tenure,share}.ts  src/utils/utils.test.ts
Removed template files: src/App.tsx, src/App.css, src/assets/, public/vite.svg
```

---

## Session 2 — 28 November 2026: Run the app + 60-second TVC

### Step 1 — Run the app

```bash
npm run dev -- --port 5173     # http://localhost:5173
```

### Step 2 — Produce a 60-second TV commercial (TVC)

**Request:** a 1-minute ad, shown on the calculator page, downloadable.

**Approach:** no video tools were installed (no ffmpeg), so the ad is generated by code:

- `scripts/tvc/make_tvc.py` draws every frame (1920×1080, 30 fps, 1,800 frames) with Pillow using the app's
  own brand colors, logo and Avenir Next font.
- Voiceover: macOS `say` (voice "Aman", English–India), 10 lines placed at fixed timestamps.
- Music: a soft synthesized chord pad + arpeggio (numpy), automatically lowered ("ducked") under the voice.
- ffmpeg encodes H.264 + AAC MP4 with `+faststart` so it streams in the browser.
  ffmpeg came from the `ffmpeg-static@5.2.0` npm package installed in a **temporary folder, not the project**.
- All numbers on screen are the app's real output for Rs. 50,00,000 @ 8% for 10 years
  (EMI Rs. 60,663.80, interest Rs. 22,79,656, total Rs. 72,79,656 and the first five schedule rows) — the same
  case as the user's screenshot.

**Storyboard**

| Time | Scene | Voiceover |
|---|---|---|
| 0–6 s | Night Himalaya + house | "Dreaming of your own home?" |
| 6–12 s | Loan-type chips | "A new car, a bike, or growing your business?" |
| 12–18 s | Big question | "How much will you pay every month?" |
| 18–24 s | Logo reveal | "Meet EMI Nepal. The free loan calculator, made for Nepal." |
| 24–33 s | Phone demo: typing amount, rate, tenure; tap Calculate | "Just enter your loan amount, interest rate, and tenure. Tap calculate." |
| 33–42 s | Result card, EMI counts up | "Fifty lakh at eight percent for ten years? …sixty thousand six hundred and sixty-four rupees a month." |
| 42–48 s | Principal vs interest bar + schedule rows | "See exactly how much goes to principal and interest…" |
| 48–54 s | Free · No sign-up · Private · Mobile-first | "Free. No sign up. And private…" |
| 54–60 s | End card + disclaimer | "EMI Nepal. Calculate. Compare. Plan your loan." |

**Problems fixed while making it**

- First preview: headline overlapped the mountains, logo vanished on navy, end-card button sat on the
  mountains, tap marker covered the button label, result header was cramped → layout adjusted, re-previewed.
- Render crashed twice: Pillow can't draw a rounded rectangle narrower than its radius (first frames of the
  growing bar) → square corners until the bar is wide enough; every frame of that scene was then test-rendered.

**Output:** `public/media/emi-nepal-tvc.mp4` (60.0 s, 1920×1080, 2.4 MB) and `emi-nepal-tvc-poster.jpg`.

### Step 3 — Show it on the page

`src/features/promo/TvcSection.tsx`, placed under the calculator on `/`:
native `<video controls>` with poster, `preload="metadata"` (the 2.4 MB file only downloads when played),
a **Download video** button (`<a download>`), and a transcript for accessibility. Hidden when printing.

Verification: 79 tests pass, build and lint clean, dev server returns 200 for the MP4.

### To regenerate the video

```bash
mkdir -p /tmp/ff && cd /tmp/ff && npm init -y && npm i ffmpeg-static@5.2.0   # or: brew install ffmpeg
cd "<project>" && python3 scripts/tvc/make_tvc.py --ffmpeg /tmp/ff/node_modules/ffmpeg-static/ffmpeg --out public/media
```

Edit the `VO` list (voiceover lines + start times) or the `scene_*` functions to change the ad.

## 2026-11-28 — Git & GitHub setup

- Initialized git repo (branch `main`) and made the initial commit.
- Created private GitHub repo https://github.com/iamsagaracharya/EMI-calculator and pushed.

## 2026-11-28 — GitHub Pages deployment

- Made repo public; set Vite `base` to `/EMI-calculator/`, router basename, relative manifest paths.
- Build copies index.html to 404.html for SPA deep links.
- Added `.github/workflows/deploy.yml` (test, build, deploy on push to main).

---

## Session 3 — 28 November 2026: Fix video not playing / empty download

**Symptom:** the TVC didn't play and the downloaded file wasn't a video.

**Cause:** the app's base path had been changed to `/EMI-calculator/` (for GitHub Pages, in `vite.config.ts`),
but `TvcSection.tsx` used hard-coded root URLs (`/media/emi-nepal-tvc.mp4`). Those returned **404**, so the player
had nothing to play and the "download" saved an error response instead of the MP4.

**Fix:**
- `src/features/promo/TvcSection.tsx`: video and poster URLs are now built from `import.meta.env.BASE_URL`, so
  they work at `/`, `/EMI-calculator/`, or any other base.
- `public/manifest.webmanifest`: checked — already uses relative paths, no change needed.
- `.gitignore`: added `__pycache__/` and `*.pyc`; removed the accidentally tracked
  `scripts/tvc/__pycache__` from git (file stays on disk).

**Verified:** old URL → 404; new URL in the production build (`vite preview`) → 200 `video/mp4`, 2,426,996 bytes,
recognised as a valid MP4. 79 tests pass, build and lint clean.

**Rule for future code:** never hard-code `/…` URLs for files in `public/`; prefix with `import.meta.env.BASE_URL`.

---

## Session 4 — 28 November 2026: Sliders for interest rate and tenure

**Request:** a sliding bar to select the interest rate (%) and the tenure (years).

**Changes**
- New `src/features/calculator/components/RangeSlider.tsx`: native `<input type="range">` (keyboard and screen-reader
  accessible, `aria-valuetext` reads "8.5%" / "20 yr"), min/max labels underneath.
- `CalculatorForm.tsx`: the quick-preset chip rows were replaced by sliders.
  - **Rate slider:** 0–20%, step 0.05. Rates above 20% (up to the 100% validation limit) can still be typed;
    the slider then sits at its maximum.
  - **Tenure slider:** follows the Years/Months toggle — 1–40 years or 1–480 months (`LIMITS.maxTermMonths`).
  - Slider and text box share one value: dragging updates the box, typing moves the slider.
- `src/index.css`: `.range-slider` styles — navy filled track up to the thumb (`--fill`), large thumb for touch,
  Chrome/Safari and Firefox variants, visible focus ring.
- Tests: added a slider test (drag → input updates, type → slider moves, max switches 40 ↔ 480). Existing tests
  now query inputs by role `textbox`, because "Annual interest rate" also matches the slider's label.

**Verified:** 80 tests pass, lint and build clean.

---

## Session 5 — 28 November 2026: Manual entry field below each slider

**Request:** show the field for entering a value manually below the slider.

**Changes** (`src/features/calculator/components/CalculatorForm.tsx`)
- **Interest rate:** heading → slider → "Or enter manually" input (with `%` suffix and an "e.g. 8.5" placeholder).
- **Loan tenure:** heading with the Years/Months toggle on the same row → slider → "Or enter manually (in years /
  months)" input → tenure hint ("20 years · 240 monthly installments") or error.
- Each input is announced with both its heading and its label (`aria-labelledby`), e.g. "Annual interest rate
  (% per year) Or enter manually". Errors stay linked via `aria-describedby`.
- Slider and input remain in sync in both directions.

**Verified:** 80 tests pass, lint and build clean.

---

## Session 6 — 28 November 2026: Nepali land measurement converters

**Request:** implement `nepali_land_converter_implementation_plan.md`; list a button for each converter on the
main page, and open each converter on its own page through a link.

### Conversion core — `src/services/land/landConverter.ts`
- TypeScript version of the plan's module (§5): `SQFT_PER` constants, `toSquareFeet`, `rapdToSquareFeet`,
  `bkdToSquareFeet`, `convertFromSquareFeet`, `convertEverywhere`, `convertUnit`, `buildLandShareText`.
- **Change from the plan's code:** compound breakdowns are computed in whole hundredths of a Daam / Dhur
  instead of with `%` on floating-point square feet. This makes boundary values roll over exactly
  (5,476 sq. ft. → `1-0-0-0`, 72,900 → `1-0-0`, 5,475.999999 → `1-0-0-0`) without the separate
  normalisation step.
- Negative or invalid input is treated as 0 (and the field shows "Enter a positive number").
- 18 unit tests: every constant, hierarchy ratios (16/4/4, 20/20), plan §3 matrix values, plan §6 boundary QA,
  mixed compound values, share text.

### Converters (`src/features/land/converters.ts`)
| Slug | Type |
|---|---|
| `all-units` | Mode A — any unit → all 9 units |
| `ropani-aana-paisa-daam` | Mode B — hilly compound input |
| `bigha-kattha-dhur` | Mode B — terai compound input |
| `land-price-to-emi` | §4.1 valuation bridge — area × rate → total → "Calculate EMI for this amount" |
| 12 pairs, e.g. `ropani-to-sqft`, `aana-to-sqm`, `bigha-to-ropani`, `kattha-to-aana`, `sqm-to-sqft` | Two-way quick converter with swap |

### UI
- `ConverterButtons.tsx` — button grid (4 main + 12 quick), each a link to `/converters/<slug>`. Shown on the
  home page (below the EMI calculator) and on the `/converters` hub page.
- Header gets a **Land Converter** link.
- `LandConverterPage.tsx` — reads `:slug`, renders the right converter; "All converters" back link; unknown slug →
  404 page. Per-page title/description for SEO.
- `LandResults.tsx` — live output (plan §4.3): R-A-P-D and B-K-D cards, sq. ft. and m² cards, 3×3 all-units grid
  with an **INPUT** badge on source units, Nepali unit names, "Copy all conversions".
- Pair converter: editing either box updates the other; swap button flips units; shows "1 X = … Y" both ways.
- EMI bridge: the calculator now reads `?amount=` and pre-fills the loan amount.

### Verification
`npm test` — 108 tests pass (18 maths + 10 page tests added: every button links correctly, every converter page
renders, roll-over cases, two-way pair + swap, price → EMI pre-fill, unknown slug). Lint and build clean.

---

## Session 7 — 28 November 2026: Main page = two tool buttons

**Request:** the main page should list the features and show only two buttons — EMI Calculator and Land
Converter — with nothing else on it.

**Changes**
- New `src/pages/HomePage.tsx` at `/`: title + tagline and two large button cards. Each card lists that tool's
  features and links to it:
  - **EMI Calculator** → `/emi`
  - **Land Converter** → `/converters`
- The EMI calculator moved from `/` to **`/emi`** (`router.tsx`). The converter button list was removed from the
  calculator page (it lives on `/converters`). The promo video stays on the `/emi` page.
- Header nav: Home · EMI Calculator · Land Converter · About · Disclaimer · Contact.
- "Land price → EMI" now opens `/emi?amount=…`. The 404 page links to the home page.
- Test: the home page has exactly two links, pointing to `/emi` and `/converters`, and clicking one opens the
  right page.

**Verified:** 108 tests pass, lint and build clean.

---

## Session 8 — 28 November 2026: Nepali / English language + dark / light theme

**Request:** let users choose Nepali or English, and a dark or light theme.

### Language
- `src/i18n/dictionary.ts` — every UI string in English (`en`) and Nepali (`ne`). The `ne` object is typed
  `Dict = typeof en`, so TypeScript refuses to build if a Nepali string is missing.
- `src/i18n/context.ts` / `Providers.tsx` — `useI18n()` returns `{ lang, setLang, t }`. The choice is saved in
  `localStorage` (`emi-nepal-lang`) and sets `<html lang>`.
- Translated: header, footer, home page, EMI calculator (form, slider labels, validation errors, results, chart,
  schedule, video section), all land converter pages, About / Privacy / Disclaimer / Contact / 404, page titles.
- Validation messages stay English in the pure calculation module; the UI maps them through
  `t.calc.errors` (test checks every message has a Nepali version).
- Lakh / crore words are localised (`formatCompactNPR(..., { words })`: हजार / लाख / करोड).
- Digits stay 0-9 in both languages (common in Nepali banking; keeps numbers copy-paste friendly).
- English mode shows Nepali land-unit names in brackets; Nepali mode shows Nepali names only.
- Not translated (by design): copied/shared summary text and the video voiceover (English; Nepali mode says so).
- Font: Noto Sans Devanagari added for Nepali text.

### Theme
- `src/index.css` — `:root[data-theme='dark']` overrides the same colour tokens, so every component follows
  automatically. Headings (`text-primary`) are lifted to a light blue for contrast on dark backgrounds.
- Dark chart colours `#5B9BEA` / `#C77D22` re-validated for colour-blind separation on the dark surface (all checks
  pass); chart tooltip/legend use theme colours.
- `index.html` inline script applies the saved theme (or the device's light/dark setting) **before first paint**, so
  there is no white flash. Choice saved as `emi-nepal-theme`; browser `theme-color` follows it.

### Controls
`src/components/settings/SettingsControls.tsx` in the header (desktop and mobile): **EN | नेपाली** toggle
(`aria-pressed`) and a sun/moon theme button with a descriptive label. Desktop nav now appears from the `lg`
breakpoint so the header fits with the new controls.

### Privacy
Privacy page updated: only language and theme preferences are stored in the browser; calculations are never saved.

### Verification
114 tests pass (6 new: switch language and back, saved language on load, full calculation + Nepali error
messages, every validation message translated, theme toggle + saved, theme from pre-paint script). Lint and build
clean.
