import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../components/usePageMeta';

function PageShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="card prose-page mx-auto max-w-3xl p-6 md:p-10">
      <h1 className="mb-4 text-2xl font-bold tracking-tight text-primary md:text-3xl">{title}</h1>
      {children}
    </article>
  );
}

export const DISCLAIMER_TEXT =
  "This calculator provides an estimate based on the loan amount, annual interest rate, and repayment period entered. It assumes a fixed annual interest rate and monthly reducing-balance repayments. Actual installment amounts, fees, insurance, rounding, and repayment terms may differ according to your lender's rules and loan agreement. This tool is for informational purposes and is not a loan offer or financial advice.";

export function AboutPage() {
  usePageMeta('About | EMI Nepal', 'About EMI Nepal, a free and private loan EMI calculator for Nepali borrowers.');
  return (
    <PageShell title="About EMI Nepal">
      <p>
        EMI Nepal is a free, simple loan calculator for people in Nepal. It helps you estimate your monthly installment
        (EMI), total interest and total repayment — and see exactly how each payment is split between principal and
        interest over the life of the loan.
      </p>
      <h2>Who it's for</h2>
      <ul>
        <li>Home and apartment buyers</li>
        <li>Car, motorcycle and EV buyers</li>
        <li>Personal, business and education borrowers</li>
        <li>Anyone comparing loan offers or learning how loans work</li>
      </ul>
      <h2>How the EMI is calculated</h2>
      <p>We use the standard reducing-balance formula for a fixed annual rate with monthly payments:</p>
      <p className="rounded-lg bg-bg p-4 font-mono text-sm">EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)</p>
      <p>
        where <strong>P</strong> is the loan amount, <strong>r</strong> is the monthly rate (annual rate ÷ 12 ÷ 100) and{' '}
        <strong>n</strong> is the number of monthly installments. At 0% interest, EMI = P ÷ n.
      </p>
      <p>
        Amounts are rounded to the paisa. Each month's interest is rounded to the paisa and the final installment is
        adjusted so the balance ends at exactly zero, which is why totals reconcile with the schedule.
      </p>
      <h2>Privacy first</h2>
      <p>
        No sign-up, no personal details. All calculations run in your browser and your inputs are never sent to a server.
        See our <Link to="/privacy">privacy policy</Link>.
      </p>
      <h2>Not affiliated with any bank</h2>
      <p>
        EMI Nepal is independent and does not represent any bank or financial institution. Read the{' '}
        <Link to="/disclaimer">disclaimer</Link>.
      </p>
    </PageShell>
  );
}

export function PrivacyPage() {
  usePageMeta('Privacy Policy | EMI Nepal', 'EMI Nepal privacy policy: calculations happen in your browser and no personal data is collected.');
  return (
    <PageShell title="Privacy policy">
      <p className="text-sm text-muted">Last updated: 28 November 2026</p>
      <h2>Summary</h2>
      <ul>
        <li>No account or login is required.</li>
        <li>We do not ask for your name, phone number, bank account or identity documents.</li>
        <li>All loan calculations happen locally in your browser.</li>
        <li>Your loan amounts, rates and terms are not sent to any server.</li>
      </ul>
      <h2>Data stored on your device</h2>
      <p>
        This version of EMI Nepal does not save your calculations. If we add features such as saved scenarios or
        language preference in future, they will be stored only in your browser's local storage, only when you choose
        to use them, and you can delete them at any time by clearing your browser data.
      </p>
      <h2>Sharing and copying</h2>
      <p>
        When you use Copy or Share, the summary text is placed on your clipboard or handed to your device's share menu.
        Where it goes after that is up to you.
      </p>
      <h2>Analytics</h2>
      <p>
        We currently do not use analytics or advertising trackers. If we add aggregate, privacy-respecting analytics in
        future, this page will be updated before it is enabled.
      </p>
      <h2>Hosting</h2>
      <p>
        Our hosting provider may keep standard server logs (such as IP address and browser type) for security and
        reliability. These logs do not contain your loan inputs.
      </p>
      <h2>Contact</h2>
      <p>
        Questions? See the <Link to="/contact">contact page</Link>.
      </p>
    </PageShell>
  );
}

export function DisclaimerPage() {
  usePageMeta('Disclaimer | EMI Nepal', 'Financial and calculation disclaimer for the EMI Nepal loan calculator.');
  return (
    <PageShell title="Disclaimer">
      <p className="rounded-lg border border-border bg-bg p-4">{DISCLAIMER_TEXT}</p>
      <h2>What the calculator assumes</h2>
      <ul>
        <li>A fixed annual interest rate for the full term.</li>
        <li>Equal monthly installments on a reducing-balance basis.</li>
        <li>Interest calculated monthly as annual rate ÷ 12.</li>
        <li>No processing fees, service charges, insurance, prepayment or late-payment penalties.</li>
      </ul>
      <h2>Why your bank's figure may differ</h2>
      <ul>
        <li>Many loans in Nepal use floating rates (base rate plus a premium) that change over time.</li>
        <li>Lenders may calculate interest daily, use a different day-count convention, or round differently.</li>
        <li>Fees, insurance premiums and other charges may be added to your installment.</li>
        <li>Some lenders use flat-rate interest, which costs more than the reducing-balance method shown here.</li>
      </ul>
      <h2>No rates or endorsements</h2>
      <p>
        EMI Nepal does not publish lender interest rates and is not affiliated with or endorsed by any bank or financial
        institution. Always confirm terms with your lender and read your loan agreement before borrowing.
      </p>
    </PageShell>
  );
}

export function ContactPage() {
  usePageMeta('Contact | EMI Nepal', 'Send feedback or report an issue with EMI Nepal.');
  return (
    <PageShell title="Contact & feedback">
      <p>
        Found a bug, a calculation that looks wrong, or have an idea for a feature? We'd love to hear from you.
      </p>
      <h2>Email</h2>
      <p>
        {/* TODO: replace with your project's public contact address before launch. */}
        <a href="mailto:hello@example.com">hello@example.com</a>
      </p>
      <h2>When reporting a calculation issue</h2>
      <p>Please include the loan amount, annual interest rate, tenure, and the figure you expected (for example, from your bank's statement). Do not send account numbers or personal documents.</p>
    </PageShell>
  );
}

export function NotFoundPage() {
  usePageMeta('Page not found | EMI Nepal');
  return (
    <PageShell title="Page not found">
      <p>That page doesn't exist.</p>
      <p>
        <Link to="/">Go to the EMI calculator</Link>
      </p>
    </PageShell>
  );
}
