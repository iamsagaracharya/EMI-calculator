/**
 * Groups an integer string the Nepali/South-Asian way: last 3 digits, then pairs.
 * "5000000" -> "50,00,000". Implemented by hand so output never depends on the
 * browser's locale data.
 */
export function groupNepali(intDigits: string): string {
  if (intDigits.length <= 3) return intDigits;
  const last3 = intDigits.slice(-3);
  let rest = intDigits.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return `${parts.join(',')},${last3}`;
}

export interface FormatOptions {
  /** Number of decimals to show. Default 0 (whole rupees). */
  decimals?: number;
  /** Prefix "Rs. ". Default true. */
  symbol?: boolean;
}

/** Formats a number as NPR with Nepali grouping, e.g. "Rs. 50,00,000". */
export function formatNPR(value: number, { decimals = 0, symbol = true }: FormatOptions = {}): string {
  if (!Number.isFinite(value)) return symbol ? 'Rs. —' : '—';
  const negative = value < 0;
  const fixed = Math.abs(value).toFixed(decimals);
  const [intPart, fracPart] = fixed.split('.');
  const grouped = groupNepali(intPart) + (fracPart ? `.${fracPart}` : '');
  const sign = negative ? '-' : '';
  return symbol ? `${sign}Rs. ${grouped}` : `${sign}${grouped}`;
}

/** Plain grouped number without symbol, e.g. "50,00,000". */
export const formatNumberNepali = (value: number, decimals = 0): string =>
  formatNPR(value, { decimals, symbol: false });

const trimNumber = (n: number): string => {
  const s = n.toFixed(2);
  return s.replace(/\.?0+$/, '');
};

/**
 * Compact words: 50,000 -> "50 thousand", 5,00,000 -> "5 lakh",
 * 1,00,00,000 -> "1 crore", 1,25,00,000 -> "1.25 crore".
 */
export interface CompactWords {
  thousand: string;
  lakh: string;
  crore: string;
}
const EN_WORDS: CompactWords = { thousand: 'thousand', lakh: 'lakh', crore: 'crore' };

export function formatCompactNPR(
  value: number,
  { symbol = true, words = EN_WORDS }: { symbol?: boolean; words?: CompactWords } = {},
): string {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const prefix = symbol ? 'Rs. ' : '';
  let body: string;
  if (abs >= 1e7) body = `${trimNumber(abs / 1e7)} ${words.crore}`;
  else if (abs >= 1e5) body = `${trimNumber(abs / 1e5)} ${words.lakh}`;
  else if (abs >= 1e3) body = `${trimNumber(abs / 1e3)} ${words.thousand}`;
  else body = trimNumber(abs);
  return `${sign}${prefix}${body}`;
}
