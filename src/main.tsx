import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register the service worker in production builds only, so the app works
// offline and is installable as a PWA. Dev mode stays uncached.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline support is best-effort; the app works fine without it.
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
