import './assets/main.css';
import { createRoot } from 'react-dom/client';
import { ThemeControllerProvider } from './context/ThemeController';
import { AppStateProvider } from './context/AppState';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';

createRoot(document.getElementById('root')!).render(
  <ThemeControllerProvider>
    <AppStateProvider>
      <RouterProvider router={router} />
    </AppStateProvider>
  </ThemeControllerProvider>
);
