import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import LegalPage from '../components/LegalPage';
import text from '../legal/privacy.md?raw';
import '../index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LegalPage text={text} />
  </StrictMode>
);
