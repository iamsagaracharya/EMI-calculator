import { useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpDown, Calculator } from 'lucide-react';
import { usePageMeta } from '../components/usePageMeta';
import { LandResults } from '../features/land/components/LandResults';
import { findConverter, type ConverterDef } from '../features/land/converters';
import { NotFoundPage } from './StaticPages';
import {
  LAND_UNITS,
  SQFT_PER,
  UNIT_LABELS,
  UNIT_NEPALI,
  UNIT_SHORT,
  bkdToSquareFeet,
  convertFromSquareFeet,
  formatArea,
  rapdToSquareFeet,
  toSquareFeet,
  trim,
  type LandUnit,
} from '../services/land/landConverter';
import { parseAmount } from '../utils/inputParser';
import { formatCompactNPR, formatNPR } from '../utils/currency';

const parseNum = (s: string) => {
  const n = parseFloat(s.replace(/,/g, ''));
  return Number.isFinite(n) ? n : NaN;
};

const negativeError = (s: string) => (s.trim() && !(parseNum(s) >= 0) ? 'Enter a positive number' : undefined);

function NumberField({
  id,
  label,
  value,
  onChange,
  suffix,
  placeholder = '0',
}: {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
  placeholder?: string;
}) {
  const error = negativeError(value);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`input tabular-nums ${suffix ? 'pr-16' : ''}`}
          inputMode="decimal"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted">{suffix}</span>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

function UnitSelect({ id, label, value, onChange }: { id: string; label: string; value: LandUnit; onChange: (u: LandUnit) => void }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value as LandUnit)}>
        {LAND_UNITS.map((u) => (
          <option key={u} value={u}>
            {UNIT_LABELS[u]}
            {UNIT_NEPALI[u] ? ` (${UNIT_NEPALI[u]})` : ''}
          </option>
        ))}
      </select>
    </div>
  );
}

const unitLabel = (u: LandUnit) => (
  <>
    {UNIT_LABELS[u]} {UNIT_NEPALI[u] && <span lang="ne" className="text-muted">({UNIT_NEPALI[u]})</span>}
  </>
);

/* ---------- Mode A: any single unit → all ---------- */
function AllUnitsConverter() {
  const [value, setValue] = useState('1');
  const [unit, setUnit] = useState<LandUnit>('ropani');
  const conversion = useMemo(() => convertFromSquareFeet(toSquareFeet(value, unit)), [value, unit]);
  return (
    <>
      <div className="card grid gap-4 p-5 sm:grid-cols-2 md:p-6">
        <NumberField id="land-value" label="Area" value={value} onChange={setValue} />
        <UnitSelect id="land-unit" label="Unit" value={unit} onChange={setUnit} />
      </div>
      <LandResults conversion={conversion} highlight={[unit]} />
    </>
  );
}

