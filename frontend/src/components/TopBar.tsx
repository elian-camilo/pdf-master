import React from 'react';
import { Sun, Moon, Palette, Menu } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { Screen, TransitionType } from '../types';

interface TopBarProps {
  onNavigate?: (screen: Screen, transition: TransitionType) => void;
  onOpenSidebar?: () => void;
}

export default function TopBar({ onNavigate, onOpenSidebar }: TopBarProps) {
  const { mode, setMode, palette, setPalette } = useTheme();

  const toggleMode = () => {
    setMode(mode === 'light' ? 'dark' : 'light');
  };

  const cyclePalette = () => {
    const palettes: ('blue' | 'emerald' | 'violet' | 'rose')[] = ['blue', 'emerald', 'violet', 'rose'];
    const currentIndex = palettes.indexOf(palette);
    setPalette(palettes[(currentIndex + 1) % palettes.length]);
  };

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 shrink-0 relative z-10 w-full transition-colors">
      <div className="flex items-center">
        <button 
          onClick={onOpenSidebar}
          className="md:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mr-4"
        >
          <Menu size={24} />
        </button>
      </div>
      
      <div className="flex items-center space-x-2 md:space-x-4">
        <button 
          onClick={cyclePalette}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Cambiar paleta de colores"
        >
          <Palette size={20} />
        </button>
        <button 
          onClick={toggleMode}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Alternar modo oscuro"
        >
          {mode === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        
        <button 
          onClick={() => onNavigate && onNavigate('combine', 'push')}
          className="px-4 py-2 bg-[var(--color-primary-600)] text-white text-sm font-medium rounded-lg shadow-sm hover:bg-[var(--color-primary-700)] transition-colors ml-2"
        >
          Combinar PDFs
        </button>
      </div>
    </header>
  );
}
