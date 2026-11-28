import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { CalculatorPage } from '../pages/CalculatorPage';
import { AboutPage, ContactPage, DisclaimerPage, NotFoundPage, PrivacyPage } from '../pages/StaticPages';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <CalculatorPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      { path: '/disclaimer', element: <DisclaimerPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL });
