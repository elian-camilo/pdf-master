import React from 'react';
import { Home, FileArchive, SplitSquareHorizontal, Minimize2, X } from 'lucide-react';
import { Screen, TransitionType } from '../types';

interface SidebarProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen, transition: TransitionType) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ currentScreen, onNavigate, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={onClose}
        />
      )}
      
      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-transparent dark:border-slate-800 flex flex-col shrink-0 h-screen transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white">
            <div className="w-8 h-8 bg-[var(--color-primary-600)] rounded flex items-center justify-center">
              <FileArchive size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">PDF Master</span>
          </div>
          <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        
        <nav className="mt-4 flex-1 px-4 space-y-1">
          <button 
            onClick={() => { onNavigate('dashboard', 'none'); onClose(); }}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md group transition-colors ${currentScreen === 'dashboard' ? 'bg-[var(--color-primary-600)] text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            <Home className={`w-5 h-5 mr-3 ${currentScreen === 'dashboard' ? 'text-white' : 'text-slate-500 group-hover:text-slate-400'}`} />
            Inicio
          </button>
          <button 
            onClick={() => { onNavigate('combine', 'none'); onClose(); }}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md group transition-colors ${currentScreen === 'combine' ? 'bg-[var(--color-primary-600)] text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            <FileArchive className={`w-5 h-5 mr-3 ${currentScreen === 'combine' ? 'text-white' : 'text-slate-500 group-hover:text-slate-400'}`} />
            Combinar
          </button>
          <button 
            onClick={() => { onNavigate('split', 'none'); onClose(); }}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md group transition-colors ${currentScreen === 'split' ? 'bg-[var(--color-primary-600)] text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            <SplitSquareHorizontal className={`w-5 h-5 mr-3 ${currentScreen === 'split' ? 'text-white' : 'text-slate-500 group-hover:text-slate-400'}`} />
            Dividir
          </button>
          <button 
            onClick={() => { onNavigate('compress', 'none'); onClose(); }}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md group transition-colors ${currentScreen === 'compress' ? 'bg-[var(--color-primary-600)] text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            <Minimize2 className={`w-5 h-5 mr-3 ${currentScreen === 'compress' ? 'text-white' : 'text-slate-500 group-hover:text-slate-400'}`} />
            Comprimir
          </button>
        </nav>
      </aside>
    </>
  );
}
