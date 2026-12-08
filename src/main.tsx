import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { PlatformProvider } from './context/PlatformContext';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <PlatformProvider>
          <App />
        </PlatformProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
