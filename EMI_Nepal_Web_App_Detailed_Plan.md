# EMI Nepal --- Detailed Web App Development Plan

**Project:** EMI Nepal\
**Product:** Responsive loan / EMI calculator for Nepali customers\
**Initial release:** Web MVP, mobile-first and installable-ready\
**Primary currency:** Nepalese Rupee (NPR)\
**Status:** Planning document

------------------------------------------------------------------------

## 1. Executive Summary

EMI Nepal will be a simple, fast, mobile-friendly web app that helps
people in Nepal estimate monthly loan installments, total interest,
total repayment, and view an amortization schedule. Users should be able
to use it without creating an account or installing an app.

The MVP should prioritize accurate financial calculations, a clear
interface, Nepali currency formatting, privacy, accessibility, and
reliable mobile performance. Calculations will happen in the browser. A
backend is not required for the first release.

### MVP success criteria

-   A user can enter a loan amount, annual interest rate, and term and
    calculate the EMI in seconds.
-   Results include EMI, principal, total interest, total repayment, and
    a repayment schedule.
-   NPR values are displayed using Nepali comma grouping (e.g.,
    `Rs. 50,00,000`).
-   The site works on mobile, tablet, and desktop.
-   Core calculator works offline after initial load (PWA support can be
    added as a milestone).
-   No login or personal financial information is required.
-   Calculation logic is unit-tested and verified against independently
    calculated examples.

------------------------------------------------------------------------

## 2. Product Vision and Audience

### Value proposition

**Calculate. Compare. Plan your loan.**

Make loan math easy to understand for Nepali customers without bank
jargon or confusing financial interfaces.

### Target users

-   Home and apartment buyers
-   Car, motorcycle, and EV buyers
-   Personal-loan borrowers
-   Small business owners
-   People comparing loan offers
-   Students and financial-literacy users

### Loan categories

-   Home loan
-   Car / auto loan
-   Bike / motorcycle loan
-   Personal loan
-   Business loan
-   Education loan
-   EV loan
-   Other

Initially, categories can be labels and presets; the same
reducing-balance calculation engine can power all categories.
Bank-specific formulas and fees should not be implied unless implemented
and verified.

------------------------------------------------------------------------

## 3. Recommended Technology Stack

  -----------------------------------------------------------------------
  Layer                   Recommended technology  Purpose
  ----------------------- ----------------------- -----------------------
  UI                      React                   Component-based
                                                  interface

  Language                TypeScript              Type safety and
                                                  maintainability

  Build/dev               Vite                    Fast local development
                                                  and production build

  Styling                 Tailwind CSS            Responsive utility
                                                  styling

  UI foundation           shadcn/ui (selectively) Accessible components
                                                  that can be customized

  Icons                   Lucide React            Consistent icons

  Charts                  Recharts                Principal/interest
                                                  visualization

  Forms                   React Hook Form         Form handling

  Validation              Zod                     Input validation and
                                                  schemas

  State                   React state initially;  Calculator inputs and
                          Context only if needed  result state

  Routing                 React Router            Calculator, comparison,
                                                  guides, legal pages

  Local storage           `localStorage` for MVP  Preferences and
                                                  explicitly saved
                                                  calculations

  Testing                 Vitest + React Testing  Unit and component
                          Library                 tests

  Deployment              Vercel                  Hosting and preview
                                                  deployments

  Domain                  Custom domain,          Brand and
                          e.g. `.com` or          discoverability
                          `.com.np`               

  Analytics               Optional GA4 or         Aggregate usage metrics
                          privacy-focused         only
                          analytics               

  PWA                     Web app manifest +      Installable and offline
                          service worker          support, later MVP
                                                  milestone
  -----------------------------------------------------------------------

### Why this stack

-   Familiar React ecosystem and strong AI coding assistant support.
-   TypeScript reduces accidental mistakes in financial-input handling.
-   Vite is quick and simple for a calculator application.
-   No server is necessary for the core product.
-   Static hosting keeps initial operating costs low.
-   The app can later be extended with loan comparison, guides, and bank
    information without rewriting the calculation core.

### Avoid in Version 1

-   Backend API or server
-   User accounts / authentication
-   Cloud database
-   Bank integrations
-   Complex admin dashboard
-   Payment gateway
-   Real-time bank-rate API
-   Ads before usability and privacy are established

------------------------------------------------------------------------

## 4. Product Scope and Release Phases

