import { describe, expect, it } from 'vitest';
import { formatCompactNPR, formatNPR, groupNepali } from './currency';
import { parseAmount, parseDecimal, toTermMonths } from './inputParser';
import { formatTenure } from './tenure';
import { buildShareText } from './share';
import { calculateLoan } from '../services/emi';

describe('formatNPR', () => {
  it.each([
    [0, 'Rs. 0'],
    [999, 'Rs. 999'],
    [50_000, 'Rs. 50,000'],
    [500_000, 'Rs. 5,00,000'],
    [5_000_000, 'Rs. 50,00,000'],
    [10_000_000, 'Rs. 1,00,00,000'],
    [1_234_567_890, 'Rs. 1,23,45,67,890'],
  ])('%d -> %s', (v, expected) => {
    expect(formatNPR(v)).toBe(expected);
  });

  it('supports decimals', () => {
    expect(formatNPR(43391.1617, { decimals: 2 })).toBe('Rs. 43,391.16');
  });
  it('rounds to whole rupees by default', () => {
    expect(formatNPR(43391.6)).toBe('Rs. 43,392');
  });
  it('omits symbol', () => {
    expect(formatNPR(5_000_000, { symbol: false })).toBe('50,00,000');
  });
  it('handles negatives', () => {
    expect(formatNPR(-500_000)).toBe('-Rs. 5,00,000');
  });
  it('groupNepali', () => {
    expect(groupNepali('1000')).toBe('1,000');
    expect(groupNepali('100000')).toBe('1,00,000');
  });
});

describe('formatCompactNPR', () => {
  it.each([
    [50_000, 'Rs. 50 thousand'],
    [500_000, 'Rs. 5 lakh'],
    [5_000_000, 'Rs. 50 lakh'],
    [10_000_000, 'Rs. 1 crore'],
    [12_500_000, 'Rs. 1.25 crore'],
    [750, 'Rs. 750'],
  ])('%d -> %s', (v, expected) => {
    expect(formatCompactNPR(v)).toBe(expected);
  });
});

describe('parseAmount', () => {
  it.each([
    ['5000000', 5_000_000],
    ['50,00,000', 5_000_000],
    ['5,000,000', 5_000_000],
    ['Rs. 50,00,000', 5_000_000],
    ['rs 50,00,000', 5_000_000],
    ['NPR 5000000', 5_000_000],
    ['50 lakh', 5_000_000],
    ['1 crore', 10_000_000],
    ['1.5cr', 15_000_000],
    ['75k', 75_000],
    ['  1234.5 ', 1234.5],
  ])('%s -> %d', (raw, expected) => {
    expect(parseAmount(raw)).toBe(expected);
  });
  it.each(['', '  ', 'abc', '5 apples', '1.2.3'])('"%s" is NaN', (raw) => {
    expect(parseAmount(raw)).toBeNaN();
  });
});

describe('parseDecimal', () => {
  it('parses rates', () => {
    expect(parseDecimal('8.5')).toBe(8.5);
    expect(parseDecimal('9.99%')).toBe(9.99);
    expect(parseDecimal('.5')).toBe(0.5);
    expect(parseDecimal('')).toBeNaN();
    expect(parseDecimal('x')).toBeNaN();
  });
});

describe('toTermMonths', () => {
  it('normalises years and months', () => {
    expect(toTermMonths(20, 'years')).toBe(240);
    expect(toTermMonths(1.5, 'years')).toBe(18);
    expect(toTermMonths(18, 'months')).toBe(18);
    expect(Number.isInteger(toTermMonths(1.3, 'years'))).toBe(false);
  });
});

describe('formatTenure', () => {
  it('formats', () => {
    expect(formatTenure(240)).toBe('20 years');
    expect(formatTenure(18)).toBe('1 year 6 months');
    expect(formatTenure(7)).toBe('7 months');
    expect(formatTenure(12)).toBe('1 year');
  });
});

describe('buildShareText', () => {
  it('uses actual calculation values', () => {
    const result = calculateLoan({ principal: 5_000_000, annualInterestRate: 8.5, termMonths: 240 });
    const text = buildShareText(result, 'home');
    expect(text).toContain('Loan Amount: Rs. 50,00,000');
    expect(text).toContain('Interest Rate: 8.50% per annum');
    expect(text).toContain('Loan Tenure: 20 years');
    expect(text).toContain('Monthly EMI: Rs. 43,391.16');
    expect(text).toContain('Loan Type: Home loan');
    expect(text).toContain('Estimate only');
  });
});
