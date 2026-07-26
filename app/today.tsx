import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Screen, Title, Body } from '@/components/UI';
import { useAppStore } from '@/store/AppStore';
import { greeting, timeLabel } from '@/lib/date';
import { intensityLabel } from '@/lib/persistentMode';
import { colors } from '@/theme';

export default function Today() {
  const router = useRouter();
  const { name, meds, schedules, doses, largeText, highContrast } = useAppStore();

  const activeDoses = doses.filter(d => {
    const schedule = schedules.find(s => s.id === d.scheduleId);
    const medication = schedule ? meds.find(m => m.id === schedule.medicationId) : undefined;
    return !!schedule?.active && !!medication && medication.active && !medication.archivedAt;
  });

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 40 }}>
        <Text style={[s.greet, highContrast && { color: '#fff' }]}>{greeting()}</Text>
        <Title>{name.toUpperCase()}'S DAY</Title>

        <Button title="+ ADD MEDICATION" onPress={() => router.push('/medications')} />
        <Button title="MANAGE MEDICATIONS" kind="secondary" onPress={() => router.push('/medications')} />

        {activeDoses.length === 0 && (
          <Card>
            <Title>No reminders scheduled</Title>
            <Body>Add a medication to create your daily reminder schedule.</Body>
            <Button title="+ ADD MEDICATION" onPress={() => router.push('/medications')} />
          </Card>
        )}

        {activeDoses.map(dose => {
          const schedule = schedules.find(x => x.id === dose.scheduleId)!;
          const medication = meds.find(x => x.id === schedule.medicationId)!;
          const open = ['upcoming', 'due', 'unconfirmed'].includes(dose.currentStatus);

          return (
            <Card key={dose.id} success={dose.currentStatus === 'taken'}>
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      s.time,
                      largeText && { fontSize: 29 },
                      highContrast && { color: '#fff' },
                    ]}
                  >
                    {timeLabel(schedule.localTime)}
                  </Text>
                  <Text
                    style={[
                      s.med,
                      largeText && { fontSize: 20 },
                      highContrast && { color: '#fff' },
                    ]}
                  >
                    {medication.label}
                  </Text>
                  <Text
                    style={[
                      s.mode,
                      schedule.reminderIntensity === 'persistent' && s.persistent,
                      highContrast && { color: '#fff' },
                    ]}
                  >
                    {intensityLabel(schedule.reminderIntensity)}
                  </Text>
                </View>
                <Text style={[s.status, highContrast && { color: '#fff' }]}>
                  {dose.currentStatus === 'taken'
                    ? '✓ TAKEN'
                    : dose.currentStatus === 'skipped'
                      ? '— SKIPPED'
                      : dose.currentStatus === 'unsure'
                        ? '? UNSURE'
                        : dose.currentStatus === 'unconfirmed'
                          ? '⚠ UNCONFIRMED'
                          : '⏳ ' + dose.currentStatus.toUpperCase()}
                </Text>
              </View>

              {open && (
                <Pressable
                  style={s.open}
                  onPress={() =>
                    router.push({ pathname: '/reminder/[id]', params: { id: dose.id } })
                  }
                >
                  <Text style={s.openText}>
                    {dose.currentStatus === 'unconfirmed'
                      ? 'CONFIRM THIS REMINDER'
                      : 'OPEN DOSE REMINDER'}
                  </Text>
                </Pressable>
              )}
            </Card>
          );
        })}

        <Button title="HISTORY" kind="secondary" onPress={() => router.push('/history')} />
        <Button title="SETTINGS" kind="secondary" onPress={() => router.push('/settings')} />
        <Body center>
          An unconfirmed reminder does not mean a dose was missed. TrueTake cannot verify ingestion.
        </Body>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  greet: { fontWeight: '800', letterSpacing: 1, color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  time: { fontSize: 25, fontWeight: '800', color: colors.text },
  med: { fontSize: 18, color: colors.muted, marginTop: 5 },
  mode: { fontSize: 12, fontWeight: '900', letterSpacing: 0.8, color: colors.muted, marginTop: 8 },
  persistent: { color: '#8B4B00' },
  status: { fontWeight: '800', color: colors.text, textAlign: 'right' },
  open: {
    minHeight: 62,
    borderWidth: 2,
    borderColor: colors.navy,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    padding: 10,
  },
  openText: { fontWeight: '800', color: colors.navy, textAlign: 'center' },
});
