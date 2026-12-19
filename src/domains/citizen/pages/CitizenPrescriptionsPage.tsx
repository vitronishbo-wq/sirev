import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Download, Lock } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenPrescriptionsPage: React.FC = () => {
  const [notice, setNotice] = useState<string | null>(null);

  const { data: prescriptions, isLoading } = useQuery({
    queryKey: ['citizen', 'prescriptions'],
    queryFn: citizenRepository.listPrescriptions,
  });

  const handleAuthorizedDownload = (code: string) => {
    setNotice(`URL assinado R2 de curta duração gerado pelo BFF para ${code}.`);
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        title="Receitas Médicas Digitais"
        subtitle="Prescrições eletrónicas válidas em farmácias autorizadas de Angola"
      />

      {notice && (
        <div className="bg-blue-500/15 border border-blue-500/30 text-blue-600 dark:text-blue-400 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="space-y-3">
        {isLoading ? (
          <SkeletonBlock className="h-24 w-full" />
        ) : (
          (prescriptions ?? []).map((rx) => (
            <Card key={rx.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">{rx.code}</span>
                    <StatusBadge variant={rx.status === 'ACTIVE' ? 'success' : 'neutral'}>
                      {rx.status === 'ACTIVE' ? 'Ativa' : 'Dispensada'}
                    </StatusBadge>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{rx.medicationSummary}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {rx.practitionerName} • Emitido em {rx.prescribedAt}
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleAuthorizedDownload(rx.code)}
                className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Descarregar PDF</span>
              </button>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
