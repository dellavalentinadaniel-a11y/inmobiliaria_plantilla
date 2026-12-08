import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { initFirebase } from './services/firebase';
import { CompareProvider } from './components/CompareContext';
import { DarkModeProvider } from './components/DarkModeContext';

// Initialize Firebase
initFirebase();

// Si una foto externa no carga, mostramos una imagen de la marca en lugar del ícono roto.
const PHOTO_FALLBACK = '/brand/property-placeholder.svg';
window.addEventListener(
  'error',
  (event) => {
    const target = event.target;
    if (target instanceof HTMLImageElement && !target.src.endsWith(PHOTO_FALLBACK) && /^https?:/.test(target.src) && !target.src.startsWith(window.location.origin)) {
      target.src = PHOTO_FALLBACK;
    }
  },
  true
);

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <DarkModeProvider>
      <CompareProvider>
        <App />
      </CompareProvider>
    </DarkModeProvider>
  </React.StrictMode>
);
