import { z } from 'zod';

// ============================================================================
// SIREV REST DTO CONTRACTS (BFF Layer — Zero Raw FHIR in Citizen UI)
// ============================================================================

export const DomainRoleSchema = z.enum(['CITIZEN', 'ADMINISTRATIVE', 'PROFESSIONAL']);
export type DomainRole = z.infer<typeof DomainRoleSchema>;

export const PaginatedMetaSchema = z.object({
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1).max(100),
  total: z.number().int().min(0),
});

export const CitizenSummaryDTOSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  nifOrBi: z.string(),
  phone: z.string(),
  email: z.string().email(),
  referenceFacility: z.string(),
  bloodType: z.string().optional(),
  allergies: z.array(z.string()).optional(),
  avatarUrl: z.string().optional(),
  lastSyncAt: z.string(),
});
export type CitizenSummaryDTO = z.infer<typeof CitizenSummaryDTOSchema>;

export const AppointmentDTOSchema = z.object({
  id: z.string(),
  date: z.string(),
  time: z.string(),
  specialty: z.string(),
  practitionerName: z.string(),
  facilityName: z.string(),
  status: z.enum(['CONFIRMED', 'PENDING', 'COMPLETED', 'CANCELLED']),
});
export type AppointmentDTO = z.infer<typeof AppointmentDTOSchema>;

export const PrescriptionDTOSchema = z.object({
  id: z.string(),
  code: z.string(),
  medicationSummary: z.string(),
  prescribedAt: z.string(),
  validUntil: z.string(),
  practitionerName: z.string(),
  status: z.enum(['ACTIVE', 'DISPENSED', 'EXPIRED']),
  downloadToken: z.string().optional(), // Short-lived signed R2 token placeholder
});
export type PrescriptionDTO = z.infer<typeof PrescriptionDTOSchema>;

export const LabResultDTOSchema = z.object({
  id: z.string(),
  code: z.string(),
  examName: z.string(),
  performedAt: z.string(),
  facilityName: z.string(),
  status: z.enum(['AVAILABLE', 'PROCESSING']),
  downloadToken: z.string().optional(),
});
export type LabResultDTO = z.infer<typeof LabResultDTOSchema>;

export const VaccinationDTOSchema = z.object({
  id: z.string(),
  vaccineName: z.string(),
  doseLabel: z.string(),
  administeredAt: z.string(),
  facilityName: z.string(),
  status: z.enum(['VALID', 'DUE_SOON', 'ADMINISTERED']),
});
export type VaccinationDTO = z.infer<typeof VaccinationDTOSchema>;

export const CertificateDTOSchema = z.object({
  id: z.string(),
  code: z.string(),
  type: z.enum(['APTIDAO', 'BAIXA_MEDICA', 'COMPARENCIA']),
  issuedAt: z.string(),
  practitionerName: z.string(),
  status: z.enum(['ISSUED', 'REQUESTED']),
});
export type CertificateDTO = z.infer<typeof CertificateDTOSchema>;

export const NotificationDTOSchema = z.object({
  id: z.string(),
  title: z.string(),
  timestamp: z.string(),
  category: z.enum(['INFO', 'SUCCESS', 'WARNING']),
  read: z.boolean(),
});
export type NotificationDTO = z.infer<typeof NotificationDTOSchema>;

export const AdminUserAccessDTOSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  profile: z.enum(['Administrador', 'Médico Clínico', 'Enfermeiro', 'Rececionista', 'Auditor Fiscal']),
  department: z.string(),
  facility: z.string(),
  status: z.enum(['Activo', 'Inactivo', 'Suspenso']),
  accessLevel: z.enum(['Nível 1 (Max)', 'Nível 2 (Operacional)', 'Nível 3 (Consulta)']),
  createdAt: z.string(),
  lastAccess: z.string(),
});
export type AdminUserAccessDTO = z.infer<typeof AdminUserAccessDTOSchema>;

export const AuditLogDTOSchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  actor: z.string(),
  action: z.string(),
  resource: z.string(),
  facility: z.string(),
  severity: z.enum(['INFO', 'WARNING', 'CRITICAL']),
});
export type AuditLogDTO = z.infer<typeof AuditLogDTOSchema>;

export const ClinicalQueueItemDTOSchema = z.object({
  id: z.string(),
  patientName: z.string(),
  nifOrBi: z.string(),
  triagePriority: z.enum(['URGENTE', 'PRIORITARIO', 'NORMAL']),
  scheduledTime: z.string(),
  chiefComplaint: z.string(),
  status: z.enum(['AGUARDANDO', 'EM_ATENDIMENTO', 'CONCLUIDO']),
});
export type ClinicalQueueItemDTO = z.infer<typeof ClinicalQueueItemDTOSchema>;

export const TimelineEncounterDTOSchema = z.object({
  id: z.string(),
  encounter_type: z.string(),
  specialty: z.string(),
  practitioner_name: z.string(),
  facility_name: z.string(),
  summary: z.string(),
  occurred_at: z.string(),
  document_url: z.string().nullable().optional(),
});
export type TimelineEncounterDTO = z.infer<typeof TimelineEncounterDTOSchema>;

export const CitizenTimelineResponseDTOSchema = z.object({
  page: z.number().int().min(1),
  page_size: z.number().int().min(1),
  total: z.number().int().min(0),
  items: z.array(TimelineEncounterDTOSchema),
});
export type CitizenTimelineResponseDTO = z.infer<typeof CitizenTimelineResponseDTOSchema>;

