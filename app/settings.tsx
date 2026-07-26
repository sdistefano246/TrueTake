import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Body, Button, Card, Screen, Title } from '@/components/UI';
import { useAppStore } from '@/store/AppStore';
import { REMINDER_INTENSITY_COPY } from '@/lib/persistentMode';
import type { ReminderIntensity } from '@/types';
import { colors } from '@/theme';

const choices: ReminderIntensity[] = ['gentle', 'supportive', 'persistent'];

export default function Settings() {
  const router = useRouter();
  const {
    largeText,
    setLargeText,
    highContrast,
    setHighContrast,
    reminderIntensity,
    setReminderIntensity,
    resetDemo,
  } = useAppStore();

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 40 }}>
        <Title>Settings</Title>

        <Card>
          <Button title="MANAGE MEDICATIONS" onPress={() => router.push('/medications')} />
          <Body>Add, edit, pause, resume, or archive medication schedules.</Body>
        </Card>

        <Card>
          <View style={s.row}>
            <Body>Large text</Body>
            <Switch value={largeText} onValueChange={setLargeText} />
          </View>
          <View style={s.row}>
            <Body>High contrast</Body>
            <Switch value={highContrast} onValueChange={setHighContrast} />
          </View>
        </Card>

        <Card>
          <Title>Reminder intensity</Title>
          <Body>New medication schedules use this setting.</Body>
          {choices.map(choice => {
            const copy = REMINDER_INTENSITY_COPY[choice];
            const selected = choice === reminderIntensity;
            return (
              <Pressable
                key={choice}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setReminderIntensity(choice)}
                style={[s.choice, selected && s.selected]}
              >
                <Text style={s.choiceTitle}>
                  {selected ? '✓ ' : ''}
                  {copy.title}
                </Text>
                <Text style={s.choiceBody}>{copy.description}</Text>
              </Pressable>
            );
          })}
        </Card>

        <Card>
          <Button title="CAREGIVER DASHBOARD" kind="secondary" onPress={() => router.push('/caregiver')} />
          <Button title="TRUETAKE PLUS" kind="secondary" onPress={() => router.push('/subscription')} />
          <Button title="HELP & SAFETY" kind="secondary" onPress={() => router.push('/help')} />
          <Button
            title="RESET LOCAL DEMO DATA"
            kind="warning"
            onPress={() =>
              Alert.alert('Reset demo?', 'This removes local TrueTake demo data.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Reset',
                  style: 'destructive',
                  onPress: async () => {
                    await resetDemo();
                    router.replace('/welcome');
                  },
                },
              ])
            }
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  choice: { borderWidth: 2, borderColor: colors.line, borderRadius: 14, padding: 14, gap: 4, marginTop: 8 },
  selected: { borderColor: colors.navy, backgroundColor: '#EAF1F5' },
  choiceTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  choiceBody: { fontSize: 15, lineHeight: 22, color: colors.muted },
});
