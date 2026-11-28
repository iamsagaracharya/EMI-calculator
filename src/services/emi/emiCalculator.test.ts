import { describe, expect, it } from 'vitest';
import {
  calculateEMI,
  calculateLoan,
  calculateRawEMI,
  calculateTotalInterest,
  calculateTotalPayment,
  generateAmortizationSchedule,
  summarizeByYear,
  validateLoanInput,
} from './index';
import type { LoanInput } from './types';

const standard: LoanInput = { principal: 5_000_000, annualInterestRate: 8.5, termMonths: 240 };

const sumPaisa = (xs: number[]) => xs.reduce((a, x) => a + Math.round(x * 100), 0) / 100;

describe('calculateEMI', () => {
  it('standard loan: NPR 50 lakh, 8.5%, 20 years ≈ 43,391.16', () => {
    expect(calculateEMI(standard)).toBe(43391.16);
    expect(calculateRawEMI(standard)).toBeCloseTo(43391.1617, 3);
  });

  it('zero interest: NPR 12 lakh, 0%, 60 months = 20,000', () => {
    expect(calculateEMI({ principal: 1_200_000, annualInterestRate: 0, termMonths: 60 })).toBe(20000);
  });

  it('1-year term: NPR 5 lakh, 12%, 12 months = 44,424.39 with 12 payments', () => {
    const input = { principal: 500_000, annualInterestRate: 12, termMonths: 12 };
    expect(calculateEMI(input)).toBe(44424.39);
    expect(generateAmortizationSchedule(input)).toHaveLength(12);
  });

  it('long term: NPR 1 crore, 8%, 30 years = 73,376.46 with 360 payments', () => {
    const input = { principal: 10_000_000, annualInterestRate: 8, termMonths: 360 };
    expect(calculateEMI(input)).toBe(73376.46);
    expect(generateAmortizationSchedule(input)).toHaveLength(360);
  });

  it('decimal rate: NPR 10 lakh, 8.75%, 60 months = 20,637.23', () => {
    expect(calculateEMI({ principal: 1_000_000, annualInterestRate: 8.75, termMonths: 60 })).toBe(20637.23);
  });

  it('single-month loan repays principal plus one month interest', () => {
    expect(calculateEMI({ principal: 120_000, annualInterestRate: 12, termMonths: 1 })).toBe(121200);
  });

  it('throws on invalid input', () => {
    expect(() => calculateEMI({ principal: -1, annualInterestRate: 8, termMonths: 12 })).toThrow(RangeError);
  });
});

describe('validateLoanInput', () => {
  it('accepts a valid loan', () => {
    expect(validateLoanInput(standard).valid).toBe(true);
  });
  it('rejects zero principal (policy: loan must be > 0)', () => {
    const r = validateLoanInput({ ...standard, principal: 0 });
    expect(r.valid).toBe(false);
    expect(r.errors.principal).toBeDefined();
  });
  it('rejects negative principal', () => {
    expect(validateLoanInput({ ...standard, principal: -100 }).errors.principal).toBeDefined();
  });
  it('rejects negative rate', () => {
    expect(validateLoanInput({ ...standard, annualInterestRate: -1 }).errors.annualInterestRate).toBeDefined();
  });
  it('rejects rate above 100%', () => {
    expect(validateLoanInput({ ...standard, annualInterestRate: 101 }).errors.annualInterestRate).toBeDefined();
  });
  it('rejects empty amount (NaN)', () => {
    expect(validateLoanInput({ ...standard, principal: NaN }).errors.principal).toMatch(/enter/i);
  });
  it('rejects missing amount (undefined)', () => {
    expect(validateLoanInput({ annualInterestRate: 8, termMonths: 12 }).errors.principal).toBeDefined();
  });
  it('rejects zero term', () => {
    expect(validateLoanInput({ ...standard, termMonths: 0 }).errors.termMonths).toBeDefined();
  });
  it('rejects fractional months', () => {
    expect(validateLoanInput({ ...standard, termMonths: 12.5 }).errors.termMonths).toBeDefined();
  });
  it('rejects term over 40 years', () => {
    expect(validateLoanInput({ ...standard, termMonths: 481 }).errors.termMonths).toBeDefined();
  });
  it('rejects amount over 100 crore', () => {
    expect(validateLoanInput({ ...standard, principal: 1_000_000_001 }).errors.principal).toBeDefined();
  });
});

