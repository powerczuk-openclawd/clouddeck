import { useCallback } from 'react';
import { useAppStore } from '../stores/appStore';

export function useCloudflare() {
  const { workers, pages, databases, isLoading, error, fetchData } = useAppStore();

  const refresh = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  const openInBrowser = useCallback((url: string) => {
    window.api.openExternal(url);
  }, []);

  const getWorkerUrl = useCallback((workerName: string) => {
    return `https://dash.cloudflare.com/workers/services/view/${workerName}`;
  }, []);

  const getPagesUrl = useCallback((projectName: string) => {
    return `https://dash.cloudflare.com/pages/project/${projectName}`;
  }, []);

  return {
    workers,
    pages,
    databases,
    isLoading,
    error,
    refresh,
    openInBrowser,
    getWorkerUrl,
    getPagesUrl,
  };
}
