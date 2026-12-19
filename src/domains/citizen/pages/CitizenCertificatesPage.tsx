import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileCheck, Plus, CheckCircle2 } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenCertificatesPage: React.FC = () => {
  const [requested, setRequested] = useState(false);

  const { data: certs, isLoading } = useQuery({
    queryKey: ['citizen', 'certificates'],
    queryFn: citizenRepository.listCertificates,
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        title="Atestados Médicos"
        subtitle="Solicitação e visualização de atestados de aptidão e baixa médica"
        actions={
          <button
            onClick={() => {
              setRequested(true);
              setTimeout(() => setRequested(false), 3000);
            }}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Solicitar Atestado</span>
          </button>
        }
      />

      {requested && (
        <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Solicitação enviada ao médico assistente.</span>
        </div>
      )}

      {isLoading ? (
        <SkeletonBlock className="h-24 w-full" />
      ) : (
        <div className="space-y-3">
          {(certs ?? []).map((c) => (
            <Card key={c.id} className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">{c.code}</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">Atestado de Aptidão Física</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Emitido em {c.issuedAt} • {c.practitionerName}
                  </div>
                </div>
              </div>
              <StatusBadge variant="success">Emitido</StatusBadge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
