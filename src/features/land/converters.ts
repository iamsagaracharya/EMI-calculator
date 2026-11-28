import type { Dict } from '../../i18n/dictionary';
import type { LandUnit } from '../../services/land/landConverter';
import { UNIT_LABELS } from '../../services/land/landConverter';

export type ConverterDef =
  | { slug: string; kind: 'all' | 'hilly' | 'terai' | 'price'; title: string; description: string }
  | { slug: string; kind: 'pair'; title: string; description: string; from: LandUnit; to: LandUnit };

const pair = (from: LandUnit, to: LandUnit): ConverterDef => ({
  slug: `${from}-to-${to}`,
  kind: 'pair',
  from,
  to,
  title: `${UNIT_LABELS[from]} ↔ ${UNIT_LABELS[to]}`,
  description: `Convert ${UNIT_LABELS[from].toLowerCase()} to ${UNIT_LABELS[to].toLowerCase()} and back`,
});

/** Full-featured converters (plan §4.2–4.3, §4.1 valuation bridge). */
export const MAIN_CONVERTERS: ConverterDef[] = [
  {
    slug: 'all-units',
    kind: 'all',
    title: 'All-units land converter',
    description: 'Any unit to Ropani, Aana, Bigha, Kattha, sq. ft., m² and more',
  },
  {
    slug: 'ropani-aana-paisa-daam',
    kind: 'hilly',
    title: 'Ropani-Aana-Paisa-Daam',
    description: 'Hilly / Kathmandu notation (R-A-P-D) to every unit',
  },
  {
    slug: 'bigha-kattha-dhur',
    kind: 'terai',
    title: 'Bigha-Kattha-Dhur',
    description: 'Terai notation (B-K-D) to every unit',
  },
  {
    slug: 'land-price-to-emi',
    kind: 'price',
    title: 'Land price → EMI',
    description: 'Area × rate = land cost, then calculate the loan EMI',
  },
];

/** Quick two-unit converters. */
export const PAIR_CONVERTERS: ConverterDef[] = [
  pair('ropani', 'sqft'),
  pair('aana', 'sqft'),
  pair('ropani', 'sqm'),
  pair('aana', 'sqm'),
  pair('bigha', 'ropani'),
  pair('kattha', 'aana'),
  pair('bigha', 'sqft'),
  pair('kattha', 'sqft'),
  pair('dhur', 'sqft'),
  pair('paisa', 'sqft'),
  pair('daam', 'sqft'),
  pair('sqm', 'sqft'),
];

export const ALL_CONVERTERS = [...MAIN_CONVERTERS, ...PAIR_CONVERTERS];

export const findConverter = (slug?: string) => ALL_CONVERTERS.find((c) => c.slug === slug);

export const converterPath = (slug: string) => `/converters/${slug}`;


/** Localised title/description for a converter. */
export function converterText(c: ConverterDef, t: Dict): { title: string; description: string } {
  if (c.kind === 'pair') {
    return { title: t.land.pairTitle(t.units[c.from], t.units[c.to]), description: t.land.pairDesc(t.units[c.from], t.units[c.to]) };
  }
  return t.land.converters[c.slug] ?? { title: c.title, description: c.description };
}
