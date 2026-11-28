import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { CalculatorPage } from '../pages/CalculatorPage';
import { HomePage } from '../pages/HomePage';
import { ConvertersHubPage } from '../pages/ConvertersHubPage';
import { LandConverterPage } from '../pages/LandConverterPage';
import { AboutPage, ContactPage, DisclaimerPage, NotFoundPage, PrivacyPage } from '../pages/StaticPages';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/emi', element: <CalculatorPage /> },
      { path: '/converters', element: <ConvertersHubPage /> },
      { path: '/converters/:slug', element: <LandConverterPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      { path: '/disclaimer', element: <DisclaimerPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL });
