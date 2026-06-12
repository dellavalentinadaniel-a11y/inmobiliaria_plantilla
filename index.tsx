import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initFirebase } from './services/firebase';
import { CompareProvider } from './components/CompareContext';
import { DarkModeProvider } from './components/DarkModeContext';

// Initialize Firebase
initFirebase();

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
