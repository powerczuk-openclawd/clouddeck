import { useEffect, useState } from 'react';
import { useAppStore } from '../stores/appStore';
import type { Theme } from '@shared/types';

export function useTheme() {
  const settings = useAppStore((state) => state.settings);
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('dark');
  
  useEffect(() => {
    // Get initial system theme
    window.api.getNativeTheme().then((theme) => {
      setSystemTheme(theme);
    });
    
    // Listen for system theme changes
    window.api.onThemeChange((theme) => {
      setSystemTheme(theme);
    });
  }, []);
  
  const effectiveTheme = settings.theme === 'system' ? systemTheme : settings.theme;
  
  return {
    theme: effectiveTheme,
    themePreference: settings.theme,
    systemTheme,
  };
}
