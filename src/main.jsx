import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App.jsx';

// Safely unregister any legacy PWA service worker and remove only obsolete PWA caches
if (typeof window !== 'undefined') {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => Promise.all(registrations.map((reg) => reg.unregister())))
      .catch(() => {});
  }
  if ('caches' in window) {
    const legacyPrefixes = ['happybunk-', 'workbox-', 'google-fonts-cache', 'gstatic-fonts-cache'];
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => legacyPrefixes.some((prefix) => key.startsWith(prefix)))
            .map((key) => caches.delete(key))
        )
      )
      .catch(() => {});
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);
