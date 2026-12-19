import {
  CitizenSummaryDTO,
  AppointmentDTO,
  PrescriptionDTO,
  LabResultDTO,
  VaccinationDTO,
  CertificateDTO,
  NotificationDTO,
  AdminUserAccessDTO,
  AuditLogDTO,
  ClinicalQueueItemDTO,
  CitizenTimelineResponseDTO,
  CitizenTimelineResponseDTOSchema,
} from '../contracts/dtos';

// ============================================================================
// CONTRACT-FIRST REPOSITORY LAYER (Phase 1-3: Synthetic Fixtures -> REST BFF)
// Zero real clinical data in fixtures. Preserves exact DTO signatures for FastAPI.
// ============================================================================

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '');

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const citizenRepository = {
  async getSummary(): Promise<CitizenSummaryDTO> {
    await sleep(60);
    return {
      id: 'cit-001',
      fullName: 'Maria Silva',
      nifOrBi: '004829183LA042',
      phone: '+244 923 456 789',
      email: 'maria.silva@sirev.ao',
      referenceFacility: 'Hospital Central de Luanda',
      bloodType: 'O+',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      lastSyncAt: 'Hoje, 14:37',
    };
  },

  async listAppointments(page = 1, pageSize = 10): Promise<{ items: AppointmentDTO[]; total: number }> {
    await sleep(80);
    const items: AppointmentDTO[] = [
      {
        id: 'apt-101',
        date: '24 Abr 2026',
        time: '09:30',
        specialty: 'Medicina Geral e Familiar',
        practitionerName: 'Dr. Manuel Vicente',
        facilityName: 'Hospital Central de Luanda',
        status: 'CONFIRMED',
      },
      {
        id: 'apt-102',
        date: '08 Mai 2026',
        time: '11:00',
        specialty: 'Oftalmologia',
        practitionerName: 'Dra. Helena Mateus',
        facilityName: 'Centro Médico da Maianga',
        status: 'PENDING',
      },
      {
        id: 'apt-099',
        date: '12 Fev 2026',
        time: '14:15',
        specialty: 'Medicina Geral e Familiar',
        practitionerName: 'Dr. Manuel Vicente',
        facilityName: 'Hospital Central de Luanda',
        status: 'COMPLETED',
      },
    ];
    const start = (page - 1) * pageSize;
    return { items: items.slice(start, start + pageSize), total: items.length };
  },

  async listPrescriptions(): Promise<PrescriptionDTO[]> {
    await sleep(70);
    return [
      {
        id: 'rx-201',
        code: 'REC-2026-8912',
        medicationSummary: 'Paracetamol 500mg • Ibuprofeno 400mg',
        prescribedAt: 'Hoje, 14:20',
        validUntil: '18 Mai 2026',
        practitionerName: 'Dr. Manuel Vicente',
        status: 'ACTIVE',
        downloadToken: 'r2_signed_short_token_rx201',
      },
      {
        id: 'rx-200',
        code: 'REC-2026-7721',
        medicationSummary: 'Amoxicilina 875mg (14 comp.)',
        prescribedAt: '10 Mar 2026',
        validUntil: '09 Abr 2026',
        practitionerName: 'Dra. Luísa Frestas',
        status: 'DISPENSED',
      },
    ];
  },

  async listLabResults(): Promise<LabResultDTO[]> {
    await sleep(70);
    return [
      {
        id: 'lab-301',
        code: 'EXM-2026-9921',
        examName: 'Hemograma Completo + Glicemia em Jejum',
        performedAt: '15 Mar 2026',
        facilityName: 'Laboratório Central de Luanda',
        status: 'AVAILABLE',
        downloadToken: 'r2_signed_short_token_lab301',
      },
      {
        id: 'lab-302',
        code: 'EXM-2026-9988',
        examName: 'Perfil Lipídico + Função Renal',
        performedAt: '18 Abr 2026',
        facilityName: 'Centro Diagnóstico Kilamba',
        status: 'PROCESSING',
      },
    ];
  },

  async listVaccinations(): Promise<VaccinationDTO[]> {
    await sleep(60);
    return [
      { id: 'vac-1', vaccineName: 'Febre Amarela', doseLabel: 'Dose Única', administeredAt: '12 Jan 2024', facilityName: 'Posto Médico Ingombota', status: 'VALID' },
      { id: 'vac-2', vaccineName: 'Tétano e Difteria (dT)', doseLabel: 'Reforço', administeredAt: '05 Jun 2022', facilityName: 'Centro Saúde Maianga', status: 'VALID' },
      { id: 'vac-3', vaccineName: 'COVID-19 (Reforço)', doseLabel: '3ª Dose', administeredAt: '18 Nov 2023', facilityName: 'Hospital Josina Machel', status: 'ADMINISTERED' },
    ];
  },

  async listCertificates(): Promise<CertificateDTO[]> {
    await sleep(60);
    return [
      {
        id: 'cert-01',
        code: 'ATD-2026-0441',
        type: 'APTIDAO',
        issuedAt: '10 Fev 2026',
        practitionerName: 'Dr. Manuel Vicente',
        status: 'ISSUED',
      },
    ];
  },

  async listNotifications(): Promise<NotificationDTO[]> {
    await sleep(50);
    return [
      { id: 'n1', title: 'A sua receita foi renovada', timestamp: 'Hoje, 14:20', category: 'INFO', read: false },
      { id: 'n2', title: 'Consulta confirmada para 24/04 às 09:30', timestamp: 'Hoje, 13:45', category: 'SUCCESS', read: false },
      { id: 'n3', title: 'Novo resultado de exame disponível', timestamp: 'Ontem, 17:20', category: 'WARNING', read: false },
    ];
  },

  async getDemoTimeline(page = 1, pageSize = 5): Promise<CitizenTimelineResponseDTO> {
    if (!API_BASE_URL) {
      throw new Error('VITE_API_URL não configurada para ligação à API FastAPI.');
    }

    const url = `${API_BASE_URL}/api/v1/demo/timeline?page=${encodeURIComponent(page)}&page_size=${encodeURIComponent(pageSize)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const body = await response.json();
        if (body?.detail) detail = String(body.detail);
      } catch {
        // ignore JSON parse failure on error body
      }
      throw new Error(`Falha ao carregar linha temporal (${detail})`);
    }

    const payload = await response.json();
    return CitizenTimelineResponseDTOSchema.parse(payload);
  },
};

export const adminRepository = {
  async getSystemOverview() {
    await sleep(60);
    return {
      activeUsers: '248.761',
      activeUsersGrowth: '+12%',
      consultationsToday: '12.847',
      consultationsGrowth: '+8%',
      prescriptionsIssued: '9.422',
      prescriptionsGrowth: '+6%',
      examsDone: '7.931',
      examsGrowth: '+7%',
      availability: '99,98%',
      availabilityGrowth: '+0,02%',
    };
  },

  async listAccessProfiles(): Promise<AdminUserAccessDTO[]> {
    await sleep(80);
    return [
      {
        id: 'usr-1',
        name: 'Dr. António Manuel',
        email: 'antonio.manuel@hcentral.ao',
        profile: 'Administrador',
        department: 'Cardiologia',
        facility: 'Hospital Central',
        status: 'Activo',
        accessLevel: 'Nível 1 (Max)',
        createdAt: '14/01/2025',
        lastAccess: 'Hoje, 14:30',
      },
      {
        id: 'usr-2',
        name: 'Dra. Luísa Frestas',
        email: 'luisa.frestas@maianga.ao',
        profile: 'Médico Clínico',
        department: 'Medicina Geral',
        facility: 'Centro de Saúde Maianga',
        status: 'Activo',
        accessLevel: 'Nível 2 (Operacional)',
        createdAt: '03/02/2025',
        lastAccess: 'Hoje, 13:15',
      },
      {
        id: 'usr-3',
        name: 'Carlos Alberto',
        email: 'carlos.alberto@kilamba.ao',
        profile: 'Rececionista',
        department: 'Atendimento',
        facility: 'Hospital Municipal do Kilamba',
        status: 'Activo',
        accessLevel: 'Nível 2 (Operacional)',
        createdAt: '19/03/2025',
        lastAccess: 'Ontem, 18:45',
      },
      {
        id: 'usr-4',
        name: 'Beatriz Costa',
        email: 'beatriz.costa@minsa.gov.ao',
        profile: 'Auditor Fiscal',
        department: 'Inspeção de Saúde',
        facility: 'MINSA Central',
        status: 'Inactivo',
        accessLevel: 'Nível 3 (Consulta)',
        createdAt: '08/01/2025',
        lastAccess: '12/04/2026',
      },
    ];
  },

  async listAuditLogs(): Promise<AuditLogDTO[]> {
    await sleep(60);
    return [
      { id: 'aud-1', timestamp: '14:37:12', actor: 'Maria Silva (Admin)', action: 'ALTERAÇÃO_PERMISSÃO', resource: 'Role/Médico Clínico', facility: 'MINSA Central', severity: 'WARNING' },
      { id: 'aud-2', timestamp: '14:25:04', actor: 'Dr. António Manuel', action: 'EMISSÃO_RECEITA', resource: 'Prescription/REC-2026-8912', facility: 'Hospital Central', severity: 'INFO' },
      { id: 'aud-3', timestamp: '14:12:41', actor: 'Sistema BFF', action: 'ACESSO_R2_ASSINADO', resource: 'Document/EXM-2026-9921', facility: 'Lab Central', severity: 'INFO' },
    ];
  },
};

export const professionalRepository = {
  async listClinicalQueue(): Promise<ClinicalQueueItemDTO[]> {
    await sleep(60);
    return [
      { id: 'q-1', patientName: 'Maria Silva', nifOrBi: '004829183LA042', triagePriority: 'PRIORITARIO', scheduledTime: '09:30', chiefComplaint: 'Controlo de tensão arterial e revisão analítica', status: 'AGUARDANDO' },
      { id: 'q-2', patientName: 'João Baptista', nifOrBi: '002910442BG019', triagePriority: 'URGENTE', scheduledTime: '09:45', chiefComplaint: 'Febre persistente há 3 dias e cefaleia', status: 'EM_ATENDIMENTO' },
      { id: 'q-3', patientName: 'Ana Paula Ferreira', nifOrBi: '009128374LA031', triagePriority: 'NORMAL', scheduledTime: '10:15', chiefComplaint: 'Renovação de prescrição crónica', status: 'AGUARDANDO' },
    ];
  },
};
