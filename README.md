# EMI Nepal

A fast, private, mobile-first loan EMI calculator and land measurement converter for Nepal. The home page (`/`) shows two buttons — **EMI Calculator** (`/emi`) and **Land Converter** (`/converters`) — each with its feature list. Enter a loan amount, annual interest rate and tenure to see the monthly EMI, total interest, total repayment, a principal-vs-interest chart and a full amortization schedule — all in Nepalese Rupees with Nepali comma grouping (`Rs. 50,00,000`).

No login, no backend. All calculations run in the browser.

> Full history of what was built, why, and how: [docs/DEVELOPMENT_LOG.md](docs/DEVELOPMENT_LOG.md).
> Original product plan: [EMI_Nepal_Web_App_Detailed_Plan.md](EMI_Nepal_Web_App_Detailed_Plan.md).

---

## Quick start

Requires Node.js 20+ (developed on Node 23.11, npm 10.9).

```bash
npm install        # install dependencies
npm run dev        # start dev server → http://localhost:5173
npm test           # run all unit + component tests once
npm run test:watch # tests in watch mode
npm run lint       # ESLint
npm run build      # type-check + production build → dist/
npm run preview    # serve the production build locally → http://localhost:4173
```

## Features (Phase 1 MVP)

| Feature | Where |
|---|---|
| Loan-type chips (Home, Car, Bike, Personal, Business, Education, EV, Other) with illustrative starting values | `CalculatorForm.tsx`, `loanTypes.ts` |
| Loan amount input accepting `5000000`, `50,00,000`, `Rs. 50,00,000`, `50 lakh`, `1.5 crore`, `75k` | `utils/inputParser.ts` |
| Annual rate input + slider (0–20%, 0.05 steps; higher rates can be typed) | `CalculatorForm.tsx`, `RangeSlider.tsx` |
| Tenure in years or months + slider (1–40 years / 1–480 months) | `CalculatorForm.tsx`, `RangeSlider.tsx` |
| Validation with messages tied to inputs (`aria-describedby`, `aria-invalid`) | `services/emi/validation.ts` |
| Monthly EMI, principal, total interest, total repayment (with lakh/crore labels) | `EMIResultCard.tsx` |
| Principal vs interest bar + yearly stacked chart | `PrincipalInterestChart.tsx` |
| Amortization schedule, monthly or yearly, expand/collapse, scrollable on mobile | `AmortizationTable.tsx` |
| Copy summary, Share (Web Share API → clipboard fallback), Print | `utils/share.ts` |
| Reset, Recalculate, "inputs changed" notice | `useCalculator.ts` |
| Land measurement converters — button list on the home page and `/converters`, each opening its own page (`/converters/:slug`) | `features/land/`, `pages/LandConverterPage.tsx` |
| About, Privacy, Disclaimer, Contact, 404 pages | `pages/StaticPages.tsx` |
| 60-second promo video (TVC) on the home page with Download button | `features/promo/TvcSection.tsx`, `public/media/`, generator `scripts/tvc/make_tvc.py` |
| SEO title/description per page, Open Graph tags, favicon, web manifest, robots.txt | `index.html`, `public/` |

## Land converters

Based on [nepali_land_converter_implementation_plan.md](nepali_land_converter_implementation_plan.md). Every input is
normalised to square feet, then projected to all units (`src/services/land/landConverter.ts`).

| Page | What it does |
|---|---|
| `/converters/all-units` | Any value in any of 9 units → all units |
| `/converters/ropani-aana-paisa-daam` | Hilly compound notation (R-A-P-D) → all units |
| `/converters/bigha-kattha-dhur` | Terai compound notation (B-K-D) → all units |
| `/converters/land-price-to-emi` | Area × price per unit = land cost → opens EMI calculator pre-filled (`/emi?amount=`) |
| `/converters/<from>-to-<to>` | 12 quick two-way converters (Ropani↔sq. ft., Aana↔m², Bigha↔Ropani, Kattha↔Aana, …) |

Each page shows R-A-P-D and B-K-D breakdowns, sq. ft., m², a 9-unit grid with the input units highlighted, and
"Copy all conversions". Constants: 1 Ropani = 5,476 sq. ft., 1 Aana = 342.25, 1 Paisa = 85.5625,
1 Daam = 21.390625, 1 Bigha = 72,900, 1 Kattha = 3,645, 1 Dhur = 182.25, 1 m² = 10.7639104 sq. ft.

## Tech stack

React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · React Router 7 · Lucide icons · Recharts 3 · Vitest + React Testing Library.

Deliberately **not** used (yet): React Hook Form and Zod. The form has four fields; plain React state plus a pure `validateLoanInput()` function is smaller and easier to test. They can be added if forms grow (e.g. comparison page).

## Project structure

