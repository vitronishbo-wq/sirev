import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Building, Activity, ShieldCheck } from 'lucide-react';
import { adminRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const AdminDashboardPage: React.FC = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['system', 'overview'],
    queryFn: adminRepository.getSystemOverview,
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        breadcrumb={['Início', 'Painel']}
        title="Painel Geral de Controlo SIREV"
        subtitle="Visão macro de saúde pública, unidades sanitárias e eventos vitais em Angola"
      />

      {isLoading ? (
        <SkeletonBlock className="h-32 w-full" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Utilizadores Ativos', val: stats?.activeUsers, icon: Users, color: 'text-blue-500 bg-blue-500/10' },
            { label: 'Consultas Hoje', val: stats?.consultationsToday, icon: Activity, color: 'text-emerald-500 bg-emerald-500/10' },
            { label: 'Receitas Emitidas', val: stats?.prescriptionsIssued, icon: ShieldCheck, color: 'text-purple-500 bg-purple-500/10' },
            { label: 'Disponibilidade SNS', val: stats?.availability, icon: Building, color: 'text-amber-500 bg-amber-500/10' },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <Card key={i} className="p-5 space-y-2">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{s.label}</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">{s.val}</div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const AdminAuditPage: React.FC = () => {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['admin', 'audit-logs'],
    queryFn: adminRepository.listAuditLogs,
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        breadcrumb={['Início', 'Administração', 'Auditoria']}
        title="Auditoria e Logs de Segurança"
        subtitle="Rastreio imutável de acessos, autorizações RBAC e emissão de documentos R2"
      />
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-6"><SkeletonBlock className="h-24 w-full" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161d31] text-slate-500 dark:text-slate-400 font-semibold">
                  <th className="p-4">Hora</th>
                  <th className="p-4">Ator</th>
                  <th className="p-4">Ação</th>
                  <th className="p-4">Recurso</th>
                  <th className="p-4">Unidade</th>
                  <th className="p-4">Nível</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {(logs ?? []).map((log) => (
                  <tr key={log.id}>
                    <td className="p-4 font-mono text-slate-500">{log.timestamp}</td>
                    <td className="p-4 font-bold text-slate-900 dark:text-white">{log.actor}</td>
                    <td className="p-4 font-mono text-blue-600 dark:text-blue-400">{log.action}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-300">{log.resource}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-300">{log.facility}</td>
                    <td className="p-4">
                      <StatusBadge variant={log.severity === 'WARNING' ? 'warning' : 'info'}>
                        {log.severity}
                      </StatusBadge>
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

export const AdminGenericPage: React.FC<{ title: string; subtitle: string; section: string }> = ({
  title,
  subtitle,
  section,
}) => (
  <div className="space-y-6 animate-in fade-in">
    <PageHeader breadcrumb={['Início', section]} title={title} subtitle={subtitle} />
    <Card className="p-6 text-xs text-slate-600 dark:text-slate-300 space-y-2">
      <div className="font-bold text-slate-900 dark:text-white">Contrato FastAPI BFF + HL7 FHIR R4</div>
      <p>Módulo isolado pronto para ligação progressiva aos endpoints REST paginados do servidor central.</p>
    </Card>
  </div>
);
