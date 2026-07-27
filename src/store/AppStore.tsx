import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { DoseEvent, DoseInstance, Entitlement, Medication, PurchaseProductId, ReminderIntensity, Schedule, SpeechLanguage } from '@/types';
import { localDateKey } from '@/lib/date';
import { uuid } from '@/lib/ids';
import { cancelNotifications, schedulePersistentSequence, scheduleSnooze } from '@/lib/notifications';

const DEFAULT_INTENSITY: ReminderIntensity = 'persistent';
const DEFAULT_SPEECH_LANGUAGE: SpeechLanguage = 'en';

type MedicationUpdate = {
  label: string;
  times: string[];
  intensity: ReminderIntensity;
};

type Store = {
  ready: boolean;
  name: string;
  setName: (v: string) => void;
  meds: Medication[];
  schedules: Schedule[];
  doses: DoseInstance[];
  events: DoseEvent[];
  reminderIntensity: ReminderIntensity;
  setReminderIntensity: (v: ReminderIntensity) => void;
  largeText: boolean;
  highContrast: boolean;
  setLargeText: (v: boolean) => void;
  setHighContrast: (v: boolean) => void;
  speechLanguage: SpeechLanguage;
  setSpeechLanguage: (v: SpeechLanguage) => void;
  entitlement: Entitlement;
  plusProductId: PurchaseProductId | null;
  purchasePlus: (productId: PurchaseProductId) => Promise<void>;
  restorePurchases: () => Promise<boolean>;
  addMedication: (label: string, times: string[], intensity?: ReminderIntensity) => Promise<void>;
  updateMedication: (medicationId: string, update: MedicationUpdate) => Promise<void>;
  setMedicationActive: (medicationId: string, active: boolean) => Promise<void>;
  archiveMedication: (medicationId: string) => Promise<void>;
  record: (doseId: string, type: 'taken' | 'skipped' | 'unsure' | 'snoozed') => Promise<void>;
  resetDemo: () => Promise<void>;
};

const C = createContext<Store | null>(null);
const KEY = 'truetake.local.v2';

