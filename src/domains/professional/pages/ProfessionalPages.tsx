import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Stethoscope, Users, FileText, FlaskConical, Activity } from 'lucide-react';
import { professionalRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const ProfessionalDashboardPage: React.FC = () => {
  const { data: queue, isLoading } = useQuery({
    queryKey: ['professional', 'queue'],
    queryFn: professionalRepository.listClinicalQueue,
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        breadcrumb={['Portal Clínico', 'Painel']}
        title="Painel do Profissional de Saúde"
        subtitle="Atendimento clínico, triagem prioritária e sincronização autorizada HL7 FHIR R4"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Utentes em Fila Hoje</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {queue?.length ?? 3}
          </div>
          <StatusBadge variant="info">Hospital Central Luanda</StatusBadge>
        </Card>
        <Card className="p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Consultas Concluídas</div>
          <div className="text-2xl font-black text-emerald-500 font-mono">14</div>
          <StatusBadge variant="success">Sincronizado</StatusBadge>
        </Card>
        <Card className="p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Interoperabilidade</div>
          <div className="text-lg font-black text-slate-900 dark:text-white font-mono">HL7 FHIR R4</div>
          <StatusBadge variant="success">Server-Authoritative</StatusBadge>
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-500" />
          <span>Lista de Trabalho Clínica</span>
        </h2>

        {isLoading ? (
          <SkeletonBlock className="h-28 w-full" />
        ) : (
          <div className="space-y-2.5">
            {(queue ?? []).map((item) => (
              <div
                key={item.id}
                className="bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{item.patientName}</span>
                    <span className="text-[11px] font-mono text-slate-400">{item.nifOrBi}</span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {item.scheduledTime} • {item.chiefComplaint}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    variant={
                      item.triagePriority === 'URGENTE'
                        ? 'danger'
                        : item.triagePriority === 'PRIORITARIO'
                        ? 'warning'
                        : 'info'
                    }
                  >
                    {item.triagePriority}
                  </StatusBadge>
                  <button className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold cursor-pointer">
                    Atender
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export const ProfessionalGenericPage: React.FC<{ title: string; subtitle: string; icon: 'patients' | 'consults' | 'records' | 'rx' | 'lab' }> = ({
  title,
  subtitle,
  icon,
}) => {
  const Icon =
    icon === 'patients'
      ? Users
      : icon === 'consults'
      ? Stethoscope
      : icon === 'rx'
      ? FileText
      : icon === 'lab'
      ? FlaskConical
      : Activity;

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader breadcrumb={['Portal Clínico', title]} title={title} subtitle={subtitle} />
      <Card className="p-6 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
          <div className="font-bold text-slate-900 dark:text-white">Domínio Profissional Isolado</div>
          <p>Escrita clínica controlada com auditoria obrigatória e resolução de conflitos autoritativa no servidor.</p>
        </div>
      </Card>
    </div>
  );
};
