/**
 * Product limits that guard against accidental extreme inputs.
 * Documented in README.md.
 */
export const LIMITS = {
  /** Rs. 1 (minimum meaningful loan). */
  minPrincipal: 1,
  /** Rs. 100 crore. */
  maxPrincipal: 1_000_000_000,
  minRate: 0,
  maxRate: 100,
  minTermMonths: 1,
  /** 40 years. */
  maxTermMonths: 480,
} as const;
