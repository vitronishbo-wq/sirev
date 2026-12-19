import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FlaskConical, Download, Lock } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenLabPage: React.FC = () => {
  const [notice, setNotice] = useState<string | null>(null);

  const { data: results, isLoading } = useQuery({
    queryKey: ['citizen', 'lab'],
    queryFn: citizenRepository.listLabResults,
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        title="Resultados de Exames"
        subtitle="Histórico de análises clínicas e exames de imagem integrados no SIREV"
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
          (results ?? []).map((ex) => (
            <Card key={ex.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-500 shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400">{ex.code}</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{ex.examName}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Realizado em {ex.performedAt} • {ex.facilityName}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge variant={ex.status === 'AVAILABLE' ? 'success' : 'warning'}>
                  {ex.status === 'AVAILABLE' ? 'Disponível' : 'Em Processamento'}
                </StatusBadge>
                {ex.status === 'AVAILABLE' && (
                  <button
                    onClick={() => {
                      setNotice(`Download autorizado via link temporário assinado para ${ex.code}.`);
                      setTimeout(() => setNotice(null), 3500);
                    }}
                    className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Resultado PDF</span>
                  </button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
