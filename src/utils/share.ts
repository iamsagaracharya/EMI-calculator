import type { EMIResult, LoanType } from '../services/emi';
import { LOAN_TYPE_LABELS } from '../features/calculator/loanTypes';
import { formatNPR } from './currency';
import { formatTenure } from './tenure';

/** Builds share text from actual calculation values (never hardcoded). */
export function buildShareText(result: EMIResult, loanType?: LoanType): string {
  const lines = [
    'EMI Nepal — Loan Estimate',
    '',
    ...(loanType ? [`Loan Type: ${LOAN_TYPE_LABELS[loanType]}`] : []),
    `Loan Amount: ${formatNPR(result.principal)}`,
    `Interest Rate: ${result.annualInterestRate.toFixed(2)}% per annum`,
    `Loan Tenure: ${formatTenure(result.termMonths)}`,
    '',
    `Monthly EMI: ${formatNPR(result.monthlyEMI, { decimals: 2 })}`,
    `Total Interest: ${formatNPR(result.totalInterest, { decimals: 2 })}`,
    `Total Repayment: ${formatNPR(result.totalPayment, { decimals: 2 })}`,
    '',
    'Estimate only. Actual bank terms may differ.',
  ];
  return lines.join('\n');
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/** Uses the Web Share API where available; falls back to clipboard. */
export async function shareText(text: string): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'EMI Nepal — Loan Estimate', text });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
      // Otherwise fall back to clipboard.
    }
  }
  return (await copyToClipboard(text)) ? 'copied' : 'failed';
}
