import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AmortizationRow, EMIResult } from '../../../services/emi';
import { summarizeByYear } from '../../../services/emi';
import { formatCompactNPR, formatNPR } from '../../../utils/currency';

const PRINCIPAL = 'var(--color-series-principal)';
const INTEREST = 'var(--color-series-interest)';

interface Props {
  result: EMIResult;
  schedule: AmortizationRow[];
}

/** Part-to-whole bar (principal vs interest) + yearly stacked breakdown. */
export function PrincipalInterestChart({ result, schedule }: Props) {
  const years = useMemo(() => summarizeByYear(schedule), [schedule]);
  const principalPct = result.totalPayment > 0 ? (result.principal / result.totalPayment) * 100 : 100;
  const interestPct = 100 - principalPct;

  return (
    <section aria-labelledby="chart-title" className="card p-5 md:p-6">
      <h2 id="chart-title" className="text-lg font-semibold text-primary">
        Principal vs interest
      </h2>
      <p className="mt-1 text-sm text-muted">Share of your total repayment of {formatNPR(result.totalPayment)}.</p>

      {/* Part-to-whole bar with direct labels (identity is never color-only). */}
      <div
        className="mt-4 flex h-4 w-full gap-0.5 overflow-hidden rounded-full"
        role="img"
        aria-label={`Principal ${principalPct.toFixed(1)}%, interest ${interestPct.toFixed(1)}% of total repayment`}
      >
        <div style={{ width: `${principalPct}%`, background: PRINCIPAL }} className="rounded-l-full" />
        {interestPct > 0 && <div style={{ width: `${interestPct}%`, background: INTEREST }} className="rounded-r-full" />}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-start gap-2">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-sm" style={{ background: PRINCIPAL }} aria-hidden="true" />
          <div>
            <dt className="text-muted">Principal · {principalPct.toFixed(1)}%</dt>
            <dd className="font-semibold tabular-nums">{formatNPR(result.principal)}</dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-sm" style={{ background: INTEREST }} aria-hidden="true" />
          <div>
            <dt className="text-muted">Interest · {interestPct.toFixed(1)}%</dt>
            <dd className="font-semibold tabular-nums">{formatNPR(result.totalInterest)}</dd>
          </div>
        </div>
      </dl>

      {years.length > 1 && (
        <>
          <h3 className="mt-8 text-sm font-semibold text-text">Yearly breakdown</h3>
          <p className="text-sm text-muted">Principal and interest paid in each loan year. Full detail is in the schedule below.</p>
          <div className="mt-3 h-64 w-full" role="img" aria-label="Stacked bar chart of principal and interest paid per loan year">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={years} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="18%">
                <CartesianGrid vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="year" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted)" tickFormatter={(y) => `Y${y}`} interval="preserveStartEnd" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted)" width={64} tickFormatter={(v: number) => formatCompactNPR(v, { symbol: false })} />
                <Tooltip
                  cursor={{ fill: 'var(--color-primary-soft)' }}
                  formatter={(v, name) => [formatNPR(Number(v)), name]}
                  labelFormatter={(y) => `Year ${y}`}
                  contentStyle={{ borderRadius: 8, border: '1px solid var(--color-border)', fontSize: 13 }}
                />
                <Legend iconType="square" wrapperStyle={{ fontSize: 13 }} />
                <Bar dataKey="principalPaid" name="Principal" stackId="a" fill={PRINCIPAL} stroke="var(--color-surface)" strokeWidth={1} />
                <Bar dataKey="interestPaid" name="Interest" stackId="a" fill={INTEREST} stroke="var(--color-surface)" strokeWidth={1} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
