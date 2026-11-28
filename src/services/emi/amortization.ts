import { calculateRawEMI, monthlyRate } from './emiCalculator';
import { validateLoanInput } from './validation';
import type { AmortizationRow, LoanInput, YearSummary } from './types';

/**
 * Generates a month-by-month schedule.
 *
 * Rounding: all money is tracked in integer paisa to avoid floating-point drift.
 * - The regular payment is the exact EMI rounded to the nearest paisa.
 * - Each month's interest is balance × r, rounded to the nearest paisa.
 * - The final installment pays off exactly the remaining balance plus that
 *   month's interest, so the balance ends at 0 with no overpayment.
 */
export function generateAmortizationSchedule(input: LoanInput): AmortizationRow[] {
  const validation = validateLoanInput(input);
  if (!validation.valid) {
    throw new RangeError(Object.values(validation.errors).join(' '));
  }

  const r = monthlyRate(input.annualInterestRate);
  const n = input.termMonths;
  const paymentPaisa = Math.round(calculateRawEMI(input) * 100);
  let balancePaisa = Math.round(input.principal * 100);

  const rows: AmortizationRow[] = [];
  for (let month = 1; month <= n; month++) {
    const interestPaisa = Math.round(balancePaisa * r);
    const isLast = month === n;
    let principalPaisa = isLast ? balancePaisa : paymentPaisa - interestPaisa;
    // Guard: never pay more principal than is owed (can happen with rounding on tiny loans).
    if (principalPaisa > balancePaisa) principalPaisa = balancePaisa;
    const thisPaymentPaisa = principalPaisa + interestPaisa;
    balancePaisa -= principalPaisa;

    rows.push({
      month,
      payment: thisPaymentPaisa / 100,
      principalPaid: principalPaisa / 100,
      interestPaid: interestPaisa / 100,
      remainingBalance: balancePaisa / 100,
    });
    if (balancePaisa === 0 && !isLast) {
      // Loan fully repaid early due to rounding; stop.
      break;
    }
  }
  return rows;
}

/** Groups a monthly schedule into loan years (year 1 = months 1–12). */
export function summarizeByYear(schedule: AmortizationRow[]): YearSummary[] {
  const years: YearSummary[] = [];
  for (const row of schedule) {
    const year = Math.ceil(row.month / 12);
    let entry = years[year - 1];
    if (!entry) {
      entry = { year, principalPaid: 0, interestPaid: 0, remainingBalance: 0 };
      years[year - 1] = entry;
    }
    entry.principalPaid = Math.round((entry.principalPaid + row.principalPaid) * 100) / 100;
    entry.interestPaid = Math.round((entry.interestPaid + row.interestPaid) * 100) / 100;
    entry.remainingBalance = row.remainingBalance;
  }
  return years;
}
