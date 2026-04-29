
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRegistrations } from '../context/RegistrationContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');
  const { isDarkMode, isAdminAuthenticated } = useRegistrations();

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'dark' : ''}`}>
      {/* Dynamic Navbar */}
      <AnimatePresence>
        {!isAdminPage && (
          <motion.nav 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="fixed top-0 left-0 right-0 h-20 flex items-center justify-between px-6 md:px-12 z-50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none">
                <Home className="w-6 h-6 text-white" />
              </div>
              <span className="font-black text-xl tracking-tighter dark:text-white">RETIRO JOVEM 2026 | CABO LEDO</span>
            </div>

            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Link 
                to="/" 
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${location.pathname === '/' ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                Inscrição
              </Link>
              <Link 
                to="/admin" 
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isAdminPage ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                {isAdminAuthenticated ? 'Painel Admin' : 'Acesso Admin'}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <main className={`transition-all duration-300 ${isAdminPage ? '' : 'pt-32 pb-20'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Support Icon or Footer if needed */}
      {!isAdminPage && (
        <footer className="py-10 text-center border-t border-slate-200/50 dark:border-slate-800/50">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em]">© 2026 Liderança Da Juventude Do Rei Jesus | IBNV • Todos os direitos reservados</p>
        </footer>
      )}
    </div>
  );
};
