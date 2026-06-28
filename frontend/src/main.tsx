import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Self-hosted fonts (kept off third-party CDNs so the CSP stays tight).
import '@fontsource/dancing-script/400.css';
import '@fontsource/dancing-script/600.css';
import '@fontsource/dancing-script/700.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';

import './index.css';
import { App } from './App';
import { initGA } from './analytics';

initGA();

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element #root not found');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
