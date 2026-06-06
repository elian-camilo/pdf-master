import React, { useState, useRef } from 'react';
import { Upload, FileText, Trash2, Minimize2, Home } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { Screen, TransitionType, ProcessedFile } from '../types';
import { addHistoryItem } from '../utils/storage';

interface CompressProps {
  onNavigate: (screen: Screen, transition: TransitionType, fileData?: ProcessedFile) => void;
}

export default function Compress({ onNavigate }: CompressProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      if (selected.type === 'application/pdf') {
        setFile(selected);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const selected = e.dataTransfer.files[0];
      if (selected.type === 'application/pdf') {
        setFile(selected);
      }
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleCompress = async () => {
    if (!file) return;
    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      // We use the proxy configured in nginx or vite
      const response = await fetch('/api/compress', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        if (response.status === 413) {
          throw new Error('El archivo es demasiado grande para ser procesado.');
        }
        
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || `Error en el servidor (${response.status}) al comprimir.`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      const today = new Date().toISOString().split('T')[0];
      const finalName = `archivo_${today}_comprimido.pdf`;
      const finalSize = blob.size;

      addHistoryItem({
        name: finalName,
        size: finalSize,
        date: new Date().toISOString(),
        action: 'Comprimido'
      });

      onNavigate('download', 'push', {
        name: finalName,
        url,
        size: finalSize,
        originalScreen: 'compress'
      });
    } catch (error) {
      console.error("Error al comprimir PDF", error);
      alert(error instanceof Error ? error.message : "Hubo un error al comprimir el archivo.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto h-full flex flex-col transition-colors">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Comprimir PDF</h2>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Optimiza estructuralmente tu archivo</h1>
        </div>
        <button 
          onClick={() => onNavigate('dashboard', 'push_back')}
          className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors hidden sm:flex"
        >
          <Home size={18} />
          Volver al Inicio
        </button>
      </div>

      {/* Drag & Drop Zone */}
      <div 
        className="border-2 border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-6 md:p-10 flex flex-col items-center justify-center mb-8 cursor-pointer hover:border-[var(--color-primary-500)] hover:bg-[var(--color-primary-50)] dark:hover:bg-slate-800 transition-colors group text-center"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <div className="w-16 h-16 rounded-full bg-[var(--color-primary-100)] dark:bg-slate-700 flex items-center justify-center text-[var(--color-primary-600)] dark:text-[var(--color-primary-400)] mb-4 group-hover:scale-110 transition-transform">
          <Upload size={32} />
        </div>
        <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">Arrastra y suelta tu archivo aquí</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">o haz clic para explorar tus carpetas</p>
        <button className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium px-4 py-2 rounded-lg shadow-sm group-hover:bg-slate-50 transition-colors">
          Seleccionar Archivo
        </button>
        <input 
          type="file" 
          accept=".pdf" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
        />
      </div>

      {/* Selected File Area */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden mb-8 flex-1 flex flex-col min-h-0">
        <div className="px-4 md:px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between shrink-0">
          <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Opciones de compresión local</span>
        </div>
        
        <div className="flex-1 flex items-center justify-center p-6 md:p-8 overflow-y-auto">
           {file ? (
             <div className="w-full max-w-md bg-[var(--color-primary-50)] dark:bg-slate-700/50 rounded-xl border border-[var(--color-primary-100)] dark:border-slate-600 p-6 flex flex-col items-center">
                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center text-[var(--color-primary-500)] shadow-sm mb-4">
                  <FileText size={32} />
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200 text-center truncate w-full px-4 mb-2">{file.name}</p>
                <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">
                  <span className="bg-white dark:bg-slate-800 px-2 py-1 rounded shadow-sm">{formatSize(file.size)}</span>
                  <span className="bg-white dark:bg-slate-800 px-2 py-1 rounded shadow-sm">PDF</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400 font-medium hover:text-rose-700 hover:underline transition-colors"
                >
                  <Trash2 size={16} /> Quitar Archivo
                </button>
             </div>
           ) : (
             <div className="text-center">
               <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-300 dark:text-slate-500 mx-auto mb-4">
                 <FileText size={40} />
               </div>
               <p className="text-slate-500 dark:text-slate-400 text-sm px-4">Sube un archivo para continuar con la optimización.</p>
             </div>
           )}
        </div>
      </div>

      {/* Action Area */}
      <div className="mt-auto flex flex-col sm:flex-row justify-between sm:justify-end gap-3 pt-4 shrink-0">
        <button 
          onClick={() => onNavigate('dashboard', 'push_back')}
          className="sm:hidden bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 px-6 py-3 rounded-lg text-sm font-medium flex justify-center items-center gap-2 transition-colors w-full"
        >
          <Home size={18} />
          Inicio
        </button>
        <button 
          onClick={handleCompress}
          disabled={!file || isProcessing}
          className={`text-white text-sm font-medium px-6 py-3 rounded-lg flex justify-center items-center gap-2 shadow-sm transition-all active:scale-95 w-full sm:w-auto ${!file || isProcessing ? 'bg-slate-400 dark:bg-slate-600 cursor-not-allowed' : 'bg-[var(--color-primary-600)] hover:bg-[var(--color-primary-700)]'}`}
        >
          <Minimize2 size={18} />
          {isProcessing ? 'Procesando...' : 'Comprimir Ahora'}
        </button>
      </div>
    </div>
  );
}
