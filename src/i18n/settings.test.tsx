import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppProviders } from './Providers';
import { DICTIONARIES } from './dictionary';
import { Header } from '../components/layout/Header';
import { HomePage } from '../pages/HomePage';
import { CalculatorPage } from '../pages/CalculatorPage';

function renderApp(path = '/') {
  const user = userEvent.setup();
  render(
    <AppProviders>
      <MemoryRouter initialEntries={[path]}>
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/emi" element={<CalculatorPage />} />
        </Routes>
      </MemoryRouter>
    </AppProviders>,
  );
  return user;
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.documentElement.lang = 'en';
});

describe('language switch', () => {
  it('switches the UI to Nepali and back, and remembers the choice', async () => {
    const user = renderApp();
    expect(screen.getByRole('heading', { name: 'EMI Calculator' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'नेपाली' }));
    expect(screen.getByRole('heading', { name: 'EMI क्याल्कुलेटर' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'जग्गा रूपान्तरण' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('ne');
    expect(localStorage.getItem('emi-nepal-lang')).toBe('ne');
    expect(screen.getByRole('button', { name: 'नेपाली' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { name: 'EMI Calculator' })).toBeInTheDocument();
  });

  it('starts in the saved language', () => {
    localStorage.setItem('emi-nepal-lang', 'ne');
    renderApp();
    expect(screen.getByRole('heading', { name: 'जग्गा रूपान्तरण' })).toBeInTheDocument();
  });

  it('calculator works in Nepali, including translated validation errors', async () => {
    localStorage.setItem('emi-nepal-lang', 'ne');
    const user = renderApp('/emi');
    await user.click(screen.getByRole('button', { name: /EMI निकाल्नुहोस्/ }));
    expect(screen.getByText('Rs. 43,391.16')).toBeInTheDocument();
    expect(screen.getByText(/8.5% प्रति वर्ष · 20 वर्ष \(240 किस्ता\)/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /रिसेट/ }));
    await user.click(screen.getByRole('button', { name: /EMI निकाल्नुहोस्/ }));
    expect(screen.getByText('कर्जा रकम लेख्नुहोस्।')).toBeInTheDocument();
  });

  it('every English validation message has a Nepali translation', () => {
    const messages = [
      'Enter a loan amount.',
      'Loan amount must be greater than zero.',
      'Loan amount cannot exceed Rs. 100 crore.',
      'Enter an annual interest rate.',
      'Interest rate cannot be negative.',
      'Interest rate cannot exceed 100%.',
      'Enter a loan term.',
      'Loan term must be a whole number of months.',
      'Loan term must be at least 1 month.',
      'Loan term cannot exceed 40 years.',
    ];
    for (const m of messages) expect(DICTIONARIES.ne.calc.errors[m]).toBeTruthy();
  });
});

describe('theme switch', () => {
  it('toggles light/dark on <html> and remembers it', async () => {
    const user = renderApp();
    expect(document.documentElement.dataset.theme).toBe('light');
    await user.click(screen.getByRole('button', { name: /switch to dark theme/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('emi-nepal-theme')).toBe('dark');
    await user.click(screen.getByRole('button', { name: /switch to light theme/i }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('starts in the theme set before first paint', () => {
    document.documentElement.dataset.theme = 'dark';
    renderApp();
    expect(screen.getByRole('button', { name: /switch to light theme/i })).toBeInTheDocument();
  });
});
