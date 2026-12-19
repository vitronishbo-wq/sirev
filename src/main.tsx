import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silent fallback if SW registration is unavailable in preview iframe
      });
    } else {
      navigator.serviceWorker.getRegistrations().then(async (registrations) => {
        if (registrations.length > 0) {
          await Promise.all(registrations.map((registration) => registration.unregister()));
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((key) => caches.delete(key)));
          }
          if (!sessionStorage.getItem('sirev_sw_reset')) {
            sessionStorage.setItem('sirev_sw_reset', '1');
            window.location.reload();
          }
        }
      });
    }
  });
}
