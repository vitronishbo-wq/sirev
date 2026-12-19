import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Plus,
  Calendar,
  Clock,
  RefreshCw,
  AlertCircle,
  FileText,
  ExternalLink,
  Info,
} from 'lucide-react';
import { citizenRepository, API_BASE_URL } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenAppointmentsPage: React.FC = () => {
  const [bookingNotice, setBookingNotice] = useState(false);
  const [timelinePage, setTimelinePage] = useState(1);
  const timelinePageSize = 5;

  const { data: appointmentsData, isLoading: loadingAppointments } = useQuery({
    queryKey: ['citizen', 'appointments'],
    queryFn: () => citizenRepository.listAppointments(1, 20),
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

  const upcomingAppointments = useMemo(
    () =>
      (appointmentsData?.items ?? []).filter(
        (apt) => apt.status === 'CONFIRMED' || apt.status === 'PENDING'
      ),
    [appointmentsData]
  );

  const pastAppointments = useMemo(
    () =>
      (appointmentsData?.items ?? []).filter(
        (apt) => apt.status === 'COMPLETED' || apt.status === 'CANCELLED'
      ),
    [appointmentsData]
  );

  const totalPages = timeline ? Math.max(1, Math.ceil(timeline.total / timeline.page_size)) : 1;

  return (
    <div className="space-y-5 pb-4 animate-in fade-in">
      <PageHeader
        title="Consultas"
        subtitle="Agenda disponível e histórico clínico"
        actions={
          <button
            type="button"
            onClick={() => {
              setBookingNotice(true);
              setTimeout(() => setBookingNotice(false), 4500);
            }}
            className="h-9 px-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-medium inline-flex items-center gap-1.5 shadow-sm shadow-blue-600/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Marcar consulta</span>
          </button>
        }
      />

      {bookingNotice && (
        <div className="bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 rounded-xl px-4 py-3 text-xs font-medium flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
          <span>
            Modo de demonstração: o envio real de pedidos de agendamento requer sessão autenticada ligada à unidade sanitária.
          </span>
        </div>
      )}

      {/* Próximas Consultas */}
      {(loadingAppointments || upcomingAppointments.length > 0) && (
        <Card className="overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2">
            <h2 className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-blue-500" />
              <span>Próximas consultas</span>
            </h2>
            <StatusBadge variant="info" dot={false}>
              Dados Demo
            </StatusBadge>
          </div>

          {loadingAppointments ? (
            <div className="p-4">
              <SkeletonBlock className="h-14 w-full" />
            </div>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
              {upcomingAppointments.map((apt) => (
                <li
                  key={apt.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {apt.specialty}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      <span className="font-medium tabular-nums text-blue-600 dark:text-blue-400">
                        {apt.date} • {apt.time}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="font-medium text-slate-500 dark:text-slate-400 truncate">
                        {apt.practitionerName} • {apt.facilityName}
                      </span>
                    </div>
                  </div>
                  <StatusBadge variant={apt.status === 'CONFIRMED' ? 'success' : 'warning'}>
                    {apt.status === 'CONFIRMED' ? 'Confirmada' : 'Pendente'}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {/* Histórico Clínico */}
      <Card className="overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/70 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>Histórico clínico</span>
          </h2>
          <div className="flex items-center gap-2.5">
            <StatusBadge variant={timelineError || !API_BASE_URL ? 'warning' : 'info'} dot={false}>
              {!API_BASE_URL
                ? 'API Não Configurada'
                : timelineError
                ? 'API Demo Indisponível'
                : 'API Demo'}
            </StatusBadge>
            <button
              type="button"
              onClick={() => refetchTimeline()}
              disabled={fetchingTimeline}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${fetchingTimeline ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        {loadingTimeline ? (
          <div className="p-4 space-y-2.5">
            <SkeletonBlock className="h-14 w-full" />
            <SkeletonBlock className="h-14 w-full" />
          </div>
        ) : timelineError ? (
          <div className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-500/5">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Histórico clínico da API indisponível
                </div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {timelineErrObj instanceof Error
                    ? timelineErrObj.message
                    : 'Não foi possível obter os registos clínicos remotos.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => refetchTimeline()}
              className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-medium cursor-pointer shrink-0 self-start sm:self-auto"
            >
              Tentar novamente
            </button>
          </div>
        ) : !timeline || timeline.items.length === 0 ? (
          <div className="p-4 sm:px-5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Nenhum encontro clínico encontrado no ambiente demo remoto.
          </div>
        ) : (
          <div>
            <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
              {timeline.items.map((item) => (
                <li
                  key={item.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant="info" dot={false}>
                        {item.encounter_type}
                      </StatusBadge>
                      <span className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                        {item.specialty}
                      </span>
                      <span className="text-[11px] tabular-nums text-slate-500 font-mono">
                        {new Date(item.occurred_at).toLocaleDateString('pt-PT')}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{item.summary}</p>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {item.practitioner_name} • {item.facility_name}
                    </div>
                  </div>

                  {item.document_url && (
                    <a
                      href={item.document_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-medium shrink-0 self-start sm:self-auto"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>PDF</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <div className="px-4 sm:px-5 py-3 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>
                  Página {timeline.page} de {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimelinePage((p) => Math.max(1, p - 1))}
                    disabled={timelinePage <= 1}
                    className="px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-white/[0.08] font-medium disabled:opacity-40 cursor-pointer"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimelinePage((p) => Math.min(totalPages, p + 1))}
                    disabled={timelinePage >= totalPages}
                    className="px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-white/[0.08] font-medium disabled:opacity-40 cursor-pointer"
                  >
                    Seguinte
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {pastAppointments.length > 0 && (
          <div className="border-t border-slate-200/70 dark:border-white/[0.06]">
            <div className="px-4 sm:px-5 py-2.5 bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Consultas anteriores
              </span>
              <span className="text-[10px] font-mono text-slate-400">Demo Local</span>
            </div>
            <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
              {pastAppointments.map((apt) => (
                <li
                  key={apt.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {apt.specialty}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums truncate">
                      {apt.date} ({apt.time}) • {apt.practitionerName} • {apt.facilityName}
                    </div>
                  </div>
                  <StatusBadge variant="neutral">
                    {apt.status === 'COMPLETED' ? 'Concluída' : 'Cancelada'}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </div>
  );
};
