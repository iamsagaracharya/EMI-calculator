import type { FormEvent } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { LIMITS, type LoanInput, type LoanType, type ValidationErrors } from '../../../services/emi';
import { formatCompactNPR } from '../../../utils/currency';
import type { TenureUnit } from '../../../utils/inputParser';
import { useI18n } from '../../../i18n/context';
import { LOAN_TYPES } from '../loanTypes';
import type { FormValues } from '../useCalculator';
import { RangeSlider } from './RangeSlider';

interface Props {
  values: FormValues;
  errors: ValidationErrors;
  input: LoanInput;
  hasResult: boolean;
  onChange: <K extends keyof FormValues>(key: K, value: FormValues[K]) => void;
  onLoanTypeChange: (t: LoanType) => void;
  onSubmit: () => void;
  onReset: () => void;
}

/** Slider covers common rates; any rate up to the validation limit can still be typed. */
const RATE_SLIDER = { min: 0, max: 20, step: 0.05 };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-error">
      {message}
    </p>
  );
}

const chip = (active: boolean) =>
  `min-h-9 rounded-full border px-3 text-sm font-medium transition-colors ${
    active ? 'border-primary bg-primary text-white' : 'border-border bg-surface text-text hover:border-primary/40'
  }`;

export function CalculatorForm({ values, errors, input, hasResult, onChange, onLoanTypeChange, onSubmit, onReset }: Props) {
  const { t } = useI18n();
  const err = (m?: string) => (m ? (t.calc.errors[m] ?? m) : undefined);
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const amountHint =
    Number.isFinite(input.principal) && input.principal > 0
      ? formatCompactNPR(input.principal, { words: t.compact })
      : t.calc.amountHint;
  const validTerm = Number.isInteger(input.termMonths) && input.termMonths > 0;
  const unitWord = values.tenureUnit === 'years' ? t.calc.yearsLower : t.calc.monthsLower;

  return (
    <form onSubmit={handleSubmit} noValidate className="card p-5 md:p-6" aria-labelledby="form-title">
      <h2 id="form-title" className="mb-5 text-lg font-semibold text-primary">
        {t.calc.formTitle}
      </h2>

      <fieldset className="mb-5">
        <legend className="mb-2 text-sm font-medium">{t.calc.loanType}</legend>
        <div className="flex flex-wrap gap-2">
          {LOAN_TYPES.map((lt) => (
            <button
              key={lt}
              type="button"
              aria-pressed={values.loanType === lt}
              className={chip(values.loanType === lt)}
              onClick={() => onLoanTypeChange(lt)}
            >
              {t.loanTypesShort[lt]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mb-5">
        <label htmlFor="amount" className="mb-1.5 block text-sm font-medium">
          {t.calc.amount}
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">Rs.</span>
          <input
            id="amount"
            name="amount"
            className="input pl-11 tabular-nums"
            inputMode="decimal"
            autoComplete="off"
            value={values.amount}
            onChange={(e) => onChange('amount', e.target.value)}
            aria-invalid={!!errors.principal}
            aria-describedby={errors.principal ? 'amount-error' : 'amount-hint'}
          />
        </div>
        {errors.principal ? (
          <FieldError id="amount-error" message={err(errors.principal)} />
        ) : (
          <p id="amount-hint" className="mt-1.5 text-sm text-muted">{amountHint}</p>
        )}
      </div>

      <div className="mb-5">
        <p id="rate-heading" className="mb-1 text-sm font-medium">
          {t.calc.rate}
        </p>
        <RangeSlider
          id="rate-slider"
          label={t.calc.rateSlider}
          min={RATE_SLIDER.min}
          max={RATE_SLIDER.max}
          step={RATE_SLIDER.step}
          value={input.annualInterestRate}
          onChange={(v) => onChange('rate', String(Math.round(v * 100) / 100))}
          format={(v) => `${v}%`}
        />
        <label id="rate-manual" htmlFor="rate" className="mt-3 mb-1.5 block text-sm text-muted">
          {t.calc.enterManually}
        </label>
        <div className="relative">
          <input
            id="rate"
            name="rate"
            className="input pr-10 tabular-nums"
            inputMode="decimal"
            autoComplete="off"
            placeholder="8.5"
            value={values.rate}
            onChange={(e) => onChange('rate', e.target.value)}
            aria-labelledby="rate-heading rate-manual"
            aria-invalid={!!errors.annualInterestRate}
            aria-describedby={errors.annualInterestRate ? 'rate-error' : undefined}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">%</span>
        </div>
        <FieldError id="rate-error" message={err(errors.annualInterestRate)} />
      </div>

      <div className="mb-6">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p id="tenure-heading" className="text-sm font-medium">
            {t.calc.tenure}
          </p>
          <div role="radiogroup" aria-label={t.calc.tenureUnit} className="flex shrink-0 rounded-lg border border-border p-1">
            {(['years', 'months'] as TenureUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                role="radio"
                aria-checked={values.tenureUnit === u}
                onClick={() => onChange('tenureUnit', u)}
                className={`min-h-8 rounded-md px-3 text-sm font-medium ${
                  values.tenureUnit === u ? 'bg-primary text-white' : 'text-muted hover:text-text'
                }`}
              >
                {u === 'years' ? t.calc.years : t.calc.months}
              </button>
            ))}
          </div>
        </div>
        <RangeSlider
          id="tenure-slider"
          label={t.calc.tenureSlider(unitWord)}
          min={1}
          max={values.tenureUnit === 'years' ? LIMITS.maxTermMonths / 12 : LIMITS.maxTermMonths}
          step={1}
          value={Number(values.tenure)}
          onChange={(v) => onChange('tenure', String(v))}
          format={(v) => `${v} ${values.tenureUnit === 'years' ? t.calc.yrShort : t.calc.moShort}`}
        />
        <label id="tenure-manual" htmlFor="tenure" className="mt-3 mb-1.5 block text-sm text-muted">
          {t.calc.enterManuallyIn(unitWord)}
        </label>
        <input
          id="tenure"
          name="tenure"
          className="input tabular-nums"
          inputMode="decimal"
          autoComplete="off"
          placeholder={values.tenureUnit === 'years' ? '20' : '240'}
          value={values.tenure}
          onChange={(e) => onChange('tenure', e.target.value)}
          aria-labelledby="tenure-heading tenure-manual"
          aria-invalid={!!errors.termMonths}
          aria-describedby={errors.termMonths ? 'tenure-error' : validTerm ? 'tenure-hint' : undefined}
        />
        {errors.termMonths ? (
          <FieldError id="tenure-error" message={err(errors.termMonths)} />
        ) : (
          validTerm && (
            <p id="tenure-hint" className="mt-1.5 text-sm text-muted">
              {t.tenure(Math.floor(input.termMonths / 12), input.termMonths % 12)} · {t.calc.installments(input.termMonths)}
            </p>
          )
        )}
      </div>

      <div className="flex gap-3">
        <button type="submit" className="btn-primary flex-1">
          <Calculator size={18} aria-hidden="true" />
          {hasResult ? t.calc.recalculate : t.calc.calculate}
        </button>
        <button type="button" className="btn-secondary" onClick={onReset}>
          <RotateCcw size={18} aria-hidden="true" />
          {t.calc.reset}
        </button>
      </div>
    </form>
  );
}
