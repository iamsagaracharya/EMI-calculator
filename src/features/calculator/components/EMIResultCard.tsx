import { useState } from 'react';
import { Check, Copy, Printer, Share2 } from 'lucide-react';
import type { EMIResult, LoanType } from '../../../services/emi';
import { formatCompactNPR, formatNPR } from '../../../utils/currency';
import { formatTenure } from '../../../utils/tenure';
import { buildShareText, copyToClipboard, shareText } from '../../../utils/share';
import { LOAN_TYPE_LABELS } from '../loanTypes';

interface Props {
  result: EMIResult;
  loanType?: LoanType;
  isStale: boolean;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums text-text">{value}</dd>
      {sub && <dd className="text-xs text-muted">{sub}</dd>}
    </div>
  );
}

export function EMIResultCard({ result, loanType, isStale }: Props) {
  const [status, setStatus] = useState<string>('');

  const flash = (msg: string) => {
    setStatus(msg);
    window.setTimeout(() => setStatus(''), 2500);
  };

  const text = buildShareText(result, loanType);
  const onCopy = async () => flash((await copyToClipboard(text)) ? 'Summary copied' : 'Copy failed');
  const onShare = async () => {
    const outcome = await shareText(text);
    if (outcome === 'copied') flash('Share not supported — summary copied');
    else if (outcome === 'failed') flash('Could not share');
    else if (outcome === 'shared') flash('Shared');
  };

  const roundingNote = Math.abs(result.finalPayment - result.monthlyEMI) >= 0.01;

  return (
    <section aria-labelledby="result-title" className={`card overflow-hidden ${isStale ? 'opacity-60' : ''}`}>
      <div className="bg-primary px-5 py-6 text-white md:px-6">
        <h2 id="result-title" className="text-sm font-medium text-white/80">
          Monthly EMI{loanType ? ` · ${LOAN_TYPE_LABELS[loanType]}` : ''}
        </h2>
        <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums md:text-5xl" aria-live="polite">
          {formatNPR(result.monthlyEMI, { decimals: 2 })}
        </p>
        <p className="mt-2 text-sm text-white/80">
          {result.annualInterestRate}% per year · {formatTenure(result.termMonths)} ({result.termMonths} installments)
        </p>
      </div>

      {isStale && (
        <p role="status" className="border-b border-border bg-primary-soft px-5 py-2 text-sm font-medium text-primary">
          Inputs changed — press Recalculate to update.
        </p>
      )}

      <div className="p-5 md:p-6">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat label="Principal" value={formatNPR(result.principal)} sub={formatCompactNPR(result.principal)} />
          <Stat label="Total interest" value={formatNPR(result.totalInterest)} sub={formatCompactNPR(result.totalInterest)} />
          <Stat label="Total repayment" value={formatNPR(result.totalPayment)} sub={formatCompactNPR(result.totalPayment)} />
        </dl>

        {roundingNote && (
          <p className="mt-3 text-xs text-muted">
            Final installment: {formatNPR(result.finalPayment, { decimals: 2 })} (adjusted for paisa rounding so the
            balance ends at exactly zero).
          </p>
        )}

        <div className="no-print mt-5 flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={onCopy}>
            <Copy size={16} aria-hidden="true" /> Copy summary
          </button>
          <button type="button" className="btn-secondary" onClick={onShare}>
            <Share2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" /> Print
          </button>
        </div>
        <p role="status" aria-live="polite" className="mt-2 flex min-h-5 items-center gap-1 text-sm text-accent-strong">
          {status && <Check size={14} aria-hidden="true" />}
          {status}
        </p>
      </div>
    </section>
  );
}