### Phase 1 --- MVP

Must-have:

1.  EMI calculator
2.  Loan-category selector
3.  Loan amount, interest rate, and tenure inputs
4.  Input validation
5.  EMI and summary outputs
6.  Principal-versus-interest chart
7.  Amortization schedule
8.  Nepali rupee formatting
9.  Reset and edit controls
10. Share/copy calculation
11. Responsive layout
12. About, privacy policy, and disclaimer pages
13. Tests for calculation logic

### Phase 1.1 --- Launch polish

-   SEO metadata and social share metadata
-   Custom domain and HTTPS
-   Favicon and app icon
-   Web app manifest
-   Install prompt support where available
-   Offline shell / cached app resources
-   Accessibility review
-   Analytics (optional and disclosed)
-   Error monitoring (optional)

### Phase 2 --- Useful enhancements

-   Compare two or more loan scenarios
-   Save calculations locally
-   PDF or print-friendly report
-   Nepali-language interface
-   Flat-rate versus reducing-balance comparison
-   Rate and tenure sensitivity analysis
-   Prepayment / extra principal calculator
-   Down-payment calculator
-   Home affordability calculator

### Phase 3 --- Content and business expansion

-   SEO loan guides
-   Bank rate listings, only with reliable sources, update dates, and
    clear caveats
-   Bank-specific calculators, after confirming each institution's
    calculation rules
-   Lead/referral partnerships, with transparent disclosure and consent
-   Advanced financial tools

------------------------------------------------------------------------

## 5. Sitemap and Routes

### MVP routes

  -----------------------------------------------------------------------
  Route                               Purpose
  ----------------------------------- -----------------------------------
  `/`                                 Main EMI calculator

  `/about`                            About the app and its purpose

  `/privacy`                          Privacy policy

  `/disclaimer`                       Financial and calculation
                                      disclaimer

  `/contact`                          Contact information or feedback
                                      form (form may use an external
                                      service later)
  -----------------------------------------------------------------------

### Phase 2 routes

  Route                                     Purpose
  ----------------------------------------- ---------------------------------------
  `/compare`                                Compare multiple loan scenarios
  `/calculators/home-loan`                  Home-loan calculator landing page
  `/calculators/car-loan`                   Car-loan calculator landing page
  `/calculators/bike-loan`                  Bike-loan calculator landing page
  `/calculators/personal-loan`              Personal-loan calculator landing page
  `/calculators/business-loan`              Business-loan calculator landing page
  `/calculators/ev-loan`                    EV-loan calculator landing page
  `/guides`                                 Financial education articles
  `/guides/what-is-emi`                     EMI explainer
  `/guides/reducing-balance-vs-flat-rate`   Interest-method explainer

For the first launch, loan category selection may be within the
calculator rather than separate pages. Do not create thin SEO pages with
duplicate content until each page has genuinely useful content.

------------------------------------------------------------------------

## 6. User Experience and Page Layout

### Header / navigation

-   Logo and wordmark: EMI Nepal
-   Calculator
-   Compare (can be marked "Coming soon" or omitted until Phase 2)
-   Loan Guides (Phase 2)
-   About
-   Optional language toggle
-   Avoid login/signup controls in MVP

### Main calculator layout

**Desktop:** two-column layout: input panel on left and result summary
on right.\
**Mobile:** stacked layout with input panel first, results directly
beneath. Use a clear action button; consider a sticky Calculate button
only if it does not obstruct content.

### Inputs

  ------------------------------------------------------------------------
  Input             Control           Example           Validation
  ----------------- ----------------- ----------------- ------------------
  Loan type         Select or         Home loan         Optional/default
                    category chips                      category

  Loan amount       Numeric field     NPR 5,000,000     Must be \> 0

  Annual interest   Decimal field     8.5%              MVP: 0--100%
  rate                                                  

  Duration          Number + unit     20 years          Positive,
                    toggle                              supported range

  Duration unit     Years / Months    Years             Required
  ------------------------------------------------------------------------

### Loan amount experience

-   Accept plain digits and reasonable pasted formats (e.g. `5000000`,
    `50,00,000`, `Rs. 50,00,000` if parser is designed to handle these).
-   Store as a number; do not use the formatted display string as
    calculation data.
-   Display Nepali grouping: `50,00,000`.
-   Provide optional compact labels: `50 lakh`, `1 crore`.
-   Numeric input should remain easy to edit. A slider may be offered as
    a secondary control but must not replace precise entry.

