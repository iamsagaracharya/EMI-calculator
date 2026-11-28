import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LandConverterPage } from './LandConverterPage';
import { ConvertersHubPage } from './ConvertersHubPage';
import { CalculatorPage } from './CalculatorPage';
import { HomePage } from './HomePage';
import { ALL_CONVERTERS } from '../features/land/converters';

function renderAt(path: string) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/emi" element={<CalculatorPage />} />
        <Route path="/converters" element={<ConvertersHubPage />} />
        <Route path="/converters/:slug" element={<LandConverterPage />} />
      </Routes>
    </MemoryRouter>,
  );
  return user;
}

describe('Converters hub', () => {
  it('lists a link button for every converter', () => {
    renderAt('/converters');
    for (const c of ALL_CONVERTERS) {
      expect(screen.getByRole('link', { name: new RegExp(c.title.replace(/[()↔→]/g, '.')) })).toHaveAttribute(
        'href',
        `/converters/${c.slug}`,
      );
    }
  });

  it('opens a converter page from its button', async () => {
    const user = renderAt('/converters');
    await user.click(screen.getByRole('link', { name: /Bigha-Kattha-Dhur/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Bigha-Kattha-Dhur' })).toBeInTheDocument();
  });

  it('home page shows only the two tool buttons, which open their pages', async () => {
    const user = renderAt('/');
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(screen.getByRole('link', { name: /EMI Calculator/ })).toHaveAttribute('href', '/emi');
    expect(screen.getByRole('link', { name: /Land Converter/ })).toHaveAttribute('href', '/converters');
    expect(screen.getByText(/Month-by-month repayment schedule/)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Land Converter/ }));
    expect(screen.getByRole('heading', { level: 1, name: /Land measurement converters/ })).toBeInTheDocument();
  });
});

describe('Converter pages', () => {
  it('every converter page renders', () => {
    for (const c of ALL_CONVERTERS) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[`/converters/${c.slug}`]}>
          <Routes>
            <Route path="/converters/:slug" element={<LandConverterPage />} />
          </Routes>
        </MemoryRouter>,
      );
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(c.title);
      unmount();
    }
  });

  it('all-units: 1 Ropani shows 5,476 sq. ft. and 1-0-0-0', () => {
    renderAt('/converters/all-units');
    expect(screen.getByText('1-0-0-0')).toBeInTheDocument();
    expect(screen.getAllByText('5,476').length).toBeGreaterThan(0);
  });

  it('hilly: 16 Aana rolls over to 1 Ropani', async () => {
    const user = renderAt('/converters/ropani-aana-paisa-daam');
    await user.clear(screen.getByLabelText(/^Ropani/));
    await user.clear(screen.getByLabelText(/^Aana/));
    await user.type(screen.getByLabelText(/^Aana/), '16');
    expect(screen.getByText('1-0-0-0')).toBeInTheDocument();
  });

  it('terai: 20 Kattha rolls over to 1 Bigha', async () => {
    const user = renderAt('/converters/bigha-kattha-dhur');
    await user.clear(screen.getByLabelText(/^Bigha/));
    await user.clear(screen.getByLabelText(/^Kattha/));
    await user.type(screen.getByLabelText(/^Kattha/), '20');
    expect(screen.getByText('1-0-0')).toBeInTheDocument();
  });

  it('pair: converts both ways and swaps', async () => {
    const user = renderAt('/converters/ropani-to-sqft');
    const ropani = screen.getByRole('textbox', { name: /Ropani/ });
    const sqft = screen.getByRole('textbox', { name: /Square feet/ });
    expect(sqft).toHaveValue('5476');
    await user.clear(sqft);
    await user.type(sqft, '10952');
    expect(ropani).toHaveValue('2');
    await user.click(screen.getByRole('button', { name: /swap units/i }));
    expect(screen.getByRole('textbox', { name: /Square feet/ })).toHaveValue('10952');
  });

  it('price → EMI pre-fills the calculator', async () => {
    const user = renderAt('/converters/land-price-to-emi');
    // 4 Aana × Rs. 35,00,000 per Aana = Rs. 1,40,00,000
    expect(screen.getByText('Rs. 1,40,00,000')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /calculate emi for this amount/i }));
    expect(screen.getByRole('textbox', { name: /loan amount/i })).toHaveValue('1,40,00,000');
  });

  it('unknown slug shows not found', () => {
    renderAt('/converters/nope');
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
