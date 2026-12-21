import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { createRoutes } from './app/router.tsx';
import { createI18n } from './i18n/i18n.ts';
import './styles/global.scss';

const container = document.getElementById('root');
if (!container) throw new Error('index.html has no #root element');

const i18n = await createI18n();
const router = createBrowserRouter(createRoutes(i18n));

createRoot(container).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <RouterProvider router={router} />
    </I18nextProvider>
  </StrictMode>,
);
