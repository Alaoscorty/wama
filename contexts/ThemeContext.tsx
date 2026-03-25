import createContextHook from '@nkzw/create-context-hook';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { ThemeColors, type Theme } from '@/theme';

type ThemeMode = 'light' | 'dark' | 'system';

export const [ThemeContext, useTheme] = createContextHook(() => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');

  useEffect(() => {
    const loadThemeMode = async () => {
      try {
        const saved = await AsyncStorage.getItem('theme-mode');
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setThemeMode(saved);
        }
      } catch {}
    };
    void loadThemeMode();
  }, []);

  const effectiveTheme = themeMode === 'system' 
    ? (systemColorScheme ?? 'light')
    : themeMode;

  const colors = ThemeColors[effectiveTheme];

  const setTheme = useCallback(async (mode: ThemeMode) => {
    setThemeMode(mode);
    try {
      await AsyncStorage.setItem('theme-mode', mode);
    } catch {}
  }, []);

  const isDark = effectiveTheme === 'dark';

  return useMemo(() => ({
    colors,
    isDark,
    themeMode,
    setTheme,
    effectiveTheme,
  }), [colors, isDark, themeMode, setTheme, effectiveTheme]);
});

