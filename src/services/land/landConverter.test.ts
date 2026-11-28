import { describe, expect, it } from 'vitest';
import {
  bkdToSquareFeet,
  buildLandShareText,
  convertEverywhere,
  convertFromSquareFeet,
  convertUnit,
  formatArea,
  rapdToSquareFeet,
  toHilly,
  toSquareFeet,
  toTerai,
} from './landConverter';

describe('constants and single-unit conversion', () => {
  it.each([
    ['ropani', 5476],
    ['aana', 342.25],
    ['paisa', 85.5625],
    ['daam', 21.390625],
    ['bigha', 72900],
    ['kattha', 3645],
    ['dhur', 182.25],
  ] as const)('1 %s = %d sq. ft.', (u, sqft) => {
    expect(toSquareFeet(1, u)).toBe(sqft);
  });

  it('hierarchies are internally consistent', () => {
    expect(convertUnit(1, 'ropani', 'aana')).toBe(16);
    expect(convertUnit(1, 'aana', 'paisa')).toBe(4);
    expect(convertUnit(1, 'paisa', 'daam')).toBe(4);
    expect(convertUnit(1, 'bigha', 'kattha')).toBe(20);
    expect(convertUnit(1, 'kattha', 'dhur')).toBe(20);
  });

  it('matches the plan matrix', () => {
    expect(convertUnit(1, 'bigha', 'ropani')).toBeCloseTo(13.3126, 4);
    expect(convertUnit(1, 'kattha', 'aana')).toBeCloseTo(10.6501, 4);
    expect(convertUnit(1, 'ropani', 'kattha')).toBeCloseTo(1.5023, 4);
    expect(convertUnit(1, 'ropani', 'sqm')).toBeCloseTo(508.74, 2);
    expect(convertUnit(1, 'aana', 'sqm')).toBeCloseTo(31.80, 2);
    expect(convertUnit(1, 'sqm', 'sqft')).toBeCloseTo(10.76391, 5);
    expect(convertUnit(1, 'sqm', 'daam')).toBeCloseTo(0.5032, 4);
  });

  it('negative or invalid input is treated as 0', () => {
    expect(toSquareFeet(-5, 'ropani')).toBe(0);
    expect(toSquareFeet('abc', 'ropani')).toBe(0);
    expect(toSquareFeet('1,000', 'sqft')).toBe(1000);
  });
});

describe('compound notation', () => {
  it('R-A-P-D and B-K-D to square feet', () => {
    expect(rapdToSquareFeet({ ropani: 1, aana: 2, paisa: 3, daam: 1 })).toBe(5476 + 684.5 + 256.6875 + 21.390625);
    expect(bkdToSquareFeet({ bigha: 1, kattha: 1, dhur: 1 })).toBe(72900 + 3645 + 182.25);
    expect(rapdToSquareFeet({ aana: '4', paisa: '2' })).toBe(1540.125);
  });

  it('boundary values roll over cleanly', () => {
    expect(toHilly(5476).formatted).toBe('1-0-0-0');
    expect(toHilly(16 * 342.25).formatted).toBe('1-0-0-0');
    expect(toTerai(72900).formatted).toBe('1-0-0');
    expect(toTerai(20 * 3645).formatted).toBe('1-0-0');
    expect(toHilly(5475.999999).formatted).toBe('1-0-0-0');
  });

  it('breaks down mixed values', () => {
    expect(toHilly(1540.125)).toMatchObject({ ropani: 0, aana: 4, paisa: 2, daam: 0 });
    expect(toHilly(rapdToSquareFeet({ ropani: 2, aana: 15, paisa: 3, daam: 3.5 })).formatted).toBe('2-15-3-3.5');
    expect(toTerai(bkdToSquareFeet({ bigha: 3, kattha: 19, dhur: 19.25 })).formatted).toBe('3-19-19.25');
  });

  it('1 Ropani in Terai units', () => {
    // 5476 / 182.25 = 30.0466 dhur = 1 kattha 10.05 dhur
    expect(toTerai(5476).formatted).toBe('0-1-10.05');
  });
});

describe('convertFromSquareFeet', () => {
  it('returns every unit', () => {
    const c = convertEverywhere(1, 'ropani');
    expect(c.allUnits.aana).toBe(16);
    expect(c.allUnits.sqft).toBe(5476);
    expect(c.hilly.formatted).toBe('1-0-0-0');
  });
  it('handles zero and garbage', () => {
    expect(convertFromSquareFeet(NaN).sqFt).toBe(0);
    expect(convertFromSquareFeet(-1).hilly.formatted).toBe('0-0-0-0');
  });
  it('share text uses actual values', () => {
    const t = buildLandShareText(convertEverywhere(1, 'bigha'));
    expect(t).toContain('Bigha-Kattha-Dhur: 1-0-0');
    expect(t).toContain('Square feet: 72,900');
  });
});

describe('formatArea', () => {
  it('groups and trims', () => {
    expect(formatArea(72900)).toBe('72,900');
    expect(formatArea(1234567.891234)).toBe('12,34,567.8912');
    expect(formatArea(0.5)).toBe('0.5');
  });
});