### Interest-rate experience

-   Accept decimal rates, such as `7`, `7.5`, `8.25`, and `9.99`.
-   Optional quick presets (e.g. 7%, 8%, 9%, 10%) are secondary
    conveniences, not substitutes for manual entry.
-   Label rate clearly as annual interest rate.

### Tenure experience

-   Support both years and months.
-   Quick presets can include 1, 3, 5, 10, 15, 20, 25, and 30 years,
    subject to supported product limits.
-   Internally normalize tenure to integer months.
-   Set a reasonable maximum term and maximum loan amount to protect
    against accidental extreme inputs; document chosen limits.

### Main result area

Prominently display:

-   Monthly EMI
-   Loan principal
-   Total interest
-   Total repayment
-   Annual rate
-   Term
-   Selected loan type

### Actions

-   Calculate / recalculate
-   Edit inputs
-   Reset
-   Copy summary
-   Share result (using Web Share API where supported; fallback to
    clipboard)
-   View / hide amortization schedule
-   Print (optional MVP)

------------------------------------------------------------------------

## 7. Visual Design System

### Design direction

Modern, trustworthy fintech; clean, uncluttered, mobile-first,
accessible contrast, and minimal decoration.

### Suggested palette

  Token        Color            Use
  ------------ ---------------- ----------------------------------
  Primary      `#12335B`        Primary buttons, headings, brand
  Accent       `#16A34A`        EMI highlight, positive accents
  Background   `#F7F9FC`        Page background
  Surface      `#FFFFFF`        Cards and panels
  Text         `#182230`        Primary text
  Secondary    `#667085`        Supporting text
  Border       `#E4E7EC`        Dividers and input borders
  Error        Accessible red   Validation messages

Use color tokens rather than hardcoding colors throughout components.
Maintain adequate contrast and do not rely on color alone to convey
meaning.

### Typography and spacing

-   Use a readable modern sans-serif.
-   Large numeric display for EMI.
-   Clear label-to-input relationship.
-   Consistent spacing and border radius.
-   Inputs and buttons should have comfortable mobile tap targets.
-   Avoid excessive animation, visual noise, and unnecessary gradients.

### Themes

-   Light theme first.
-   Dark mode can be added later if users want it and it can be tested
    carefully.

------------------------------------------------------------------------

## 8. Calculation Requirements

### Standard reducing-balance EMI formula

For a fixed annual interest rate and monthly repayments:

\[ EMI = `\frac{P \times r \times (1+r)^n}{(1+r)^n-1}`{=tex} \]

Where:

-   \(P\) = principal amount
-   \(r\) = monthly interest rate as a decimal
-   \(n\) = total number of monthly installments

Monthly rate:

\[ r = `\frac{R}{12 \times 100}`{=tex} \]

where (R) is the annual percentage rate.

If tenure is provided in years:

\[ n = 12 `\times `{=tex}Y \]

If tenure is already in months, use the month value directly.

### Zero-interest case

If `r === 0`:

\[ EMI = `\frac{P}{n}`{=tex} \]

Do not attempt the standard formula with zero interest because it
divides by zero.

### Total repayment and interest

\[ TotalPayment = EMI `\times `{=tex}n \]

\[ TotalInterest = TotalPayment - P \]

For a schedule-based result, total payment and interest may instead be
accumulated from the rounded/adjusted schedule. Choose one consistent
convention and document it. The displayed schedule should reconcile to
the displayed totals.

### Amortization schedule

For each month:

\[ Interest_m = Balance\_{m-1} `\times `{=tex}r \]

\[ Principal_m = Payment_m - Interest_m \]

\[ Balance_m = Balance\_{m-1} - Principal_m \]

Each row should include:

-   Installment number / month
-   EMI
-   Principal component
-   Interest component
-   Remaining balance

### Rounding strategy

-   Keep full precision during intermediate calculations.
-   Round display amounts to 2 decimal places or whole NPR according to
    the product's chosen display convention.
-   For schedules, use a defined currency-rounding strategy and adjust
    the final installment so the balance reaches zero without
    overpayment.
-   Ensure totals reconcile. Explain rounding differences if a
    calculation method produces them.
-   Do not round monthly interest or principal too early if that causes
    cumulative errors.

### Calculation model

Example TypeScript types:

