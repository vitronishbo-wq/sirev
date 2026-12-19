import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Syringe } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenVaccinationPage: React.FC = () => {
  const { data: vaccines, isLoading } = useQuery({
    queryKey: ['citizen', 'vaccinations'],
    queryFn: citizenRepository.listVaccinations,
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        title="Boletim de Vacinação Digital"
        subtitle="Registo oficial de imunizações administradas no território nacional"
      />

      {isLoading ? (
        <SkeletonBlock className="h-32 w-full" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(vaccines ?? []).map((v) => (
            <Card key={v.id} className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-500 shrink-0">
                  <Syringe className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{v.vaccineName}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {v.doseLabel} • {v.administeredAt}
                  </div>
                  <div className="text-[11px] text-slate-400">{v.facilityName}</div>
                </div>
              </div>
              <StatusBadge variant="success">
                {v.status === 'VALID' ? 'Válido' : 'Administrado'}
              </StatusBadge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
