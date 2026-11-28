import { useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpDown, Calculator } from 'lucide-react';
import { usePageMeta } from '../components/usePageMeta';
import { LandResults } from '../features/land/components/LandResults';
import { converterText, findConverter, type ConverterDef } from '../features/land/converters';
import { NotFoundPage } from './StaticPages';
import {
  LAND_UNITS,
  SQFT_PER,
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
import { useI18n } from '../i18n/context';

const parseNum = (s: string) => {
  const n = parseFloat(s.replace(/,/g, ''));
  return Number.isFinite(n) ? n : NaN;
};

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
  const { t } = useI18n();
  const error = value.trim() && !(parseNum(value) >= 0) ? t.land.positive : undefined;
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

/** Unit name in the current language; English also shows the Nepali name in brackets. */
function UnitName({ u }: { u: LandUnit }) {
  const { t } = useI18n();
  return (
    <>
      {t.units[u]}{' '}
      {t.showNepaliUnitHint && UNIT_NEPALI[u] && (
        <span lang="ne" className="text-muted">
          ({UNIT_NEPALI[u]})
        </span>
      )}
    </>
  );
}

function UnitSelect({ id, label, value, onChange }: { id: string; label: string; value: LandUnit; onChange: (u: LandUnit) => void }) {
  const { t } = useI18n();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value as LandUnit)}>
        {LAND_UNITS.map((u) => (
          <option key={u} value={u}>
            {t.units[u]}
            {t.showNepaliUnitHint && UNIT_NEPALI[u] ? ` (${UNIT_NEPALI[u]})` : ''}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ---------- Mode A: any single unit → all ---------- */
function AllUnitsConverter() {
  const { t } = useI18n();
  const [value, setValue] = useState('1');
  const [unit, setUnit] = useState<LandUnit>('ropani');
  const conversion = useMemo(() => convertFromSquareFeet(toSquareFeet(value, unit)), [value, unit]);
  return (
    <>
      <div className="card grid gap-4 p-5 sm:grid-cols-2 md:p-6">
        <NumberField id="land-value" label={t.land.area} value={value} onChange={setValue} />
        <UnitSelect id="land-unit" label={t.land.unit} value={unit} onChange={setUnit} />
      </div>
      <LandResults conversion={conversion} highlight={[unit]} />
    </>
  );
}

/* ---------- Mode B: compound notations ---------- */
function HillyConverter() {
  const { t } = useI18n();
  const [v, setV] = useState({ ropani: '1', aana: '0', paisa: '0', daam: '0' });
  const conversion = useMemo(() => convertFromSquareFeet(rapdToSquareFeet(v)), [v]);
  const fields = ['ropani', 'aana', 'paisa', 'daam'] as const;
  return (
    <>
      <fieldset className="card p-5 md:p-6">
        <legend className="sr-only">{t.land.rapd}</legend>
        <p className="mb-3 text-sm text-muted">{t.land.hillyHint}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {fields.map((f) => (
            <NumberField key={f} id={`h-${f}`} label={<UnitName u={f} />} value={v[f]} onChange={(x) => setV((p) => ({ ...p, [f]: x }))} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{t.land.hillyRule}</p>
      </fieldset>
      <LandResults conversion={conversion} highlight={[...fields]} />
    </>
  );
}

function TeraiConverter() {
  const { t } = useI18n();
  const [v, setV] = useState({ bigha: '1', kattha: '0', dhur: '0' });
  const conversion = useMemo(() => convertFromSquareFeet(bkdToSquareFeet(v)), [v]);
  const fields = ['bigha', 'kattha', 'dhur'] as const;
  return (
    <>
      <fieldset className="card p-5 md:p-6">
        <legend className="sr-only">{t.land.bkd}</legend>
        <p className="mb-3 text-sm text-muted">{t.land.teraiHint}</p>
        <div className="grid grid-cols-3 gap-3">
          {fields.map((f) => (
            <NumberField key={f} id={`t-${f}`} label={<UnitName u={f} />} value={v[f]} onChange={(x) => setV((p) => ({ ...p, [f]: x }))} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{t.land.teraiRule}</p>
      </fieldset>
      <LandResults conversion={conversion} highlight={[...fields]} />
    </>
  );
}

/* ---------- Quick pair converter (bidirectional) ---------- */
function PairConverter({ from: initialFrom, to: initialTo }: { from: LandUnit; to: LandUnit }) {
  const { t } = useI18n();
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
            label={<UnitName u={units.a} />}
            suffix={UNIT_SHORT[units.a]}
            value={textFor('a')}
            onChange={(text) => setSource({ side: 'a', text })}
          />
          <button type="button" className="btn-secondary justify-self-center px-3" onClick={swap} aria-label={t.land.swap}>
            <ArrowUpDown size={18} className="sm:rotate-90" aria-hidden="true" />
          </button>
          <NumberField
            id="pair-b"
            label={<UnitName u={units.b} />}
            suffix={UNIT_SHORT[units.b]}
            value={textFor('b')}
            onChange={(text) => setSource({ side: 'b', text })}
          />
        </div>
        <p className="mt-4 rounded-lg bg-bg px-4 py-3 text-sm">
          1 {t.units[units.a]} = <strong className="tabular-nums">{formatArea(SQFT_PER[units.a] / SQFT_PER[units.b], 6)}</strong>{' '}
          {t.units[units.b]} · 1 {t.units[units.b]} ={' '}
          <strong className="tabular-nums">{formatArea(SQFT_PER[units.b] / SQFT_PER[units.a], 6)}</strong> {t.units[units.a]}
        </p>
      </div>
      <LandResults conversion={conversion} highlight={[units.a, units.b]} />
    </>
  );
}

/* ---------- Valuation bridge: land price → EMI ---------- */
function PriceConverter() {
  const { t } = useI18n();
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
  const compact = (v: number) => formatCompactNPR(v, { words: t.compact });

  return (
    <>
      <div className="card p-5 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField id="price-area" label={t.land.landArea} value={area} onChange={setArea} />
          <UnitSelect id="price-area-unit" label={t.land.areaUnit} value={areaUnit} onChange={setAreaUnit} />
          <div>
            <label htmlFor="price-rate" className="mb-1.5 block text-sm font-medium">
              {t.land.pricePerUnit}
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
              {Number.isFinite(rateNum) && rateNum > 0 ? compact(rateNum) : t.land.priceHint}
            </p>
          </div>
          <UnitSelect id="price-rate-unit" label={t.land.pricePer} value={rateUnit} onChange={setRateUnit} />
        </div>

        <div className="mt-5 flex flex-col gap-4 rounded-xl bg-primary p-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-white/80">{t.land.totalCost}</p>
            <p className="text-3xl font-bold tabular-nums" aria-live="polite">
              {canSend ? formatNPR(total) : '—'}
            </p>
            {canSend && <p className="text-sm text-white/80">{compact(total)}</p>}
          </div>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-[#12335b] transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!canSend}
            onClick={() => navigate(`/emi?amount=${Math.round(total)}`)}
          >
            <Calculator size={18} aria-hidden="true" /> {t.land.toEmi}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">{t.land.toEmiNote}</p>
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
  const { t } = useI18n();
  const { slug } = useParams();
  const def = findConverter(slug);
  const text = def ? converterText(def, t) : null;
  usePageMeta(
    text ? t.land.pageMetaTitle(text.title) : t.notFound.metaTitle,
    text ? t.land.pageMetaDesc(text.description) : undefined,
  );
  if (!def || !text) return <NotFoundPage />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link to="/converters" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> {t.land.allConverters}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-primary md:text-3xl">{text.title}</h1>
        <p className="mt-1 text-muted">{text.description}</p>
      </div>
      {/* key resets state when moving between converters */}
      <ConverterBody key={def.slug} def={def} />
    </div>
  );
}