``` typescript
export interface LoanInput {
  principal: number;
  annualInterestRate: number;
  termMonths: number;
  loanType?: LoanType;
}

export type LoanType =
  | "home"
  | "car"
  | "bike"
  | "personal"
  | "business"
  | "education"
  | "ev"
  | "other";

export interface EMIResult {
  monthlyEMI: number;
  principal: number;
  totalInterest: number;
  totalPayment: number;
  annualInterestRate: number;
  termMonths: number;
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}
```

### Calculation service functions

-   `validateLoanInput(input)`
-   `calculateEMI(input)`
-   `calculateTotalInterest(input)`
-   `calculateTotalPayment(input)`
-   `generateAmortizationSchedule(input)`
-   `formatNPR(value)`
-   `formatCompactNPR(value)`

Keep this logic in a pure module with no React dependency so it is easy
to test and reuse.

------------------------------------------------------------------------

## 9. Nepal-Specific Requirements

### NPR display

Use `Rs.` or a clearly chosen Nepalese rupee representation
consistently. Avoid assuming every browser/device has perfect Nepali
locale support for grouping; test the formatter and implement a custom
grouping formatter if needed.

Examples:

-   Rs. 50,000
-   Rs. 5,00,000
-   Rs. 50,00,000
-   Rs. 1,00,00,000

### Lakh and crore

Optional compact representations:

-   50,000 → 50 thousand
-   5,00,000 → 5 lakh
-   50,00,000 → 50 lakh
-   1,00,00,000 → 1 crore

Use consistent English labels in the first release. Nepali-language
labels can be added in a localization phase.

### Rate conventions and disclaimer

Nepalese lenders may use varying interest conventions, floating rates,
base-rate premiums, fees, insurance, and lender-specific repayment
practices. The MVP should clearly state that it estimates a fixed-rate
reducing-balance loan with monthly payments unless other methods are
implemented.

Suggested disclaimer:

> This calculator provides an estimate based on the loan amount, annual
> interest rate, and repayment period entered. It assumes a fixed annual
> interest rate and monthly reducing-balance repayments. Actual
> installment amounts, fees, insurance, rounding, and repayment terms
> may differ according to your lender's rules and loan agreement. This
> tool is for informational purposes and is not a loan offer or
> financial advice.

Do not present lender rates as current or guaranteed without a reliable
source, update date, and methodology.

------------------------------------------------------------------------

## 10. Application Architecture

### High-level architecture

``` text
React App
│
├── Pages / Routes
│   ├── Calculator Page
│   ├── About Page
│   ├── Privacy Page
│   └── Disclaimer Page
│
├── Feature Components
│   ├── Loan Input Form
│   ├── EMI Summary
│   ├── Principal/Interest Chart
│   └── Amortization Schedule
│
├── Calculation Core (pure TypeScript)
│   ├── Input Validation
│   ├── EMI Formula
│   ├── Totals
│   └── Schedule Generator
│
├── Utilities
│   ├── NPR Formatter
│   ├── Input Parsing
│   └── Share / Clipboard
│
└── Browser Storage
    ├── Saved Calculations (opt-in)
    └── Preferences
```

### Separation principle

UI components should not calculate financial formulas directly. UI
collects input and calls the calculation service. The service returns
typed results. UI formats and displays those results.

------------------------------------------------------------------------

## 11. Suggested Project Folder Structure

