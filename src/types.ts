
export type RegistrationStatus = 'Pendente' | 'Aprovado' | 'Reprovado';

export interface Registration {
  id: number;
  name: string;
  email: string;
  phone: string;
  document: string;
  file_path?: string;
  file_type?: string;
  status: RegistrationStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface RegistrationState {
  registrations: Registration[];
  maxSlots: number;
  approvedCount: number;
  isOpen: boolean;
}

export interface ApiResponse {
  success?: boolean;
  message?: string;
  error?: string;
  count?: number;
  isOpen?: boolean;
}
