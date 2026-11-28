import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AmortizationRow, EMIResult } from '../../../services/emi';
import { summarizeByYear } from '../../../services/emi';
import { formatCompactNPR, formatNPR } from '../../../utils/currency';
import { useI18n } from '../../../i18n/context';

const PRINCIPAL = 'var(--color-series-principal)';
const INTEREST = 'var(--color-series-interest)';

interface Props {
  result: EMIResult;
  schedule: AmortizationRow[];
}

/** Part-to-whole bar (principal vs interest) + yearly stacked breakdown. */
export function PrincipalInterestChart({ result, schedule }: Props) {
  const { t } = useI18n();
  const years = useMemo(() => summarizeByYear(schedule), [schedule]);
  const principalPct = result.totalPayment > 0 ? (result.principal / result.totalPayment) * 100 : 100;
  const interestPct = 100 - principalPct;

  return (
    <section aria-labelledby="chart-title" className="card p-5 md:p-6">
      <h2 id="chart-title" className="text-lg font-semibold text-primary">
        {t.chart.title}
      </h2>
      <p className="mt-1 text-sm text-muted">{t.chart.shareOf(formatNPR(result.totalPayment))}</p>

      {/* Part-to-whole bar with direct labels (identity is never color-only). */}
      <div
        className="mt-4 flex h-4 w-full gap-0.5 overflow-hidden rounded-full"
        role="img"
        aria-label={t.chart.barAria(principalPct.toFixed(1), interestPct.toFixed(1))}
      >
        <div style={{ width: `${principalPct}%`, background: PRINCIPAL }} className="rounded-l-full" />
        {interestPct > 0 && <div style={{ width: `${interestPct}%`, background: INTEREST }} className="rounded-r-full" />}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-start gap-2">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-sm" style={{ background: PRINCIPAL }} aria-hidden="true" />
          <div>
            <dt className="text-muted">
              {t.chart.principal} · {principalPct.toFixed(1)}%
            </dt>
            <dd className="font-semibold tabular-nums">{formatNPR(result.principal)}</dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-sm" style={{ background: INTEREST }} aria-hidden="true" />
          <div>
            <dt className="text-muted">
              {t.chart.interest} · {interestPct.toFixed(1)}%
            </dt>
            <dd className="font-semibold tabular-nums">{formatNPR(result.totalInterest)}</dd>
          </div>
        </div>
      </dl>

      {years.length > 1 && (
        <>
          <h3 className="mt-8 text-sm font-semibold text-text">{t.chart.yearly}</h3>
          <p className="text-sm text-muted">{t.chart.yearlyDesc}</p>
          <div className="mt-3 h-64 w-full" role="img" aria-label={t.chart.yearlyAria}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={years} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="18%">
                <CartesianGrid vertical={false} stroke="var(--color-border)" />
                <XAxis
                  dataKey="year"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--color-muted)"
                  tickFormatter={(y: number) => t.chart.yearTick(y)}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--color-muted)"
                  width={64}
                  tickFormatter={(v: number) => formatCompactNPR(v, { symbol: false, words: t.compact })}
                />
                <Tooltip
                  cursor={{ fill: 'var(--color-primary-soft)' }}
                  formatter={(v, name) => [formatNPR(Number(v)), name]}
                  labelFormatter={(y) => t.chart.yearLabel(Number(y))}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-surface)',
                    color: 'var(--color-text)',
                    fontSize: 13,
                  }}
                  labelStyle={{ color: 'var(--color-text)' }}
                />
                <Legend iconType="square" wrapperStyle={{ fontSize: 13, color: 'var(--color-text)' }} />
                <Bar dataKey="principalPaid" name={t.chart.principal} stackId="a" fill={PRINCIPAL} stroke="var(--color-surface)" strokeWidth={1} />
                <Bar dataKey="interestPaid" name={t.chart.interest} stackId="a" fill={INTEREST} stroke="var(--color-surface)" strokeWidth={1} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
