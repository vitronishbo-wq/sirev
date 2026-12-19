import React from 'react';
import { ShieldAlert, Trash2 } from 'lucide-react';
import { useUIStore } from '../../../core/state/useUIStore';
import { useOfflineStore } from '../../../core/state/useOfflineStore';
import { clearProtectedClinicalCache } from '../../../core/offline/protectedStorage';
import { Card, PageHeader } from '../../../shared/ui/Primitives';

export const CitizenSettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useUIStore();
  const { clinicalCacheOptIn, setClinicalCacheOptIn } = useOfflineStore();

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        title="Definições da Conta e Privacidade"
        subtitle="Preferências de interface, notificações e política de armazenamento offline seguro"
      />

      <Card className="p-6 space-y-4 max-w-xl">
        <div className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Notificações por SMS</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Receber avisos de consultas por telemóvel</div>
          </div>
          <input type="checkbox" defaultChecked className="w-4 h-4 accent-blue-600 rounded cursor-pointer" />
        </div>

        <div className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Modo Escuro (Dark Mode)</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Alternar tema de elevado contraste</div>
          </div>
          <input
            type="checkbox"
            checked={theme === 'dark'}
            onChange={toggleTheme}
            className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
          />
        </div>

        {/* Explicit Opt-In Clinical Cache Policy */}
        <div className="py-3 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                <span>Guardar resumo clínico offline (Opt-in)</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Por segurança clínica, apenas recursos públicos ficam em cache automática. Ative apenas em dispositivos pessoais para guardar o resumo em IndexedDB protegido.
              </div>
            </div>
            <input
              type="checkbox"
              checked={clinicalCacheOptIn}
              onChange={(e) => setClinicalCacheOptIn(e.target.checked)}
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer mt-1 shrink-0"
            />
          </div>

          <button
            onClick={() => clearProtectedClinicalCache()}
            className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Limpar Cofre Local Agora</span>
          </button>
        </div>
      </Card>
    </div>
  );
};
