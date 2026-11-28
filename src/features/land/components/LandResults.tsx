import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  LAND_UNITS,
  UNIT_LABELS,
  UNIT_NEPALI,
  buildLandShareText,
  formatArea,
  type LandConversion,
  type LandUnit,
} from '../../../services/land/landConverter';
import { copyToClipboard } from '../../../utils/share';

function SummaryCard({ title, value, sub }: { title: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <dt className="text-xs font-medium tracking-wide text-muted uppercase">{title}</dt>
      <dd className="mt-1 text-xl font-bold break-words text-primary tabular-nums">{value}</dd>
      <dd className="text-xs text-muted">{sub}</dd>
    </div>
  );
}

/** Live output: compound breakdowns, sq. ft./m², 3×3 all-units grid, copy button. */
export function LandResults({ conversion, highlight = [] }: { conversion: LandConversion; highlight?: LandUnit[] }) {
  const [status, setStatus] = useState('');
  const { hilly, terai, allUnits } = conversion;

  const onCopy = async () => {
    const ok = await copyToClipboard(buildLandShareText(conversion));
    setStatus(ok ? 'All conversions copied' : 'Copy failed');
    window.setTimeout(() => setStatus(''), 2500);
  };

  return (
    <section aria-labelledby="land-results-title" className="card p-5 md:p-6" aria-live="polite">
      <h2 id="land-results-title" className="text-lg font-semibold text-primary">
        Results
      </h2>

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SummaryCard
          title="Ropani-Aana-Paisa-Daam"
          value={hilly.formatted}
          sub={`${hilly.ropani} Ropani, ${hilly.aana} Aana, ${hilly.paisa} Paisa, ${formatArea(hilly.daam, 2)} Daam`}
        />
        <SummaryCard
          title="Bigha-Kattha-Dhur"
          value={terai.formatted}
          sub={`${terai.bigha} Bigha, ${terai.kattha} Kattha, ${formatArea(terai.dhur, 2)} Dhur`}
        />
        <SummaryCard title="Square feet" value={formatArea(allUnits.sqft, 2)} sub="sq. ft." />
        <SummaryCard title="Square meter" value={formatArea(allUnits.sqm, 2)} sub="m² (Lalpurja unit)" />
      </dl>

      <h3 className="mt-6 mb-2 text-sm font-semibold text-text">All units (decimal)</h3>
      <ul className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 md:grid-cols-3">
        {LAND_UNITS.map((u) => {
          const active = highlight.includes(u);
          return (
            <li
              key={u}
              className={`rounded-lg border p-3 ${active ? 'border-primary bg-primary-soft' : 'border-border bg-surface'}`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-muted">
                <span>
                  {UNIT_LABELS[u]} {UNIT_NEPALI[u] && <span lang="ne">({UNIT_NEPALI[u]})</span>}
                </span>
                {active && <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">INPUT</span>}
              </div>
              <div className="mt-0.5 font-semibold break-all text-text tabular-nums">{formatArea(allUnits[u])}</div>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-secondary" onClick={onCopy}>
          <Copy size={16} aria-hidden="true" /> Copy all conversions
        </button>
        <span role="status" className="flex items-center gap-1 text-sm text-accent-strong">
          {status && <Check size={14} aria-hidden="true" />}
          {status}
        </span>
      </div>
      <p className="mt-3 text-xs text-muted">
        Uses standard Nepal survey values (1 Ropani = 5,476 sq. ft.; 1 Bigha = 72,900 sq. ft.). Decimals are rounded for
        display. Always verify with your Lalpurja or Malpot office.
      </p>
    </section>
  );
}
