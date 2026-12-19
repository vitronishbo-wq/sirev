import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Calendar,
  FileText,
  HeartPulse,
  Menu,
  LayoutDashboard,
  ShieldAlert,
  Users,
  Stethoscope,
} from 'lucide-react';
import { useSessionStore } from '../../core/state/useSessionStore';
import { useUIStore } from '../../core/state/useUIStore';

export const BottomNav: React.FC = () => {
  const { domain } = useSessionStore();
  const { setMobileDrawerOpen } = useUIStore();

  const items =
    domain === 'CITIZEN'
      ? [
          { to: '/', label: 'Início', icon: Home },
          { to: '/consultas', label: 'Consultas', icon: Calendar },
          { to: '/documentos', label: 'Documentos', icon: FileText },
          { to: '/saude', label: 'Saúde', icon: HeartPulse },
        ]
      : domain === 'ADMINISTRATIVE'
      ? [
          { to: '/admin/painel', label: 'Painel', icon: LayoutDashboard },
          { to: '/admin/perfis', label: 'Perfis', icon: ShieldAlert },
          { to: '/admin/pacientes', label: 'Pacientes', icon: Users },
          { to: '/admin/profissionais', label: 'Equipa', icon: Stethoscope },
        ]
      : [
          { to: '/profissional/painel', label: 'Clínica', icon: Stethoscope },
          { to: '/profissional/pacientes', label: 'Fila', icon: Users },
          { to: '/profissional/registos', label: 'Registos', icon: FileText },
        ];

  if (domain === 'CITIZEN') {
    return (
      <nav
        aria-label="Navegação principal"
        className="lg:hidden fixed bottom-3 inset-x-3 z-30 rounded-3xl bg-white/95 dark:bg-[#071433]/90 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl px-2 py-2 flex items-center justify-around"
      >
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 px-3 py-1 rounded-2xl text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-300/75 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                  <span
                    className={`w-6 h-0.5 rounded-full transition-colors ${
                      isActive ? 'bg-blue-600 dark:bg-blue-400' : 'bg-transparent'
                    }`}
                  />
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0d121f]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-semibold transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-600/10'
                  : 'text-slate-500 dark:text-slate-400'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
      <button
        type="button"
        onClick={() => setMobileDrawerOpen(true)}
        className="flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-semibold text-slate-500 dark:text-slate-400 cursor-pointer"
      >
        <Menu className="w-4 h-4" />
        <span>Menu</span>
      </button>
    </nav>
  );
};
