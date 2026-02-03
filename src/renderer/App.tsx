import React, { useEffect, useState } from 'react';
import { useAppStore } from './stores/appStore';
import { useTheme } from './hooks/useTheme';
import Header from './components/layout/Header';
import Dashboard from './components/dashboard/Dashboard';
import WorkerList from './components/workers/WorkerList';
import PagesList from './components/pages/PagesList';
import Settings from './components/settings/Settings';
import TokenSetup from './components/settings/TokenSetup';
import LoadingSpinner from './components/shared/LoadingSpinner';
import type { AppView } from '@shared/types';

function App() {
  const { theme } = useTheme();
  const { 
    view, 
    isLoading, 
    hasToken, 
    initializeApp, 
    error,
  } = useAppStore();
  
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      await initializeApp();
      setIsInitialized(true);
    };
    init();
  }, [initializeApp]);

  // Apply theme class to root element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center bg-macos-light-bg dark:bg-macos-dark-bg">
        <LoadingSpinner />
      </div>
    );
  }

  if (!hasToken) {
    return <TokenSetup />;
  }

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard />;
      case 'workers':
        return <WorkerList />;
      case 'pages':
        return <PagesList />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden rounded-macos bg-macos-light-bg/90 backdrop-blur-macos dark:bg-macos-dark-bg/90">
      <Header />
      <main className="flex-1 overflow-y-auto">
        {isLoading && view !== 'settings' ? (
          <div className="flex h-full items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 text-4xl">⚠️</div>
            <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
              Connection Error
            </h2>
            <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              {error}
            </p>
            <button
              onClick={() => useAppStore.getState().fetchData()}
              className="rounded-lg bg-cf-orange px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-cf-orange-dark"
            >
              Try Again
            </button>
          </div>
        ) : (
          renderView()
        )}
      </main>
    </div>
  );
}

export default App;
