
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AppProvider } from './context';
import Screen1Start from './screens/Screen1Start';
import Screen2Patient from './screens/Screen2Patient';
import Screen3Physician from './screens/Screen3Physician';
import Screen4Report from './screens/Screen4Report';
import ScreenHistory from './screens/ScreenHistory';
import { History } from 'lucide-react';

function AppContent() {
  return (
    <div className="min-h-screen bg-mf-gray text-mf-ink flex flex-col items-center pb-10 font-sans">
      
      {/* Sticky Navbar */}
      <nav className="sticky top-0 w-full bg-white/80 backdrop-blur-md border-b border-mf-border z-50 flex justify-center px-4">
        <div className="w-full max-w-5xl h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
            <div className="text-mf-blue flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 4H30V18H44V30H30V44H18V30H4V18H18V4Z" fill="currentColor"/>
                <path d="M14 24H34M34 24L26 16M34 24L26 32" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-2xl font-bold text-mf-ink tracking-tight">
              Medi<span className="text-mf-blue">Flow</span>
            </span>
          </Link>
          
          <Link to="/history" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-mf-gray text-mf-text-muted hover:bg-mf-blue/10 hover:text-mf-blue transition-all border border-mf-border">
            <History size={18} />
            <span className="text-sm font-medium">Historique</span>
          </Link>
        </div>
      </nav>

      {/* Decorative soft circles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
         <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-mf-blue/5 rounded-full blur-3xl" />
         <div className="absolute bottom-[5%] left-[-5%] w-[30%] h-[30%] bg-mf-blue/10/10 rounded-full blur-3xl" />
      </div>
      
      <div className="w-full max-w-5xl z-10 px-4 pt-10">
        <header className="text-center mb-8 animate-fade-in relative">
          <div className="inline-block px-4 py-1.5 bg-[#EBF3FD] text-mf-blue border border-[#1A73E8]/10 rounded-full text-[11px] font-bold uppercase tracking-wider mb-6">
            Plateforme d'orientation clinique
          </div>
        </header>

        <main className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <Routes>
            <Route path="/" element={<Screen1Start />} />
            <Route path="/patient" element={<Screen2Patient />} />
            <Route path="/physician" element={<Screen3Physician />} />
            <Route path="/report" element={<Screen4Report />} />
            <Route path="/history" element={<ScreenHistory />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
