export const CLOUDFLARE_API_BASE = 'https://api.cloudflare.com/client/v4';

export const IPC_CHANNELS = {
  // Token
  GET_TOKEN: 'cloudflare:get-token',
  SET_TOKEN: 'cloudflare:set-token',
  DELETE_TOKEN: 'cloudflare:delete-token',
  VERIFY_TOKEN: 'cloudflare:verify-token',
  
  // Data
  FETCH_DATA: 'cloudflare:fetch-data',
  DATA_UPDATED: 'cloudflare:data-updated',
  
  // Settings
  GET_SETTINGS: 'app:get-settings',
  SAVE_SETTINGS: 'app:save-settings',
  
  // App
  OPEN_EXTERNAL: 'app:open-external',
  QUIT: 'app:quit',
  
  // Theme
  THEME_CHANGED: 'app:theme-changed',
  GET_NATIVE_THEME: 'app:get-native-theme',
} as const;

export const DEFAULT_SETTINGS = {
  theme: 'system' as const,
  refreshInterval: 60 as const,
  launchAtLogin: false,
  notifications: true,
  iconStyle: 'color' as const,
};

export const KEYCHAIN_SERVICE = 'CloudDeck';
export const KEYCHAIN_ACCOUNT = 'cloudflare-api-token';

export const WINDOW_CONFIG = {
  width: 380,
  height: 520,
  minWidth: 320,
  minHeight: 400,
};
