/** "240" -> "20 years"; "18" -> "1 year 6 months"; "7" -> "7 months". */
export function formatTenure(termMonths: number): string {
  const years = Math.floor(termMonths / 12);
  const months = termMonths % 12;
  const y = years ? `${years} ${years === 1 ? 'year' : 'years'}` : '';
  const m = months ? `${months} ${months === 1 ? 'month' : 'months'}` : '';
  return [y, m].filter(Boolean).join(' ') || '0 months';
}
