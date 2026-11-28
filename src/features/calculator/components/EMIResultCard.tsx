import { useState } from 'react';
import { Check, Copy, Printer, Share2 } from 'lucide-react';
import type { EMIResult, LoanType } from '../../../services/emi';
import { formatCompactNPR, formatNPR } from '../../../utils/currency';
import { buildShareText, copyToClipboard, shareText } from '../../../utils/share';
import { useI18n } from '../../../i18n/context';

interface Props {
  result: EMIResult;
  loanType?: LoanType;
  isStale: boolean;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <dt className="text-xs font-medium tracking-wide text-muted uppercase">{label}</dt>
      <dd className="mt-1 text-lg font-semibold text-text tabular-nums">{value}</dd>
      {sub && <dd className="text-xs text-muted">{sub}</dd>}
    </div>
  );
}

export function EMIResultCard({ result, loanType, isStale }: Props) {
  const { t } = useI18n();
  const [status, setStatus] = useState<string>('');
  const compact = (v: number) => formatCompactNPR(v, { words: t.compact });

  const flash = (msg: string) => {
    setStatus(msg);
    window.setTimeout(() => setStatus(''), 2500);
  };

  const text = buildShareText(result, loanType);
  const onCopy = async () => flash((await copyToClipboard(text)) ? t.result.copied : t.result.copyFailed);
  const onShare = async () => {
    const outcome = await shareText(text);
    if (outcome === 'copied') flash(t.result.shareFallback);
    else if (outcome === 'failed') flash(t.result.shareFailed);
    else if (outcome === 'shared') flash(t.result.shared);
  };

  const roundingNote = Math.abs(result.finalPayment - result.monthlyEMI) >= 0.01;
  const years = Math.floor(result.termMonths / 12);
  const months = result.termMonths % 12;

  return (
    <section aria-labelledby="result-title" className={`card overflow-hidden ${isStale ? 'opacity-60' : ''}`}>
      <div className="bg-primary px-5 py-6 text-white md:px-6">
        <h2 id="result-title" className="text-sm font-medium text-white/80">
          {t.result.monthlyEmi}
          {loanType ? ` · ${t.loanTypes[loanType]}` : ''}
        </h2>
        <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums md:text-5xl" aria-live="polite">
          {formatNPR(result.monthlyEMI, { decimals: 2 })}
        </p>
        <p className="mt-2 text-sm text-white/80">
          {t.result.perYear(result.annualInterestRate)} · {t.tenure(years, months)} {t.result.installmentsParen(result.termMonths)}
        </p>
      </div>

      {isStale && (
        <p role="status" className="border-b border-border bg-primary-soft px-5 py-2 text-sm font-medium text-primary">
          {t.result.stale}
        </p>
      )}

      <div className="p-5 md:p-6">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat label={t.result.principal} value={formatNPR(result.principal)} sub={compact(result.principal)} />
          <Stat label={t.result.totalInterest} value={formatNPR(result.totalInterest)} sub={compact(result.totalInterest)} />
          <Stat label={t.result.totalRepayment} value={formatNPR(result.totalPayment)} sub={compact(result.totalPayment)} />
        </dl>

        {roundingNote && (
          <p className="mt-3 text-xs text-muted">{t.result.finalInstallment(formatNPR(result.finalPayment, { decimals: 2 }))}</p>
        )}

        <div className="no-print mt-5 flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={onCopy}>
            <Copy size={16} aria-hidden="true" /> {t.result.copy}
          </button>
          <button type="button" className="btn-secondary" onClick={onShare}>
            <Share2 size={16} aria-hidden="true" /> {t.result.share}
          </button>
          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" /> {t.result.print}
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
