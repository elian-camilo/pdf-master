import React, { useEffect, useState } from 'react';
import { FileArchive, SplitSquareHorizontal, Minimize2, FileText, Trash2 } from 'lucide-react';
import { Screen, TransitionType } from '../types';
import { getHistory, HistoryItem, clearHistory } from '../utils/storage';

interface DashboardProps {
  onNavigate: (screen: Screen, transition: TransitionType) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto h-full flex flex-col transition-colors">
      <div className="mb-8">
        <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Herramientas de PDF</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {/* Combinar PDFs Card */}
          <button 
            onClick={() => onNavigate('combine', 'push')}
            className="flex flex-col text-left p-6 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-[var(--color-primary-500)] dark:hover:border-[var(--color-primary-500)] hover:ring-1 hover:ring-[var(--color-primary-500)] transition-all group"
          >
            <div className="w-10 h-10 bg-[var(--color-primary-50)] dark:bg-slate-700 text-[var(--color-primary-600)] dark:text-[var(--color-primary-400)] rounded-lg flex items-center justify-center mb-4 group-hover:bg-[var(--color-primary-600)] group-hover:text-white transition-colors">
              <FileArchive size={24} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-1">Combinar PDFs</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">Une varios archivos PDF en un solo documento de forma rápida y sencilla.</p>
          </button>
          
          {/* Dividir PDF Card */}
          <button 
            onClick={() => onNavigate('split', 'push')}
            className="flex flex-col text-left p-6 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-[var(--color-primary-500)] dark:hover:border-[var(--color-primary-500)] hover:ring-1 hover:ring-[var(--color-primary-500)] transition-all group"
          >
            <div className="w-10 h-10 bg-[var(--color-primary-50)] dark:bg-slate-700 text-[var(--color-primary-600)] dark:text-[var(--color-primary-400)] rounded-lg flex items-center justify-center mb-4 group-hover:bg-[var(--color-primary-600)] group-hover:text-white transition-colors">
              <SplitSquareHorizontal size={24} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-1">Dividir PDF</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">Extrae páginas seleccionadas de un archivo o sepáralas todas en archivos individuales.</p>
          </button>

          {/* Comprimir PDF Card */}
          <button 
            onClick={() => onNavigate('compress', 'push')}
            className="flex flex-col text-left p-6 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-[var(--color-primary-500)] dark:hover:border-[var(--color-primary-500)] hover:ring-1 hover:ring-[var(--color-primary-500)] transition-all group"
          >
            <div className="w-10 h-10 bg-[var(--color-primary-50)] dark:bg-slate-700 text-[var(--color-primary-600)] dark:text-[var(--color-primary-400)] rounded-lg flex items-center justify-center mb-4 group-hover:bg-[var(--color-primary-600)] group-hover:text-white transition-colors">
              <Minimize2 size={24} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-1">Comprimir PDF</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">Reduce el peso de tus archivos manteniendo la máxima calidad visual posible.</p>
          </button>
        </div>
      </div>
      
      {/* Recent Activity Section */}
      <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col transition-colors min-h-0">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between shrink-0">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">Archivos Recientes</h2>
          {history.length > 0 && (
            <button onClick={handleClearHistory} className="text-sm text-rose-600 font-medium hover:text-rose-700 flex items-center gap-1">
              <Trash2 size={16} /> Limpiar
            </button>
          )}
        </div>
        
        <div className="flex-1 overflow-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-700">
            <thead className="bg-slate-50 dark:bg-slate-800/50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nombre del Archivo</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Acción</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Fecha</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tamaño</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700 bg-white dark:bg-slate-800">
              {history.length > 0 ? (
                history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 flex items-center whitespace-nowrap min-w-0">
                      <FileText className="w-5 h-5 text-[var(--color-primary-500)] mr-3 shrink-0" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{item.name}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      <span className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-xs font-medium text-slate-600 dark:text-slate-300">
                        {item.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">{new Date(item.date).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 text-right whitespace-nowrap">{formatSize(item.size)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400 text-sm">
                    No hay historial de archivos recientes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
