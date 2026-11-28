import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CalculatorPage } from './CalculatorPage';

function setup() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <CalculatorPage />
    </MemoryRouter>,
  );
  return user;
}

const calcButton = () => screen.getByRole('button', { name: /calculate emi|recalculate/i });

describe('CalculatorPage', () => {
  it('shows results for the default inputs after Calculate', async () => {
    const user = setup();
    expect(screen.getByText(/your emi will appear here/i)).toBeInTheDocument();
    await user.click(calcButton());
    const result = screen.getByRole('region', { name: /monthly emi/i });
    expect(within(result).getByText('Rs. 43,391.16')).toBeInTheDocument();
    expect(within(result).getByText('Rs. 50,00,000')).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /reset/i }));
    await user.click(calcButton());
    expect(screen.getByText(/enter a loan amount/i)).toBeInTheDocument();
    expect(screen.getByText(/enter an annual interest rate/i)).toBeInTheDocument();
    expect(screen.getByText(/enter a loan term/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/loan amount/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('rejects a negative rate', async () => {
    const user = setup();
    const rate = screen.getByRole('textbox', { name: /annual interest rate/i });
    await user.clear(rate);
    await user.type(rate, '-2');
    await user.click(calcButton());
    expect(screen.getByText(/cannot be negative/i)).toBeInTheDocument();
  });

  it('accepts lakh wording and months, and recalculates on change', async () => {
    const user = setup();
    const amount = screen.getByLabelText(/loan amount/i);
    await user.clear(amount);
    await user.type(amount, '12 lakh');
    const rate = screen.getByRole('textbox', { name: /annual interest rate/i });
    await user.clear(rate);
    await user.type(rate, '0');
    const tenure = screen.getByRole('textbox', { name: /loan tenure/i });
    await user.clear(tenure);
    await user.type(tenure, '60');
    await user.click(screen.getByRole('radio', { name: /months/i }));
    await user.click(calcButton());
    expect(screen.getByText('Rs. 20,000.00')).toBeInTheDocument();

    // Change input -> stale notice -> recalculate.
    await user.clear(rate);
    await user.type(rate, '12');
    expect(screen.getByText(/inputs changed/i)).toBeInTheDocument();
    await user.click(calcButton());
    expect(screen.queryByText(/inputs changed/i)).not.toBeInTheDocument();
  });

  it('reset clears values and result', async () => {
    const user = setup();
    await user.click(calcButton());
    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(screen.getByLabelText(/loan amount/i)).toHaveValue('');
    expect(screen.getByText(/your emi will appear here/i)).toBeInTheDocument();
  });

  it('opens and closes the amortization schedule', async () => {
    const user = setup();
    await user.click(calcButton());
    const toggle = screen.getByRole('button', { name: /amortization schedule/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('row')).toHaveLength(241); // header + 240 months
    await user.click(toggle);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('copy falls back to clipboard and confirms', async () => {
    const user = setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await user.click(calcButton());
    await user.click(screen.getByRole('button', { name: /copy summary/i }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Monthly EMI: Rs. 43,391.16'));
    expect(await screen.findByText(/summary copied/i)).toBeInTheDocument();
  });

  it('switching loan type loads that category preset', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Bike' }));
    expect(screen.getByLabelText(/loan amount/i)).toHaveValue('3,00,000');
    expect(screen.getByRole('button', { name: 'Bike' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('sliders update the rate and tenure inputs, and typing moves the sliders', async () => {
    const user = setup();
    const rateSlider = screen.getByRole('slider', { name: /interest rate slider/i });
    fireEvent.change(rateSlider, { target: { value: '11.5' } });
    expect(screen.getByRole('textbox', { name: /annual interest rate/i })).toHaveValue('11.5');

    const tenureSlider = screen.getByRole('slider', { name: /tenure slider in years/i });
    expect(tenureSlider).toHaveAttribute('max', '40');
    fireEvent.change(tenureSlider, { target: { value: '15' } });
    expect(screen.getByRole('textbox', { name: /loan tenure/i })).toHaveValue('15');

    const rate = screen.getByRole('textbox', { name: /annual interest rate/i });
    await user.clear(rate);
    await user.type(rate, '9.25');
    expect(rateSlider).toHaveValue('9.25');

    await user.click(screen.getByRole('radio', { name: /months/i }));
    expect(screen.getByRole('slider', { name: /tenure slider in months/i })).toHaveAttribute('max', '480');
  });
});
