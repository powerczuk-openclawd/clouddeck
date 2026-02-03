import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@shared/constants';
import type { IpcApi, AppSettings, CloudflareData } from '@shared/types';

const api: IpcApi = {
  // Token management
  getToken: () => ipcRenderer.invoke(IPC_CHANNELS.GET_TOKEN),
  setToken: (token: string) => ipcRenderer.invoke(IPC_CHANNELS.SET_TOKEN, token),
  deleteToken: () => ipcRenderer.invoke(IPC_CHANNELS.DELETE_TOKEN),

  // Cloudflare data
  fetchCloudflareData: () => ipcRenderer.invoke(IPC_CHANNELS.FETCH_DATA),
  verifyToken: (token: string) => ipcRenderer.invoke(IPC_CHANNELS.VERIFY_TOKEN, token),

  // Settings
  getSettings: () => ipcRenderer.invoke(IPC_CHANNELS.GET_SETTINGS),
  saveSettings: (settings: Partial<AppSettings>) => 
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_SETTINGS, settings),

  // App actions
  openExternal: (url: string) => ipcRenderer.send(IPC_CHANNELS.OPEN_EXTERNAL, url),
  quit: () => ipcRenderer.send(IPC_CHANNELS.QUIT),

  // Theme
  onThemeChange: (callback: (theme: 'light' | 'dark') => void) => {
    ipcRenderer.on(IPC_CHANNELS.THEME_CHANGED, (_, theme) => callback(theme));
  },
  getNativeTheme: () => ipcRenderer.invoke(IPC_CHANNELS.GET_NATIVE_THEME),
};

contextBridge.exposeInMainWorld('api', api);
