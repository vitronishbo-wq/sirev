import React, { useEffect, useState, useCallback } from 'react';

interface TimelineEncounterDTO {
  id: string;
  encounter_type: string;
  specialty: string;
  practitioner_name: string;
  facility_name: string;
  summary: string;
  occurred_at: string;
  document_url: string | null;
}

interface CitizenTimelineResponseDTO {
  page: number;
  page_size: number;
  total: number;
  items: TimelineEncounterDTO[];
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export function App() {
  const [items, setItems] = useState<TimelineEncounterDTO[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [error, setError] = useState<string | null>(null);

  const pageSize = 15;

  const fetchTimeline = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `${API_BASE}/api/v1/citizen/me/timeline?page=${targetPage}&page_size=${pageSize}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'X-Citizen-Id': import.meta.env.VITE_DEV_CITIZEN_ID ?? '01950000-0000-7000-8000-000000000001',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: CitizenTimelineResponseDTO = await response.json();
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(
        navigator.onLine
          ? 'Não foi possível carregar o histórico clínico.'
          : 'Sem ligação à rede. A apresentar dados disponíveis em cache.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimeline(page);
  }, [page, fetchTimeline]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      fetchTimeline(page);
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [page, fetchTimeline]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 font-sans">
      <header className="sticky top-0 z-20 bg-[#0d121f]/95 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <span className="font-black text-base tracking-tight text-white">SIREV</span>
          <span className="ml-2 text-xs text-slate-400">Histórico Clínico</span>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
            isOnline
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          {isOnline ? 'Online' : 'Offline (Cache)'}
        </span>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-4 pb-16">
        {error && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 rounded-2xl bg-slate-800/60 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-[#121826] p-8 text-center text-xs text-slate-400">
            Sem episódios clínicos registados.
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((enc) => (
              <li
                key={enc.id}
                className="rounded-2xl border border-slate-800 bg-[#121826] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-blue-400 uppercase">
                      {enc.encounter_type}
                    </span>
                    <h2 className="text-sm font-bold text-white">{enc.specialty}</h2>
                  </div>
                  <time className="text-[11px] font-mono text-slate-400 shrink-0">
                    {new Date(enc.occurred_at).toLocaleDateString('pt-AO')}
                  </time>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{enc.summary}</p>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="truncate">
                    {enc.practitioner_name} • {enc.facility_name}
                  </span>
                  {enc.document_url && (
                    <a
                      href={enc.document_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold shrink-0"
                    >
                      Documento
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {total > pageSize && (
          <div className="flex items-center justify-between pt-2 text-xs">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded-xl bg-[#121826] border border-slate-800 disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="font-mono text-slate-400">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-xl bg-[#121826] border border-slate-800 disabled:opacity-40"
            >
              Seguinte
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