``` text
emi-nepal/
├── public/
│   ├── favicon.svg
│   ├── logo.svg
│   ├── manifest.webmanifest
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   │
│   ├── pages/
│   │   ├── CalculatorPage.tsx
│   │   ├── AboutPage.tsx
│   │   ├── PrivacyPage.tsx
│   │   ├── DisclaimerPage.tsx
│   │   └── ContactPage.tsx
│   │
│   ├── features/
│   │   └── calculator/
│   │       ├── components/
│   │       │   ├── LoanTypeSelector.tsx
│   │       │   ├── LoanAmountInput.tsx
│   │       │   ├── InterestRateInput.tsx
│   │       │   ├── TenureInput.tsx
│   │       │   ├── CalculatorForm.tsx
│   │       │   ├── EMIResultCard.tsx
│   │       │   ├── SummaryCards.tsx
│   │       │   ├── PrincipalInterestChart.tsx
│   │       │   └── AmortizationTable.tsx
│   │       │
│   │       ├── hooks/
│   │       │   └── useCalculator.ts
│   │       ├── schemas/
│   │       │   └── loanInputSchema.ts
│   │       └── types.ts
│   │
│   ├── services/
│   │   └── emi/
│   │       ├── emiCalculator.ts
│   │       ├── amortization.ts
│   │       └── emiCalculator.test.ts
│   │
│   ├── utils/
│   │   ├── currency.ts
│   │   ├── inputParser.ts
│   │   ├── share.ts
│   │   └── validation.ts
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Footer.tsx
│   │   └── ui/
│   │
│   ├── styles/
│   │   └── index.css
│   │
│   └── main.tsx
│
├── tests/
│   └── components/
│
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

Do not feel obliged to create every folder at project initialization.
Build the structure as features are added.

------------------------------------------------------------------------

## 12. Recommended Dependencies

Add packages as you reach the relevant feature rather than installing
everything on day one.

  -------------------------------------------------------------------------------
  Package                         Role                    Priority
  ------------------------------- ----------------------- -----------------------
  `react`, `react-dom`            UI framework            Required

  `typescript`                    Types                   Required

  `vite`                          Build/dev               Required

  `tailwindcss`                   CSS utilities           Required

  `lucide-react`                  Icons                   Required

  `react-router-dom`              Routing                 Required when multiple
                                                          pages are added

  `zod`                           Validation schema       Recommended

  `react-hook-form`               Form state              Recommended

  `recharts`                      Chart                   Recommended

  `vitest`                        Unit tests              Required for
                                                          calculation testing

  `@testing-library/react`        Component tests         Recommended

  `@testing-library/user-event`   Interaction tests       Recommended

  `@testing-library/jest-dom`     DOM assertions          Recommended

  `vite-plugin-pwa`               PWA support             Later

  `date-fns`                      Date utilities, if      Optional
                                  needed                  
  -------------------------------------------------------------------------------

### Dependency policy

Prefer built-in React and browser APIs for simple state, clipboard, and
sharing. Keep the dependency count low and review packages for
maintenance and security.

------------------------------------------------------------------------

## 13. Local Storage and Privacy

### MVP storage

The calculator should not persist loan inputs automatically unless the
user opts in to save them.

Optional local data:

-   Saved calculation scenarios
-   Preferred language
-   Theme preference
-   Recent calculation (only if clearly explained)

### Storage choice

-   `localStorage`: adequate for small settings and saved scenarios in
    the MVP.
-   IndexedDB: consider later if saved records or structured data grow
    significantly.

### Privacy-first design

-   No account required.
-   No personal information required.
-   Calculations performed in the browser.
-   No bank account numbers or identity documents.
-   No sending loan inputs to a server.
-   Clear privacy policy.
-   Analytics, if enabled, should be disclosed and configured
    responsibly.

------------------------------------------------------------------------

## 14. Testing Plan

### Calculation unit tests

Test the pure calculation service with known values.

  -----------------------------------------------------------------------
  Test                    Input                   Expected behavior
  ----------------------- ----------------------- -----------------------
  Standard loan           NPR 5,000,000; 8.5%; 20 EMI approximately NPR
                          years                   43,391

  Zero interest           NPR 1,200,000; 0%; 60   EMI NPR 20,000
                          months                  

  1-year term             NPR 500,000; 12%; 12    Correct 12 payments
                          months                  

  Long term               NPR 10,000,000; 8%; 30  Correct 360 payments
                          years                   

  Zero principal          Principal = 0           Reject or return zero
                                                  by defined policy

  Negative principal      Principal \< 0          Validation error

  Negative rate           Rate \< 0               Validation error in MVP

  Empty amount            Missing amount          Validation error

  Zero term               0 months                Validation error

  Decimal rate            8.75%                   Accurate calculation

  Schedule consistency    Standard loan           Sum of principal
                                                  reconciles

  Final balance           Schedule generated      Balance is zero within
                                                  rounding tolerance

  Final payment           Rounded schedule        No overpayment or
                                                  negative balance
  -----------------------------------------------------------------------

### UI tests

-   Form validation messages
-   Calculate action
-   Results render after valid input
-   Changing inputs recalculates correctly
-   Reset clears values and result
-   Schedule opens and closes
-   Copy/share fallback
-   Mobile navigation and responsive behavior
-   Keyboard focus and accessibility

### Manual QA

Test on:

-   Chrome desktop
-   Safari desktop
-   Firefox desktop
-   Android Chrome
-   iOS Safari

Check common viewport widths and browser zoom. Ensure tables are usable
on mobile; use horizontal scrolling or a compact row/card view.

------------------------------------------------------------------------

## 15. Accessibility and Usability

-   Label every input clearly.
-   Use semantic HTML.
-   Keyboard-operable controls.
-   Visible focus indicators.
-   Sufficient contrast.
-   Error messages associated with inputs.
-   Screen-reader labels for charts and icons.
-   Do not rely on color alone.
-   Respect reduced-motion preferences.
-   Use sufficiently large tap targets.
-   Keep numeric input easy to edit on mobile.
-   Avoid forced formatting that prevents cursor movement or pasting.

------------------------------------------------------------------------

## 16. SEO and Content Strategy

### SEO foundation

-   Unique page title and description.
-   Canonical URLs.
-   Open Graph metadata.
-   Social share image.
-   Sitemap.
-   Robots file.
-   Fast page performance.
-   Accessible headings and semantic HTML.
-   Useful content, not keyword stuffing.

### Initial SEO title examples

-   `EMI Calculator Nepal | Calculate Monthly Loan Installments`
-   `Home Loan EMI Calculator Nepal`
-   `Car Loan EMI Calculator Nepal`
-   `Bike Loan EMI Calculator Nepal`

### Useful future guides

1.  What is EMI?
2.  How is EMI calculated?
3.  Reducing-balance interest explained
4.  Flat interest vs reducing-balance interest
5.  How loan tenure affects EMI
6.  How much home loan can you afford?
7.  How to compare two loan offers
8.  What is a down payment?
9.  How extra repayments reduce interest

Do not publish lender rates without reliable sourcing, dates, and update
procedures. Calculator pages should not imply a bank endorsement.

------------------------------------------------------------------------

## 17. Sharing and Export

### MVP

-   Copy calculation summary to clipboard.
-   Share using the Web Share API on supported devices.
-   Fallback to clipboard if Web Share API is unavailable.
-   Print-friendly results if straightforward.

Example share content:

``` text
EMI Nepal — Loan Estimate

