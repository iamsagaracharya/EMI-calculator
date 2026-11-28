import { Link } from 'react-router-dom';
import { ArrowLeftRight, ArrowRight, Calculator, Grid3x3, Mountain, Wheat } from 'lucide-react';
import type { ConverterDef } from '../converters';
import { MAIN_CONVERTERS, PAIR_CONVERTERS, converterPath, converterText } from '../converters';
import { useI18n } from '../../../i18n/context';

const ICONS = { all: Grid3x3, hilly: Mountain, terai: Wheat, price: Calculator, pair: ArrowLeftRight };

function ConverterLink({ c, compact }: { c: ConverterDef; compact?: boolean }) {
  const { t } = useI18n();
  const Icon = ICONS[c.kind];
  const text = converterText(c, t);
  return (
    <Link
      to={converterPath(c.slug)}
      className={`group flex items-center gap-3 rounded-xl border border-border bg-surface transition-colors hover:border-primary hover:bg-primary-soft ${
        compact ? 'min-h-14 px-4 py-3' : 'min-h-20 p-4'
      }`}
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary group-hover:bg-primary group-hover:text-white ${
          compact ? 'h-9 w-9' : 'h-11 w-11'
        }`}
      >
        <Icon size={compact ? 18 : 22} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-text">{text.title}</span>
        {!compact && <span className="block text-sm text-muted">{text.description}</span>}
      </span>
      <ArrowRight size={18} className="shrink-0 text-muted group-hover:text-primary" aria-hidden="true" />
    </Link>
  );
}

/** Lists every converter as a button linking to its own page. */
export function ConverterButtons({ headingLevel = 'h2' }: { headingLevel?: 'h1' | 'h2' }) {
  const { t } = useI18n();
  const H = headingLevel;
  return (
    <section aria-labelledby="converters-title">
      <H
        id="converters-title"
        className={`font-bold tracking-tight text-primary ${H === 'h1' ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'}`}
      >
        {t.land.hubTitle}
      </H>
      <p className="mt-1 text-muted">{t.land.hubDesc}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {MAIN_CONVERTERS.map((c) => (
          <ConverterLink key={c.slug} c={c} />
        ))}
      </div>

      <h3 className="mt-6 mb-3 text-sm font-semibold tracking-wide text-muted uppercase">{t.land.quick}</h3>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PAIR_CONVERTERS.map((c) => (
          <ConverterLink key={c.slug} c={c} compact />
        ))}
      </div>
    </section>
  );
}
