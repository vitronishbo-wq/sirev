import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { QrCode, Calendar, ChevronRight, X, ShieldCheck, WifiOff } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { useOfflineStore } from '../../../core/state/useOfflineStore';
import { SkeletonBlock } from '../../../shared/ui/Primitives';

/**
 * Deterministic visual QR matrix derived strictly from existing Health ID fields.
 * Never generated if citizen summary data is missing.
 */
const HealthIdQrSvg: React.FC<{ seed: string }> = ({ seed }) => {
  const size = 21;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r: number, c: number) => {
      const inBox = (br: number, bc: number) => r >= br && r < br + 7 && c >= bc && c < bc + 7;
      if (!inBox(0, 0) && !inBox(0, size - 7) && !inBox(size - 7, 0)) return null;
      const lr = r >= size - 7 ? r - (size - 7) : r;
      const lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };

    const grid: boolean[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const finder = isFinder(r, c);
        if (finder !== null) {
          grid.push(finder);
        } else {
          hash ^= (r * 31 + c * 17) & 0xff;
          hash = Math.imul(hash, 16777619);
          grid.push(((hash >>> 24) & 1) === 1);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-48 h-48 bg-white p-3 rounded-2xl border border-slate-200"
      role="img"
      aria-label={`Código QR de identificação ${seed}`}
    >
      {cells.map((filled, idx) =>
        filled ? (
          <rect
            key={idx}
            x={idx % size}
            y={Math.floor(idx / size)}
            width={1}
            height={1}
            fill="#0f172a"
          />
        ) : null
      )}
    </svg>
  );
};

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export const CitizenDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [isQrModalOpen, setQrModalOpen] = useState(false);
  const { isOnline } = useOfflineStore();

  const {
    data: summary,
    isLoading: loadingSummary,
    isError: summaryError,
  } = useQuery({
    queryKey: ['citizen', 'summary'],
    queryFn: citizenRepository.getSummary,
  });

  const { data: appointmentsData, isLoading: loadingAppointments } = useQuery({
    queryKey: ['citizen', 'appointments'],
    queryFn: () => citizenRepository.listAppointments(1, 10),
  });

  const nextAppointment = useMemo(
    () =>
      (appointmentsData?.items ?? []).find(
        (apt) => apt.status === 'CONFIRMED' || apt.status === 'PENDING'
      ) ?? null,
    [appointmentsData]
  );

  const firstName = summary?.fullName.split(' ')[0];
  const greetingPrefix = getTimeGreeting();

  return (
    <div className="space-y-4 lg:space-y-6 animate-in fade-in duration-300">
      {/* Compact Editorial Greeting */}
      <div className="space-y-0.5 pt-1">
        <p className="text-xs font-medium text-slate-500 dark:text-blue-100/75">
          {firstName ? `${greetingPrefix}, ${firstName}` : greetingPrefix}
        </p>
        <h1 className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-slate-900 dark:text-white">
          Carteirinha de Saúde
        </h1>
      </div>

      {/* Discreet Offline Contextual Notice (only when offline) */}
      {!isOnline && (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-200 text-xs font-medium">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Sem ligação — a apresentar dados locais em cache.</span>
        </div>
      )}

      {/* Responsive Wallet Composition: vertical stack on mobile, balanced 2-column wallet + appointment on desktop */}
      <div
        className={`grid grid-cols-1 gap-4 lg:gap-5 items-start ${
          !loadingAppointments && nextAppointment ? 'lg:grid-cols-12' : 'lg:max-w-xl'
        }`}
      >
        {/* Card 1: Frosted Sapphire Health ID Wallet (photo, divider, BI/NIF, facility, QR button only) */}
        <section
          className={`rounded-[22px] bg-[#0d2252] dark:bg-[#0c2050]/70 dark:backdrop-blur-xl border border-blue-400/20 text-white p-4 sm:p-5 shadow-[0_14px_34px_rgba(2,8,28,0.35)] ${
            !loadingAppointments && nextAppointment ? 'lg:col-span-7' : ''
          }`}
        >
          {loadingSummary ? (
            <div className="flex items-center justify-between gap-4 py-1">
              <div className="flex items-center gap-3.5">
                <SkeletonBlock className="w-13 h-13 rounded-full bg-white/15 shrink-0" />
                <div className="space-y-2">
                  <SkeletonBlock className="h-4 w-36 bg-white/15" />
                  <SkeletonBlock className="h-3 w-44 bg-white/15" />
                </div>
              </div>
              <SkeletonBlock className="w-11 h-11 rounded-xl bg-white/15 shrink-0" />
            </div>
          ) : summaryError || !summary ? (
            <div className="py-2 text-xs font-medium text-blue-100/85">
              Identificação de saúde indisponível neste momento.
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                {summary.avatarUrl ? (
                  <img
                    src={summary.avatarUrl}
                    alt={summary.fullName}
                    className="w-13 h-13 rounded-full object-cover ring-2 ring-white/20 shrink-0"
                  />
                ) : (
                  <div className="w-13 h-13 rounded-full bg-white/15 flex items-center justify-center text-white font-semibold text-base ring-2 ring-white/20 shrink-0">
                    {summary.fullName.charAt(0)}
                  </div>
                )}

                <div className="w-px h-10 bg-white/15 shrink-0" aria-hidden="true" />

                <div className="min-w-0 space-y-0.5">
                  <div className="font-mono text-[15px] sm:text-base font-medium tabular-nums tracking-wider text-white truncate">
                    {summary.nifOrBi}
                  </div>
                  <div className="text-xs font-medium text-blue-100/80 truncate">
                    {summary.referenceFacility}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                aria-label="Abrir código QR de saúde"
                className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-colors shrink-0"
              >
                <QrCode className="w-5 h-5" />
              </button>
            </div>
          )}
        </section>

        {/* Card 2: Próxima consulta (Conditional — rendered ONLY when an upcoming appointment exists) */}
        {!loadingAppointments && nextAppointment && (
          <section className="lg:col-span-5 bg-white text-slate-900 rounded-[24px] p-4 sm:p-5 shadow-[0_18px_40px_rgba(2,8,28,0.35)] border border-slate-200/80 space-y-3.5">
            <button
              type="button"
              onClick={() => navigate('/consultas')}
              className="w-full flex items-center gap-3.5 text-left cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-xs font-medium text-slate-500">Próxima consulta</div>
                <div className="font-display text-[17px] font-semibold tracking-tight text-slate-900 tabular-nums truncate">
                  {nextAppointment.date} • {nextAppointment.time}
                </div>
                <div className="text-xs font-medium text-slate-600 truncate">
                  {nextAppointment.specialty}
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/consultas')}
              className="w-full h-10 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/25 cursor-pointer transition-all"
            >
              <span>Ver detalhes</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </section>
        )}
      </div>

      {/* High-Contrast White Triage QR Modal */}
      {isQrModalOpen && summary && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white text-slate-900 border border-slate-200 rounded-2xl p-6 shadow-2xl space-y-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Passe de Triagem Digital</span>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Fechar Cartão QR"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center">
              <HealthIdQrSvg seed={`${summary.id}|${summary.nifOrBi}`} />
            </div>

            <div className="space-y-1.5">
              <div className="font-display text-base font-semibold text-slate-900">
                {summary.fullName}
              </div>
              <div className="font-mono text-xs tabular-nums tracking-wider text-slate-600">
                {summary.nifOrBi}
                {summary.bloodType ? ` • Grupo ${summary.bloodType}` : ''}
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                {summary.referenceFacility}
              </div>
              <div className="pt-2 flex justify-center">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                  Identificação Demo (Não Oficial)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
