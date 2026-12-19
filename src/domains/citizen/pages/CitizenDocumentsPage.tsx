import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  FileText,
  FlaskConical,
  FileCheck,
  Download,
  Plus,
  Search,
  Lock,
  Info,
} from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

type DocCategory = 'TODOS' | 'RECEITAS' | 'EXAMES' | 'ATESTADOS';

interface UnifiedDocumentItem {
  id: string;
  category: Exclude<DocCategory, 'TODOS'>;
  code: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  statusLabel: string;
  statusVariant: 'success' | 'warning' | 'neutral';
  canDownload: boolean;
}

export const CitizenDocumentsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTipo = (searchParams.get('tipo') || 'TODOS').toUpperCase();
  const category: DocCategory =
    paramTipo === 'RECEITAS' || paramTipo === 'EXAMES' || paramTipo === 'ATESTADOS'
      ? paramTipo
      : 'TODOS';

  const [statusFilter, setStatusFilter] = useState<'TODOS' | 'ATIVOS'>('TODOS');
  const [queryText, setQueryText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const { data: prescriptions, isLoading: loadingRx } = useQuery({
    queryKey: ['citizen', 'prescriptions'],
    queryFn: citizenRepository.listPrescriptions,
  });

  const { data: labResults, isLoading: loadingLab } = useQuery({
    queryKey: ['citizen', 'lab'],
    queryFn: citizenRepository.listLabResults,
  });

  const { data: certificates, isLoading: loadingCerts } = useQuery({
    queryKey: ['citizen', 'certificates'],
    queryFn: citizenRepository.listCertificates,
  });

  const isLoading = loadingRx || loadingLab || loadingCerts;

  const allDocuments = useMemo<UnifiedDocumentItem[]>(() => {
    const rxDocs: UnifiedDocumentItem[] = (prescriptions ?? []).map((rx) => ({
      id: rx.id,
      category: 'RECEITAS',
      code: rx.code,
      title: rx.medicationSummary,
      subtitle: `${rx.practitionerName} • Validade: ${rx.validUntil}`,
      dateLabel: rx.prescribedAt,
      statusLabel: rx.status === 'ACTIVE' ? 'Ativa' : rx.status === 'DISPENSED' ? 'Dispensada' : 'Expirada',
      statusVariant: rx.status === 'ACTIVE' ? 'success' : 'neutral',
      canDownload: Boolean(rx.downloadToken),
    }));

    const labDocs: UnifiedDocumentItem[] = (labResults ?? []).map((ex) => ({
      id: ex.id,
      category: 'EXAMES',
      code: ex.code,
      title: ex.examName,
      subtitle: ex.facilityName,
      dateLabel: ex.performedAt,
      statusLabel: ex.status === 'AVAILABLE' ? 'Disponível' : 'Em Processamento',
      statusVariant: ex.status === 'AVAILABLE' ? 'success' : 'warning',
      canDownload: ex.status === 'AVAILABLE',
    }));

    const certDocs: UnifiedDocumentItem[] = (certificates ?? []).map((c) => ({
      id: c.id,
      category: 'ATESTADOS',
      code: c.code,
      title:
        c.type === 'APTIDAO'
          ? 'Atestado de Aptidão Física'
          : c.type === 'BAIXA_MEDICA'
          ? 'Atestado de Baixa Médica'
          : 'Comprovativo de Comparência',
      subtitle: c.practitionerName,
      dateLabel: c.issuedAt,
      statusLabel: c.status === 'ISSUED' ? 'Emitido' : 'Solicitado',
      statusVariant: c.status === 'ISSUED' ? 'success' : 'warning',
      canDownload: c.status === 'ISSUED',
    }));

    return [...rxDocs, ...labDocs, ...certDocs];
  }, [prescriptions, labResults, certificates]);

  const filteredDocuments = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return allDocuments.filter((doc) => {
      if (category !== 'TODOS' && doc.category !== category) return false;
      if (statusFilter === 'ATIVOS' && doc.statusVariant === 'neutral') return false;
      if (
        q &&
        !doc.title.toLowerCase().includes(q) &&
        !doc.code.toLowerCase().includes(q) &&
        !doc.subtitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allDocuments, category, statusFilter, queryText]);

  const handleCategoryChange = (next: DocCategory) => {
    if (next === 'TODOS') {
      setSearchParams({});
    } else {
      setSearchParams({ tipo: next.toLowerCase() });
    }
  };

  const handleDocumentDownload = (doc: UnifiedDocumentItem) => {
    setNotice(
      `Pré-visualização Demo (${doc.code}): o download seguro R2 com URL assinado é emitido pelo backend após autenticação.`
    );
    setTimeout(() => setNotice(null), 4000);
  };

  const handleRequestCertificate = () => {
    setNotice(
      'Modo de demonstração: pedidos de novo atestado médico requerem ligação autenticada ao médico assistente.'
    );
    setTimeout(() => setNotice(null), 4500);
  };

  const renderIcon = (cat: UnifiedDocumentItem['category']) => {
    if (cat === 'RECEITAS') return <FileText className="w-4 h-4 text-emerald-500 shrink-0" />;
    if (cat === 'EXAMES') return <FlaskConical className="w-4 h-4 text-purple-500 shrink-0" />;
    return <FileCheck className="w-4 h-4 text-amber-500 shrink-0" />;
  };

  return (
    <div className="space-y-5 pb-4 animate-in fade-in">
      <PageHeader
        title="Documentos"
        subtitle="Receitas, exames e atestados médicos"
        actions={
          <button
            type="button"
            onClick={handleRequestCertificate}
            className="h-9 px-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-medium inline-flex items-center gap-1.5 shadow-sm shadow-blue-600/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Solicitar atestado</span>
          </button>
        }
      />

      {notice && (
        <div className="bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 rounded-xl px-4 py-3 text-xs font-medium flex items-start gap-2.5">
          {notice.includes('R2') ? (
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
          ) : (
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
          )}
          <span>{notice}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        {/* Compact Filters Header */}
        <div className="p-4 sm:px-5 border-b border-slate-200/70 dark:border-white/[0.06] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'TODOS', label: 'Todos' },
                  { id: 'RECEITAS', label: 'Receitas' },
                  { id: 'EXAMES', label: 'Exames' },
                  { id: 'ATESTADOS', label: 'Atestados' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    category === tab.id
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Filtrar por estado"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'TODOS' | 'ATIVOS')}
                className="bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-white outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="TODOS">Todos os estados</option>
                <option value="ATIVOS">Ativos / Disponíveis</option>
              </select>
              <StatusBadge variant="info" dot={false}>
                Dados Demo
              </StatusBadge>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Pesquisar por código, medicamento, exame ou médico..."
              className="w-full bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Unified Document List (Hairline dividers) */}
        {isLoading ? (
          <div className="p-4 space-y-2.5">
            <SkeletonBlock className="h-14 w-full" />
            <SkeletonBlock className="h-14 w-full" />
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="p-6 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
            Nenhum documento corresponde aos filtros aplicados.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
            {filteredDocuments.map((doc) => (
              <li
                key={`${doc.category}-${doc.id}`}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5">{renderIcon(doc.category)}</div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-medium tabular-nums text-blue-600 dark:text-blue-400">
                        {doc.code}
                      </span>
                      <StatusBadge variant={doc.statusVariant}>{doc.statusLabel}</StatusBadge>
                    </div>
                    <div className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {doc.title}
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums truncate">
                      {doc.dateLabel} • {doc.subtitle}
                    </div>
                  </div>
                </div>

                {doc.canDownload && (
                  <button
                    type="button"
                    onClick={() => handleDocumentDownload(doc)}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200/80 dark:hover:bg-white/[0.1] border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};