/* ---------- Mode B: compound notations ---------- */
function HillyConverter() {
  const [v, setV] = useState({ ropani: '1', aana: '0', paisa: '0', daam: '0' });
  const conversion = useMemo(() => convertFromSquareFeet(rapdToSquareFeet(v)), [v]);
  const fields = ['ropani', 'aana', 'paisa', 'daam'] as const;
  return (
    <>
      <fieldset className="card p-5 md:p-6">
        <legend className="sr-only">Ropani-Aana-Paisa-Daam</legend>
        <p className="mb-3 text-sm text-muted">Enter the area as written on your Lalpurja, e.g. 0-4-2-0.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {fields.map((f) => (
            <NumberField key={f} id={`h-${f}`} label={unitLabel(f)} value={v[f]} onChange={(x) => setV((p) => ({ ...p, [f]: x }))} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">1 Ropani = 16 Aana · 1 Aana = 4 Paisa · 1 Paisa = 4 Daam</p>
      </fieldset>
      <LandResults conversion={conversion} highlight={[...fields]} />
    </>
  );
}

function TeraiConverter() {
  const [v, setV] = useState({ bigha: '1', kattha: '0', dhur: '0' });
  const conversion = useMemo(() => convertFromSquareFeet(bkdToSquareFeet(v)), [v]);
  const fields = ['bigha', 'kattha', 'dhur'] as const;
  return (
    <>
      <fieldset className="card p-5 md:p-6">
        <legend className="sr-only">Bigha-Kattha-Dhur</legend>
        <p className="mb-3 text-sm text-muted">Enter the area as written on your Lalpurja, e.g. 0-5-10.</p>
        <div className="grid grid-cols-3 gap-3">
          {fields.map((f) => (
            <NumberField key={f} id={`t-${f}`} label={unitLabel(f)} value={v[f]} onChange={(x) => setV((p) => ({ ...p, [f]: x }))} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">1 Bigha = 20 Kattha · 1 Kattha = 20 Dhur</p>
      </fieldset>
      <LandResults conversion={conversion} highlight={[...fields]} />
    </>
  );
}

/* ---------- Quick pair converter (bidirectional) ---------- */
function PairConverter({ from: initialFrom, to: initialTo }: { from: LandUnit; to: LandUnit }) {
  const [units, setUnits] = useState({ a: initialFrom, b: initialTo });
  // Whichever side was edited last is the source of truth.
  const [source, setSource] = useState<{ side: 'a' | 'b'; text: string }>({ side: 'a', text: '1' });

  const sqFt = toSquareFeet(source.text, units[source.side]);
  const other = source.side === 'a' ? 'b' : 'a';
  const otherValue = source.text.trim() === '' ? '' : trim(sqFt / SQFT_PER[units[other]], 6);
  const textFor = (side: 'a' | 'b') => (side === source.side ? source.text : otherValue);
  const conversion = useMemo(() => convertFromSquareFeet(sqFt), [sqFt]);

  const swap = () => {
    setUnits((u) => ({ a: u.b, b: u.a }));
    setSource((s) => ({ side: s.side === 'a' ? 'b' : 'a', text: s.text }));
  };

  return (
    <>
      <div className="card p-5 md:p-6">
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <NumberField
            id="pair-a"
            label={unitLabel(units.a)}
            suffix={UNIT_SHORT[units.a]}
            value={textFor('a')}
            onChange={(text) => setSource({ side: 'a', text })}
          />
          <button type="button" className="btn-secondary justify-self-center px-3" onClick={swap} aria-label="Swap units">
            <ArrowUpDown size={18} className="sm:rotate-90" aria-hidden="true" />
          </button>
          <NumberField
            id="pair-b"
            label={unitLabel(units.b)}
            suffix={UNIT_SHORT[units.b]}
            value={textFor('b')}
            onChange={(text) => setSource({ side: 'b', text })}
          />
        </div>
        <p className="mt-4 rounded-lg bg-bg px-4 py-3 text-sm">
          1 {UNIT_LABELS[units.a]} = <strong className="tabular-nums">{formatArea(SQFT_PER[units.a] / SQFT_PER[units.b], 6)}</strong>{' '}
          {UNIT_LABELS[units.b]} · 1 {UNIT_LABELS[units.b]} ={' '}
          <strong className="tabular-nums">{formatArea(SQFT_PER[units.b] / SQFT_PER[units.a], 6)}</strong> {UNIT_LABELS[units.a]}
        </p>
      </div>
      <LandResults conversion={conversion} highlight={[units.a, units.b]} />
    </>
  );
}

/* ---------- Valuation bridge: land price → EMI ---------- */
function PriceConverter() {
  const navigate = useNavigate();
  const [area, setArea] = useState('4');
  const [areaUnit, setAreaUnit] = useState<LandUnit>('aana');
  const [rate, setRate] = useState('35,00,000');
  const [rateUnit, setRateUnit] = useState<LandUnit>('aana');

  const sqFt = toSquareFeet(area, areaUnit);
  const rateNum = parseAmount(rate);
  const total = Number.isFinite(rateNum) && rateNum > 0 ? (sqFt / SQFT_PER[rateUnit]) * rateNum : NaN;
  const conversion = useMemo(() => convertFromSquareFeet(sqFt), [sqFt]);
  const canSend = Number.isFinite(total) && total > 0;

  return (
    <>
      <div className="card p-5 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField id="price-area" label="Land area" value={area} onChange={setArea} />
          <UnitSelect id="price-area-unit" label="Area unit" value={areaUnit} onChange={setAreaUnit} />
          <div>
            <label htmlFor="price-rate" className="mb-1.5 block text-sm font-medium">
              Price per unit (NPR)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">Rs.</span>
              <input
                id="price-rate"
                className="input pl-11 tabular-nums"
                inputMode="decimal"
                autoComplete="off"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                aria-describedby="price-rate-hint"
              />
            </div>
            <p id="price-rate-hint" className="mt-1 text-sm text-muted">
              {Number.isFinite(rateNum) && rateNum > 0 ? formatCompactNPR(rateNum) : 'e.g. 35,00,000 or "35 lakh"'}
            </p>
          </div>
          <UnitSelect id="price-rate-unit" label="Price is per" value={rateUnit} onChange={setRateUnit} />
        </div>

        <div className="mt-5 flex flex-col gap-4 rounded-xl bg-primary p-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-white/80">Total land cost</p>
            <p className="text-3xl font-bold tabular-nums" aria-live="polite">
              {canSend ? formatNPR(total) : '—'}
            </p>
            {canSend && <p className="text-sm text-white/80">{formatCompactNPR(total)}</p>}
          </div>
          <button
            type="button"
            className="btn-secondary border-white bg-white text-primary"
            disabled={!canSend}
            onClick={() => navigate(`/?amount=${Math.round(total)}`)}
          >
            <Calculator size={18} aria-hidden="true" /> Calculate EMI for this amount
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">Opens the EMI calculator with this amount as the loan principal. You can edit it there.</p>
      </div>
      <LandResults conversion={conversion} highlight={[areaUnit]} />
    </>
  );
}

function ConverterBody({ def }: { def: ConverterDef }) {
  switch (def.kind) {
    case 'all':
      return <AllUnitsConverter />;
    case 'hilly':
      return <HillyConverter />;
    case 'terai':
      return <TeraiConverter />;
    case 'price':
      return <PriceConverter />;
    case 'pair':
      return <PairConverter from={def.from} to={def.to} />;
  }
}

export function LandConverterPage() {
  const { slug } = useParams();
  const def = findConverter(slug);
  usePageMeta(
    def ? `${def.title} Converter Nepal | EMI Nepal` : 'Converter not found | EMI Nepal',
    def ? `${def.description}. Free Nepali land measurement converter.` : undefined,
  );
  if (!def) return <NotFoundPage />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link to="/converters" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> All converters
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-primary md:text-3xl">{def.title}</h1>
        <p className="mt-1 text-muted">{def.description}</p>
      </div>
      {/* key resets state when moving between converters */}
      <ConverterBody key={def.slug} def={def} />
    </div>
  );
}
