
import React, { useState } from 'react';
import { useRegistrations } from '../context/RegistrationContext';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  Download, 
  LogOut,
  Filter,
  Trash2,
  AlertTriangle,
  Menu,
  LayoutDashboard,
  Users,
  Settings as SettingsIcon,
  Edit2,
  FileText,
  X,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';

export const AdminPanel: React.FC = () => {
  const { 
    registrations, 
    updateStatus, 
    deleteRegistration, 
    logout, 
    approvedCount, 
    maxSlots,
    updateNotes,
    fetchRegistrations
  } = useRegistrations();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Pendente' | 'Aprovado' | 'Reprovado'>('Todos');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [confirmAction, setConfirmAction] = useState<{ id: number; action: 'approve' | 'reprove' | 'delete' } | null>(null);
  const [editingNotes, setEditingNotes] = useState<number | null>(null);
  const [notesText, setNotesText] = useState('');
  const [receiptModal, setReceiptModal] = useState<{ id: number; name: string; fileType?: string } | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);

  const filteredRegistrations = registrations
    .filter((reg) => {
      const matchesSearch = reg.name.toLowerCase().includes(searchTerm.toLowerCase()) || reg.phone.includes(searchTerm);
      const matchesStatus = statusFilter === 'Todos' || reg.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const executeAction = () => {
    if (!confirmAction) return;
    const { id, action } = confirmAction;
    if (action === 'approve') updateStatus(id, 'Aprovado');
    else if (action === 'reprove') updateStatus(id, 'Reprovado');
    else if (action === 'delete') deleteRegistration(id);
    setConfirmAction(null);
  };

  const handleExportCSV = () => {
    const csv = [
      ['Nome', 'Email', 'Telefone', 'Documento', 'Status', 'Data de Inscrição', 'Notas'].join(','),
      ...registrations.map(reg => 
        [
          `"${reg.name}"`,
          `"${reg.email}"`,
          `"${reg.phone}"`,
          `"${reg.document}"`,
          `"${reg.status}"`,
          `"${format(new Date(reg.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}"`,
          `"${reg.notes || ''}"`
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inscricoes_${new Date().toLocaleDateString('pt-BR')}.csv`;
    a.click();
  };

  const handleSaveNotes = async (id: number) => {
    await updateNotes(id, notesText);
    setEditingNotes(null);
  };

  const openReceipt = async (id: number, name: string, fileType?: string) => {
    setReceiptModal({ id, name, fileType });
    setReceiptUrl(null);
    setReceiptError(null);
    setReceiptLoading(true);
    try {
      // A rota /download redireciona para a URL assinada do Supabase Storage.
      // Fazemos fetch para obter a URL final após o redirect.
      const apiBase = (import.meta.env.VITE_API_URL || "http://localhost:3001") + "/api";
      const response = await fetch(`${apiBase}/registrations/${id}/download`);
      if (!response.ok) throw new Error('Não foi possível carregar o comprovativo.');
      // A resposta já é o conteúdo do ficheiro (após redirect)
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      setReceiptUrl(objectUrl);
    } catch (err: any) {
      setReceiptError(err.message || 'Erro ao carregar comprovativo.');
    } finally {
      setReceiptLoading(false);
    }
  };

  const closeReceipt = () => {
    if (receiptUrl) URL.revokeObjectURL(receiptUrl);
    setReceiptModal(null);
    setReceiptUrl(null);
    setReceiptError(null);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="fixed left-0 top-0 bottom-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-40 overflow-hidden hidden md:flex flex-col shadow-xl"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 dark:bg-indigo-500 rounded-xl flex-shrink-0 flex items-center justify-center">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          {isSidebarOpen && <span className="font-black text-xl tracking-tighter dark:text-white">CABO LEDO | 2026</span>}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <button className="w-full flex items-center gap-4 px-4 py-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl font-bold transition-all">
            <Users className="w-5 h-5" />
            {isSidebarOpen && <span>Inscrições</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <button onClick={logout} className="w-full flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl font-bold transition-all">
            <LogOut className="w-5 h-5" />
            <span>Sair do Sistema</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'md:ml-[280px]' : 'md:ml-[80px]'} p-4 md:p-10`}>
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Painel de Controle</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Gerencie as participações do Retiro 2026</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 md:hidden">
              <Menu className="w-6 h-6" />
            </button>
            <div className="px-4 py-2 bg-indigo-600 dark:bg-indigo-500 rounded-xl text-white font-bold shadow-lg shadow-indigo-200 dark:shadow-none flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Sistema Ativo
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            { label: 'Inscritos', val: registrations.length, icon: Users, col: 'indigo' },
            { label: 'Aprovados', val: approvedCount, icon: CheckCircle, col: 'green' },
            { label: 'Pendentes', val: registrations.filter(r => r.status === 'Pendente').length, icon: Clock, col: 'amber' },
            { label: 'Ocupação', val: `${Math.round((approvedCount/maxSlots)*100)}%`, icon: Filter, col: 'purple' }
          ].map((s, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i*0.1 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm"
            >
              <div className={`p-3 bg-${s.col}-50 dark:bg-${s.col}-900/20 text-${s.col}-600 dark:text-${s.col}-400 rounded-2xl w-fit mb-4`}>
                <s.icon className="w-6 h-6" />
              </div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">{s.val}</p>
            </motion.div>
          ))}
        </div>

        {/* Filters and Table */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input 
                type="text" placeholder="Pesquisar por nome ou WhatsApp..." 
                className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white dark:placeholder-slate-500"
                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <select 
                className="bg-slate-50 dark:bg-slate-800 dark:text-slate-300 px-6 py-4 rounded-2xl font-bold text-slate-600 outline-none border-none cursor-pointer"
                value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}
              >
                <option value="Todos">Todos Status</option>
                <option value="Pendente">Pendentes</option>
                <option value="Aprovado">Aprovados</option>
                <option value="Reprovado">Reprovados</option>
              </select>
              <button onClick={handleExportCSV} className="flex items-center gap-2 px-6 py-4 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-2xl font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors">
                <Download className="w-5 h-5" />
                Exportar CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/50">
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Inscrito</th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Contato</th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Data</th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Notas</th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {filteredRegistrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-8 py-6">
                      <p className="font-black text-slate-900 dark:text-white">{reg.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">{reg.document}</p>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{reg.phone}</p>
                      <p className="text-xs text-slate-400">{reg.email}</p>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{format(new Date(reg.created_at), 'dd MMM, yy', { locale: ptBR })}</p>
                      <p className="text-xs text-slate-400 font-bold">{format(new Date(reg.created_at), 'HH:mm')}</p>
                    </td>
                    <td className="px-8 py-6">
                      {editingNotes === reg.id ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={notesText}
                            onChange={(e) => setNotesText(e.target.value)}
                            className="flex-1 px-2 py-1 text-sm bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none"
                            placeholder="Adicione notas..."
                          />
                          <button onClick={() => handleSaveNotes(reg.id)} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm font-bold">Salvar</button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => { setEditingNotes(reg.id); setNotesText(reg.notes || ''); }}
                          className="flex items-center gap-2 px-3 py-1 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                        >
                          <Edit2 className="w-4 h-4" />
                          {reg.notes ? 'Editar' : 'Adicionar'}
                        </button>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                        reg.status === 'Aprovado' ? 'bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400' :
                        reg.status === 'Reprovado' ? 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400' :
                        'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400'
                      }`}>
                        {reg.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-3">
                        {reg.file_path && (
                          <button
                            onClick={() => openReceipt(reg.id, reg.name, reg.file_type)}
                            title="Ver comprovativo"
                            className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all dark:bg-indigo-900/20 dark:hover:bg-indigo-600"
                          >
                            <FileText className="w-5 h-5" />
                          </button>
                        )}
                        {reg.status !== 'Aprovado' && <button onClick={() => setConfirmAction({ id: reg.id, action: 'approve' })} className="p-3 bg-green-50 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all dark:bg-green-900/20 dark:hover:bg-green-600"><CheckCircle className="w-5 h-5" /></button>}
                        {reg.status !== 'Reprovado' && <button onClick={() => setConfirmAction({ id: reg.id, action: 'reprove' })} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all dark:bg-red-900/20 dark:hover:bg-red-500"><XCircle className="w-5 h-5" /></button>}
                        <button onClick={() => setConfirmAction({ id: reg.id, action: 'delete' })} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-900 hover:text-white transition-all dark:bg-slate-800 dark:hover:bg-red-600"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmAction && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl max-w-sm w-full text-center border border-slate-100 dark:border-slate-800">
              <div className="w-20 h-20 bg-amber-50 dark:bg-amber-900/20 text-amber-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black mb-3 dark:text-white uppercase tracking-tighter">Confirmar Ação?</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">Esta ação alterará permanentemente o status desta inscrição.</p>
              <div className="flex gap-4">
                <button onClick={() => setConfirmAction(null)} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 rounded-2xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">Cancelar</button>
                <button onClick={executeAction} className="flex-1 py-4 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 dark:hover:bg-indigo-600">Confirmar</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Receipt Viewer Modal */}
      <AnimatePresence>
        {receiptModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-2xl border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Comprovativo de Pagamento</p>
                    <p className="font-black text-slate-900 dark:text-white">{receiptModal.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {receiptUrl && (
                    <a
                      href={receiptUrl}
                      download
                      title="Descarregar ficheiro"
                      className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"
                    >
                      <Download className="w-5 h-5" />
                    </a>
                  )}
                  {receiptUrl && (
                    <a
                      href={receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Abrir em nova aba"
                      className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"
                    >
                      <ExternalLink className="w-5 h-5" />
                    </a>
                  )}
                  <button
                    onClick={closeReceipt}
                    className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-auto flex items-center justify-center bg-slate-50 dark:bg-slate-950 min-h-[400px]">
                {receiptLoading && (
                  <div className="flex flex-col items-center gap-4 text-slate-400">
                    <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
                    <p className="font-bold text-sm">A carregar comprovativo...</p>
                  </div>
                )}

                {receiptError && (
                  <div className="flex flex-col items-center gap-4 text-red-500 p-8 text-center">
                    <XCircle className="w-12 h-12" />
                    <p className="font-bold">{receiptError}</p>
                  </div>
                )}

                {receiptUrl && !receiptLoading && !receiptError && (
                  receiptModal.fileType === 'application/pdf' ? (
                    <iframe
                      src={receiptUrl}
                      title="Comprovativo PDF"
                      className="w-full h-[60vh] border-0"
                    />
                  ) : (
                    <img
                      src={receiptUrl}
                      alt="Comprovativo de pagamento"
                      className="max-w-full max-h-[60vh] object-contain rounded-2xl shadow-lg m-4"
                    />
                  )
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
