import { Tray, Menu, nativeImage, app } from 'electron';
import { join } from 'path';
import type { TrayStatus } from '@shared/types';

let tray: Tray | null = null;
let onClickCallback: (() => void) | null = null;
let onRefreshCallback: (() => void) | null = null;

const iconPath = (name: string): string => {
  // In development, use assets folder. In production, use resources.
  const basePath = app.isPackaged
    ? join(process.resourcesPath, 'assets', 'icons')
    : join(__dirname, '..', '..', 'assets', 'icons');
  return join(basePath, name);
};

const icons: Record<TrayStatus, string> = {
  connected: 'trayTemplate.png',
  warning: 'tray-warningTemplate.png',
  error: 'tray-errorTemplate.png',
  disconnected: 'tray-disconnectedTemplate.png',
};

export function createTray(onClick: () => void, onRefresh?: () => void): void {
  onClickCallback = onClick;
  onRefreshCallback = onRefresh || null;
  
  // Create tray icon (use Template images for macOS dark/light mode support)
  const icon = nativeImage.createFromPath(iconPath(icons.disconnected));
  tray = new Tray(icon.resize({ width: 18, height: 18 }));
  
  tray.setToolTip('CloudDeck - Cloudflare Monitor');
  
  // Left click opens the window
  tray.on('click', () => {
    if (onClickCallback) {
      onClickCallback();
    }
  });

  // Right click shows context menu
  tray.on('right-click', () => {
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open CloudDeck',
        click: () => {
          if (onClickCallback) {
            onClickCallback();
          }
        },
      },
      { type: 'separator' },
      {
        label: 'Refresh',
        accelerator: 'CmdOrCtrl+R',
        click: () => {
          if (onRefreshCallback) {
            onRefreshCallback();
          }
        },
      },
      { type: 'separator' },
      {
        label: 'Quit CloudDeck',
        accelerator: 'CmdOrCtrl+Q',
        click: () => {
          app.quit();
        },
      },
    ]);
    tray?.popUpContextMenu(contextMenu);
  });
}

export function updateTrayStatus(status: TrayStatus): void {
  if (!tray) return;
  
  const icon = nativeImage.createFromPath(iconPath(icons[status]));
  tray.setImage(icon.resize({ width: 18, height: 18 }));
  
  const tooltips: Record<TrayStatus, string> = {
    connected: 'CloudDeck - All services healthy',
    warning: 'CloudDeck - Some issues detected',
    error: 'CloudDeck - Connection error',
    disconnected: 'CloudDeck - Not connected',
  };
  
  tray.setToolTip(tooltips[status]);
}

export function getTray(): Tray | null {
  return tray;
}
