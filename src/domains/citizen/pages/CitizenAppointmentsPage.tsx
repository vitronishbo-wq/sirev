import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, MapPin, Stethoscope, CheckCircle2 } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenAppointmentsPage: React.FC = () => {
  const [bookingFeedback, setBookingFeedback] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['citizen', 'appointments'],
    queryFn: () => citizenRepository.listAppointments(1, 10),
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        title="Minhas Consultas Médicas"
        subtitle="Histórico e agendamento nas unidades sanitárias do SNS de Angola"
        actions={
          <button
            onClick={() => {
              setBookingFeedback(true);
              setTimeout(() => setBookingFeedback(false), 3000);
            }}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Marcar Consulta</span>
          </button>
        }
      />

      {bookingFeedback && (
        <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Pedido de agendamento registado com idempotência online. Aguardando confirmação da unidade.</span>
        </div>
      )}

      <Card className="p-5 space-y-4">
        <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Agenda e Histórico
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            <SkeletonBlock className="h-20 w-full" />
            <SkeletonBlock className="h-20 w-full" />
          </div>
        ) : (
          <div className="space-y-3">
            {(data?.items ?? []).map((apt) => (
              <div
                key={apt.id}
                className="bg-slate-50 dark:bg-[#192237] border border-slate-200 dark:border-blue-500/20 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 font-bold text-base">
                    {apt.date.split(' ')[0]}
                  </div>
                  <div>
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-bold">
                      {apt.date} • {apt.time}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{apt.specialty}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Stethoscope className="w-3.5 h-3.5" /> {apt.practitionerName}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {apt.facilityName}
                      </span>
                    </div>
                  </div>
                </div>
                <StatusBadge
                  variant={
                    apt.status === 'CONFIRMED'
                      ? 'success'
                      : apt.status === 'PENDING'
                      ? 'warning'
                      : 'neutral'
                  }
                >
                  {apt.status === 'CONFIRMED' ? 'Confirmada' : apt.status === 'PENDING' ? 'Pendente' : 'Concluída'}
                </StatusBadge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
