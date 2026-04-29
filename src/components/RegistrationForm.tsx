
import React, { useState } from 'react';
import { useRegistrations } from '../context/RegistrationContext';
import { Upload, CheckCircle, AlertCircle, Loader2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const RegistrationForm: React.FC = () => {
  const { addRegistration, isFull, isOpen, approvedCount, maxSlots, error: contextError } = useRegistrations();
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', document: '' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      
      if (!validTypes.includes(file.type)) {
        setError('Apenas JPG, PNG ou PDF são permitidos.');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setError('Arquivo muito grande. Máximo 5MB.');
        return;
      }
      
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files?.[0]) {
      const file = e.dataTransfer.files[0];
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      
      if (!validTypes.includes(file.type)) {
        setError('Apenas JPG, PNG ou PDF são permitidos.');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setError('Arquivo muito grande. Máximo 5MB.');
        return;
      }
      
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone || !formData.email || !formData.document) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    // Validar email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Email inválido.');
      return;
    }

    if (!selectedFile) {
      setError('Por favor, selecione um arquivo.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('document', formData.document);
      formDataToSend.append('file', selectedFile);

      const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:3001') + '/api';
      const response = await fetch(`${apiBase}/registrations`, {
        method: 'POST',
        body: formDataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        // Recarregar inscrições após sucesso
        await new Promise(resolve => setTimeout(resolve, 500));
        await addRegistration();
        setIsSuccess(true);
        setFormData({ name: '', phone: '', email: '', document: '' });
        setSelectedFile(null);
      } else {
        setError(data.error || 'Erro ao enviar inscrição');
      }
    } catch (err) {
      console.error('[v0] Erro ao enviar inscrição:', err);
      setError('Erro ao enviar inscrição');
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = (approvedCount / maxSlots) * 100;
  const progressColor = progress > 80 ? 'bg-red-500' : progress > 50 ? 'bg-amber-500' : 'bg-indigo-600';

  if (isSuccess) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto py-12 px-4">
        <div className="glass-card rounded-[3rem] p-12 text-center border-indigo-100 dark:border-indigo-900/30">
          <div className="w-24 h-24 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-3xl flex items-center justify-center mb-8 mx-auto ring-8 ring-green-50 dark:ring-green-900/10">
            <CheckCircle className="w-12 h-12" />
          </div>
          <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">Inscrição Enviada!</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-10 leading-relaxed">
            Obrigado, <span className="font-bold text-indigo-600 dark:text-indigo-400">{formData.name}</span>! Sua inscrição está em análise.
          </p>
          <button onClick={() => setIsSuccess(false)} className="btn-primary px-10 py-4">Voltar para o Início</button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto px-4 pb-20">
      <div className="glass-card rounded-[2.5rem] overflow-hidden">
        <div className="relative h-64 bg-indigo-600 dark:bg-indigo-700 flex items-center justify-center">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          <div className="relative z-10 text-center px-6">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-3 tracking-tight">RETIRO JOVEM 2026</h2>
            <p className="text-indigo-100 font-medium text-lg italic opacity-90">Renovação & Propósito</p>
          </div>
        </div>

        <div className="p-8 md:p-12">
          <div className="mb-12 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-end mb-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status das Vagas</span>
              <span className={`text-sm font-black ${isFull ? 'text-red-500' : 'text-indigo-600 dark:text-indigo-400'}`}>{approvedCount} / {maxSlots}</span>
            </div>
            <div className="h-4 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-1">
              <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className={`h-full rounded-full ${progressColor}`} transition={{ duration: 1 }} />
            </div>
            {!isOpen && <p className="mt-4 text-xs font-bold text-red-500 dark:text-red-400 text-center flex items-center justify-center"><AlertCircle className="w-3 h-3 mr-1" /> Inscrições encerradas!</p>}
          </div>

          <AnimatePresence mode="wait">
            {!isOpen ? (
              <motion.div key="full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-6">
                <div className="w-20 h-20 bg-amber-50 dark:bg-amber-900/20 text-amber-500 rounded-3xl flex items-center justify-center mx-auto mb-6"><Info className="w-10 h-10" /></div>
                <h3 className="text-2xl font-bold mb-2 dark:text-white">Inscrições Encerradas</h3>
                <p className="text-slate-600 dark:text-slate-400">Todas as 40 vagas foram preenchidas. Obrigado pelo interesse!</p>
              </motion.div>
            ) : (
              <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleSubmit} className="space-y-8">
                {error && <div className="p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-400 text-sm flex items-center rounded-r-2xl"><AlertCircle className="w-5 h-5 mr-3" />{error}</div>}
                {contextError && <div className="p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-400 text-sm flex items-center rounded-r-2xl"><AlertCircle className="w-5 h-5 mr-3" />{contextError}</div>}
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2">Nome Completo *</label>
                    <input 
                      type="text" 
                      required 
                      value={formData.name} 
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                      className="input-field" 
                      placeholder="Seu nome" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2"> BI "Para Emergências" *</label>
                    <input 
                      type="text" 
                      required 
                      value={formData.document} 
                      onChange={(e) => setFormData({ ...formData, document: e.target.value })} 
                      className="input-field" 
                      placeholder="000000000XX000" 
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2">WhatsApp *</label>
                      <input 
                        type="tel" 
                        required 
                        value={formData.phone} 
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                        className="input-field" 
                        placeholder="900-000-000" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2">Email *</label>
                      <input 
                        type="email" 
                        required 
                        value={formData.email} 
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                        className="input-field" 
                        placeholder="seu@email.com" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2">Comprovante de Pagamento *</label>
                    <div 
                      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`relative flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-[2rem] transition-all ${isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : selectedFile ? 'border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'}`}
                    >
                      <input 
                        type="file" 
                        accept="image/jpeg,image/png,.pdf" 
                        onChange={handleFileChange} 
                        className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                      />
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${selectedFile ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                        {selectedFile ? <CheckCircle className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
                      </div>
                      <p className="font-bold text-slate-600 dark:text-slate-300">{selectedFile ? selectedFile.name : 'Selecione o comprovante'}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">JPG, PNG ou PDF (Máx. 5MB)</p>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="btn-primary w-full py-5 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Confirmar Inscrição'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