function buildDose(schedule: Schedule): DoseInstance {
  const [h, m] = schedule.localTime.split(':').map(Number);
  const when = new Date();
  when.setHours(h, m, 0, 0);
  return {
    id: uuid(),
    scheduleId: schedule.id,
    ownerId: schedule.ownerId,
    scheduledForUtc: when.toISOString(),
    localDate: localDateKey(),
    currentStatus: when <= new Date() ? 'due' : 'upcoming',
    reminderStage: 0,
  };
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [name, setNameState] = useState('Sylvia');
  const [meds, setMeds] = useState<Medication[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [doses, setDoses] = useState<DoseInstance[]>([]);
  const [events, setEvents] = useState<DoseEvent[]>([]);
  const [reminderIntensity, setIntensity] = useState<ReminderIntensity>(DEFAULT_INTENSITY);
  const [largeText, setLT] = useState(false);
  const [highContrast, setHC] = useState(false);
  const [speechLanguage, setSL] = useState<SpeechLanguage>(DEFAULT_SPEECH_LANGUAGE);
  const [entitlement, setEntitlementState] = useState<Entitlement>('free');
  const [plusProductId, setPlusProductId] = useState<PurchaseProductId | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(raw => {
      if (raw) {
        const x = JSON.parse(raw);
        setNameState(x.name || 'Sylvia');
        setMeds(x.meds || []);
        setSchedules(x.schedules || []);
        setDoses(x.doses || []);
        setEvents(x.events || []);
        setIntensity(x.reminderIntensity || DEFAULT_INTENSITY);
        setLT(!!x.largeText);
        setHC(!!x.highContrast);
        setSL(x.speechLanguage === 'ar' ? 'ar' : DEFAULT_SPEECH_LANGUAGE);
        setEntitlementState(x.entitlement === 'plus' ? 'plus' : 'free');
        setPlusProductId(x.plusProductId || null);
      }
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) {
      AsyncStorage.setItem(
        KEY,
        JSON.stringify({
          name,
          meds,
          schedules,
          doses,
          events,
          reminderIntensity,
          largeText,
          highContrast,
          speechLanguage,
          entitlement,
          plusProductId,
        }),
      );
    }
  }, [ready, name, meds, schedules, doses, events, reminderIntensity, largeText, highContrast, speechLanguage, entitlement, plusProductId]);

  const setName = (v: string) => setNameState(v);
  const setReminderIntensity = (v: ReminderIntensity) => setIntensity(v);
  const setLargeText = (v: boolean) => setLT(v);
  const setHighContrast = (v: boolean) => setHC(v);
  const setSpeechLanguage = (v: SpeechLanguage) => setSL(v);

  async function purchasePlus(productId: PurchaseProductId) {
    // Simulated store round-trip — replace with a real store SDK call when billing is wired up.
    await new Promise(resolve => setTimeout(resolve, 350));
    setEntitlementState('plus');
    setPlusProductId(productId);
  }

  async function restorePurchases() {
    await new Promise(resolve => setTimeout(resolve, 200));
    return entitlement === 'plus';
  }

  async function addMedication(label: string, times: string[], intensity = reminderIntensity) {
    const ownerId = 'local-demo-user';
    const med: Medication = { id: uuid(), ownerId, label, active: true };
    const newSchedules: Schedule[] = [];
    const newDoses: DoseInstance[] = [];

    for (const t of times) {
      const schedule: Schedule = {
        id: uuid(),
        medicationId: med.id,
        ownerId,
        localTime: t,
        weekdays: [0, 1, 2, 3, 4, 5, 6],
        snoozeMinutes: 15,
        reminderIntensity: intensity,
        caregiverEscalationMinutes: intensity === 'persistent' ? 60 : null,
        active: true,
        notificationIds: [],
      };
      const dose = buildDose(schedule);
      try {
        schedule.notificationIds = await schedulePersistentSequence(schedule, dose, label, false);
      } catch {}
      newSchedules.push(schedule);
      newDoses.push(dose);
    }

    setMeds(v => [...v, med]);
    setSchedules(v => [...v, ...newSchedules]);
    setDoses(v => [...v, ...newDoses]);
  }

  async function updateMedication(medicationId: string, update: MedicationUpdate) {
    const existing = meds.find(m => m.id === medicationId);
    if (!existing) return;

    const oldSchedules = schedules.filter(s => s.medicationId === medicationId);
    for (const schedule of oldSchedules) {
      await cancelNotifications(schedule.notificationIds).catch(() => undefined);
    }

    const retainedDoses = doses.filter(d => {
      const old = oldSchedules.some(s => s.id === d.scheduleId);
      return !old || ['taken', 'skipped', 'unsure'].includes(d.currentStatus);
    });

    const ownerId = existing.ownerId;
    const newSchedules: Schedule[] = [];
    const newDoses: DoseInstance[] = [];

    if (existing.active) {
      for (const time of update.times) {
        const schedule: Schedule = {
          id: uuid(),
          medicationId,
          ownerId,
          localTime: time,
          weekdays: [0, 1, 2, 3, 4, 5, 6],
          snoozeMinutes: 15,
          reminderIntensity: update.intensity,
          caregiverEscalationMinutes: update.intensity === 'persistent' ? 60 : null,
          active: true,
          notificationIds: [],
        };
        const dose = buildDose(schedule);
        try {
          schedule.notificationIds = await schedulePersistentSequence(
            schedule,
            dose,
            update.label,
            false,
          );
        } catch {}
        newSchedules.push(schedule);
        newDoses.push(dose);
      }
    }

    setMeds(v => v.map(m => (m.id === medicationId ? { ...m, label: update.label } : m)));
    setSchedules(v => [...v.filter(s => s.medicationId !== medicationId), ...newSchedules]);
    setDoses([...retainedDoses, ...newDoses]);
  }

  async function setMedicationActive(medicationId: string, active: boolean) {
    const med = meds.find(m => m.id === medicationId);
    if (!med) return;

    const related = schedules.filter(s => s.medicationId === medicationId);
    for (const schedule of related) {
      await cancelNotifications(schedule.notificationIds).catch(() => undefined);
    }

    setMeds(v => v.map(m => (m.id === medicationId ? { ...m, active } : m)));

    if (!active) {
      setSchedules(v =>
        v.map(s => (s.medicationId === medicationId ? { ...s, active: false, notificationIds: [] } : s)),
      );
      setDoses(v =>
        v.map(d =>
          related.some(s => s.id === d.scheduleId) &&
          !['taken', 'skipped', 'unsure'].includes(d.currentStatus)
            ? { ...d, currentStatus: 'paused' }
            : d,
        ),
      );
      return;
    }

    const newSchedules: Schedule[] = [];
    const newDoses: DoseInstance[] = [];
    for (const previous of related) {
      const schedule: Schedule = { ...previous, id: uuid(), active: true, notificationIds: [] };
      const dose = buildDose(schedule);
      try {
        schedule.notificationIds = await schedulePersistentSequence(schedule, dose, med.label, false);
      } catch {}
      newSchedules.push(schedule);
      newDoses.push(dose);
    }

    setSchedules(v => [...v.filter(s => s.medicationId !== medicationId), ...newSchedules]);
    setDoses(v => [
      ...v.filter(d => !related.some(s => s.id === d.scheduleId) || ['taken', 'skipped', 'unsure'].includes(d.currentStatus)),
      ...newDoses,
    ]);
  }

  async function archiveMedication(medicationId: string) {
    const related = schedules.filter(s => s.medicationId === medicationId);
    for (const schedule of related) {
      await cancelNotifications(schedule.notificationIds).catch(() => undefined);
    }

    setMeds(v =>
      v.map(m =>
        m.id === medicationId
          ? { ...m, active: false, archivedAt: new Date().toISOString() }
          : m,
      ),
    );
    setSchedules(v =>
      v.map(s =>
        s.medicationId === medicationId ? { ...s, active: false, notificationIds: [] } : s,
      ),
    );
    setDoses(v =>
      v.map(d =>
        related.some(s => s.id === d.scheduleId) &&
        !['taken', 'skipped', 'unsure'].includes(d.currentStatus)
          ? { ...d, currentStatus: 'paused' }
          : d,
      ),
    );
  }

  async function record(doseId: string, type: 'taken' | 'skipped' | 'unsure' | 'snoozed') {
    const dose = doses.find(d => d.id === doseId);
    if (!dose) return;
    const schedule = schedules.find(x => x.id === dose.scheduleId);
    const ev: DoseEvent = {
      id: uuid(),
      doseInstanceId: doseId,
      ownerId: dose.ownerId,
      eventType: type,
      eventTime: new Date().toISOString(),
      source: 'user',
      clientEventId: uuid(),
    };
    setEvents(v => [...v, ev]);

    if (type === 'snoozed') {
      if (schedule) {
        try {
          await scheduleSnooze(schedule.snoozeMinutes, doseId);
        } catch {}
      }
      return;
    }

    if (schedule) {
      await cancelNotifications(schedule.notificationIds).catch(() => undefined);
    }
    setDoses(v =>
      v.map(d =>
        d.id === doseId ? { ...d, currentStatus: type, lastEventAt: ev.eventTime } : d,
      ),
    );
  }

  async function resetDemo() {
    for (const schedule of schedules) {
      await cancelNotifications(schedule.notificationIds).catch(() => undefined);
    }
    await AsyncStorage.removeItem(KEY);
    setNameState('Sylvia');
    setMeds([]);
    setSchedules([]);
    setDoses([]);
    setEvents([]);
    setIntensity(DEFAULT_INTENSITY);
    setLT(false);
    setHC(false);
    setSL(DEFAULT_SPEECH_LANGUAGE);
    setEntitlementState('free');
    setPlusProductId(null);
  }

  const value = useMemo(
    () => ({
      ready,
      name,
      setName,
      meds,
      schedules,
      doses,
      events,
      reminderIntensity,
      setReminderIntensity,
      largeText,
      highContrast,
      setLargeText,
      setHighContrast,
      speechLanguage,
      setSpeechLanguage,
      entitlement,
      plusProductId,
      purchasePlus,
      restorePurchases,
      addMedication,
      updateMedication,
      setMedicationActive,
      archiveMedication,
      record,
      resetDemo,
    }),
    [ready, name, meds, schedules, doses, events, reminderIntensity, largeText, highContrast, speechLanguage, entitlement, plusProductId],
  );

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useAppStore() {
  const x = useContext(C);
  if (!x) throw new Error('AppStoreProvider missing');
  return x;
}
