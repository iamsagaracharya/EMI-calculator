import type { CSSProperties } from 'react';

interface Props {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  /** Current numeric value; NaN/out-of-range values are clamped for display only. */
  value: number;
  onChange: (value: number) => void;
  format: (value: number) => string;
}

/**
 * Secondary control for quick selection. The text input beside it stays the
 * source of truth for precise entry (values beyond the slider range can still be typed).
 */
export function RangeSlider({ id, label, min, max, step, value, onChange, format }: Props) {
  const shown = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
  const pct = ((shown - min) / (max - min)) * 100;

  return (
    <div className="mt-3">
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={shown}
        aria-label={label}
        aria-valuetext={format(shown)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range-slider w-full"
        style={{ '--fill': `${pct}%` } as CSSProperties}
      />
      <div className="mt-1 flex justify-between text-xs text-muted" aria-hidden="true">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}