Loan Amount: Rs. 50,00,000
Interest Rate: 8.50% per annum
Loan Tenure: 20 years

Monthly EMI: Rs. 43,391
Total Interest: Rs. 54,14,000
Total Repayment: Rs. 1,04,14,000

Estimate only. Actual bank terms may differ.
```

The share text must be generated from actual calculation values rather
than hardcoded example numbers.

### Phase 2

-   PDF report
-   Full amortization schedule export
-   Shareable calculation URL (encode scenario carefully; do not put
    sensitive information in the URL)

------------------------------------------------------------------------

## 18. Monetization Strategy

### Stage 1: Free and simple

-   No ads at launch.
-   Focus on reliability, trust, and usage.
-   Collect only aggregate analytics if needed and disclosed.

### Stage 2: Advertising

If ads are introduced:

-   Avoid blocking calculator interaction.
-   Avoid deceptive placements.
-   Do not make the result look like an advertisement.
-   Consider placing ads below results or within educational content.
-   Respect consent and applicable platform/privacy requirements.

### Stage 3: Loan referral opportunities

Potential future options:

-   Financial institution referrals
-   Loan inquiry leads
-   Partner listings
-   Sponsored educational content
-   Premium comparison reports

Any referral relationship or sponsored listing should be clearly
disclosed. Do not present sponsored products as neutral recommendations.

------------------------------------------------------------------------

## 19. Deployment and Release Process

### Hosting

Recommended: Vercel for the first deployment.

Alternative: Netlify, Cloudflare Pages, or another static hosting
provider.

### Release workflow

1.  Create Git repository.
2.  Commit working MVP.
3.  Push to GitHub.
4.  Connect repository to hosting.
5.  Configure build command and output directory.
6.  Deploy preview for testing.
7.  Test production URL on mobile and desktop.
8.  Configure custom domain.
9.  Confirm HTTPS.
10. Add analytics only if wanted and privacy disclosures are ready.
11. Monitor issues and performance.
12. Release updates through Git commits and deployment previews.

### Typical Vite production build

-   Build command: `npm run build`
-   Output directory: `dist`

Use a preview deployment before production changes. Keep secrets out of
source code; the calculator should not need secrets in the MVP.

------------------------------------------------------------------------

## 20. Development Roadmap

### Milestone 1 --- Project foundation

-   Install Node.js LTS.
-   Install VS Code.
-   Create React + TypeScript + Vite project.
-   Set up Git.
-   Install Tailwind and UI basics.
-   Establish color, spacing, and typography tokens.
-   Confirm the app runs locally.

**Deliverable:** Empty app shell with header, footer, responsive page,
and working dev server.

### Milestone 2 --- Calculation core

-   Define loan input types.
-   Implement validation.
-   Implement EMI formula.
-   Implement zero-rate logic.
-   Implement totals.
-   Generate amortization schedule.
-   Implement NPR formatting.
-   Write unit tests.
-   Verify known sample calculations.

**Deliverable:** Reliable calculation module with tests, independent of
UI.

### Milestone 3 --- Calculator form

-   Loan-category selector.
-   Loan amount field.
-   Annual rate field.
-   Tenure input and unit selector.
-   Validation messages.
-   Calculate and reset actions.
-   Mobile-friendly form.

**Deliverable:** Functional input form.

### Milestone 4 --- Results

-   EMI highlight.
-   Summary cards.
-   Principal/interest chart.
-   Recalculate/edit behavior.
-   Copy/share.
-   Responsive results layout.

**Deliverable:** Complete calculator flow.

### Milestone 5 --- Schedule

-   Amortization table.
-   Month-by-month breakdown.
-   Responsive table behavior.
-   Schedule expand/collapse.
-   Final installment and balance reconciliation.

**Deliverable:** Full loan schedule.

### Milestone 6 --- Supporting pages and polish

-   About.
-   Privacy.
-   Disclaimer.
-   Contact or feedback.
-   SEO metadata.
-   Icon and branding.
-   Accessibility checks.
-   Performance checks.

**Deliverable:** Launch-ready MVP.

### Milestone 7 --- Deploy and launch

-   GitHub repository.
-   Vercel deployment.
-   Domain configuration.
-   Production testing.
-   Mobile testing.
-   Publish.
-   Gather feedback.

**Deliverable:** Public web app.

### Milestone 8 --- PWA and Phase 2

-   Manifest.
-   App icons.
-   Service worker.
-   Offline shell.
-   Installability.
-   Saved scenarios.
-   Loan comparison.
-   PDF export.
-   Nepali localization.

------------------------------------------------------------------------

## 21. Suggested Work Breakdown and Order

Use this order when vibe-coding. Ask AI to complete one milestone at a
time, not the entire project in one prompt.

  -----------------------------------------------------------------------
  Step                    Task                    Completion check
  ----------------------- ----------------------- -----------------------
  1                       Setup React +           App starts and builds
                          TypeScript + Vite       

  2                       Configure Tailwind and  Theme tokens and
                          UI theme                responsive shell work

  3                       Create project          Files are organized
                          structure               

  4                       Write loan types and    Inputs validated
                          validation              

  5                       Write EMI calculation   Formula tests pass
                          module                  

  6                       Write amortization      Schedule reconciles
                          module                  

  7                       Write NPR formatter     Nepali grouping is
                                                  correct

  8                       Build calculator form   Inputs and errors work

  9                       Build result cards      Correct outputs shown

  10                      Build chart             Principal and interest
                                                  chart works

  11                      Build schedule          Responsive table works

  12                      Add copy/share          Works with fallbacks

  13                      Add static pages        About/legal pages exist

  14                      QA                      Desktop and mobile
                                                  checked

  15                      Deploy                  Public URL works

  16                      PWA                     Install/offline
                                                  capability tested

  17                      Phase 2 features        Comparison, saves, PDF
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 22. Master AI Coding Prompt

Use this as the project-level prompt in your AI coding assistant. Keep
it in your project documentation or AI project instructions.

``` text
Act as a senior frontend engineer and product designer.

