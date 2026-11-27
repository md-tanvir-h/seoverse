import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { seedIfEmpty } from './lib/seed';
import './index.css';

async function start() {
  // Offline preview build: fill the in-browser database with sample data before first render.
  if (import.meta.env.VITE_MOCK === 'true') {
    try { await seedIfEmpty(); } catch { /* ignore */ }
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
start();
