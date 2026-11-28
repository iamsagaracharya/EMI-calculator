const MULTIPLIERS: Record<string, number> = {
  k: 1e3,
  thousand: 1e3,
  hajar: 1e3,
  l: 1e5,
  lac: 1e5,
  lacs: 1e5,
  lakh: 1e5,
  lakhs: 1e5,
  cr: 1e7,
  crore: 1e7,
  crores: 1e7,
};

/**
 * Parses a user-entered amount. Accepts:
 * "5000000", "50,00,000", "Rs. 50,00,000", "NPR 5,000,000", "50 lakh", "1.5 crore", "75k".
 * Returns NaN for empty or unparseable input.
 */
export function parseAmount(raw: string): number {
  if (typeof raw !== 'string') return NaN;
  let s = raw.trim().toLowerCase();
  if (!s) return NaN;
  s = s.replace(/^(rs\.?|npr|रु\.?)\s*/, '');
  s = s.replace(/[,\s]/g, '');

  const match = /^(-?\d*\.?\d+)([a-z]*)$/.exec(s);
  if (!match) return NaN;
  const [, numPart, unit] = match;
  const n = Number(numPart);
  if (!Number.isFinite(n)) return NaN;
  if (!unit) return n;
  const mult = MULTIPLIERS[unit];
  return mult ? Math.round(n * mult * 100) / 100 : NaN;
}

/** Parses a decimal such as "8.5", "8.5%", " 9 ". Returns NaN when invalid. */
export function parseDecimal(raw: string): number {
  if (typeof raw !== 'string') return NaN;
  const s = raw.trim().replace(/%$/, '').trim();
  if (!s || !/^-?\d*\.?\d+$/.test(s)) return NaN;
  return Number(s);
}

export type TenureUnit = 'years' | 'months';

/**
 * Converts tenure into integer months. Years may be fractional only if they
 * resolve to a whole number of months (e.g. 1.5 years = 18 months).
 * Returns NaN for invalid input; returns a non-integer if it doesn't resolve,
 * so validation can report it.
 */
export function toTermMonths(value: number, unit: TenureUnit): number {
  if (!Number.isFinite(value)) return NaN;
  if (unit === 'months') return value;
  const months = value * 12;
  const rounded = Math.round(months);
  return Math.abs(months - rounded) < 1e-9 ? rounded : months;
}

/** Strips anything that can't appear in an amount while typing, keeping it editable. */
export function sanitizeAmountTyping(raw: string): string {
  return raw.replace(/[^\d.,a-zA-Z\s]/g, '');
}
