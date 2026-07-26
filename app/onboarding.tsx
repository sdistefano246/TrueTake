import { useState } from 'react';
import { Alert, Keyboard, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Body, Button, Card, Input, Screen, Title } from '@/components/UI';
import { ReminderTimesEditor } from '@/components/ReminderTimesEditor';
import { useAppStore } from '@/store/AppStore';
import { configureNotifications } from '@/lib/notifications';
import type { ReminderIntensity } from '@/types';
import { colors } from '@/theme';

const choices: Array<{ value: ReminderIntensity; title: string; description: string }> = [
  { value: 'gentle', title: 'I usually remember', description: 'One reminder at the scheduled time.' },
  { value: 'supportive', title: 'I sometimes forget', description: 'Reminder at the scheduled time, then follow-ups at 15 and 30 minutes until confirmed.' },
  { value: 'persistent', title: 'I often dismiss reminders and forget', description: 'Persistent Mode follows up three times, then can alert a caregiver.' },
];

export default function Onboarding() {
  const router = useRouter();
  const { name, setName, addMedication, reminderIntensity, setReminderIntensity } = useAppStore();
  const [label, setLabel] = useState('');
  const [times, setTimes] = useState(['08:00', '14:00', '20:00']);
  const [saving, setSaving] = useState(false);

  async function save() {
    Keyboard.dismiss();
    if (!name.trim() || !label.trim()) {
      return Alert.alert('Please complete setup', 'Enter your name and a medicine label.');
    }
    if (!times.length) return Alert.alert('Add at least one reminder time');

    setSaving(true);
    try {
      const permission = await configureNotifications();
      if (!permission.granted) {
        Alert.alert('Notifications are off', 'Your schedule will be saved, but reminders require notifications to be enabled.');
      }
      await addMedication(label.trim(), [...times].sort(), reminderIntensity);
      router.replace('/today');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" contentContainerStyle={s.content}>
        <Title>Let's set up your day</Title>
        <Body>Set your medicine, reminder times, and reminder style.</Body>

        <Card>
          <Body>What should we call you?</Body>
          <Input value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" returnKeyType="done" onSubmitEditing={Keyboard.dismiss} />
          <Body>Medicine name or private label</Body>
          <Input value={label} onChangeText={setLabel} placeholder="Morning medicine" returnKeyType="done" onSubmitEditing={Keyboard.dismiss} />
        </Card>

        <ReminderTimesEditor times={times} onChange={setTimes} />

        <Card>
          <Title>Reminder style</Title>
          <View style={s.choiceList}>
            {choices.map(choice => {
              const selected = choice.value === reminderIntensity;
              return (
                <Pressable key={choice.value} accessibilityRole="radio" accessibilityState={{ checked: selected }}
                  onPress={() => { Keyboard.dismiss(); setReminderIntensity(choice.value); }}
                  style={[s.choice, selected && s.selected]}>
                  <Text style={[s.choiceTitle, selected && s.selectedText]}>{selected ? '✓ ' : ''}{choice.title}</Text>
                  <Text style={[s.choiceBody, selected && s.selectedText]}>{choice.description}</Text>
                </Pressable>
              );
            })}
          </View>
          <Button title={saving ? 'SAVING…' : 'SAVE MY SCHEDULE'} disabled={saving} onPress={save} />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  content: { gap: 12, paddingBottom: 90 },
  choiceList: { gap: 8 },
  choice: { borderWidth: 2, borderColor: colors.line, borderRadius: 14, padding: 12, gap: 3 },
  selected: { borderColor: colors.navy, backgroundColor: '#EAF1F5' },
  choiceTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  choiceBody: { fontSize: 14, lineHeight: 19, color: colors.muted },
  selectedText: { color: colors.navy },
});
