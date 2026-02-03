import { create } from 'zustand';
import type {
  AppView,
  CloudflareWorker,
  CloudflarePagesProject,
  CloudflareD1Database,
  AppSettings,
} from '@shared/types';
import { DEFAULT_SETTINGS } from '@shared/constants';

interface AppState {
  // Connection
  hasToken: boolean;
  accountId: string | null;

  // Data
  workers: CloudflareWorker[];
  pages: CloudflarePagesProject[];
  databases: CloudflareD1Database[];

  // UI State
  view: AppView;
  isLoading: boolean;
  error: string | null;

  // Settings
  settings: AppSettings;

  // Actions
  setView: (view: AppView) => void;
  setHasToken: (hasToken: boolean) => void;
  setError: (error: string | null) => void;
  initializeApp: () => Promise<void>;
  fetchData: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  hasToken: false,
  accountId: null,
  workers: [],
  pages: [],
  databases: [],
  view: 'dashboard',
  isLoading: false,
  error: null,
  settings: DEFAULT_SETTINGS,

  // Actions
  setView: (view) => set({ view }),
  setHasToken: (hasToken) => set({ hasToken }),
  setError: (error) => set({ error }),

  initializeApp: async () => {
    try {
      // Check for existing token
      const token = await window.api.getToken();
      set({ hasToken: !!token });

      // Load settings
      const settings = await window.api.getSettings();
      set({ settings });

      // If we have a token, fetch data
      if (token) {
        await get().fetchData();
      }
    } catch (error) {
      console.error('Failed to initialize app:', error);
      set({ error: 'Failed to initialize app' });
    }
  },

  fetchData: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await window.api.fetchCloudflareData();
      set({
        workers: data.workers || [],
        pages: data.pages || [],
        databases: data.databases || [],
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to fetch data:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch data',
        isLoading: false,
      });
    }
  },

  updateSettings: async (newSettings) => {
    const current = get().settings;
    const updated = { ...current, ...newSettings };
    set({ settings: updated });
    await window.api.saveSettings(newSettings);
  },
}));
