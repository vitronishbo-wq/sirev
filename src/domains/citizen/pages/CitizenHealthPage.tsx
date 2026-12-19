import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Syringe, Droplets, AlertTriangle, Settings } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenHealthPage: React.FC = () => {
  const navigate = useNavigate();

  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ['citizen', 'summary'],
    queryFn: citizenRepository.getSummary,
  });

  const { data: vaccines, isLoading: loadingVaccines } = useQuery({
    queryKey: ['citizen', 'vaccinations'],
    queryFn: citizenRepository.listVaccinations,
  });

  const allergies = profile?.allergies;

  return (
    <div className="space-y-5 pb-4 animate-in fade-in">
      <PageHeader
        title="Saúde & Vacinas"
        subtitle="Perfil clínico essencial, imunizações e dados pessoais"
        actions={
          <button
            type="button"
            onClick={() => navigate('/definicoes')}
            className="h-9 px-3.5 rounded-xl bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.09] border border-slate-200/80 dark:border-white/[0.08] text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-blue-500" />
            <span>Definições</span>
          </button>
        }
      />

      {/* Perfil Clínico: Grupo Sanguíneo + Alergias */}
      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/70 dark:divide-white/[0.06]">
          <div className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-rose-500" />
                <span>Grupo sanguíneo</span>
              </span>
              <StatusBadge variant="info" dot={false}>
                Dados Demo
              </StatusBadge>
            </div>
            {loadingProfile ? (
              <SkeletonBlock className="h-7 w-24" />
            ) : (
              <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
                {profile?.bloodType ?? 'Não registado'}
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>Alergias</span>
              </span>
              <StatusBadge variant={allergies && allergies.length > 0 ? 'warning' : 'neutral'} dot={false}>
                {allergies ? 'Registado' : 'Não Sincronizado'}
              </StatusBadge>
            </div>
            {loadingProfile ? (
              <SkeletonBlock className="h-7 w-full" />
            ) : allergies && allergies.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {allergies.map((item, idx) => (
                  <StatusBadge key={idx} variant="warning">
                    {item}
                  </StatusBadge>
                ))}
              </div>
            ) : (
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Sem alergias sincronizadas neste resumo. Confirme com o seu médico assistente.
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Boletim de Vacinação */}
      <Card className="overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2">
          <h2 className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Syringe className="w-3.5 h-3.5 text-rose-500" />
            <span>Boletim de vacinação</span>
          </h2>
          <StatusBadge variant="info" dot={false}>
            Dados Demo
          </StatusBadge>
        </div>

        {loadingVaccines ? (
          <div className="p-4 space-y-2.5">
            <SkeletonBlock className="h-12 w-full" />
            <SkeletonBlock className="h-12 w-full" />
          </div>
        ) : !vaccines || vaccines.length === 0 ? (
          <div className="p-4 sm:px-5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Nenhuma vacina registada neste perfil.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
            {vaccines.map((v) => (
              <li
                key={v.id}
                className="p-4 sm:px-5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {v.vaccineName}
                  </div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums truncate">
                    {v.doseLabel} • {v.administeredAt} • {v.facilityName}
                  </div>
                </div>
                <StatusBadge variant="success">
                  {v.status === 'VALID' ? 'Válido' : 'Administrado'}
                </StatusBadge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Dados Pessoais de Saúde */}
      <Card className="overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2">
          <h2 className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Dados pessoais
          </h2>
          <StatusBadge variant="info" dot={false}>
            Dados Demo
          </StatusBadge>
        </div>

        {loadingProfile ? (
          <div className="p-4">
            <SkeletonBlock className="h-24 w-full" />
          </div>
        ) : !profile ? (
          <div className="p-4 sm:px-5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Dados pessoais indisponíveis.
          </div>
        ) : (
          <dl className="divide-y divide-slate-200/70 dark:divide-white/[0.06] text-xs">
            {[
              { label: 'Nome completo', value: profile.fullName },
              { label: 'BI / NIF', value: profile.nifOrBi, mono: true },
              { label: 'Telemóvel', value: profile.phone, mono: true },
              { label: 'E-mail', value: profile.email },
              { label: 'Unidade de referência', value: profile.referenceFacility },
            ].map((row) => (
              <div
                key={row.label}
                className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
              >
                <dt className="font-medium text-slate-500 dark:text-slate-400">{row.label}</dt>
                <dd
                  className={`font-medium text-slate-900 dark:text-white ${
                    row.mono ? 'font-mono tabular-nums tracking-wide' : ''
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Card>
    </div>
  );
};
