import React, { useState, useRef } from 'react';
import { Upload, FileText, GripVertical, Trash2, Layers, Home } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { Screen, TransitionType, ProcessedFile } from '../types';
import { addHistoryItem } from '../utils/storage';

interface CombineProps {
  onNavigate: (screen: Screen, transition: TransitionType, fileData?: ProcessedFile) => void;
}

export default function Combine({ onNavigate }: CombineProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files as FileList).filter(f => f.type === 'application/pdf');
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      const newFiles = Array.from(e.dataTransfer.files as FileList).filter(f => f.type === 'application/pdf');
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const clearFiles = () => setFiles([]);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleCombine = async () => {
    if (files.length < 2) return;
    setIsProcessing(true);
    
    try {
      const mergedPdf = await PDFDocument.create();
      
      for (const file of files) {
        const fileBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(fileBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const today = new Date().toISOString().split('T')[0];
      const finalName = `archivo_${today}_combinado.pdf`;
      const finalSize = blob.size;
      const pages = mergedPdf.getPageCount();

      addHistoryItem({
        name: finalName,
        size: finalSize,
        date: new Date().toISOString(),
        action: 'Combinado'
      });

      onNavigate('download', 'push', {
        name: finalName,
        url,
        size: finalSize,
        pages: pages,
        originalScreen: 'combine'
      });
    } catch (error) {
      console.error("Error al combinar PDFs", error);
      alert("Hubo un error al combinar los archivos.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto h-full flex flex-col transition-colors">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Combinar PDFs</h2>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Une varios archivos en un solo documento</h1>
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
        <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">Arrastra y suelta tus archivos aquí</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">o haz clic para explorar tus carpetas</p>
        <button className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium px-4 py-2 rounded-lg shadow-sm group-hover:bg-slate-50 transition-colors">
          Seleccionar Archivos
        </button>
        <input 
          type="file" 
          multiple 
          accept=".pdf" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
        />
      </div>

      {/* Selected Files List */}
      {files.length > 0 && (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden mb-8 flex-1 flex flex-col min-h-0">
          <div className="px-4 md:px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between shrink-0">
            <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Archivos seleccionados ({files.length})</span>
            <button onClick={clearFiles} className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:underline uppercase tracking-wider transition-colors">Borrar lista</button>
          </div>
          
          <ul className="flex flex-col divide-y divide-slate-100 dark:divide-slate-700 overflow-y-auto">
            {files.map((file, index) => (
              <li key={index} className="flex items-center px-4 md:px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 group transition-colors">
                <GripVertical className="text-slate-300 dark:text-slate-500 cursor-grab mr-2 md:mr-4 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block" size={20} />
                <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-50)] dark:bg-slate-700 flex items-center justify-center text-[var(--color-primary-600)] dark:text-[var(--color-primary-400)] mr-3 md:mr-4 shrink-0">
                  <FileText size={20} />
                </div>
                <div className="flex-1 min-w-0 mr-2 md:mr-4">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Modificado: {new Date(file.lastModified).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2 md:gap-4 shrink-0">
                  <span className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-xs font-mono text-slate-600 dark:text-slate-300">{formatSize(file.size)}</span>
                  <button onClick={() => removeFile(index)} className="text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/30 ml-1 md:ml-2">
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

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
          onClick={handleCombine}
          disabled={files.length < 2 || isProcessing}
          className={`text-white text-sm font-medium px-6 py-3 rounded-lg flex justify-center items-center gap-2 shadow-sm transition-all active:scale-95 w-full sm:w-auto ${files.length < 2 || isProcessing ? 'bg-slate-400 dark:bg-slate-600 cursor-not-allowed' : 'bg-[var(--color-primary-600)] hover:bg-[var(--color-primary-700)]'}`}
        >
          <Layers size={18} />
          {isProcessing ? 'Procesando...' : 'Combinar Ahora'}
        </button>
      </div>
    </div>
  );
}
