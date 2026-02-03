import React, { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import LoadingSpinner from '../shared/LoadingSpinner';

function TokenSetup() {
  const [token, setToken] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setHasToken, fetchData } = useAppStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token.trim()) {
      setError('Please enter your API token');
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      // Verify the token first
      const result = await window.api.verifyToken(token.trim());
      
      if (!result.success) {
        setError(result.error || 'Invalid API token');
        setIsVerifying(false);
        return;
      }

      // Save the token
      await window.api.setToken(token.trim());
      setHasToken(true);
      
      // Fetch initial data
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify token');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden rounded-macos bg-macos-light-bg/90 backdrop-blur-macos dark:bg-macos-dark-bg/90">
      {/* Header */}
      <div className="drag-region flex h-10 items-center justify-center border-b border-macos-light-border dark:border-macos-dark-border">
        <h1 className="text-sm font-semibold text-gray-900 dark:text-white">
          CloudDeck Setup
        </h1>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col items-center justify-center p-6">
        <div className="mb-6 text-center">
          <div className="mb-4 text-5xl">☁️</div>
          <h2 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
            Welcome to CloudDeck
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Connect your Cloudflare account to get started
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
          <div>
            <label
              htmlFor="token"
              className="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >
              API Token
            </label>
            <input
              id="token"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter your Cloudflare API token"
              className="w-full rounded-lg border border-macos-light-border bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-cf-orange focus:outline-none focus:ring-1 focus:ring-cf-orange dark:border-macos-dark-border dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
              disabled={isVerifying}
            />
          </div>

          {error && (
            <div className="rounded-lg bg-status-error/10 p-3 text-sm text-status-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isVerifying || !token.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-cf-orange px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cf-orange-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isVerifying ? (
              <>
                <LoadingSpinner size="sm" />
                Verifying...
              </>
            ) : (
              'Connect Account'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
            Don't have an API token?
          </p>
          <button
            onClick={() =>
              window.api.openExternal(
                'https://dash.cloudflare.com/profile/api-tokens'
              )
            }
            className="text-sm text-cf-orange hover:underline"
          >
            Create one on Cloudflare →
          </button>
        </div>

        <div className="mt-6 rounded-lg border border-macos-light-border bg-macos-light-surface p-4 dark:border-macos-dark-border dark:bg-macos-dark-surface">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-gray-900 dark:text-white">
            <span>🔒</span>
            Security Note
          </h3>
          <p className="text-2xs leading-relaxed text-gray-600 dark:text-gray-400">
            Your API token is stored securely in macOS Keychain and never leaves
            your device. We recommend creating a token with read-only permissions
            for Workers, Pages, and D1.
          </p>
        </div>
      </div>
    </div>
  );
}

export default TokenSetup;