describe('generateAmortizationSchedule', () => {
  const cases: LoanInput[] = [
    standard,
    { principal: 1_200_000, annualInterestRate: 0, termMonths: 60 },
    { principal: 500_000, annualInterestRate: 12, termMonths: 12 },
    { principal: 10_000_000, annualInterestRate: 8, termMonths: 360 },
    { principal: 1_000_000, annualInterestRate: 8.75, termMonths: 60 },
    { principal: 100, annualInterestRate: 0, termMonths: 3 },
    { principal: 999_999.99, annualInterestRate: 13.33, termMonths: 77 },
    { principal: 1, annualInterestRate: 50, termMonths: 480 },
  ];

  it.each(cases)('principal reconciles, ends at zero, no overpayment: %o', (input) => {
    const schedule = generateAmortizationSchedule(input);
    const last = schedule[schedule.length - 1];

    // Sum of principal equals the loan.
    expect(sumPaisa(schedule.map((r) => r.principalPaid))).toBe(input.principal);
    // Final balance is exactly zero.
    expect(last.remainingBalance).toBe(0);
    // No negative balances or components anywhere.
    for (const row of schedule) {
      expect(row.remainingBalance).toBeGreaterThanOrEqual(0);
      expect(row.principalPaid).toBeGreaterThanOrEqual(0);
      expect(row.interestPaid).toBeGreaterThanOrEqual(0);
      expect(Math.round(row.payment * 100)).toBe(
        Math.round(row.principalPaid * 100) + Math.round(row.interestPaid * 100),
      );
    }
  });

  it('first-month interest equals balance × r', () => {
    const [first] = generateAmortizationSchedule(standard);
    expect(first.interestPaid).toBeCloseTo((5_000_000 * 8.5) / 1200, 2);
  });

  it('final payment differs from EMI by only accumulated paisa rounding (≤ Rs. 0.01 per month)', () => {
    const schedule = generateAmortizationSchedule(standard);
    const emi = schedule[0].payment;
    expect(Math.abs(schedule[schedule.length - 1].payment - emi)).toBeLessThanOrEqual(0.01 * schedule.length);
  });
});

describe('calculateLoan totals', () => {
  it('totals are accumulated from the schedule and reconcile', () => {
    const result = calculateLoan(standard);
    const schedule = generateAmortizationSchedule(standard);
    expect(result.totalPayment).toBe(sumPaisa(schedule.map((r) => r.payment)));
    expect(result.totalInterest).toBe(sumPaisa(schedule.map((r) => r.interestPaid)));
    expect(Math.round((result.totalPayment - result.totalInterest) * 100) / 100).toBe(standard.principal);
  });

  it('totals are close to EMI × n − P (formula convention)', () => {
    const result = calculateLoan(standard);
    const formulaTotal = calculateRawEMI(standard) * 240;
    expect(Math.abs(result.totalPayment - formulaTotal)).toBeLessThan(1);
    expect(calculateTotalPayment(standard)).toBe(result.totalPayment);
    expect(calculateTotalInterest(standard)).toBe(result.totalInterest);
  });

  it('zero-interest totals have no interest', () => {
    const result = calculateLoan({ principal: 1_200_000, annualInterestRate: 0, termMonths: 60 });
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(1_200_000);
  });
});

describe('summarizeByYear', () => {
  it('groups 240 months into 20 years that reconcile', () => {
    const schedule = generateAmortizationSchedule(standard);
    const years = summarizeByYear(schedule);
    expect(years).toHaveLength(20);
    expect(sumPaisa(years.map((y) => y.principalPaid))).toBe(5_000_000);
    expect(years[19].remainingBalance).toBe(0);
  });

  it('handles a partial final year', () => {
    const years = summarizeByYear(generateAmortizationSchedule({ principal: 100000, annualInterestRate: 10, termMonths: 18 }));
    expect(years).toHaveLength(2);
  });
});
