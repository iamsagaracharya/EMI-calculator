import { useMemo, useState } from 'react';
import {
  calculateLoan,
  generateAmortizationSchedule,
  validateLoanInput,
  type AmortizationRow,
  type EMIResult,
  type LoanInput,
  type LoanType,
  type ValidationErrors,
} from '../../services/emi';
import { parseAmount, parseDecimal, toTermMonths, type TenureUnit } from '../../utils/inputParser';
import { formatNumberNepali } from '../../utils/currency';
import { LOAN_TYPE_PRESETS } from './loanTypes';

export interface FormValues {
  loanType: LoanType;
  amount: string;
  rate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export const DEFAULT_VALUES: FormValues = {
  loanType: 'home',
  amount: '50,00,000',
  rate: '8.5',
  tenure: '20',
  tenureUnit: 'years',
};

export const EMPTY_VALUES: FormValues = {
  loanType: 'home',
  amount: '',
  rate: '',
  tenure: '',
  tenureUnit: 'years',
};

export interface Calculation {
  input: LoanInput;
  result: EMIResult;
  schedule: AmortizationRow[];
}

/** Converts raw form strings into a typed LoanInput (numbers only; never formatted strings). */
export function toLoanInput(v: FormValues): LoanInput {
  return {
    principal: parseAmount(v.amount),
    annualInterestRate: parseDecimal(v.rate),
    termMonths: toTermMonths(parseDecimal(v.tenure), v.tenureUnit),
    loanType: v.loanType,
  };
}

export function useCalculator(initial: FormValues = DEFAULT_VALUES) {
  const [values, setValues] = useState<FormValues>(initial);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [calculation, setCalculation] = useState<Calculation | null>(null);

  const input = useMemo(() => toLoanInput(values), [values]);
  const isStale =
    calculation !== null &&
    (calculation.input.principal !== input.principal ||
      calculation.input.annualInterestRate !== input.annualInterestRate ||
      calculation.input.termMonths !== input.termMonths ||
      calculation.input.loanType !== input.loanType);

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    // Clear the field's error as the user edits it.
    const field = key === 'amount' ? 'principal' : key === 'rate' ? 'annualInterestRate' : key === 'tenure' || key === 'tenureUnit' ? 'termMonths' : null;
    if (field && errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  /** Switch category and load its illustrative starting amount/term. */
  const selectLoanType = (loanType: LoanType) => {
    const preset = LOAN_TYPE_PRESETS[loanType];
    setValues((prev) => ({
      ...prev,
      loanType,
      amount: formatNumberNepali(preset.amount),
      tenure: String(preset.years),
      tenureUnit: 'years',
    }));
    setErrors({});
  };

  const calculate = (): boolean => {
    const validation = validateLoanInput(input);
    if (!validation.valid) {
      setErrors(validation.errors);
      return false;
    }
    setErrors({});
    setCalculation({
      input,
      result: calculateLoan(input),
      schedule: generateAmortizationSchedule(input),
    });
    return true;
  };

  const reset = () => {
    setValues(EMPTY_VALUES);
    setErrors({});
    setCalculation(null);
  };

  return { values, errors, input, calculation, isStale, update, selectLoanType, calculate, reset };
}
