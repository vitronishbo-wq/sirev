import React, { useEffect, useId, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Home,
  Calendar,
  FileText,
  FlaskConical,
  Bell,
  Settings,
  LayoutDashboard,
  Database,
  Users,
  Stethoscope,
  Building,
  BarChart3,
  ShieldAlert,
  HelpCircle,
  ChevronDown,
  Search,
  Sun,
  Moon,
  Wifi,
  WifiOff,
  Menu,
  X,
  LogOut,
  ArrowLeft,
  HeartPulse,
} from 'lucide-react';
import { citizenRepository } from '../../core/api/repositories';
import { useUIStore } from '../../core/state/useUIStore';
import { useSessionStore } from '../../core/state/useSessionStore';
import { useOfflineStore } from '../../core/state/useOfflineStore';
import { BottomNav } from '../components/BottomNav';
import { CommandPalette } from '../components/CommandPalette';

interface AppShellProps {
  children: React.ReactNode;
}

const SirevLogoMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="9.5" r="3.2" fill="#38BDF8" />
      <path
        d="M11.2 14.2C8.6 16.8 8.6 21 11.2 23.6L20 32.4L28.8 23.6C31.4 21 31.4 16.8 28.8 14.2C26.5 11.9 22.9 12 20.6 14.3L20 14.9L19.4 14.3C17.1 12 13.5 11.9 11.2 14.2Z"
        stroke={`url(#${gradId})`}
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    theme,
    toggleTheme,
    isMobileDrawerOpen,
    setMobileDrawerOpen,
    setCommandPaletteOpen,
    setAdminLoginOpen,
    searchQuery,
    setSearchQuery,
  } = useUIStore();
  const { domain, user, switchToCitizen, switchToProfessional, logoutAndPurgeCache } = useSessionStore();
  const { isOnline, setOnline, lastSyncedAt, clinicalCacheOptIn } = useOfflineStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isNotifOpen, setNotifOpen] = useState(false);
  const [isProfileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isHeaderAvatarBroken, setHeaderAvatarBroken] = useState(false);
  const headerMenusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHeaderAvatarBroken(false);
  }, [user.avatarUrl]);

  const isCitizen = domain === 'CITIZEN';
  const isAdmin = domain === 'ADMINISTRATIVE';

  const { data: citizenNotifications } = useQuery({
    queryKey: ['citizen', 'notifications'],
    queryFn: citizenRepository.listNotifications,
    enabled: isCitizen,
  });

  useEffect(() => {
    setNotifOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerMenusRef.current && !headerMenusRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnline]);

  const handleReturnToCitizen = () => {
    setMobileDrawerOpen(false);
    switchToCitizen();
    navigate('/');
  };

  const unreadNotificationsCount = isCitizen
    ? (citizenNotifications ?? []).filter((n) => !n.read).length
    : 3;

  const citizenLinks = [
    { to: '/', label: 'Início', icon: Home },
    { to: '/consultas', label: 'Consultas', icon: Calendar },
    { to: '/documentos', label: 'Documentos', icon: FileText },
    { to: '/saude', label: 'Saúde & Vacinas', icon: HeartPulse },
  ];

  const adminLinks = [
    { to: '/admin/painel', label: 'Painel', icon: LayoutDashboard },
    { to: '/admin/registos', label: 'Registos', icon: Database },
    { to: '/admin/pacientes', label: 'Pacientes', icon: Users },
    { to: '/admin/profissionais', label: 'Profissionais', icon: Stethoscope },
    { to: '/admin/unidades', label: 'Unidades', icon: Building },
    { to: '/admin/relatorios', label: 'Relatórios', icon: BarChart3 },
    { to: '/admin/configuracoes', label: 'Configurações', icon: Settings },
    {
      label: 'Administração',
      icon: ShieldAlert,
      subItems: [
        { to: '/admin/utilizadores', label: 'Utilizadores' },
        { to: '/admin/perfis', label: 'Perfis e Permissões' },
        { to: '/admin/auditoria', label: 'Auditoria' },
        { to: '/admin/sistema', label: 'Sistema' },
      ],
    },
    { to: '/admin/notificacoes', label: 'Notificações', icon: Bell, badge: 3 },
    { to: '/admin/suporte', label: 'Suporte', icon: HelpCircle },
  ];

  const professionalLinks = [
    { to: '/profissional/painel', label: 'Painel Clínico', icon: LayoutDashboard },
    { to: '/profissional/pacientes', label: 'Utentes & Fila', icon: Users },
    { to: '/profissional/consultas', label: 'Consultas do Dia', icon: Calendar },
    { to: '/profissional/registos', label: 'Registos Clínicos', icon: Database },
    { to: '/profissional/receitas', label: 'Prescrição', icon: FileText },
    { to: '/profissional/exames', label: 'Laboratório', icon: FlaskConical },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Top Branding & Smartphone Camera Notch Trigger */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {isCitizen ? (
              <>
                <SirevLogoMark className="w-9 h-9 shrink-0" />
                <div>
                  <div className="font-display font-bold text-slate-900 dark:text-white text-lg tracking-tight leading-none">
                    sirev
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-blue-200/70 font-medium mt-0.5 leading-tight">
                    Saúde • Cidadania • Angola
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30 shrink-0">
                  <span className="font-black text-lg">+</span>
                </div>
                <div>
                  <div className="font-black text-slate-900 dark:text-white text-base tracking-tight leading-none">
                    sirev
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 leading-tight">
                    Sistema Integrado de
                    <br />
                    Registo Clínico e Eventos Vitais
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Smartphone Camera Punch-Hole Trigger for Admin Login */}
          {isCitizen && (
            <button
              onClick={() => {
                setMobileDrawerOpen(false);
                setAdminLoginOpen(true);
              }}
              title="Acesso Administrativo"
              aria-label="Acesso Administrativo"
              className="w-4 h-4 rounded-full bg-slate-900 dark:bg-[#060911] border border-slate-400 dark:border-slate-700/90 hover:border-blue-400 transition-all cursor-pointer shadow-inner flex items-center justify-center group relative"
            >
              <span className="w-2 h-2 rounded-full bg-slate-800 dark:bg-[#0f172a] border border-slate-700 dark:border-slate-800 group-hover:border-blue-500/60 flex items-center justify-center">
                <span className="w-0.5 h-0.5 rounded-full bg-blue-400/70 group-hover:bg-blue-400" />
              </span>
            </button>
          )}

          <button
            onClick={() => setMobileDrawerOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-165px)]">
          {!isCitizen && (
            <button
              type="button"
              onClick={handleReturnToCitizen}
              className="w-full mb-2 flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/35 transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Voltar ao Painel Cidadão</span>
              </span>
              <Home className="w-3.5 h-3.5 opacity-80 shrink-0" />
            </button>
          )}

          {isCitizen &&
            citizenLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileDrawerOpen(false)}
                  className={({ isActive }) =>
                    `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                </NavLink>
              );
            })}

          {isAdmin &&
            adminLinks.map((item, idx) => {
              const Icon = item.icon;
              if (item.subItems) {
                return (
                  <div key={idx} className="space-y-1 pt-1">
                    <div className="flex items-center justify-between px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                        <span>{item.label}</span>
                      </div>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <div className="pl-7 space-y-1">
                      {item.subItems.map((sub) => (
                        <NavLink
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setMobileDrawerOpen(false)}
                          className={({ isActive }) =>
                            `block w-full text-left px-3 py-2 rounded-lg text-xs transition-all ${
                              isActive
                                ? 'bg-blue-600 text-white font-bold shadow'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40'
                            }`
                          }
                        >
                          {sub.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                );
              }
              return (
                <NavLink
                  key={item.to}
                  to={item.to!}
                  onClick={() => setMobileDrawerOpen(false)}
                  className={({ isActive }) =>
                    `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}

          {domain === 'PROFESSIONAL' &&
            professionalLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileDrawerOpen(false)}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
        </div>
      </div>

      {/* Footer Status: discreet offline/vault feedback for Citizen; full status for Admin/Professional */}
      {isCitizen ? (
        (!isOnline || clinicalCacheOptIn) && (
          <div className="p-3.5 border-t border-slate-200 dark:border-slate-800/60 bg-slate-50 dark:bg-[#0a0e19] flex items-center justify-between gap-2">
            {!isOnline ? (
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span className="text-xs font-semibold">Modo Offline</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Resumo local ativo</span>
            )}
            {clinicalCacheOptIn && (
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Cofre Local
              </span>
            )}
          </div>
        )
      ) : (
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/60 bg-slate-50 dark:bg-[#0a0e19] space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {isOnline ? 'Online' : 'Modo Offline'}
              </span>
            </div>
            {clinicalCacheOptIn && (
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Cofre Local
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Última atualização: {lastSyncedAt}</div>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`flex h-screen text-slate-900 dark:text-slate-100 overflow-hidden font-sans transition-colors ${
        isCitizen ? 'bg-slate-50 dark:bg-[#03091d]' : 'bg-slate-50 dark:bg-[#0b0f19]'
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex w-64 border-r flex-col shrink-0 select-none ${
          isCitizen
            ? 'bg-white dark:bg-[#040c24] border-slate-200 dark:border-white/[0.07]'
            : 'bg-white dark:bg-[#0d121f] border-slate-200 dark:border-slate-800/80'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {isMobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] bg-white dark:bg-[#0d121f] border-r border-slate-200 dark:border-slate-800 h-full z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`relative flex-1 flex flex-col min-w-0 overflow-hidden ${
          isCitizen
            ? 'bg-slate-50 dark:bg-gradient-to-b dark:from-[#03091d] dark:via-[#061333] dark:to-[#03091d]'
            : 'bg-slate-50 dark:bg-gradient-to-br dark:from-[#0b0f19] dark:via-[#0f172a] dark:to-[#0a0e19]'
        }`}
      >
        {isCitizen && (
          <div
            aria-hidden="true"
            className="pointer-events-none hidden dark:block absolute inset-0 overflow-hidden"
          >
            <div className="absolute -top-20 -right-24 w-[420px] h-[340px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.28)_0%,rgba(29,78,216,0.1)_48%,transparent_75%)] blur-xl" />
            <div className="absolute top-28 right-12 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.12)_0%,transparent_70%)]" />
          </div>
        )}

        <header
          className={`relative h-16 px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30 ${
            isCitizen
              ? 'bg-white/85 dark:bg-transparent lg:dark:bg-[#03091d]/70 lg:backdrop-blur-md border-b border-slate-200/70 dark:border-transparent lg:dark:border-white/[0.06]'
              : 'bg-white/90 dark:bg-[#0b0f19]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.06]'
          }`}
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {!isCitizen && (
              <button
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 cursor-pointer shrink-0"
                aria-label="Abrir Menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}

            {isCitizen && (
              <div className="lg:hidden flex items-center gap-2 min-w-0">
                <SirevLogoMark className="w-8 h-8 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-bold text-slate-900 dark:text-white text-lg tracking-tight leading-none">
                      sirev
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdminLoginOpen(true)}
                      title="Acesso Administrativo"
                      aria-label="Acesso Administrativo"
                      className="w-3 h-3 rounded-full bg-slate-900 dark:bg-[#060911] border border-slate-400 dark:border-slate-700/90 hover:border-blue-400 transition-all cursor-pointer flex items-center justify-center shrink-0"
                    >
                      <span className="w-1 h-1 rounded-full bg-blue-400/70" />
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-blue-200/70 font-medium leading-tight truncate">
                    Saúde • Cidadania • Angola
                  </div>
                </div>
              </div>
            )}

            <div className="relative hidden sm:block w-full max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setCommandPaletteOpen(true)}
                placeholder={isCitizen ? 'Pesquisar...' : 'Pesquisar no sistema...'}
                className="w-full bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] rounded-xl pl-10 pr-14 py-2 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 font-mono bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/[0.08] cursor-pointer"
              >
                Ctrl+K
              </button>
            </div>
          </div>

          <div ref={headerMenusRef} className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
            {!isOnline && isCitizen && (
              <span
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                title="Sem ligação à internet"
              >
                <WifiOff className="w-3 h-3" />
                <span>Offline</span>
              </span>
            )}

            {!isCitizen && (
              <button
                type="button"
                onClick={handleReturnToCitizen}
                className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                title="Voltar ao Painel do Cidadão"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Painel Cidadão</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => {
                  switchToProfessional();
                  navigate('/profissional/painel');
                }}
                className="hidden md:flex px-2.5 py-1.5 rounded-xl text-xs font-semibold items-center gap-1.5 border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Portal Clínico</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Pesquisar"
              className={`sm:hidden w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
                isCitizen
                  ? 'text-slate-700 dark:text-white/90 hover:bg-slate-100 dark:hover:bg-white/[0.08]'
                  : 'bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Search className="w-5 h-5" />
            </button>

            {!isCitizen && (
              <button
                onClick={toggleTheme}
                className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                title="Alternar tema Claro/Escuro"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            {/* Header Bell Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (isCitizen) {
                    setProfileMenuOpen(false);
                    setNotifOpen((prev) => !prev);
                  } else {
                    navigate('/admin/notificacoes');
                  }
                }}
                aria-label="Notificações"
                className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer relative transition-colors ${
                  isCitizen
                    ? 'text-slate-700 dark:text-white/90 hover:bg-slate-100 dark:hover:bg-white/[0.08]'
                    : 'bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl'
                }`}
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {isCitizen && isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3 space-y-2.5 z-40">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Notificações
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      Demo
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-60 overflow-y-auto">
                    {(citizenNotifications ?? []).length === 0 ? (
                      <div className="text-xs text-slate-500 p-3 text-center">
                        Sem notificações recentes.
                      </div>
                    ) : (
                      (citizenNotifications ?? []).map((n) => (
                        <div
                          key={n.id}
                          className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-800 space-y-0.5"
                        >
                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                            {n.title}
                          </div>
                          <div className="text-[10px] text-slate-400">{n.timestamp}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('/notificacoes');
                    }}
                    className="w-full py-2 rounded-xl bg-slate-100 dark:bg-[#192237] hover:bg-slate-200 dark:hover:bg-[#202c46] text-xs font-bold text-blue-600 dark:text-blue-400 cursor-pointer"
                  >
                    Ver todas as notificações
                  </button>
                </div>
              )}
            </div>

            {/* Profile Menu (includes Definições, Tema & Privacidade) */}
            <div className={`relative ${isCitizen ? 'pl-1' : 'pl-2 border-l border-slate-200 dark:border-slate-800'}`}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  setProfileMenuOpen((prev) => !prev);
                }}
                aria-label="Menu do Perfil"
                className={`flex items-center gap-2 transition-colors cursor-pointer text-left ${
                  isCitizen
                    ? 'rounded-full p-0.5 hover:bg-slate-100 dark:hover:bg-white/[0.08]'
                    : 'rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-[#161d31]'
                }`}
              >
                <div className={`relative shrink-0 ${isCitizen ? 'w-10 h-10' : 'w-8 h-8'}`}>
                  {!isHeaderAvatarBroken && user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      onError={() => setHeaderAvatarBroken(true)}
                      className={
                        isCitizen
                          ? 'block w-10 h-10 aspect-square rounded-full object-cover object-top ring-2 ring-slate-200 dark:ring-white/25'
                          : 'block w-8 h-8 aspect-square rounded-xl object-cover object-top border border-slate-300 dark:border-slate-700'
                      }
                    />
                  ) : (
                    <div
                      className={
                        isCitizen
                          ? 'w-10 h-10 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center ring-2 ring-slate-200 dark:ring-white/25'
                          : 'w-8 h-8 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center border border-slate-300 dark:border-slate-700'
                      }
                    >
                      {user.name
                        .split(' ')
                        .map((part) => part.charAt(0))
                        .slice(0, 2)
                        .join('')}
                    </div>
                  )}
                  {isCitizen && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#040c24]" />
                  )}
                </div>
                <div className="hidden md:block leading-tight">
                  <div className="font-bold text-xs text-slate-900 dark:text-white">{user.name}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{user.subtitle}</div>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 ${isCitizen ? 'hidden md:block' : 'hidden sm:block'}`} />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 space-y-1 z-40">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</div>
                  </div>

                  {isCitizen && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/saude');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#192237] cursor-pointer"
                    >
                      <HeartPulse className="w-4 h-4 text-rose-500" />
                      <span>Saúde & Vacinas</span>
                    </button>
                  )}

                  {isCitizen && (
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#192237] cursor-pointer"
                    >
                      {theme === 'dark' ? (
                        <Sun className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Moon className="w-4 h-4 text-blue-600" />
                      )}
                      <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate(isAdmin ? '/admin/configuracoes' : '/definicoes');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#192237] cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-blue-500" />
                    <span>Definições e Privacidade</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      setProfileMenuOpen(false);
                      await logoutAndPurgeCache();
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Terminar sessão e limpar cache</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="relative flex-1 overflow-y-auto px-4 pt-2 pb-24 sm:p-6 lg:p-8 lg:pb-8">
          <div className={isCitizen ? 'relative max-w-4xl mx-auto' : 'max-w-7xl mx-auto'}>{children}</div>
        </main>
      </div>

      <BottomNav />
      <CommandPalette />
    </div>
  );
};
