import { lazy, Suspense, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Info } from 'lucide-react';
import { usePageMeta } from '../components/usePageMeta';
import { CalculatorForm } from '../features/calculator/components/CalculatorForm';
import { EMIResultCard } from '../features/calculator/components/EMIResultCard';
import { AmortizationTable } from '../features/calculator/components/AmortizationTable';
import { DEFAULT_VALUES, useCalculator } from '../features/calculator/useCalculator';
import { TvcSection } from '../features/promo/TvcSection';
import { formatNumberNepali } from '../utils/currency';
import { useI18n } from '../i18n/context';

// Recharts is large; load the chart only once there is a result to show.
const PrincipalInterestChart = lazy(() =>
  import('../features/calculator/components/PrincipalInterestChart').then((m) => ({ default: m.PrincipalInterestChart })),
);

export function CalculatorPage() {
  const { t } = useI18n();
  usePageMeta(t.calc.metaTitle, t.calc.metaDesc);

  // ?amount=… pre-fills the principal (used by the Land price → EMI converter).
  const [params] = useSearchParams();
  const presetAmount = Number(params.get('amount'));
  const calc = useCalculator(
    Number.isFinite(presetAmount) && presetAmount > 0
      ? { ...DEFAULT_VALUES, amount: formatNumberNepali(presetAmount) }
      : DEFAULT_VALUES,
  );
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleSubmit = () => {
    if (calc.calculate()) {
      // On mobile, bring results into view after calculating.
      requestAnimationFrame(() => {
        if (window.matchMedia?.('(max-width: 1023px)').matches) {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  };

  return (
    <>
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">{t.calc.title}</h1>
        <p className="mt-1 text-muted">{t.common.tagline}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <CalculatorForm
            values={calc.values}
            errors={calc.errors}
            input={calc.input}
            hasResult={!!calc.calculation}
            onChange={calc.update}
            onLoanTypeChange={calc.selectLoanType}
            onSubmit={handleSubmit}
            onReset={calc.reset}
          />
        </div>

        <div ref={resultsRef} className="scroll-mt-20 space-y-6">
          {calc.calculation ? (
            <>
              <EMIResultCard
                result={calc.calculation.result}
                loanType={calc.calculation.input.loanType}
                isStale={calc.isStale}
              />
              <Suspense fallback={<div className="card h-48 animate-pulse" aria-label={t.calc.loadingChart} />}>
                <PrincipalInterestChart result={calc.calculation.result} schedule={calc.calculation.schedule} />
              </Suspense>
              <AmortizationTable schedule={calc.calculation.schedule} />
            </>
          ) : (
            <div className="card flex min-h-64 flex-col items-center justify-center p-8 text-center">
              <p className="text-lg font-semibold text-primary">{t.calc.emptyTitle}</p>
              <p className="mt-1 max-w-sm text-sm text-muted">{t.calc.emptyBody}</p>
            </div>
          )}

          <aside className="flex gap-3 rounded-xl border border-border bg-surface p-4 text-sm text-muted">
            <Info size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <p>
              {t.calc.note}{' '}
              <Link to="/disclaimer" className="font-medium text-primary underline">
                {t.calc.readDisclaimer}
              </Link>
              .
            </p>
          </aside>
        </div>
      </div>

      <TvcSection />
    </>
  );
}
