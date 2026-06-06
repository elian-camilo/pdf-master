import React, { createContext, useContext, useState, useEffect } from 'react';

type ThemeMode = 'light' | 'dark';
type ColorPalette = 'blue' | 'emerald' | 'violet' | 'rose';

interface ThemeContextType {
  mode: ThemeMode;
  palette: ColorPalette;
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: ColorPalette) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [palette, setPaletteState] = useState<ColorPalette>('blue');

  useEffect(() => {
    const savedMode = localStorage.getItem('app-theme-mode') as ThemeMode;
    const savedPalette = localStorage.getItem('app-theme-palette') as ColorPalette;
    if (savedMode) setModeState(savedMode);
    if (savedPalette) setPaletteState(savedPalette);
  }, []);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    localStorage.setItem('app-theme-mode', newMode);
  };

  const setPalette = (newPalette: ColorPalette) => {
    setPaletteState(newPalette);
    localStorage.setItem('app-theme-palette', newPalette);
  };

  useEffect(() => {
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // Clear previous palette classes
    document.documentElement.classList.remove('theme-blue', 'theme-emerald', 'theme-violet', 'theme-rose');
    document.documentElement.classList.add(`theme-${palette}`);
  }, [mode, palette]);

  return (
    <ThemeContext.Provider value={{ mode, palette, setMode, setPalette }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
