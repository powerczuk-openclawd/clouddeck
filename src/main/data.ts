import { getToken } from './keychain';
import { getSettings } from './store';
import { fetchCloudflareData as fetchFromApi } from './services/cloudflare';
import { updateTrayStatus } from './tray';
import { getWindow } from './window';
import { IPC_CHANNELS } from '@shared/constants';
import type { CloudflareData } from '@shared/types';

export async function refreshData(): Promise<CloudflareData | null> {
  const token = await getToken();
  if (!token) {
    updateTrayStatus('disconnected');
    return null;
  }

  try {
    const settings = getSettings();
    const data = await fetchFromApi(token, settings.accountId);
    
    const win = getWindow();
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC_CHANNELS.DATA_UPDATED, data);
    }
    
    // Update tray status based on data
    const hasErrors = data.pages.some(p => 
      p.latest_deployment?.latest_stage.status === 'failure'
    );
    updateTrayStatus(hasErrors ? 'warning' : 'connected');
    
    return data;
  } catch (error) {
    console.error('Failed to refresh data:', error);
    updateTrayStatus('error');
    return null;
  }
}
