import React, { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  User,
  Calendar,
  FileText,
  FlaskConical,
  Syringe,
  FileCheck,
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
  ShieldCheck,
} from 'lucide-react';
import { useUIStore } from '../../core/state/useUIStore';
import { useSessionStore } from '../../core/state/useSessionStore';
import { useOfflineStore } from '../../core/state/useOfflineStore';
import { BottomNav } from '../components/BottomNav';
import { CommandPalette } from '../components/CommandPalette';

interface AppShellProps {
  children: React.ReactNode;
}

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

  const isCitizen = domain === 'CITIZEN';
  const isAdmin = domain === 'ADMINISTRATIVE';

  const citizenLinks = [
    { to: '/', label: 'Início', icon: Home },
    { to: '/dados', label: 'Meus Dados', icon: User },
    { to: '/consultas', label: 'Consultas', icon: Calendar },
    { to: '/receitas', label: 'Receitas', icon: FileText },
    { to: '/exames', label: 'Exames', icon: FlaskConical },
    { to: '/vacinacao', label: 'Vacinação', icon: Syringe },
    { to: '/atestados', label: 'Atestados', icon: FileCheck },
    { to: '/notificacoes', label: 'Notificações', icon: Bell, badge: 3 },
    { to: '/definicoes', label: 'Definições', icon: Settings },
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
          <div className="flex items-center gap-3">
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
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                            isActive ? 'bg-white text-blue-600' : 'bg-red-500 text-white'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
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

      {/* Footer Status & Offline Policy */}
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
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 overflow-hidden font-sans transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white dark:bg-[#0d121f] border-r border-slate-200 dark:border-slate-800/80 flex-col shrink-0 select-none">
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
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white/90 dark:bg-[#0d121f]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-[#161d31] border border-slate-200 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 cursor-pointer"
              aria-label="Abrir Menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative w-full max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setCommandPaletteOpen(true)}
                placeholder={isCitizen ? 'Pesquisar serviços ou documentos...' : 'Pesquisar no sistema...'}
                className="w-full bg-slate-100 dark:bg-[#161d31] border border-slate-200 dark:border-slate-700/60 rounded-xl pl-10 pr-14 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="hidden sm:block absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 font-mono bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                Ctrl+K
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {!isCitizen && (
              <button
                onClick={() => {
                  switchToCitizen();
                  navigate('/');
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 cursor-pointer"
                title="Voltar ao Portal do Cidadão"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAdmin ? 'Sair Admin' : 'Sair Clínico'}</span>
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
              onClick={toggleTheme}
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#161d31] border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="Alternar tema Claro/Escuro"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => navigate(isAdmin ? '/admin/notificacoes' : '/notificacoes')}
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#161d31] border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center shadow">
                3
              </span>
            </button>

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-800">
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-8 h-8 rounded-xl object-cover border border-slate-300 dark:border-slate-700"
              />
              <div className="hidden md:block leading-tight">
                <div className="font-bold text-xs text-slate-900 dark:text-white">{user.name}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{user.subtitle}</div>
              </div>
              <button
                onClick={async () => {
                  await logoutAndPurgeCache();
                  navigate('/');
                }}
                title="Terminar sessão e limpar cache clínica"
                className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8 bg-slate-50 dark:bg-gradient-to-br dark:from-[#0b0f19] dark:via-[#0f172a] dark:to-[#0a0e19]">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      <BottomNav />
      <CommandPalette />
    </div>
  );
};
