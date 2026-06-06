import React, { useState, useRef } from 'react';
import { Upload, FileText, Trash2, SplitSquareHorizontal, Home } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { Screen, TransitionType, ProcessedFile } from '../types';
import { addHistoryItem } from '../utils/storage';

interface SplitProps {
  onNavigate: (screen: Screen, transition: TransitionType, fileData?: ProcessedFile) => void;
}

export default function Split({ onNavigate }: SplitProps) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [splitAt, setSplitAt] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadPdfData = async (f: File) => {
    try {
      const buffer = await f.arrayBuffer();
      const pdf = await PDFDocument.load(buffer);
      setPageCount(pdf.getPageCount());
      setSplitAt(Math.max(1, Math.floor(pdf.getPageCount() / 2)));
    } catch (e) {
      console.error("Error loading PDF preview", e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      if (selected.type === 'application/pdf') {
        setFile(selected);
        loadPdfData(selected);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const selected = e.dataTransfer.files[0];
      if (selected.type === 'application/pdf') {
        setFile(selected);
        loadPdfData(selected);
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

  const handleSplit = async () => {
    if (!file || splitAt < 1 || splitAt >= pageCount) return;
    setIsProcessing(true);
    
    try {
      const fileBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(fileBuffer);
      
      const zip = new JSZip();

      // Part 1: from 0 to splitAt - 1
      const part1 = await PDFDocument.create();
      const indices1 = Array.from({length: splitAt}, (_, i) => i);
      const copied1 = await part1.copyPages(pdf, indices1);
      copied1.forEach(p => part1.addPage(p));
      
      // Part 2: from splitAt to end
      const part2 = await PDFDocument.create();
      const indices2 = Array.from({length: pageCount - splitAt}, (_, i) => splitAt + i);
      const copied2 = await part2.copyPages(pdf, indices2);
      copied2.forEach(p => part2.addPage(p));

      const pdfBytes1 = await part1.save();
      const pdfBytes2 = await part2.save();
      
      const baseName = file.name.replace('.pdf', '');
      zip.file(`${baseName}_parte_1.pdf`, pdfBytes1);
      zip.file(`${baseName}_parte_2.pdf`, pdfBytes2);

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      
      const today = new Date().toISOString().split('T')[0];
      const finalName = `archivo_${today}_dividido.zip`;
      const finalSize = zipBlob.size;

      addHistoryItem({
        name: finalName,
        size: finalSize,
        date: new Date().toISOString(),
        action: 'Dividido'
      });

      onNavigate('download', 'push', {
        name: finalName,
        url,
        size: finalSize,
        pages: pageCount, // Total pages split
        originalScreen: 'split'
      });
    } catch (error) {
      console.error("Error al dividir PDF", error);
      alert("Hubo un error al separar el archivo.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto h-full flex flex-col transition-colors">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Dividir PDF</h2>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Corta tu PDF en dos partes</h1>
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
          <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Opciones de división</span>
        </div>
        
        <div className="flex-1 flex items-start md:items-center justify-center p-6 md:p-8 overflow-y-auto">
          <div className="flex flex-col md:flex-row items-stretch gap-8 w-full max-w-3xl justify-center">
           {file ? (
             <>
               <div className="w-full max-w-sm bg-[var(--color-primary-50)] dark:bg-slate-700/50 rounded-xl border border-[var(--color-primary-100)] dark:border-slate-600 p-6 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center text-[var(--color-primary-500)] shadow-sm mb-4">
                    <FileText size={32} />
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 text-center truncate w-full px-4 mb-2">{file.name}</p>
                  <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">
                    <span className="bg-white dark:bg-slate-800 px-2 py-1 rounded shadow-sm">{formatSize(file.size)}</span>
                    <span className="bg-white dark:bg-slate-800 px-2 py-1 rounded shadow-sm">{pageCount} Páginas</span>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setFile(null); setPageCount(0); }}
                    className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400 font-medium hover:text-rose-700 hover:underline transition-colors mt-auto"
                  >
                    <Trash2 size={16} /> Quitar Archivo
                  </button>
               </div>

               {pageCount > 1 && (
                 <div className="flex flex-col w-full max-w-sm gap-4">
                   <div className="bg-slate-50 dark:bg-slate-700 p-5 rounded-xl border border-slate-200 dark:border-slate-600 h-full flex flex-col justify-center">
                     <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4">
                       Dividir archivo después de la página:
                     </label>
                     <div className="flex items-center gap-4">
                       <input 
                         type="number" 
                         min="1" 
                         max={pageCount - 1} 
                         value={splitAt}
                         onChange={(e) => setSplitAt(Math.max(1, Math.min(pageCount - 1, parseInt(e.target.value) || 1)))}
                         className="w-24 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-500 rounded-lg text-slate-800 dark:text-slate-100 font-medium focus:outline-none focus:border-[var(--color-primary-500)] focus:ring-1 focus:ring-[var(--color-primary-500)]"
                       />
                       <span className="text-sm text-slate-500 dark:text-slate-400">
                         de {pageCount} páginas
                       </span>
                     </div>
                     <div className="mt-6 text-xs text-slate-500 dark:text-slate-400 flex flex-col gap-2">
                       <p className="flex items-center gap-2"><FileText size={14}/> <b>Parte 1:</b> Páginas 1 a {splitAt}</p>
                       <p className="flex items-center gap-2"><FileText size={14}/> <b>Parte 2:</b> Páginas {splitAt + 1} a {pageCount}</p>
                     </div>
                   </div>
                 </div>
               )}
               {pageCount === 1 && (
                 <p className="text-rose-600 text-sm mt-4 font-medium flex items-center h-full">El documento solo tiene 1 página. No se puede dividir.</p>
               )}
             </>
           ) : (
             <div className="text-center w-full">
               <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-300 dark:text-slate-500 mx-auto mb-4">
                 <FileText size={40} />
               </div>
               <p className="text-slate-500 dark:text-slate-400 text-sm">Sube un archivo para poder seleccionar dónde dividirlo.</p>
             </div>
           )}
          </div>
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
          onClick={handleSplit}
          disabled={!file || isProcessing || pageCount <= 1}
          className={`text-white text-sm font-medium px-6 py-3 rounded-lg flex justify-center items-center gap-2 shadow-sm transition-all active:scale-95 w-full sm:w-auto ${!file || isProcessing || pageCount <= 1 ? 'bg-slate-400 dark:bg-slate-600 cursor-not-allowed' : 'bg-[var(--color-primary-600)] hover:bg-[var(--color-primary-700)]'}`}
        >
          <SplitSquareHorizontal size={18} />
          {isProcessing ? 'Procesando...' : 'Dividir Ahora'}
        </button>
      </div>
    </div>
  );
}
