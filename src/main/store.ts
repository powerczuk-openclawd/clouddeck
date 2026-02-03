import Store from 'electron-store';
import { DEFAULT_SETTINGS } from '@shared/constants';
import type { AppSettings } from '@shared/types';

interface StoreSchema {
  settings: AppSettings;
  accountId: string | null;
}

const store = new Store<StoreSchema>({
  name: 'clouddeck-settings',
  defaults: {
    settings: DEFAULT_SETTINGS,
    accountId: null,
  },
});

export function getSettings(): AppSettings & { accountId: string | null } {
  return {
    ...store.get('settings', DEFAULT_SETTINGS),
    accountId: store.get('accountId', null),
  };
}

export function saveSettings(newSettings: Partial<AppSettings>): void {
  const current = store.get('settings', DEFAULT_SETTINGS);
  store.set('settings', { ...current, ...newSettings });
}

export function setAccountId(accountId: string | null): void {
  store.set('accountId', accountId);
}

export function getAccountId(): string | null {
  return store.get('accountId', null);
}
