import { createRoot } from 'react-dom/client';
import { reportError } from './app.ts';
import { GameShell } from './ui/GameShell.tsx';
import { ErrorBoundary } from './ui/ErrorBoundary.tsx';
import './ui/styles.css';

window.addEventListener('error', (e) => reportError('error', e.error ?? e.message));
window.addEventListener('unhandledrejection', (e) => reportError('promise', e.reason));

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <GameShell />
  </ErrorBoundary>,
);
