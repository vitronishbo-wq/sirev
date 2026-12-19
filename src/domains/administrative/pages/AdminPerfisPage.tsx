import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Download,
  RotateCcw,
  ChevronDown,
  Calendar,
  WifiOff,
} from 'lucide-react';
import { adminRepository } from '../../../core/api/repositories';
import { useOfflineStore } from '../../../core/state/useOfflineStore';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const AdminPerfisPage: React.FC = () => {
  const { isOnline } = useOfflineStore();
  const [activeTab, setActiveTab] = useState<'perfis' | 'permissoes' | 'utilizadores' | 'auditoria'>('perfis');
  const [selectedProfile, setSelectedProfile] = useState('Todos');
  const [selectedState, setSelectedState] = useState('Todos');
  const [selectedDept, setSelectedDept] = useState('Todos');
  const [selectedUnit, setSelectedUnit] = useState('Todas');
  const [searchUser, setSearchUser] = useState('');
  const [onlyActive, setOnlyActive] = useState(true);

  const { data: rows, isLoading } = useQuery({
    queryKey: ['admin', 'access-profiles'],
    queryFn: adminRepository.listAccessProfiles,
  });

  const filtered = (rows ?? []).filter((r) => {
    if (onlyActive && r.status !== 'Activo') return false;
    if (selectedProfile !== 'Todos' && r.profile !== selectedProfile) return false;
    if (selectedState !== 'Todos' && r.status !== selectedState) return false;
    if (selectedDept !== 'Todos' && r.department !== selectedDept) return false;
    if (selectedUnit !== 'Todas' && r.facility !== selectedUnit) return false;
    if (
      searchUser.trim() &&
      !r.name.toLowerCase().includes(searchUser.toLowerCase()) &&
      !r.email.toLowerCase().includes(searchUser.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleReset = () => {
    setSelectedProfile('Todos');
    setSelectedState('Todos');
    setSelectedDept('Todos');
    setSelectedUnit('Todas');
    setSearchUser('');
    setOnlyActive(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        breadcrumb={['Início', 'Administração', 'Perfis e Permissões']}
        title="Gestão de Perfis, Permissões e Acessos SIREV"
      />

      {!isOnline && (
        <div className="bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Modo Offline detetado: Mutações administrativas privilegiadas estão desativadas por segurança.</span>
        </div>
      )}

      {/* Top Action Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex bg-white dark:bg-[#121826] p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold overflow-x-auto">
          {[
            { id: 'perfis', label: 'Perfis' },
            { id: 'permissoes', label: 'Permissões' },
            { id: 'utilizadores', label: 'Utilizadores' },
            { id: 'auditoria', label: 'Auditoria' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white font-bold shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button className="px-4 py-2 bg-white dark:bg-[#121826] hover:bg-slate-50 dark:hover:bg-[#1a2234] border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs font-bold text-slate-800 dark:text-white flex items-center gap-2 shadow-sm cursor-pointer">
          <Download className="w-4 h-4 text-blue-500" />
          <span>Exportar</span>
        </button>
      </div>

      {/* Filter Controls Grid */}
      <Card className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Perfil</label>
            <div className="relative">
              <select
                value={selectedProfile}
                onChange={(e) => setSelectedProfile(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white appearance-none outline-none focus:border-blue-500 font-medium cursor-pointer"
              >
                <option>Todos</option>
                <option>Administrador</option>
                <option>Médico Clínico</option>
                <option>Rececionista</option>
                <option>Auditor Fiscal</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Estado</label>
            <div className="relative">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white appearance-none outline-none focus:border-blue-500 font-medium cursor-pointer"
              >
                <option>Todos</option>
                <option>Activo</option>
                <option>Inactivo</option>
                <option>Suspenso</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Departamento</label>
            <div className="relative">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white appearance-none outline-none focus:border-blue-500 font-medium cursor-pointer"
              >
                <option>Todos</option>
                <option>Cardiologia</option>
                <option>Medicina Geral</option>
                <option>Atendimento</option>
                <option>Inspeção de Saúde</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Unidade</label>
            <div className="relative">
              <select
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white appearance-none outline-none focus:border-blue-500 font-medium cursor-pointer"
              >
                <option>Todas</option>
                <option>Hospital Central</option>
                <option>Centro de Saúde Maianga</option>
                <option>Hospital Municipal do Kilamba</option>
                <option>MINSA Central</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Nível de Acesso</label>
            <div className="relative">
              <select className="w-full bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white appearance-none outline-none focus:border-blue-500 font-medium cursor-pointer">
                <option>Todos</option>
                <option>Nível 1 (Max)</option>
                <option>Nível 2 (Operacional)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Data de Criação</label>
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                type="text"
                defaultValue="01/01/2025 - 31/12/2025"
                className="w-full bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-3.5 py-2 text-xs text-slate-900 dark:text-white outline-none font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Pesquisar Utilizador</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                placeholder="Nome, email ou ID..."
                className="w-full bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Apenas Activos</span>
            <button
              onClick={() => setOnlyActive(!onlyActive)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                onlyActive ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  onlyActive ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-600/30 cursor-pointer">
              <Search className="w-3.5 h-3.5" />
              <span>Pesquisar</span>
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-slate-100 dark:bg-[#192237] hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>
        </div>
      </Card>

      {/* Data Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <SkeletonBlock className="h-10 w-full" />
            <SkeletonBlock className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161d31] text-slate-500 dark:text-slate-400 font-semibold">
                  <th className="p-4 w-10">
                    <input type="checkbox" className="rounded accent-blue-600" />
                  </th>
                  <th className="p-4">Utilizador</th>
                  <th className="p-4">Perfil</th>
                  <th className="p-4">Departamento</th>
                  <th className="p-4">Unidade</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Último Acesso</th>
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-[#161d31]/50 transition-colors">
                    <td className="p-4">
                      <input type="checkbox" className="rounded accent-blue-600" />
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white">{row.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{row.email}</div>
                    </td>
                    <td className="p-4 text-blue-600 dark:text-blue-400 font-medium">{row.profile}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-300">{row.department}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-300">{row.facility}</td>
                    <td className="p-4">
                      <StatusBadge variant={row.status === 'Activo' ? 'success' : 'neutral'}>
                        {row.status}
                      </StatusBadge>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 font-mono text-[11px]">{row.lastAccess}</td>
                    <td className="p-4 text-right">
                      <button
                        disabled={!isOnline}
                        className="px-3 py-1 bg-blue-600/15 hover:bg-blue-600/25 disabled:opacity-40 text-blue-600 dark:text-blue-400 rounded-lg text-[11px] font-bold border border-blue-500/30 cursor-pointer"
                      >
                        Gerir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