PROJECT:
EMI Nepal — a responsive web application that calculates loan EMIs for Nepali customers.

GOAL:
Build a simple, trustworthy, mobile-first loan calculator website. Users enter principal, annual interest rate, and loan duration and see monthly EMI, total interest, total repayment, and amortization schedule.

TECH STACK:
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui where appropriate
- Lucide React
- Recharts for charts
- React Hook Form
- Zod
- React Router
- Vitest
- React Testing Library

DESIGN:
- Modern fintech design
- Light theme initially
- White background, navy primary, green accent
- Clean typography
- Rounded cards
- Minimal, accessible, responsive
- Mobile-first
- No unnecessary animation
- No login or signup
- No backend in MVP

NEPAL REQUIREMENTS:
- Currency: Nepalese Rupee (NPR)
- Display Rs.
- Nepali comma grouping (e.g., 50,00,000)
- Support lakh and crore labels
- Loan categories: Home, Car, Bike, Personal, Business, Education, EV, Other
- English UI initially; structure code for Nepali localization later

MVP FEATURES:
1. Loan amount, annual interest, and tenure inputs.
2. Years/months tenure selection.
3. Validation.
4. Standard fixed-rate reducing-balance EMI.
5. Zero-interest case.
6. Monthly EMI, total interest, total repayment.
7. Principal vs interest chart.
8. Amortization schedule.
9. Copy/share results.
10. Reset and edit.
11. About, Privacy, Disclaimer pages.
12. Responsive desktop/tablet/mobile design.

