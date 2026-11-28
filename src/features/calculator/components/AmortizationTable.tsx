import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { AmortizationRow } from '../../../services/emi';
import { summarizeByYear } from '../../../services/emi';
import { formatNPR } from '../../../utils/currency';

type View = 'monthly' | 'yearly';

const money = (v: number) => formatNPR(v, { decimals: 2, symbol: false });

export function AmortizationTable({ schedule }: { schedule: AmortizationRow[] }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>('monthly');
  const years = useMemo(() => summarizeByYear(schedule), [schedule]);

  return (
    <section aria-labelledby="schedule-title" className="card">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 p-5 text-left md:p-6"
        aria-expanded={open}
        aria-controls="schedule-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <span>
          <span id="schedule-title" className="block text-lg font-semibold text-primary">
            Amortization schedule
          </span>
          <span className="text-sm text-muted">
            {schedule.length} monthly installments · {open ? 'Hide' : 'View'} schedule
          </span>
        </span>
        <ChevronDown className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div id="schedule-panel" className="border-t border-border px-5 pb-5 md:px-6 md:pb-6">
          <div role="radiogroup" aria-label="Schedule view" className="my-4 inline-flex rounded-lg border border-border p-1">
            {(['monthly', 'yearly'] as View[]).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={view === v}
                onClick={() => setView(v)}
                className={`min-h-9 rounded-md px-4 text-sm font-medium capitalize ${view === v ? 'bg-primary text-white' : 'text-muted'}`}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="max-h-[32rem] overflow-auto rounded-lg border border-border" tabIndex={0} aria-label="Schedule table, scrollable">
            <table className="w-full min-w-[36rem] border-collapse text-right text-sm tabular-nums">
              <caption className="sr-only">
                {view === 'monthly' ? 'Monthly' : 'Yearly'} repayment schedule in Nepalese rupees
              </caption>
              <thead className="sticky top-0 bg-bg text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-3 py-2.5 text-left">{view === 'monthly' ? 'Month' : 'Year'}</th>
                  {view === 'monthly' && <th scope="col" className="px-3 py-2.5">EMI</th>}
                  <th scope="col" className="px-3 py-2.5">Principal</th>
                  <th scope="col" className="px-3 py-2.5">Interest</th>
                  <th scope="col" className="px-3 py-2.5">Balance</th>
                </tr>
              </thead>
              <tbody>
                {view === 'monthly'
                  ? schedule.map((r) => (
                      <tr key={r.month} className="border-t border-border even:bg-bg/50">
                        <th scope="row" className="px-3 py-2 text-left font-medium">{r.month}</th>
                        <td className="px-3 py-2">{money(r.payment)}</td>
                        <td className="px-3 py-2">{money(r.principalPaid)}</td>
                        <td className="px-3 py-2">{money(r.interestPaid)}</td>
                        <td className="px-3 py-2">{money(r.remainingBalance)}</td>
                      </tr>
                    ))
                  : years.map((y) => (
                      <tr key={y.year} className="border-t border-border even:bg-bg/50">
                        <th scope="row" className="px-3 py-2 text-left font-medium">{y.year}</th>
                        <td className="px-3 py-2">{money(y.principalPaid)}</td>
                        <td className="px-3 py-2">{money(y.interestPaid)}</td>
                        <td className="px-3 py-2">{money(y.remainingBalance)}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted">Amounts in Rs. Interest is rounded to the paisa each month; the last installment absorbs rounding.</p>
        </div>
      )}
    </section>
  );
}
