import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import type { Theme } from '@shared/types';

function Settings() {
  const { settings, updateSettings, setHasToken } = useAppStore();
  const [showTokenConfirm, setShowTokenConfirm] = useState(false);

  const handleThemeChange = (theme: Theme) => {
    updateSettings({ theme });
  };

  const handleRefreshIntervalChange = (interval: number) => {
    updateSettings({ refreshInterval: interval as 30 | 60 | 300 | 900 | 0 });
  };

  const handleDisconnect = async () => {
    await window.api.deleteToken();
    setHasToken(false);
    setShowTokenConfirm(false);
  };

  return (
    <div className="space-y-6 p-4">
      {/* Theme Settings */}
      <SettingSection title="Appearance" icon="🎨">
        <div className="space-y-2">
          <label className="text-xs text-gray-500 dark:text-gray-400">
            Theme
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['system', 'light', 'dark'] as Theme[]).map((theme) => (
              <button
                key={theme}
                onClick={() => handleThemeChange(theme)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-colors ${
                  settings.theme === theme
                    ? 'border-cf-orange bg-cf-orange/10 text-cf-orange'
                    : 'border-macos-light-border bg-macos-light-surface text-gray-700 hover:bg-black/5 dark:border-macos-dark-border dark:bg-macos-dark-surface dark:text-gray-300 dark:hover:bg-white/5'
                }`}
              >
                {theme === 'system' ? '🖥️ ' : theme === 'light' ? '☀️ ' : '🌙 '}
                {theme}
              </button>
            ))}
          </div>
        </div>
      </SettingSection>

      {/* Refresh Settings */}
      <SettingSection title="Data Refresh" icon="🔄">
        <div className="space-y-2">
          <label className="text-xs text-gray-500 dark:text-gray-400">
            Auto-refresh interval
          </label>
          <select
            value={settings.refreshInterval}
            onChange={(e) => handleRefreshIntervalChange(Number(e.target.value))}
            className="w-full rounded-lg border border-macos-light-border bg-macos-light-surface px-3 py-2 text-sm text-gray-900 dark:border-macos-dark-border dark:bg-macos-dark-surface dark:text-white"
          >
            <option value={30}>Every 30 seconds</option>
            <option value={60}>Every minute</option>
            <option value={300}>Every 5 minutes</option>
            <option value={900}>Every 15 minutes</option>
            <option value={0}>Manual only</option>
          </select>
        </div>
      </SettingSection>

      {/* Account Settings */}
      <SettingSection title="Account" icon="👤">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-macos-light-border bg-macos-light-surface p-3 dark:border-macos-dark-border dark:bg-macos-dark-surface">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Cloudflare API Token
              </p>
              <p className="text-2xs text-gray-500 dark:text-gray-400">
                Stored securely in macOS Keychain
              </p>
            </div>
            <span className="text-status-success">✓</span>
          </div>
          
          {showTokenConfirm ? (
            <div className="rounded-lg border border-status-error/30 bg-status-error/10 p-3">
              <p className="mb-3 text-sm text-gray-900 dark:text-white">
                Are you sure you want to disconnect?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleDisconnect}
                  className="flex-1 rounded-lg bg-status-error px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-600"
                >
                  Disconnect
                </button>
                <button
                  onClick={() => setShowTokenConfirm(false)}
                  className="flex-1 rounded-lg border border-macos-light-border bg-macos-light-surface px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-black/5 dark:border-macos-dark-border dark:bg-macos-dark-surface dark:text-gray-300 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowTokenConfirm(true)}
              className="w-full rounded-lg border border-status-error/30 bg-status-error/10 px-3 py-2 text-sm font-medium text-status-error transition-colors hover:bg-status-error/20"
            >
              Disconnect Account
            </button>
          )}
        </div>
      </SettingSection>

      {/* About */}
      <SettingSection title="About" icon="ℹ️">
        <div className="space-y-2 text-center">
          <p className="text-xl">☁️</p>
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            CloudDeck
          </p>
          <p className="text-2xs text-gray-500 dark:text-gray-400">
            Version 1.0.0
          </p>
          <button
            onClick={() => window.api.openExternal('https://github.com/clouddeck')}
            className="text-xs text-cf-orange hover:underline"
          >
            View on GitHub
          </button>
        </div>
      </SettingSection>

      {/* Quit Button */}
      <button
        onClick={() => window.api.quit()}
        className="w-full rounded-lg border border-macos-light-border bg-macos-light-surface px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-black/5 dark:border-macos-dark-border dark:bg-macos-dark-surface dark:text-gray-300 dark:hover:bg-white/5"
      >
        Quit CloudDeck
      </button>
    </div>
  );
}

function SettingSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-white">
        <span>{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

export default Settings;
