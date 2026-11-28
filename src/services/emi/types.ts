export type LoanType =
  | 'home'
  | 'car'
  | 'bike'
  | 'personal'
  | 'business'
  | 'education'
  | 'ev'
  | 'other';

export interface LoanInput {
  /** Principal in NPR. */
  principal: number;
  /** Annual percentage rate, e.g. 8.5 for 8.5%. */
  annualInterestRate: number;
  /** Total number of monthly installments. */
  termMonths: number;
  loanType?: LoanType;
}

export interface EMIResult {
  /** Regular monthly installment, rounded to paisa (2 dp). */
  monthlyEMI: number;
  principal: number;
  /** Sum of the interest column of the schedule. */
  totalInterest: number;
  /** Sum of all payments in the schedule (principal + interest). */
  totalPayment: number;
  annualInterestRate: number;
  termMonths: number;
  /** The last installment, which may differ slightly from monthlyEMI because of rounding. */
  finalPayment: number;
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export interface YearSummary {
  year: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export type LoanInputField = 'principal' | 'annualInterestRate' | 'termMonths';

export type ValidationErrors = Partial<Record<LoanInputField, string>>;

export type ValidationResult =
  | { valid: true; errors: Record<string, never> }
  | { valid: false; errors: ValidationErrors };
