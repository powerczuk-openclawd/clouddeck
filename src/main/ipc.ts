import { ipcMain, shell, nativeTheme, app } from 'electron';
import { IPC_CHANNELS } from '@shared/constants';
import { getToken, setToken, deleteToken } from './keychain';
import { fetchCloudflareData, verifyToken } from './services/cloudflare';
import { getSettings, saveSettings, setAccountId } from './store';
import { updateTrayStatus } from './tray';
import { refreshData } from './data';
import { getWindow } from './window';
import type { AppSettings } from '@shared/types';

export function setupIpcHandlers(): void {
  // Token management
  ipcMain.handle(IPC_CHANNELS.GET_TOKEN, async () => {
    return getToken();
  });

  ipcMain.handle(IPC_CHANNELS.SET_TOKEN, async (_, token: string) => {
    await setToken(token);
    updateTrayStatus('connected');
    await refreshData();
  });

  ipcMain.handle(IPC_CHANNELS.DELETE_TOKEN, async () => {
    await deleteToken();
    setAccountId(null);
    updateTrayStatus('disconnected');
  });

  ipcMain.handle(IPC_CHANNELS.VERIFY_TOKEN, async (_, token: string) => {
    try {
      const result = await verifyToken(token);
      if (result.success && result.accountId) {
        setAccountId(result.accountId);
      }
      return result;
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  });

  // Data fetching
  ipcMain.handle(IPC_CHANNELS.FETCH_DATA, async () => {
    const token = await getToken();
    if (!token) {
      return { workers: [], pages: [], databases: [] };
    }
    
    try {
      const settings = getSettings();
      const data = await fetchCloudflareData(token, settings.accountId);
      
      // Update tray status based on data
      const hasErrors = data.pages.some(p => 
        p.latest_deployment?.latest_stage.status === 'failure'
      );
      updateTrayStatus(hasErrors ? 'warning' : 'connected');
      
      return data;
    } catch (error) {
      console.error('Failed to fetch Cloudflare data:', error);
      updateTrayStatus('error');
      throw error;
    }
  });

  // Settings
  ipcMain.handle(IPC_CHANNELS.GET_SETTINGS, () => {
    return getSettings();
  });

  ipcMain.handle(IPC_CHANNELS.SAVE_SETTINGS, (_, settings: Partial<AppSettings>) => {
    saveSettings(settings);
    
    // Emit event for refresh interval change
    const win = getWindow();
    if (win && !win.isDestroyed()) {
      win.webContents.send('settings-changed');
    }
  });

  // App actions
  ipcMain.on(IPC_CHANNELS.OPEN_EXTERNAL, (_, url: string) => {
    shell.openExternal(url);
  });

  ipcMain.on(IPC_CHANNELS.QUIT, () => {
    app.quit();
  });

  // Theme
  ipcMain.handle(IPC_CHANNELS.GET_NATIVE_THEME, () => {
    return nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
  });
}
