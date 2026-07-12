export type DoseStatus = 'upcoming' | 'due' | 'unconfirmed' | 'taken' | 'skipped' | 'unsure' | 'paused';
export type DoseEventType = 'created' | 'due' | 'taken' | 'snoozed' | 'skipped' | 'unsure' | 'corrected' | 'escalation_sent';
export type Medication = { id: string; ownerId: string; label: string; notes?: string | null; active: boolean; archivedAt?: string | null };
export type Schedule = { id: string; medicationId: string; ownerId: string; localTime: string; weekdays: number[]; snoozeMinutes: number; caregiverEscalationMinutes?: number | null; active: boolean; notificationId?: string | null };
export type DoseInstance = { id: string; scheduleId: string; ownerId: string; scheduledForUtc: string; localDate: string; currentStatus: DoseStatus; lastEventAt?: string | null };
export type DoseEvent = { id: string; doseInstanceId: string; ownerId: string; eventType: DoseEventType; eventTime: string; source: 'user'|'system'; clientEventId: string };
