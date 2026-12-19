import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronRight,
  Calendar,
  FileText,
  FlaskConical,
  FileCheck,
  Syringe,
  CheckCircle2,
  Bell,
  Activity,
  Clock,
  RefreshCw,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { citizenRepository, adminRepository, API_BASE_URL } from '../../../core/api/repositories';
import { Card, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [timelinePage, setTimelinePage] = useState(1);
  const timelinePageSize = 5;

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['citizen', 'summary'],
    queryFn: citizenRepository.getSummary,
  });

  const { data: notifications } = useQuery({
    queryKey: ['citizen', 'notifications'],
    queryFn: citizenRepository.listNotifications,
  });

  const { data: stats } = useQuery({
    queryKey: ['system', 'overview'],
    queryFn: adminRepository.getSystemOverview,
  });

  const {
    data: timeline,
    isLoading: loadingTimeline,
    isError: timelineError,
    error: timelineErrObj,
    refetch: refetchTimeline,
    isFetching: fetchingTimeline,
  } = useQuery({
    queryKey: ['citizen', 'demo-timeline', timelinePage, timelinePageSize],
    queryFn: () => citizenRepository.getDemoTimeline(timelinePage, timelinePageSize),
    retry: 1,
  });

  const totalPages = timeline ? Math.max(1, Math.ceil(timeline.total / timeline.page_size)) : 1;

  return (
    <div className="space-y-6 pb-8 animate-in fade-in duration-300">
      {/* Greeting & Quick Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-4 p-5 flex items-center gap-4">
          {loadingSummary ? (
            <SkeletonBlock className="w-16 h-16 rounded-2xl shrink-0" />
          ) : (
            <img
              src={summary?.avatarUrl}
              alt={summary?.fullName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500/50 shadow-md shrink-0"
            />
          )}
          <div className="space-y-1 min-w-0">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
              Olá, {summary?.fullName.split(' ')[0] ?? 'Utente'}!
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">A sua saúde em boas mãos</p>
            <div className="pt-0.5">
              <StatusBadge variant="success">Tudo atualizado</StatusBadge>
            </div>
            <div className="text-[10px] text-slate-400 pt-0.5">
              Última atualização: {summary?.lastSyncAt ?? 'Hoje, 14:37'}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-3 p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 font-bold">
            <Calendar className="w-4 h-4" />
            <span>Próxima consulta</span>
          </div>
          <div className="my-2">
            <div className="text-xl font-black text-slate-900 dark:text-white">24 Abr</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">09:30 • Medicina Geral</div>
          </div>
          <button
            onClick={() => navigate('/consultas')}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer pt-1"
          >
            <span>Ver detalhes</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </Card>

        <Card className="lg:col-span-2 p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 font-bold">
            <FileText className="w-4 h-4" />
            <span>Receitas ativas</span>
          </div>
          <div className="my-2">
            <div className="text-2xl font-black text-slate-900 dark:text-white">2</div>
          </div>
          <button
            onClick={() => navigate('/receitas')}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer pt-1"
          >
            <span>Ver receitas</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </Card>

        <Card className="lg:col-span-3 p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 font-bold">
            <FlaskConical className="w-4 h-4" />
            <span>Exames pendentes</span>
          </div>
          <div className="my-2">
            <div className="text-2xl font-black text-slate-900 dark:text-white">1</div>
          </div>
          <button
            onClick={() => navigate('/exames')}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer pt-1"
          >
            <span>Ver exames</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </Card>
      </div>

      {/* Acesso Rápido (One-Hand UX large touch targets) */}
      <Card className="p-5 space-y-3">
        <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Acesso rápido</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Marcar Consulta', icon: Calendar, to: '/consultas', color: 'text-blue-500 bg-blue-500/15' },
            { label: 'Ver Receitas', icon: FileText, to: '/receitas', color: 'text-emerald-500 bg-emerald-500/15' },
            { label: 'Ver Exames', icon: FlaskConical, to: '/exames', color: 'text-purple-500 bg-purple-500/15' },
            { label: 'Solicitar Atestado', icon: FileCheck, to: '/atestados', color: 'text-amber-500 bg-amber-500/15' },
            { label: 'Vacinação', icon: Syringe, to: '/vacinacao', color: 'text-rose-500 bg-rose-500/15' },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => navigate(item.to)}
                className="bg-slate-50 dark:bg-[#192237] hover:bg-slate-100 dark:hover:bg-[#202c46] border border-slate-200 dark:border-slate-700/60 rounded-xl p-4 flex flex-col items-center text-center gap-2.5 transition-all cursor-pointer group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-white group-hover:text-blue-500 transition-colors">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Notifications & System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-500" />
              <span>As minhas notificações</span>
            </h3>
            <button onClick={() => navigate('/notificacoes')} className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
              Ver todas &rarr;
            </button>
          </div>
          <div className="space-y-2">
            {(notifications ?? []).map((n) => (
              <div key={n.id} className="bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700/50 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{n.title}</span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0 ml-2">{n.timestamp}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              <span>Estado do Sistema</span>
            </h3>
            <StatusBadge variant="success" dot={false}>Sistema Saudável</StatusBadge>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {['API Pronta Online', 'Base de Dados Online', 'Serviços Ativos', 'Backup Automático'].map((label, i) => (
              <div key={i} className="bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700/50 rounded-xl p-3 flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Resumo Nacional */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-500" />
            <span>Resumo Nacional SIREV (Angola)</span>
          </h3>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Sistema Operacional
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Utilizadores Ativos', val: stats?.activeUsers ?? '248.761', growth: stats?.activeUsersGrowth ?? '+12%' },
            { label: 'Consultas Hoje', val: stats?.consultationsToday ?? '12.847', growth: stats?.consultationsGrowth ?? '+8%' },
            { label: 'Receitas Emitidas', val: stats?.prescriptionsIssued ?? '9.422', growth: stats?.prescriptionsGrowth ?? '+6%' },
            { label: 'Exames Realizados', val: stats?.examsDone ?? '7.931', growth: stats?.examsGrowth ?? '+7%' },
            { label: 'Disponibilidade', val: stats?.availability ?? '99,98%', growth: stats?.availabilityGrowth ?? '+0,02%' },
          ].map((m, i) => (
            <div key={i} className="bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700/60 rounded-xl p-4 space-y-1">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{m.label}</div>
              <div className="text-lg font-black text-slate-900 dark:text-white font-mono">{m.val}</div>
              <div className="text-[11px] text-emerald-500 font-bold">{m.growth}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Linha Temporal Clínica (Ligação FastAPI + Neon PostgreSQL) */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-500" />
            <span>Linha Temporal Clínica (API Demo)</span>
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {API_BASE_URL ? API_BASE_URL : 'VITE_API_URL não definida'}
            </span>
            <button
              onClick={() => refetchTimeline()}
              disabled={fetchingTimeline}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${fetchingTimeline ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        {loadingTimeline ? (
          <div className="space-y-2.5">
            <SkeletonBlock className="h-16 w-full rounded-xl" />
            <SkeletonBlock className="h-16 w-full rounded-xl" />
          </div>
        ) : timelineError ? (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Ligação ao backend demo indisponível
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {timelineErrObj instanceof Error ? timelineErrObj.message : 'Erro ao consultar /api/v1/demo/timeline'}
                </p>
              </div>
            </div>
            <button
              onClick={() => refetchTimeline()}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold cursor-pointer shrink-0"
            >
              Tentar novamente
            </button>
          </div>
        ) : !timeline || timeline.items.length === 0 ? (
          <div className="bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700/60 rounded-xl p-4 text-xs text-slate-500 dark:text-slate-400">
            Nenhum encontro clínico encontrado no ambiente demo. Execute o seed inicial em <code className="font-mono">POST /api/v1/demo/seed</code>.
          </div>
        ) : (
          <div className="space-y-2.5">
            {timeline.items.map((item) => (
              <div
                key={item.id}
                className="bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-slate-700/60 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge variant="info" dot={false}>
                      {item.encounter_type}
                    </StatusBadge>
                    <span className="text-xs font-bold text-slate-800 dark:text-white">
                      {item.specialty}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {new Date(item.occurred_at).toLocaleDateString('pt-PT')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{item.summary}</p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.practitioner_name} • {item.facility_name}
                  </div>
                </div>

                {item.document_url && (
                  <a
                    href={item.document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Documento PDF</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Página {timeline.page} de {totalPages} ({timeline.total} registos)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setTimelinePage((p) => Math.max(1, p - 1))}
                    disabled={timelinePage <= 1}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => setTimelinePage((p) => Math.min(totalPages, p + 1))}
                    disabled={timelinePage >= totalPages}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    Seguinte
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};
