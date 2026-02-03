import React from 'react';
import { useAppStore } from '../../stores/appStore';
import type { AppView } from '@shared/types';

const navItems: { view: AppView; label: string; icon: string }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: '📊' },
  { view: 'workers', label: 'Workers', icon: '⚡' },
  { view: 'pages', label: 'Pages', icon: '📄' },
  { view: 'settings', label: 'Settings', icon: '⚙️' },
];

function Header() {
  const { view, setView, fetchData, isLoading } = useAppStore();

  return (
    <header className="drag-region flex flex-col border-b border-macos-light-border dark:border-macos-dark-border">
      {/* Title bar */}
      <div className="flex h-10 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">☁️</span>
          <h1 className="text-sm font-semibold text-gray-900 dark:text-white">
            CloudDeck
          </h1>
        </div>
        <button
          onClick={() => fetchData()}
          disabled={isLoading}
          className="no-drag flex h-7 w-7 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-black/5 hover:text-gray-700 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200"
          title="Refresh"
        >
          <span className={isLoading ? 'animate-spin' : ''}>🔄</span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="no-drag flex gap-1 px-2 pb-2">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              view === item.view
                ? 'bg-cf-orange text-white'
                : 'text-gray-600 hover:bg-black/5 dark:text-gray-400 dark:hover:bg-white/5'
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}

export default Header;
