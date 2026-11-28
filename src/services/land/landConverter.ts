/**
 * Nepali land measurement conversions.
 * Single source of truth: every input is normalised to square feet, then projected to every unit.
 * Constants follow the standard Malpot / Napi values (see nepali_land_converter_implementation_plan.md §2).
 */

export type LandUnit = 'bigha' | 'kattha' | 'dhur' | 'ropani' | 'aana' | 'paisa' | 'daam' | 'sqft' | 'sqm';

export const SQFT_PER: Record<LandUnit, number> = {
  bigha: 72900,
  kattha: 3645,
  dhur: 182.25,
  ropani: 5476,
  aana: 342.25,
  paisa: 85.5625,
  daam: 21.390625,
  sqft: 1,
  sqm: 10.7639104,
};

export const LAND_UNITS: LandUnit[] = ['bigha', 'kattha', 'dhur', 'ropani', 'aana', 'paisa', 'daam', 'sqft', 'sqm'];

export const UNIT_LABELS: Record<LandUnit, string> = {
  bigha: 'Bigha',
  kattha: 'Kattha',
  dhur: 'Dhur',
  ropani: 'Ropani',
  aana: 'Aana',
  paisa: 'Paisa',
  daam: 'Daam',
  sqft: 'Square feet',
  sqm: 'Square meter',
};

export const UNIT_NEPALI: Partial<Record<LandUnit, string>> = {
  bigha: 'बिघा',
  kattha: 'कठ्ठा',
  dhur: 'धुर',
  ropani: 'रोपनी',
  aana: 'आना',
  paisa: 'पैसा',
  daam: 'दाम',
};

export const UNIT_SHORT: Record<LandUnit, string> = {
  bigha: 'Bigha',
  kattha: 'Kattha',
  dhur: 'Dhur',
  ropani: 'Ropani',
  aana: 'Aana',
  paisa: 'Paisa',
  daam: 'Daam',
  sqft: 'sq. ft.',
  sqm: 'm²',
};

export const UNIT_SYSTEM: Record<LandUnit, 'terai' | 'hilly' | 'standard'> = {
  bigha: 'terai',
  kattha: 'terai',
  dhur: 'terai',
  ropani: 'hilly',
  aana: 'hilly',
  paisa: 'hilly',
  daam: 'hilly',
  sqft: 'standard',
  sqm: 'standard',
};

const num = (v: unknown): number => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/,/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** Convert a single-unit value to square feet. Negative/invalid → 0. */
export function toSquareFeet(value: number | string, unit: LandUnit): number {
  return num(value) * SQFT_PER[unit];
}

export interface Hilly {
  ropani: number;
  aana: number;
  paisa: number;
  daam: number;
}
export interface Terai {
  bigha: number;
  kattha: number;
  dhur: number;
}

export function rapdToSquareFeet(h: Partial<Record<keyof Hilly, number | string>>): number {
  return (
    num(h.ropani) * SQFT_PER.ropani +
    num(h.aana) * SQFT_PER.aana +
    num(h.paisa) * SQFT_PER.paisa +
    num(h.daam) * SQFT_PER.daam
  );
}

export function bkdToSquareFeet(t: Partial<Record<keyof Terai, number | string>>): number {
  return num(t.bigha) * SQFT_PER.bigha + num(t.kattha) * SQFT_PER.kattha + num(t.dhur) * SQFT_PER.dhur;
}

/**
 * Hilly breakdown. Works in whole hundredths of a Daam so boundary values roll over cleanly
 * (5,476 sq. ft. → 1-0-0-0, never 0-15-3-4.00).
 */
export function toHilly(sqFt: number): Hilly & { formatted: string } {
  const centiDaam = Math.round((Math.max(0, sqFt) / SQFT_PER.daam) * 100);
  const totalDaamWhole = Math.floor(centiDaam / 100);
  const daam = (totalDaamWhole % 4) + (centiDaam % 100) / 100;
  const totalPaisa = Math.floor(totalDaamWhole / 4);
  const paisa = totalPaisa % 4;
  const totalAana = Math.floor(totalPaisa / 4);
  const aana = totalAana % 16;
  const ropani = Math.floor(totalAana / 16);
  return { ropani, aana, paisa, daam, formatted: `${ropani}-${aana}-${paisa}-${trim(daam, 2)}` };
}

/** Terai breakdown, in hundredths of a Dhur (72,900 sq. ft. → 1-0-0). */
export function toTerai(sqFt: number): Terai & { formatted: string } {
  const centiDhur = Math.round((Math.max(0, sqFt) / SQFT_PER.dhur) * 100);
  const totalDhurWhole = Math.floor(centiDhur / 100);
  const dhur = (totalDhurWhole % 20) + (centiDhur % 100) / 100;
  const totalKattha = Math.floor(totalDhurWhole / 20);
  const kattha = totalKattha % 20;
  const bigha = Math.floor(totalKattha / 20);
  return { bigha, kattha, dhur, formatted: `${bigha}-${kattha}-${trim(dhur, 2)}` };
}

export interface LandConversion {
  sqFt: number;
  allUnits: Record<LandUnit, number>;
  hilly: Hilly & { formatted: string };
  terai: Terai & { formatted: string };
}

/** Master converter: square feet → every unit and both compound notations. */
export function convertFromSquareFeet(totalSqFt: number): LandConversion {
  const sqFt = Math.max(0, Number.isFinite(totalSqFt) ? totalSqFt : 0);
  const allUnits = Object.fromEntries(LAND_UNITS.map((u) => [u, sqFt / SQFT_PER[u]])) as Record<LandUnit, number>;
  return { sqFt, allUnits, hilly: toHilly(sqFt), terai: toTerai(sqFt) };
}

export const convertEverywhere = (value: number | string, from: LandUnit) =>
  convertFromSquareFeet(toSquareFeet(value, from));

/** Direct conversion between two units. */
export const convertUnit = (value: number | string, from: LandUnit, to: LandUnit): number =>
  toSquareFeet(value, from) / SQFT_PER[to];

/** Round to at most `decimals` places and drop trailing zeros. */
export function trim(n: number, decimals = 4): string {
  if (!Number.isFinite(n)) return '0';
  const s = n.toFixed(decimals);
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
}

/** Display a land quantity with Nepali grouping and up to `decimals` places. */
export function formatArea(n: number, decimals = 4): string {
  const t = trim(n, decimals);
  const [i, f] = t.split('.');
  const grouped = i.length > 3 ? groupNepaliInt(i) : i;
  return f ? `${grouped}.${f}` : grouped;
}

function groupNepaliInt(d: string): string {
  const last3 = d.slice(-3);
  let rest = d.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return `${parts.join(',')},${last3}`;
}

/** Plain-text summary for WhatsApp / Viber / email. */
export function buildLandShareText(c: LandConversion): string {
  return [
    'EMI Nepal — Land Area Conversion',
    '',
    `Ropani-Aana-Paisa-Daam: ${c.hilly.formatted}`,
    `Bigha-Kattha-Dhur: ${c.terai.formatted}`,
    `Square feet: ${formatArea(c.allUnits.sqft, 2)}`,
    `Square meter: ${formatArea(c.allUnits.sqm, 2)}`,
    '',
    ...LAND_UNITS.filter((u) => u !== 'sqft' && u !== 'sqm').map((u) => `${UNIT_LABELS[u]}: ${formatArea(c.allUnits[u])}`),
    '',
    'Standard Nepal survey values. Verify with your Lalpurja / Malpot office.',
  ].join('\n');
}
