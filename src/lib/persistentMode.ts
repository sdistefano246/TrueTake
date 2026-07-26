import type { ReminderIntensity, ReminderStage } from '@/types';

export const REMINDER_INTENSITY_COPY: Record<ReminderIntensity, { title: string; description: string }> = {
  gentle: {
    title: 'I usually remember',
    description: 'One reminder at the scheduled time.'
  },
  supportive: {
    title: 'I sometimes forget',
    description: 'A reminder at the scheduled time, then follow-ups at 15 and 30 minutes if still unconfirmed.'
  },
  persistent: {
    title: 'I often dismiss reminders and forget',
    description: 'Persistent Mode follows up at 10, 20, and 30 minutes, then can alert a caregiver later.'
  }
};

export function getReminderPlan(intensity: ReminderIntensity): ReminderStage[] {
  if (intensity === 'gentle') {
    return [{ stage: 1, offsetMinutes: 0, title: 'TrueTake reminder', body: 'It is time to check your scheduled medicine.' }];
  }
  if (intensity === 'supportive') {
    return [
      { stage: 1, offsetMinutes: 0, title: 'TrueTake reminder', body: 'It is time to check your scheduled medicine.' },
      { stage: 2, offsetMinutes: 15, title: 'TrueTake follow-up', body: 'Your scheduled reminder is still unconfirmed.' },
      { stage: 3, offsetMinutes: 30, title: 'TrueTake follow-up', body: 'Please open TrueTake and confirm your scheduled reminder.' }
    ];
  }
  return [
    { stage: 1, offsetMinutes: 0, title: 'TrueTake reminder', body: 'It is time to check your scheduled medicine.' },
    { stage: 2, offsetMinutes: 10, title: 'TrueTake follow-up', body: 'Your scheduled reminder is still unconfirmed.' },
    { stage: 3, offsetMinutes: 20, title: 'TrueTake persistent reminder', body: 'Please open TrueTake and check your scheduled medicine.' },
    { stage: 4, offsetMinutes: 30, title: 'TrueTake needs your confirmation', body: 'Your scheduled reminder has not been confirmed.' }
  ];
}

export function intensityLabel(intensity: ReminderIntensity): string {
  return intensity === 'persistent' ? 'PERSISTENT MODE' : intensity === 'supportive' ? 'SUPPORTIVE REMINDERS' : 'GENTLE REMINDER';
}
