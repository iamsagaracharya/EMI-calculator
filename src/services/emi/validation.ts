import { LIMITS } from './limits';
import type { LoanInput, ValidationErrors, ValidationResult } from './types';

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * Validates a loan input. Policy: zero principal is rejected (a loan must be > 0).
 * Missing values arrive as NaN / undefined and are reported as required.
 */
export function validateLoanInput(input: Partial<LoanInput>): ValidationResult {
  const errors: ValidationErrors = {};
  const { principal, annualInterestRate, termMonths } = input;

  if (!isNumber(principal)) {
    errors.principal = 'Enter a loan amount.';
  } else if (principal <= 0) {
    errors.principal = 'Loan amount must be greater than zero.';
  } else if (principal < LIMITS.minPrincipal) {
    errors.principal = `Loan amount must be at least Rs. ${LIMITS.minPrincipal}.`;
  } else if (principal > LIMITS.maxPrincipal) {
    errors.principal = 'Loan amount cannot exceed Rs. 100 crore.';
  }

  if (!isNumber(annualInterestRate)) {
    errors.annualInterestRate = 'Enter an annual interest rate.';
  } else if (annualInterestRate < LIMITS.minRate) {
    errors.annualInterestRate = 'Interest rate cannot be negative.';
  } else if (annualInterestRate > LIMITS.maxRate) {
    errors.annualInterestRate = `Interest rate cannot exceed ${LIMITS.maxRate}%.`;
  }

  if (!isNumber(termMonths)) {
    errors.termMonths = 'Enter a loan term.';
  } else if (!Number.isInteger(termMonths)) {
    errors.termMonths = 'Loan term must be a whole number of months.';
  } else if (termMonths < LIMITS.minTermMonths) {
    errors.termMonths = 'Loan term must be at least 1 month.';
  } else if (termMonths > LIMITS.maxTermMonths) {
    errors.termMonths = `Loan term cannot exceed ${LIMITS.maxTermMonths / 12} years.`;
  }

  return Object.keys(errors).length === 0
    ? { valid: true, errors: {} }
    : { valid: false, errors };
}
