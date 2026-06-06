import React from 'react';
import { CheckCircle2, FileText, FileArchive, Download as DownloadIcon, Share2, Home, ArrowLeft } from 'lucide-react';
import { Screen, TransitionType, ProcessedFile } from '../types';

interface DownloadProps {
  onNavigate: (screen: Screen, transition: TransitionType) => void;
  processedFile?: ProcessedFile | null;
}

export default function Download({ onNavigate, processedFile }: DownloadProps) {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isZip = processedFile?.name.endsWith('.zip');
  
  const handleDownload = () => {
    if (!processedFile) return;
    const a = document.createElement('a');
    a.href = processedFile.url;
    a.download = processedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div 
      className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 min-h-screen flex items-center justify-center p-4 md:p-8 absolute inset-0 z-50 overflow-y-auto transition-colors"
      style={{
        backgroundImage: 'radial-gradient(var(--tw-gradient-stops))', // Tailwind handles backgrounds better with classes usually, but inline is fine if we adapt it.
      }}
    >
      {/* Pattern background, using opacity trick for dark mode */}
      <div className="absolute inset-0 opacity-10 dark:opacity-5 pointer-events-none"
           style={{ backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
      </div>

      <div className="w-full max-w-[720px] bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl p-8 md:p-16 flex flex-col items-center relative overflow-hidden z-10 transition-colors">
        {/* Top accent line */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-[var(--color-primary-500)]"></div>
        
        {/* Success Icon */}
        <div className="w-20 h-20 rounded-full bg-[var(--color-primary-50)] dark:bg-slate-700 flex items-center justify-center mb-6 animate-in zoom-in duration-500 border border-[var(--color-primary-100)] dark:border-slate-600 transition-colors">
          <CheckCircle2 className="text-[var(--color-primary-500)]" size={40} />
        </div>
        
        {/* Headers */}
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2 text-center">
          ¡Archivo Procesado con éxito!
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center max-w-md mb-8 leading-relaxed">
          Tu documento ha sido optimizado y está listo para ser guardado. Revisa los detalles a continuación antes de continuar.
        </p>
        
        {/* File Details Card */}
        {processedFile ? (
          <div className="w-full bg-slate-50 dark:bg-slate-700/50 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between border border-slate-200 dark:border-slate-600 mb-8 gap-4 transition-colors">
            <div className="flex items-center gap-4 min-w-0 w-full">
              <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                {isZip ? <FileArchive className="text-[var(--color-primary-600)]" size={24} /> : <FileText className="text-[var(--color-primary-600)]" size={24} />}
              </div>
              <div className="text-left flex flex-col justify-center min-w-0">
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate" title={processedFile.name}>
                  {processedFile.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {formatSize(processedFile.size)} 
                  {processedFile.pages ? ` • ${processedFile.pages} páginas` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-[var(--color-primary-50)] dark:bg-slate-800 px-3 py-1.5 rounded-full border border-[var(--color-primary-100)] dark:border-slate-600 self-start md:self-auto shrink-0 transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary-500)] animate-pulse"></span>
              <span className="text-xs font-semibold text-[var(--color-primary-700)] dark:text-[var(--color-primary-400)] tracking-wide uppercase">Listo</span>
            </div>
          </div>
        ) : (
          <div className="w-full bg-slate-50 dark:bg-slate-700/50 rounded-xl p-5 flex flex-col items-center border border-slate-200 dark:border-slate-600 mb-8 transition-colors">
             <p className="text-slate-500 dark:text-slate-400 text-sm">No hay datos del archivo. Intenta procesar un archivo primero.</p>
          </div>
        )}
        
        {/* Actions */}
        <div className="w-full flex flex-col gap-3">
          {/* Primary Action */}
          <button 
            onClick={handleDownload}
            disabled={!processedFile}
            className="w-full bg-[var(--color-primary-600)] hover:bg-[var(--color-primary-700)] text-white text-sm font-medium py-3.5 px-6 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            <DownloadIcon size={20} />
            Descargar Archivo
          </button>
          
          {/* Secondary Actions Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
            <button 
              onClick={() => processedFile?.originalScreen ? onNavigate(processedFile.originalScreen, 'push_back') : onNavigate('dashboard', 'push_back')}
              className="w-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium py-3 px-6 rounded-lg border border-slate-200 dark:border-slate-600 flex items-center justify-center gap-2 transition-colors group"
            >
              <ArrowLeft className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors" size={18} />
              Realizar otra acción
            </button>
            <button 
              onClick={() => onNavigate('dashboard', 'push_back')}
              className="w-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium py-3 px-6 rounded-lg border border-slate-200 dark:border-slate-600 flex items-center justify-center gap-2 transition-colors group"
            >
               <Home className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors" size={18} />
              Volver al Inicio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