CALCULATION RULES:
EMI = P * r * (1+r)^n / ((1+r)^n - 1)
where monthly r = annual percentage rate / 12 / 100 and n = number of months.

For zero interest:
EMI = P / n.

Keep calculation logic separate from UI components. Do not use formatted currency strings for calculations. Keep full precision internally and apply a consistent rounding strategy for display and schedule. Adjust final installment if required so the loan balance reconciles to zero.

DISCLAIMER:
The calculator estimates a fixed annual rate with monthly reducing-balance repayments. Actual lender terms, fees, insurance, interest conventions, rounding, and payment amounts may differ.

PRIVACY:
No backend, login, or collection of personal data in MVP. Calculations happen locally in the browser. Saved scenarios should be opt-in.

DEVELOPMENT RULES:
- Work incrementally.
- Do not implement the entire project in one step.
- Before modifying existing files, inspect the project.
- Keep reusable components and clear file organization.
- Do not add unnecessary packages.
- Do not introduce backend or authentication.
- Avoid hardcoded results.
- Write unit tests for financial calculations.
- Ensure the app compiles and tests pass after each milestone.
- Do not modify unrelated files.
- Explain files changed, commands to run, and how to test.

START:
Begin with Milestone 1 only: inspect the environment, create the React + TypeScript + Vite project, configure basic styling, and create a simple responsive app shell. Do not build the calculator yet.
```

------------------------------------------------------------------------

## 23. Launch Checklist

### Product

-   [ ] EMI calculation works
-   [ ] Zero-interest case works
-   [ ] Validation works
-   [ ] Results are correct
-   [ ] Total interest is correct
-   [ ] Total repayment is correct
-   [ ] Schedule reconciles
-   [ ] NPR formatting correct
-   [ ] Reset works
-   [ ] Share/copy works

### UI

-   [ ] Mobile layout tested
-   [ ] Tablet layout tested
-   [ ] Desktop layout tested
-   [ ] Inputs easy to use
-   [ ] Results easy to read
-   [ ] Chart accessible
-   [ ] Schedule usable on mobile
-   [ ] Keyboard navigation
-   [ ] Accessible contrast
-   [ ] Error messages clear

### Technical

-   [ ] Unit tests pass
-   [ ] Production build succeeds
-   [ ] No console errors
-   [ ] Dependencies reviewed
-   [ ] Git repository created
-   [ ] Preview deployment tested
-   [ ] Production deployment tested

### Legal and privacy

-   [ ] Privacy policy published
-   [ ] Disclaimer published
-   [ ] Contact method provided
-   [ ] Analytics disclosed, if used
-   [ ] Referral disclosures added, if applicable

### Launch

-   [ ] Domain configured
-   [ ] HTTPS works
-   [ ] SEO title and description
-   [ ] Favicon
-   [ ] Social sharing metadata
-   [ ] Sitemap and robots file
-   [ ] Mobile browser QA

------------------------------------------------------------------------

## 24. Final Recommendation

Build **EMI Nepal as a React + TypeScript + Vite web app**, with
Tailwind CSS for styling and a pure TypeScript calculation engine.

Keep Version 1 intentionally small:

> Enter loan amount → Enter annual interest rate → Enter tenure →
> Calculate → View EMI, total interest, total repayment, chart, and
> monthly schedule.

Do not add backend, authentication, bank-rate APIs, advertisements, or
complicated features until the calculator is accurate, easy to use, and
has real users.

The best next step is to initialize the project and build the responsive
app shell, then develop the calculation engine with tests before
connecting it to the user interface.
