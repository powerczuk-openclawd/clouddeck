import { app, nativeTheme, ipcMain } from 'electron';
import { createTray, updateTrayStatus } from './tray';
import { createWindow, getWindow, showWindow, hideWindow } from './window';
import { setupIpcHandlers } from './ipc';
import { getToken } from './keychain';
import { getSettings } from './store';
import { refreshData } from './data';
import { IPC_CHANNELS } from '@shared/constants';

let refreshInterval: NodeJS.Timeout | null = null;

function setupRefreshInterval(): void {
  const settings = getSettings();
  
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = null;
  }
  
  if (settings.refreshInterval > 0) {
    refreshInterval = setInterval(refreshData, settings.refreshInterval * 1000);
  }
}

app.whenReady().then(async () => {
  // Set dock icon hidden (menu bar app)
  if (process.platform === 'darwin') {
    app.dock?.hide();
  }

  // Create the main window
  createWindow();
  
  // Create tray icon
  createTray(
    () => {
      const win = getWindow();
      if (win) {
        if (win.isVisible()) {
          hideWindow();
        } else {
          showWindow();
        }
      }
    },
    () => refreshData()
  );

  // Setup IPC handlers
  setupIpcHandlers();

  // Check if we have a token
  const token = await getToken();
  if (token) {
    updateTrayStatus('connected');
    await refreshData();
  } else {
    updateTrayStatus('disconnected');
  }

  // Setup refresh interval
  setupRefreshInterval();

  // Listen for settings changes to update refresh interval
  ipcMain.on('settings-changed', () => {
    setupRefreshInterval();
  });

  // Send theme changes to renderer
  nativeTheme.on('updated', () => {
    const win = getWindow();
    if (win && !win.isDestroyed()) {
      win.webContents.send(
        IPC_CHANNELS.THEME_CHANGED,
        nativeTheme.shouldUseDarkColors ? 'dark' : 'light'
      );
    }
  });
});

// Prevent app from quitting when all windows are closed
app.on('window-all-closed', (e: Event) => {
  e.preventDefault();
});

app.on('activate', () => {
  showWindow();
});

// Cleanup on quit
app.on('before-quit', () => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
});
