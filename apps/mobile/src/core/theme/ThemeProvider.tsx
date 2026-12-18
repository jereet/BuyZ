import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { BuyzColors, darkColors, lightColors } from './colors';
import { iconStrokeWidth, radius, spacing, touchTarget } from './tokens';
import { fontFamilies, typography } from './typography';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface BuyzTheme {
  isDark: boolean;
  colors: BuyzColors;
  typography: typeof typography;
  fontFamilies: typeof fontFamilies;
  radius: typeof radius;
  spacing: typeof spacing;
  touchTarget: typeof touchTarget;
  iconStrokeWidth: number;
}

const ThemeContext = createContext<BuyzTheme | null>(null);

export interface ThemeProviderProps {
  mode?: ThemeMode;
  children: React.ReactNode;
}

export function ThemeProvider({ mode = 'system', children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const theme = useMemo<BuyzTheme>(
    () => ({
      isDark,
      colors: isDark ? darkColors : lightColors,
      typography,
      fontFamilies,
      radius,
      spacing,
      touchTarget,
      iconStrokeWidth,
    }),
    [isDark],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): BuyzTheme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme debe usarse dentro de ThemeProvider');
  }
  return ctx;
}
