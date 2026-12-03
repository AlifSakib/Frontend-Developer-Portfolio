import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Production HTML is prerendered (see scripts/prerender.mjs), so hydrate it; in dev the root is empty.
if (container.hasChildNodes()) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}

// A hello for fellow developers who open DevTools
console.log(
  '%c👋 Hi there, fellow developer!%c\nCurious how this was built? The source is on GitHub: https://github.com/AlifSakib/Frontend-Developer-Portfolio\nTip: press Ctrl/⌘ + K to explore the site.',
  'font-size:16px;font-weight:700;color:#6366f1',
  'font-size:12px;color:inherit'
);
