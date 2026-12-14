import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { palettes, themeForHour, type Palette, type ThemeMode, type ThemeName } from './tokens';

type ThemeValue = { name: ThemeName; c: Palette };

const ThemeCtx = createContext<ThemeValue>({ name: 'day', c: palettes.day });

export function ThemeProvider({ mode, children }: { mode: ThemeMode; children: ReactNode }) {
  const [hour, setHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const t = setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => clearInterval(t);
  }, []);

  const value = useMemo<ThemeValue>(() => {
    const name = mode === 'auto' ? themeForHour(hour) : mode;
    return { name, c: palettes[name] };
  }, [mode, hour]);

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  return useContext(ThemeCtx);
}
