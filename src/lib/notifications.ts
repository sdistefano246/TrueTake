import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Schedule } from '@/types';

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });

export async function configureNotifications(){
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('dose-reminders', { name:'Dose Reminders', importance: Notifications.AndroidImportance.HIGH, vibrationPattern:[0,250,150,250] });
  const current=await Notifications.getPermissionsAsync();
  if (!current.granted) return Notifications.requestPermissionsAsync();
  return current;
}
export async function cancelScheduleNotification(notificationId?: string|null){ if(notificationId) await Notifications.cancelScheduledNotificationAsync(notificationId); }
export async function scheduleDailyReminder(schedule: Schedule, medicationLabel: string, showLabel=false){
  const [hour, minute]=schedule.localTime.split(':').map(Number);
  return Notifications.scheduleNotificationAsync({
    content:{ title:'DoseDone reminder', body: showLabel ? `It is time to check ${medicationLabel}.` : 'It is time to check your scheduled medicine.', data:{ scheduleId:schedule.id }, sound:'default' },
    trigger:{ type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId:'dose-reminders' }
  });
}
export async function scheduleSnooze(minutes:number, doseInstanceId:string){
  return Notifications.scheduleNotificationAsync({ content:{title:'DoseDone reminder',body:'Please check your DoseDone reminder.',data:{doseInstanceId},sound:'default'}, trigger:{type:Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds:minutes*60, channelId:'dose-reminders'} });
}
