import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './shared/layout/AppShell';
import { AdminLoginModal } from './components/AdminLoginModal';
import { SkeletonBlock } from './shared/ui/Primitives';

// Lazy-loaded Route-Based Code Splitting per Domain
const CitizenDashboardPage = lazy(() =>
  import('./domains/citizen/pages/CitizenDashboardPage').then((m) => ({ default: m.CitizenDashboardPage }))
);
const CitizenAppointmentsPage = lazy(() =>
  import('./domains/citizen/pages/CitizenAppointmentsPage').then((m) => ({ default: m.CitizenAppointmentsPage }))
);
const CitizenDocumentsPage = lazy(() =>
  import('./domains/citizen/pages/CitizenDocumentsPage').then((m) => ({ default: m.CitizenDocumentsPage }))
);
const CitizenHealthPage = lazy(() =>
  import('./domains/citizen/pages/CitizenHealthPage').then((m) => ({ default: m.CitizenHealthPage }))
);
const CitizenNotificationsPage = lazy(() =>
  import('./domains/citizen/pages/CitizenNotificationsPage').then((m) => ({ default: m.CitizenNotificationsPage }))
);
const CitizenSettingsPage = lazy(() =>
  import('./domains/citizen/pages/CitizenSettingsPage').then((m) => ({ default: m.CitizenSettingsPage }))
);

const AdminPerfisPage = lazy(() =>
  import('./domains/administrative/pages/AdminPerfisPage').then((m) => ({ default: m.AdminPerfisPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./domains/administrative/pages/AdminPages').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminAuditPage = lazy(() =>
  import('./domains/administrative/pages/AdminPages').then((m) => ({ default: m.AdminAuditPage }))
);
const AdminGenericPage = lazy(() =>
  import('./domains/administrative/pages/AdminPages').then((m) => ({ default: m.AdminGenericPage }))
);

const ProfessionalDashboardPage = lazy(() =>
  import('./domains/professional/pages/ProfessionalPages').then((m) => ({ default: m.ProfessionalDashboardPage }))
);
const ProfessionalGenericPage = lazy(() =>
  import('./domains/professional/pages/ProfessionalPages').then((m) => ({ default: m.ProfessionalGenericPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const PageFallback = () => (
  <div className="space-y-4">
    <SkeletonBlock className="h-10 w-64" />
    <SkeletonBlock className="h-44 w-full" />
  </div>
);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Citizen Domain (4 Unified Modules + Header Notifications & Profile Settings) */}
              <Route path="/" element={<CitizenDashboardPage />} />
              <Route path="/consultas" element={<CitizenAppointmentsPage />} />
              <Route path="/documentos" element={<CitizenDocumentsPage />} />
              <Route path="/saude" element={<CitizenHealthPage />} />
              <Route path="/notificacoes" element={<CitizenNotificationsPage />} />
              <Route path="/definicoes" element={<CitizenSettingsPage />} />

              {/* Legacy Citizen Route Redirects */}
              <Route path="/dados" element={<Navigate to="/saude" replace />} />
              <Route path="/vacinacao" element={<Navigate to="/saude" replace />} />
              <Route path="/receitas" element={<Navigate to="/documentos?tipo=receitas" replace />} />
              <Route path="/exames" element={<Navigate to="/documentos?tipo=exames" replace />} />
              <Route path="/atestados" element={<Navigate to="/documentos?tipo=atestados" replace />} />

              {/* Administrative Domain */}
              <Route path="/admin/painel" element={<AdminDashboardPage />} />
              <Route path="/admin/perfis" element={<AdminPerfisPage />} />
              <Route path="/admin/auditoria" element={<AdminAuditPage />} />
              <Route
                path="/admin/registos"
                element={<AdminGenericPage section="Registos" title="Registos Clínicos Centrais" subtitle="Repositório nacional HL7 FHIR R4 de eventos vitais" />}
              />
              <Route
                path="/admin/pacientes"
                element={<AdminGenericPage section="Pacientes" title="Gestão de Pacientes (Utentes)" subtitle="Consulta e atualização do registo nacional de utentes do SNS" />}
              />
              <Route
                path="/admin/profissionais"
                element={<AdminGenericPage section="Profissionais" title="Profissionais de Saúde" subtitle="Ordens profissionais, cédulas ativas e especialidades médicas" />}
              />
              <Route
                path="/admin/unidades"
                element={<AdminGenericPage section="Unidades" title="Unidades Sanitárias" subtitle="Hospitais, centros de saúde e postos médicos em todas as províncias" />}
              />
              <Route
                path="/admin/relatorios"
                element={<AdminGenericPage section="Relatórios" title="Relatórios e Estatísticas Nacionais" subtitle="Indicadores epidemiológicos e relatórios ministeriais" />}
              />
              <Route
                path="/admin/configuracoes"
                element={<AdminGenericPage section="Configurações" title="Configurações do Sistema" subtitle="Parâmetros globais, políticas R2 e integrações institucionais" />}
              />
              <Route
                path="/admin/utilizadores"
                element={<AdminGenericPage section="Administração" title="Gestão de Utilizadores" subtitle="Contas administrativas e RBAC server-side" />}
              />
              <Route
                path="/admin/sistema"
                element={<AdminGenericPage section="Administração" title="Estado do Sistema e Conectividade" subtitle="FastAPI BFF, Neon PostgreSQL e adaptadores HL7 FHIR" />}
              />
              <Route path="/admin/notificacoes" element={<CitizenNotificationsPage />} />
              <Route
                path="/admin/suporte"
                element={<AdminGenericPage section="Suporte" title="Suporte Técnico MINSA" subtitle="Central de atendimento para administradores e unidades sanitárias" />}
              />

              {/* Professional Domain */}
              <Route path="/profissional/painel" element={<ProfessionalDashboardPage />} />
              <Route
                path="/profissional/pacientes"
                element={<ProfessionalGenericPage icon="patients" title="Utentes & Fila de Triagem" subtitle="Acesso clínico contextualizado por episódio" />}
              />
              <Route
                path="/profissional/consultas"
                element={<ProfessionalGenericPage icon="consults" title="Consultas do Dia" subtitle="Agenda clínica e registos de atendimento" />}
              />
              <Route
                path="/profissional/registos"
                element={<ProfessionalGenericPage icon="records" title="Registos Clínicos (FHIR R4)" subtitle="Notas clínicas com sincronização autoritativa" />}
              />
              <Route
                path="/profissional/receitas"
                element={<ProfessionalGenericPage icon="rx" title="Prescrição Eletrónica" subtitle="Emissão segura de receitas digitais" />}
              />
              <Route
                path="/profissional/exames"
                element={<ProfessionalGenericPage icon="lab" title="Requisições e Laboratório" subtitle="Solicitação e leitura de análises clínicas" />}
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppShell>

        <AdminLoginModal />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
