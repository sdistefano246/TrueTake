import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { DoseInstance, Schedule } from '@/types';
import { getReminderPlan } from '@/lib/persistentMode';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false })
});

export async function configureNotifications(){
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('dose-reminders', {
      name:'Dose Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern:[0,250,150,250]
    });
  }
  const current=await Notifications.getPermissionsAsync();
  if (!current.granted) return Notifications.requestPermissionsAsync();
  return current;
}

export async function cancelNotifications(notificationIds?: string[]|null){
  if (!notificationIds?.length) return;
  await Promise.all(notificationIds.map(id => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
}

export async function schedulePersistentSequence(schedule: Schedule, dose: DoseInstance, medicationLabel: string, showLabel=false){
  const scheduledAt = new Date(dose.scheduledForUtc);
  const now = new Date();
  const plan = getReminderPlan(schedule.reminderIntensity);
  const ids: string[] = [];

  for (const step of plan) {
    const triggerAt = new Date(scheduledAt.getTime() + step.offsetMinutes * 60_000);
    if (triggerAt <= now) continue;
    const id = await Notifications.scheduleNotificationAsync({
      content:{
        title: step.title,
        body: showLabel && step.stage === 1 ? `It is time to check ${medicationLabel}.` : step.body,
        data:{ doseInstanceId:dose.id, scheduleId:schedule.id, reminderStage:step.stage, persistentMode:schedule.reminderIntensity },
        sound:'default'
      },
      trigger:{ type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerAt, channelId:'dose-reminders' }
    });
    ids.push(id);
  }
  return ids;
}

export async function scheduleSnooze(minutes:number, doseInstanceId:string){
  return Notifications.scheduleNotificationAsync({
    content:{title:'TrueTake reminder',body:'Please check your TrueTake reminder.',data:{doseInstanceId,manualSnooze:true},sound:'default'},
    trigger:{type:Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds:minutes*60, channelId:'dose-reminders'}
  });
}
