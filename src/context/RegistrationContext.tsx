
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Registration, RegistrationStatus } from '../types';

interface RegistrationContextType {
  registrations: Registration[];
  updateStatus: (id: number, status: RegistrationStatus) => Promise<void>;
  deleteRegistration: (id: number) => Promise<void>;
  approvedCount: number;
  maxSlots: number;
  availableSlots: number;
  isFull: boolean;
  isOpen: boolean;
  isAdminAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  fetchRegistrations: () => Promise<void>;
  updateNotes: (id: number, notes: string) => Promise<void>;
  loading: boolean;
  error: string | null;
  addRegistration: () => Promise<void>;
}

const RegistrationContext = createContext<RegistrationContextType | undefined>(undefined);

const MAX_SLOTS = 40;
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3001') + '/api';

export const RegistrationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [isOpen, setIsOpen] = useState(true);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('isAdminAuthenticated') === 'true';
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
    localStorage.setItem('darkMode', isDarkMode.toString());
  }, [isDarkMode]);

  // Carregar inscrições do servidor
  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/registrations`);
      const data = await response.json();
      setRegistrations(data);

      // Atualizar contagem de aprovados
      const response2 = await fetch(`${API_BASE}/registrations/count/approved`);
      const countData = await response2.json();
      setApprovedCount(countData.count);
      setIsOpen(countData.isOpen);
      setError(null);
    } catch (err) {
      console.error('[v0] Erro ao buscar inscrições:', err);
      setError('Erro ao carregar inscrições');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
    // Recarregar inscrições a cada 5 segundos para manter sincronizado
    const interval = setInterval(fetchRegistrations, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  const deleteRegistration = async (id: number) => {
    try {
      const response = await fetch(`${API_BASE}/registrations/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        await fetchRegistrations();
      }
    } catch (err) {
      console.error('[v0] Erro ao deletar inscrição:', err);
      setError('Erro ao deletar inscrição');
    }
  };

  const availableSlots = MAX_SLOTS - approvedCount;

  const updateStatus = async (id: number, status: RegistrationStatus) => {
    try {
      const response = await fetch(`${API_BASE}/registrations/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        await fetchRegistrations();
      }
    } catch (err) {
      console.error('[v0] Erro ao atualizar status:', err);
      setError('Erro ao atualizar status');
    }
  };

  const updateNotes = async (id: number, notes: string) => {
    try {
      const response = await fetch(`${API_BASE}/registrations/${id}/notes`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });

      if (response.ok) {
        await fetchRegistrations();
      }
    } catch (err) {
      console.error('[v0] Erro ao atualizar notas:', err);
      setError('Erro ao atualizar notas');
    }
  };

  const login = async (username: string, password: string) => {
    // Para agora, usando autenticação local
    if (username === 'admin' && password === 'admin123') {
      setIsAdminAuthenticated(true);
      localStorage.setItem('isAdminAuthenticated', 'true');
      return true;
    }
    setError('Usuário ou senha incorretos');
    return false;
  };

  const logout = () => {
    setIsAdminAuthenticated(false);
    localStorage.removeItem('isAdminAuthenticated');
  };

  const addRegistration = async () => {
    // Recarregar inscrições após uma nova ser adicionada
    await fetchRegistrations();
  };

  return (
    <RegistrationContext.Provider
      value={{
        registrations,
        updateStatus,
        deleteRegistration,
        approvedCount,
        maxSlots: MAX_SLOTS,
        availableSlots,
        isFull: approvedCount >= MAX_SLOTS,
        isOpen,
        isAdminAuthenticated,
        login,
        logout,
        isDarkMode,
        toggleDarkMode,
        fetchRegistrations,
        updateNotes,
        loading,
        error,
        addRegistration,
      }}
    >
      {children}
    </RegistrationContext.Provider>
  );
};

export const useRegistrations = () => {
  const context = useContext(RegistrationContext);
  if (!context) {
    throw new Error('useRegistrations must be used within a RegistrationProvider');
  }
  return context;
};