```text
src/
├── app/router.tsx                 Routes
├── main.tsx                       Entry point
├── index.css                      Tailwind + design tokens (@theme)
├── components/
│   ├── layout/                    Header (with mobile menu), Footer, Layout, Logo
│   └── usePageMeta.ts             Per-page <title> and description
├── features/calculator/
│   ├── components/                CalculatorForm, EMIResultCard,
│   │                              PrincipalInterestChart, AmortizationTable
│   ├── useCalculator.ts           Form state → typed input → calculation
│   └── loanTypes.ts               Category labels and starting presets
├── pages/                         CalculatorPage, StaticPages (+ component tests)
├── services/emi/                  PURE calculation core (no React)
│   ├── types.ts  limits.ts  validation.ts
│   ├── emiCalculator.ts  amortization.ts
│   └── emiCalculator.test.ts
├── utils/                         currency, inputParser, tenure, share (+ tests)
└── test/setup.ts                  Vitest/jsdom setup
public/                            favicon.svg, manifest.webmanifest, robots.txt
vercel.json                        SPA rewrite so /about etc. work on refresh
```

**Separation rule:** UI components never compute financial formulas. They collect strings, `useCalculator` parses them into numbers, `services/emi` returns typed results, and the UI only formats them.

## Calculation method

Standard fixed-rate, monthly, reducing-balance EMI:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
r   = annual rate / 12 / 100
n   = tenure in months (years × 12)
```

If `r = 0`, `EMI = P / n` (the general formula would divide by zero).

### Rounding convention

- All schedule money is tracked in **integer paisa** to avoid floating-point drift.
- Regular EMI = exact EMI rounded to the nearest paisa.
- Each month's interest = `balance × r`, rounded to the nearest paisa; principal = EMI − interest.
- The **final installment** pays exactly the remaining balance + that month's interest, so the balance ends at **0.00** with no overpayment. It can differ from the regular EMI by accumulated rounding (≤ Rs. 0.01 per month; e.g. Rs. 1.04 on a 20-year loan). The UI shows the final installment when it differs.
- **Totals are summed from the schedule**, so displayed totals always reconcile with the schedule.
- Display: EMI and schedule show 2 decimals; summary cards show whole rupees.

### Limits

| Input | Allowed |
|---|---|
| Loan amount | > 0, up to Rs. 100 crore (1,00,00,00,000) |
| Annual rate | 0% – 100% |
| Tenure | 1 – 480 months (40 years), whole months (1.5 years = 18 months is fine) |

Change them in `src/services/emi/limits.ts`.

### Verified examples (all in tests)

| Loan | Rate | Term | EMI |
|---|---|---|---|
| Rs. 50,00,000 | 8.5% | 20 years | Rs. 43,391.16 |
| Rs. 12,00,000 | 0% | 60 months | Rs. 20,000.00 |
| Rs. 5,00,000 | 12% | 12 months | Rs. 44,424.39 |
| Rs. 1,00,00,000 | 8% | 30 years | Rs. 73,376.46 |
| Rs. 10,00,000 | 8.75% | 60 months | Rs. 20,637.23 |

## Testing

`npm test` runs 79 tests:

- **Calculation core** – known EMIs above, zero interest, validation of zero/negative/empty/over-limit inputs, schedule reconciliation (principal sums to loan, final balance exactly 0, no negative values, payment = principal + interest every row) across 8 varied loans, totals reconcile, yearly summary.
- **Utilities** – Nepali grouping, lakh/crore labels, amount/rate parsing, tenure conversion, share text built from real values.
- **UI** – calculate, validation messages, negative rate, lakh input + months, stale notice + recalculate, reset, schedule open/close, copy to clipboard, loan-type presets.

Manual QA still to do before launch: Chrome / Safari / Firefox desktop, Android Chrome, iOS Safari, browser zoom, keyboard-only use (see the checklist in the plan, §23).

## Design tokens

Defined once in `src/index.css` under `@theme` and used as Tailwind classes (`bg-primary`, `text-muted`, …):

| Token | Value | Use |
|---|---|---|
| primary | `#12335B` | Buttons, headings, EMI card |
| accent | `#16A34A` | Brand accent, success messages |
| bg / surface | `#F7F9FC` / `#FFFFFF` | Page / cards |
| text / muted / border | `#182230` / `#667085` / `#E4E7EC` | Text and lines |
| error | `#B42318` | Validation |
| series-principal / series-interest | `#1F5FAD` / `#E0891A` | Chart colors (validated colorblind-safe) |

## Accessibility

Labeled inputs, errors linked via `aria-describedby` and announced with `role="alert"`, `aria-invalid` on bad fields, skip-to-content link, visible focus rings, ≥ 44px tap targets, toggle buttons with `aria-pressed` / `role="radio"`, chart has text alternatives and direct labels (never color alone), schedule is a real `<table>` with caption and row headers, reduced-motion respected, print stylesheet.

## Deployment (Vercel)

1. `git init`, commit, and push to GitHub.
2. Import the repo in Vercel. Framework preset: **Vite**. Build: `npm run build`. Output: `dist`.
3. `vercel.json` already rewrites client routes to `index.html`.
4. Before going live:
   - Replace `hello@example.com` in `src/pages/StaticPages.tsx` (Contact page) with a real address.
   - Add `<link rel="canonical">` and `og:url` in `index.html` with your domain; uncomment the sitemap line in `public/robots.txt` and add a `sitemap.xml`.
   - Add PNG icons (192/512) to the manifest for full installability.

## Roadmap

See the plan §4. Next up: PWA service worker (offline), loan comparison, saved scenarios (opt-in, localStorage), PDF export, Nepali language, prepayment calculator.
