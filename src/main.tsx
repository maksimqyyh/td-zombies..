import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  window.location.protocol !== 'app:' &&
  window.location.protocol !== 'file:'
) {
  try {
    registerSW({ immediate: true });
  } catch {
    // Ignore SW registration issues in restricted embeds
  }
}

createRoot(document.getElementById('root')!).render(<App />);
