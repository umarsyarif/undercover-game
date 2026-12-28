// First, because the app reads its storage while loading.
import './lib/renamedStorage.ts'
import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import './index.css'
import './animations.css'
import App from './App.tsx'
import ErrorBoundary from './components/ErrorBoundary.tsx'
import { enableOffline } from './lib/offline.ts'

enableOffline()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
