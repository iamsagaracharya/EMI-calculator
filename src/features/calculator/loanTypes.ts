import type { LoanType } from '../../services/emi';

export const LOAN_TYPE_LABELS: Record<LoanType, string> = {
  home: 'Home loan',
  car: 'Car loan',
  bike: 'Bike loan',
  personal: 'Personal loan',
  business: 'Business loan',
  education: 'Education loan',
  ev: 'EV loan',
  other: 'Other',
};

export const LOAN_TYPES = Object.keys(LOAN_TYPE_LABELS) as LoanType[];

/**
 * Starting values per category. These are illustrative defaults only —
 * not lender rates — and the user can change all of them.
 */
export const LOAN_TYPE_PRESETS: Record<LoanType, { amount: number; years: number }> = {
  home: { amount: 5_000_000, years: 20 },
  car: { amount: 3_000_000, years: 7 },
  bike: { amount: 300_000, years: 3 },
  personal: { amount: 500_000, years: 5 },
  business: { amount: 2_000_000, years: 5 },
  education: { amount: 1_500_000, years: 7 },
  ev: { amount: 3_500_000, years: 7 },
  other: { amount: 1_000_000, years: 5 },
};
