import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, ShieldCheck, Stethoscope, User } from 'lucide-react';
import { useUIStore } from '../../core/state/useUIStore';
import { useSessionStore } from '../../core/state/useSessionStore';

interface CommandItem {
  label: string;
  category: string;
  path?: string;
  action?: () => void;
}

export const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, setCommandPaletteOpen, setAdminLoginOpen } = useUIStore();
  const { domain, switchToCitizen, switchToProfessional } = useSessionStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      } else if (e.key === 'Escape' && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const commands: CommandItem[] = [
    ...(domain === 'CITIZEN'
      ? [
          { label: 'Início do Cidadão', category: 'Cidadão', path: '/' },
          { label: 'Meus Dados Pessoais', category: 'Cidadão', path: '/dados' },
          { label: 'Consultas Médicas', category: 'Cidadão', path: '/consultas' },
          { label: 'Receitas Digitais', category: 'Cidadão', path: '/receitas' },
          { label: 'Resultados de Exames', category: 'Cidadão', path: '/exames' },
          { label: 'Boletim de Vacinação', category: 'Cidadão', path: '/vacinacao' },
          { label: 'Atestados Médicos', category: 'Cidadão', path: '/atestados' },
          { label: 'Definições & Cache Clínica', category: 'Cidadão', path: '/definicoes' },
        ]
      : []),
    ...(domain === 'ADMINISTRATIVE'
      ? [
          { label: 'Painel Administrativo', category: 'Administração', path: '/admin/painel' },
          { label: 'Perfis e Permissões', category: 'Administração', path: '/admin/perfis' },
          { label: 'Utilizadores', category: 'Administração', path: '/admin/utilizadores' },
          { label: 'Auditoria e Segurança', category: 'Administração', path: '/admin/auditoria' },
          { label: 'Unidades Sanitárias', category: 'Administração', path: '/admin/unidades' },
          { label: 'Pacientes (Utentes)', category: 'Administração', path: '/admin/pacientes' },
          { label: 'Profissionais de Saúde', category: 'Administração', path: '/admin/profissionais' },
        ]
      : []),
    ...(domain === 'PROFESSIONAL'
      ? [
          { label: 'Painel Clínico', category: 'Profissional', path: '/profissional/painel' },
          { label: 'Fila de Atendimento / Utentes', category: 'Profissional', path: '/profissional/pacientes' },
          { label: 'Registos Clínicos (FHIR)', category: 'Profissional', path: '/profissional/registos' },
        ]
      : []),
    {
      label: 'Entrar no Painel Administrativo (PIN)',
      category: 'Acesso',
      action: () => {
        setCommandPaletteOpen(false);
        setAdminLoginOpen(true);
      },
    },
    {
      label: 'Alternar para Portal do Profissional Clínico',
      category: 'Acesso',
      action: () => {
        switchToProfessional();
        navigate('/profissional/painel');
        setCommandPaletteOpen(false);
      },
    },
    {
      label: 'Voltar ao Portal do Cidadão',
      category: 'Acesso',
      action: () => {
        switchToCitizen();
        navigate('/');
        setCommandPaletteOpen(false);
      },
    },
  ];

  const filtered = commands.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4 animate-in fade-in"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ir para módulo, serviço ou comando..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none"
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">Nenhum resultado encontrado.</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (item.action) {
                    item.action();
                  } else if (item.path) {
                    navigate(item.path);
                    setCommandPaletteOpen(false);
                  }
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs hover:bg-blue-600/10 dark:hover:bg-blue-600/20 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  {item.category === 'Administração' ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                  ) : item.category === 'Profissional' ? (
                    <Stethoscope className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span className="font-semibold">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 font-mono">{item.category}</span>
                  <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-blue-500" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
