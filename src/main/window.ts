import { BrowserWindow, screen, nativeTheme } from 'electron';
import { join } from 'path';
import { getTray } from './tray';
import { WINDOW_CONFIG } from '@shared/constants';

let mainWindow: BrowserWindow | null = null;

export function createWindow(): BrowserWindow {
  mainWindow = new BrowserWindow({
    width: WINDOW_CONFIG.width,
    height: WINDOW_CONFIG.height,
    minWidth: WINDOW_CONFIG.minWidth,
    minHeight: WINDOW_CONFIG.minHeight,
    show: false,
    frame: false,
    resizable: true,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    transparent: true,
    hasShadow: true,
    vibrancy: nativeTheme.shouldUseDarkColors ? 'under-window' : 'under-window',
    visualEffectState: 'active',
    backgroundColor: '#00000000',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Hide window when it loses focus (popover behavior)
  mainWindow.on('blur', () => {
    if (mainWindow && !mainWindow.webContents.isDevToolsOpened()) {
      hideWindow();
    }
  });

  // Prevent window from being closed, just hide it
  mainWindow.on('close', (event) => {
    event.preventDefault();
    hideWindow();
  });

  // Load the renderer
  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }

  return mainWindow;
}

export function showWindow(): void {
  if (!mainWindow) return;

  const tray = getTray();
  if (tray) {
    const trayBounds = tray.getBounds();
    const windowBounds = mainWindow.getBounds();
    const display = screen.getDisplayNearestPoint({ x: trayBounds.x, y: trayBounds.y });
    
    // Position window below the tray icon, centered horizontally
    const x = Math.round(trayBounds.x + trayBounds.width / 2 - windowBounds.width / 2);
    const y = Math.round(trayBounds.y + trayBounds.height + 4);
    
    // Ensure window stays within screen bounds
    const maxX = display.bounds.x + display.bounds.width - windowBounds.width - 10;
    const maxY = display.bounds.y + display.bounds.height - windowBounds.height - 10;
    
    mainWindow.setPosition(
      Math.max(display.bounds.x + 10, Math.min(x, maxX)),
      Math.min(y, maxY)
    );
  }

  mainWindow.show();
  mainWindow.focus();
}

export function hideWindow(): void {
  if (mainWindow) {
    mainWindow.hide();
  }
}

export function getWindow(): BrowserWindow | null {
  return mainWindow;
}
