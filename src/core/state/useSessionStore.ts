import { create } from 'zustand';
import { DomainRole } from '../contracts/dtos';
import { clearProtectedClinicalCache } from '../offline/protectedStorage';

interface SessionUser {
  id: string;
  name: string;
  email: string;
  subtitle: string;
  avatarUrl: string;
}

interface SessionState {
  domain: DomainRole;
  user: SessionUser;
  sessionAuthenticatedAt: string;
  switchToCitizen: () => void;
  unlockAdministrativeWithPin: (pin: string) => boolean;
  switchToProfessional: () => void;
  logoutAndPurgeCache: () => Promise<void>;
}

const CITIZEN_USER: SessionUser = {
  id: 'cit-001',
  name: 'Maria Silva',
  email: 'maria.silva@sirev.ao',
  subtitle: 'Utente Registado',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
};

const ADMIN_USER: SessionUser = {
  id: 'adm-001',
  name: 'Maria Silva',
  email: 'admin.sirev@minsa.gov.ao',
  subtitle: 'Administrador',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
};

const PROFESSIONAL_USER: SessionUser = {
  id: 'pro-001',
  name: 'Dr. António Manuel',
  email: 'antonio.manuel@hcentral.ao',
  subtitle: 'Médico Clínico • ORMED 4102',
  avatarUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&auto=format&fit=crop&q=80',
};

// Dev-mode explicit administrative access code (Server-verified OIDC+PKCE in production)
const DEV_ADMIN_PIN = '852456';

export const useSessionStore = create<SessionState>((set) => ({
  domain: 'CITIZEN',
  user: CITIZEN_USER,
  sessionAuthenticatedAt: new Date().toISOString(),

  switchToCitizen: () =>
    set({
      domain: 'CITIZEN',
      user: CITIZEN_USER,
      sessionAuthenticatedAt: new Date().toISOString(),
    }),

  unlockAdministrativeWithPin: (pin: string) => {
    if (pin === DEV_ADMIN_PIN) {
      set({
        domain: 'ADMINISTRATIVE',
        user: ADMIN_USER,
        sessionAuthenticatedAt: new Date().toISOString(),
      });
      return true;
    }
    return false;
  },

  switchToProfessional: () =>
    set({
      domain: 'PROFESSIONAL',
      user: PROFESSIONAL_USER,
      sessionAuthenticatedAt: new Date().toISOString(),
    }),

  logoutAndPurgeCache: async () => {
    await clearProtectedClinicalCache();
    set({
      domain: 'CITIZEN',
      user: CITIZEN_USER,
      sessionAuthenticatedAt: new Date().toISOString(),
    });
  },
}));
