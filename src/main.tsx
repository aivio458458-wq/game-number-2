import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register service worker using deployment-relative URL & scope for GitHub Pages subpath hosting
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swUrl = new URL('./service-worker.js', window.location.href);
    navigator.serviceWorker
      .register(swUrl.href, {scope: './'})
      .catch(() => {
        // Offline registration failures should not block gameplay
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
