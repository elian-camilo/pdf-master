import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './screens/Dashboard';
import Combine from './screens/Combine';
import Split from './screens/Split';
import Compress from './screens/Compress';
import Download from './screens/Download';
import { Screen, TransitionType, ProcessedFile } from './types';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const [transition, setTransition] = useState<TransitionType>('none');
  const [processedFile, setProcessedFile] = useState<ProcessedFile | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDownloadVisible, setIsDownloadVisible] = useState(false);

  const navigate = (screen: Screen, trans: TransitionType, fileData?: ProcessedFile) => {
    if (fileData) setProcessedFile(fileData);
    if (screen === 'download') {
      setIsDownloadVisible(true);
    } else {
      setIsDownloadVisible(false);
      setTransition(trans);
      setCurrentScreen(screen);
    }
  };

  const getVariants = () => {
    if (transition === 'none') return { initial: {}, animate: {}, exit: {} };
    if (transition === 'push') {
      return {
        initial: { x: 50, opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: -50, opacity: 0 }
      };
    }
    if (transition === 'push_back') {
      return {
        initial: { x: -50, opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: 50, opacity: 0 }
      };
    }
    return {};
  };

  const isDownloadScreen = isDownloadVisible;
  
  return (
    <div className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 min-h-screen flex font-sans antialiased overflow-hidden transition-colors">
      {!isDownloadScreen && <Sidebar currentScreen={currentScreen} onNavigate={navigate} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />}
      
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {!isDownloadScreen && <TopBar onNavigate={navigate} onOpenSidebar={() => setIsSidebarOpen(true)} />}
        
        <main className="flex-1 relative overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors">
          <AnimatePresence mode="popLayout" custom={transition}>
            <motion.div
              key={currentScreen}
              variants={getVariants()}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              className="w-full h-full absolute inset-0 overflow-y-auto"
            >
              {currentScreen === 'dashboard' && <Dashboard onNavigate={navigate} />}
              {currentScreen === 'combine' && <Combine onNavigate={navigate} />}
              {currentScreen === 'split' && <Split onNavigate={navigate} />}
              {currentScreen === 'compress' && <Compress onNavigate={navigate} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Download Screen Overlay */}
      <AnimatePresence>
        {isDownloadVisible && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="fixed inset-0 z-50 flex"
          >
            <div className="w-full flex-1 relative bg-slate-50 dark:bg-slate-900">
              <Download onNavigate={navigate} processedFile={processedFile} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
