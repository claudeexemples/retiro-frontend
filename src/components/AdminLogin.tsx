
import React, { useState } from 'react';
import { useRegistrations } from '../context/RegistrationContext';
import { Lock, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export const AdminLogin: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login, error: loginError } = useRegistrations();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(false);

    try {
      const success = await login(username, password);
      if (!success) {
        setError(true);
      }
    } catch (err) {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-10 rounded-[2.5rem] w-full max-w-md border-white/50 dark:border-slate-800"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 dark:from-indigo-500 to-purple-600 dark:to-purple-500 rounded-3xl rotate-12 flex items-center justify-center mb-6 shadow-xl shadow-indigo-200 dark:shadow-none">
            <Lock className="w-10 h-10 text-white -rotate-12" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">GESTÃO RETIRO 2026</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-center mt-2 text-sm">Entre com suas credenciais para gerenciar.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {(error || loginError) && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-400 text-xs font-bold flex items-center rounded-r-xl animate-shake">
              <AlertCircle className="w-4 h-4 mr-3 flex-shrink-0" />
              {loginError || 'Usuário ou senha incorretos.'}
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
              Usuário
            </label>
            <input
              type="text"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-field py-3.5"
              placeholder="Digite o usuário"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
              Senha
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field py-3.5"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full py-4 text-sm uppercase tracking-widest font-black disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Entrar no Sistema'}
          </button>
        </form>
        
        <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 text-center">
          <div className="inline-flex flex-col gap-2 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl w-full">
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Credenciais de Acesso Necessárias Para Aceder As Inscrições</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
