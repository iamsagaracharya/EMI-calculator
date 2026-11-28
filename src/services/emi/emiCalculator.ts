import { generateAmortizationSchedule } from './amortization';
import { validateLoanInput } from './validation';
import type { EMIResult, LoanInput } from './types';

/** Monthly rate as a decimal: R / (12 × 100). */
export const monthlyRate = (annualInterestRate: number): number => annualInterestRate / 12 / 100;

/**
 * Exact (unrounded) reducing-balance EMI.
 * EMI = P·r·(1+r)^n / ((1+r)^n − 1), or P / n when r = 0.
 */
export function calculateRawEMI({ principal, annualInterestRate, termMonths }: LoanInput): number {
  const r = monthlyRate(annualInterestRate);
  const n = termMonths;
  if (r === 0) return principal / n;
  const growth = Math.pow(1 + r, n);
  return (principal * r * growth) / (growth - 1);
}

/** Round to paisa (2 decimal places). */
export const roundToPaisa = (value: number): number => Math.round(value * 100) / 100;

function assertValid(input: LoanInput): void {
  const result = validateLoanInput(input);
  if (!result.valid) {
    throw new RangeError(Object.values(result.errors).join(' '));
  }
}

/** Regular monthly installment, rounded to paisa. */
export function calculateEMI(input: LoanInput): number {
  assertValid(input);
  return roundToPaisa(calculateRawEMI(input));
}

/**
 * Full result. Convention: totals are accumulated from the paisa-rounded
 * amortization schedule, so the displayed schedule always reconciles to the
 * displayed totals. See README "Rounding convention".
 */
export function calculateLoan(input: LoanInput): EMIResult {
  assertValid(input);
  const schedule = generateAmortizationSchedule(input);
  let totalPaymentPaisa = 0;
  let totalInterestPaisa = 0;
  for (const row of schedule) {
    totalPaymentPaisa += Math.round(row.payment * 100);
    totalInterestPaisa += Math.round(row.interestPaid * 100);
  }
  return {
    monthlyEMI: schedule[0].payment,
    finalPayment: schedule[schedule.length - 1].payment,
    principal: input.principal,
    totalInterest: totalInterestPaisa / 100,
    totalPayment: totalPaymentPaisa / 100,
    annualInterestRate: input.annualInterestRate,
    termMonths: input.termMonths,
  };
}

export const calculateTotalInterest = (input: LoanInput): number => calculateLoan(input).totalInterest;

export const calculateTotalPayment = (input: LoanInput): number => calculateLoan(input).totalPayment;
