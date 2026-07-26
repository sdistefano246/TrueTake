import { useMemo, useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Body, Button, Card, Input, Screen, Title } from '@/components/UI';
import { ReminderTimesEditor } from '@/components/ReminderTimesEditor';
import { useAppStore } from '@/store/AppStore';
import { REMINDER_INTENSITY_COPY, intensityLabel } from '@/lib/persistentMode';
import type { Medication, ReminderIntensity, Schedule } from '@/types';
import { colors } from '@/theme';

const intensities: ReminderIntensity[] = ['gentle', 'supportive', 'persistent'];

function format12Hour(value: string) {
  const [hour, minute] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hour || 0, minute || 0, 0, 0);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export default function Medications() {
  const router = useRouter();
  const {
    meds,
    schedules,
    addMedication,
    updateMedication,
    setMedicationActive,
    archiveMedication,
    reminderIntensity,
  } = useAppStore();

  const visibleMeds = meds.filter(med => !med.archivedAt);
  const [editing, setEditing] = useState<Medication | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <Screen>
      <ScrollView contentContainerStyle={s.content}>
        <Title>Medications</Title>
        <Body>Add a routine, change its times, pause reminders, or archive it.</Body>

        <Button
          title="+ ADD MEDICATION"
          onPress={() => {
            setEditing(null);
            setAdding(true);
          }}
        />

        {visibleMeds.length === 0 ? (
          <Card>
            <Title>No medications yet</Title>
            <Body>Add your first medication or private routine label.</Body>
            <Button title="+ ADD MEDICATION" onPress={() => setAdding(true)} />
          </Card>
        ) : (
          visibleMeds.map(medication => {
            const related = schedules
              .filter(schedule => schedule.medicationId === medication.id)
              .sort((a, b) => a.localTime.localeCompare(b.localTime));

            return (
              <Card key={medication.id}>
                <View style={s.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.medName}>{medication.label}</Text>
                    <Text style={s.status}>
                      {medication.active ? 'ACTIVE' : 'PAUSED'}
                    </Text>
                  </View>

                  <Text style={s.mode}>
                    {related[0]
                      ? intensityLabel(related[0].reminderIntensity)
                      : 'No active schedule'}
                  </Text>
                </View>

                <Text style={s.times}>
                  {related.length
                    ? related
                        .map(schedule => format12Hour(schedule.localTime))
                        .join(' • ')
                    : 'No reminder times'}
                </Text>

                <Button
                  title="EDIT MEDICATION"
                  kind="secondary"
                  onPress={() => setEditing(medication)}
                />

                <Button
                  title={medication.active ? 'PAUSE REMINDERS' : 'RESUME REMINDERS'}
                  kind="secondary"
                  onPress={() =>
                    Alert.alert(
                      medication.active ? 'Pause reminders?' : 'Resume reminders?',
                      medication.active
                        ? `TrueTake will stop future reminders for ${medication.label}.`
                        : `TrueTake will schedule reminders again for ${medication.label}.`,
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: medication.active ? 'Pause' : 'Resume',
                          onPress: () =>
                            setMedicationActive(medication.id, !medication.active),
                        },
                      ],
                    )
                  }
                />

                <Button
                  title="ARCHIVE MEDICATION"
                  kind="warning"
                  onPress={() =>
                    Alert.alert(
                      'Archive medication?',
                      'Future reminders will stop. Existing history will remain.',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Archive',
                          style: 'destructive',
                          onPress: () => archiveMedication(medication.id),
                        },
                      ],
                    )
                  }
                />
              </Card>
            );
          })
        )}

        <Button
          title="BACK TO TODAY"
          kind="secondary"
          onPress={() => router.replace('/today')}
        />
      </ScrollView>

      <MedicationEditor
        key={editing?.id ?? (adding ? 'new' : 'closed')}
        visible={adding || !!editing}
        medication={editing}
        defaultIntensity={reminderIntensity}
        schedules={
          editing
            ? schedules.filter(schedule => schedule.medicationId === editing.id)
            : []
        }
        onClose={() => {
          setAdding(false);
          setEditing(null);
        }}
        onSave={async (label, times, intensity) => {
          if (editing) {
            await updateMedication(editing.id, { label, times, intensity });
          } else {
            await addMedication(label, times, intensity);
          }

          setAdding(false);
          setEditing(null);
        }}
      />
    </Screen>
  );
}

function MedicationEditor({
  visible,
  medication,
  defaultIntensity,
  schedules,
  onClose,
  onSave,
}: {
  visible: boolean;
  medication: Medication | null;
  defaultIntensity: ReminderIntensity;
  schedules: Schedule[];
  onClose: () => void;
  onSave: (
    label: string,
    times: string[],
    intensity: ReminderIntensity,
  ) => Promise<void>;
}) {
  const initialTimes = useMemo(
    () =>
      schedules.length
        ? schedules.map(schedule => schedule.localTime)
        : ['08:00'],
    [schedules],
  );

  const [label, setLabel] = useState(medication?.label ?? '');
  const [times, setTimes] = useState<string[]>(initialTimes);
  const [intensity, setIntensity] = useState<ReminderIntensity>(
    schedules[0]?.reminderIntensity ?? defaultIntensity,
  );
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!label.trim()) {
      Alert.alert('Medicine name required');
      return;
    }

    if (!times.length) {
      Alert.alert('Add at least one reminder time');
      return;
    }

    setSaving(true);
    try {
      await onSave(label.trim(), [...times].sort(), intensity);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <Screen>
        <KeyboardAvoidingView
          style={s.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={12}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            onScrollBeginDrag={Keyboard.dismiss}
            contentContainerStyle={s.content}
          >
          <Title>{medication ? 'Edit medication' : 'Add medication'}</Title>
          <Body>
            Use the medication name or a private label such as Morning medicine.
          </Body>

          <Card>
            <Body>Medication name or private label</Body>
            <Input
              value={label}
              onChangeText={setLabel}
              placeholder="Morning medicine"
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />
          </Card>

          <ReminderTimesEditor times={times} onChange={setTimes} />

          <Card>
            <Title>Reminder intensity</Title>

            {intensities.map(choice => {
              const copy = REMINDER_INTENSITY_COPY[choice];
              const selected = choice === intensity;

              return (
                <Pressable
                  key={choice}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => {
                    Keyboard.dismiss();
                    setIntensity(choice);
                  }}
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

          <Button
            title={
              saving
                ? 'SAVING…'
                : medication
                  ? 'SAVE CHANGES'
                  : 'ADD MEDICATION'
            }
            disabled={saving}
            onPress={save}
          />
          <Button
            title="CANCEL"
            kind="secondary"
            onPress={() => {
              Keyboard.dismiss();
              onClose();
            }}
          />
          </ScrollView>
        </KeyboardAvoidingView>
      </Screen>
    </Modal>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: 14, paddingBottom: 160 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  medName: { fontSize: 23, fontWeight: '900', color: colors.text },
  status: {
    marginTop: 5,
    fontWeight: '900',
    color: colors.muted,
    letterSpacing: 0.8,
  },
  mode: {
    maxWidth: 145,
    textAlign: 'right',
    fontWeight: '800',
    color: colors.navy,
  },
  times: { fontSize: 18, lineHeight: 27, color: colors.text },
  choice: {
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
    gap: 4,
    marginTop: 8,
  },
  selected: { borderColor: colors.navy, backgroundColor: '#EAF1F5' },
  choiceTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  choiceBody: { fontSize: 15, lineHeight: 22, color: colors.muted },
});
