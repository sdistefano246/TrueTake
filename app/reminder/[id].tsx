import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Body, Button, Card, Screen, Title } from '@/components/UI';
import { useAppStore } from '@/store/AppStore';
import { timeLabel } from '@/lib/date';
import { getReminderPlan, intensityLabel } from '@/lib/persistentMode';
import { speakReminder, stopSpeaking } from '@/lib/speech';

export default function Reminder() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { name, meds, schedules, doses, record, largeText, speechLanguage } = useAppStore();
  const dose = doses.find((item) => item.id === id);
  const schedule = dose ? schedules.find((item) => item.id === dose.scheduleId) : undefined;
  const medication = schedule ? meds.find((item) => item.id === schedule.medicationId) : undefined;

  useEffect(() => {
    if (dose && dose.currentStatus !== 'taken' && schedule && medication) {
      speakReminder(speechLanguage, medication.label, schedule.reminderIntensity);
    }
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dose?.id, dose?.currentStatus, speechLanguage]);

  if (!dose || !schedule || !medication) {
    return (
      <Screen>
        <ScrollView contentContainerStyle={s.scrollContent}>
          <Title>Reminder not found</Title>
          <Button title="BACK TO MY DAY" onPress={() => router.replace('/today')} />
        </ScrollView>
      </Screen>
    );
  }

  const doseId = dose.id;

  if (dose.currentStatus === 'taken') {
    return (
      <Screen>
        <ScrollView contentContainerStyle={s.scrollContent}>
          <Card>
            <Title>Already confirmed</Title>
            <Body>
              You already confirmed this scheduled reminder. TrueTake will not ask you to confirm the same scheduled dose again.
            </Body>
            <Button title="BACK TO MY DAY" onPress={() => router.replace('/today')} />
          </Card>
        </ScrollView>
      </Screen>
    );
  }

  const plan = getReminderPlan(schedule.reminderIntensity);

  async function action(type: 'taken' | 'skipped' | 'unsure' | 'snoozed') {
    await record(doseId, type);

    if (type === 'unsure') {
      Alert.alert(
        'Marked as unsure',
        'TrueTake cannot determine whether you already took this medicine. Do not take another dose based only on this reminder. Follow your medication instructions or contact a pharmacist or healthcare professional if you are unsure what to do.'
      );
    }

    if (type === 'snoozed') {
      Alert.alert('Reminder set', 'TrueTake scheduled another reminder based on your snooze setting.');
    }

    router.replace('/today');
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Card>
          <Text style={[s.pill, largeText && s.pillLargeText]}>💊</Text>
          <Body center>{name.toUpperCase()}</Body>
          <Text style={s.mode}>{intensityLabel(schedule.reminderIntensity)}</Text>
          <Title>
            {schedule.reminderIntensity === 'persistent'
              ? 'DID YOU CHECK YOUR MEDICINE?'
              : "IT'S TIME FOR YOUR MEDICINE"}
          </Title>
          <Body center>{medication.label}</Body>
          <Text style={[s.time, largeText && s.timeLargeText]}>{timeLabel(schedule.localTime)}</Text>

          {/* Primary confirmation actions stay above explanatory copy for large-text accessibility. */}
          <View style={s.actions}>
            <Button title="✓ YES — I TOOK IT" onPress={() => action('taken')} />
            <Button title="REMIND ME AGAIN" kind="secondary" onPress={() => action('snoozed')} />
            <Button title="I'M NOT SURE" kind="warning" onPress={() => action('unsure')} />
            <Button title="I SKIPPED THIS DOSE" kind="secondary" onPress={() => action('skipped')} />
          </View>

          {schedule.reminderIntensity === 'persistent' && (
            <View style={s.info}>
              <Text style={[s.infoText, largeText && s.infoTextLarge]}>
                TrueTake has {plan.length} staged reminder checks for this scheduled dose. Once you confirm, skip, or mark Unsure, the remaining staged reminders are cancelled.
              </Text>
            </View>
          )}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 48,
  },
  pill: {
    fontSize: 52,
    textAlign: 'center',
  },
  pillLargeText: {
    fontSize: 38,
  },
  mode: {
    textAlign: 'center',
    fontWeight: '900',
    letterSpacing: 1,
    color: '#8B4B00',
  },
  time: {
    fontSize: 34,
    fontWeight: '800',
    textAlign: 'center',
  },
  timeLargeText: {
    fontSize: 30,
  },
  actions: {
    gap: 2,
  },
  info: {
    backgroundColor: '#FFF4DF',
    padding: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  infoText: {
    fontSize: 16,
    lineHeight: 23,
    color: '#6B3C00',
  },
  infoTextLarge: {
    fontSize: 18,
    lineHeight: 26,
  },
});
