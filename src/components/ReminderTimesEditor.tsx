import { useState } from 'react';
import { Alert, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Body, Button, Card, Title } from '@/components/UI';
import { colors } from '@/theme';

type Props = {
  times: string[];
  onChange: (times: string[]) => void;
  title?: string;
};

function from24Hour(value: string) {
  const [hour, minute] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hour || 0, minute || 0, 0, 0);
  return date;
}

function to24Hour(value: Date) {
  return `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
}

function format12Hour(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(from24Hour(value));
}

export function ReminderTimesEditor({
  times,
  onChange,
  title = 'Reminder times',
}: Props) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [pickerValue, setPickerValue] = useState(from24Hour('08:00'));

  const openNew = () => {
    Keyboard.dismiss();
    setPickerValue(from24Hour('08:00'));
    setEditingIndex(-1);
  };

  const openEdit = (index: number) => {
    Keyboard.dismiss();
    setPickerValue(from24Hour(times[index]));
    setEditingIndex(index);
  };

  const applyTime = () => {
    const next = to24Hour(pickerValue);
    const duplicate = times.some(
      (time, index) => time === next && index !== editingIndex,
    );

    if (duplicate) {
      Alert.alert('Time already added', `${format12Hour(next)} is already in this schedule.`);
      return;
    }

    if (editingIndex === -1) {
      onChange([...times, next].sort());
    } else if (editingIndex !== null) {
      onChange(
        times
          .map((time, index) => (index === editingIndex ? next : time))
          .sort(),
      );
    }

    setEditingIndex(null);
  };

  const removeTime = (index: number) => {
    if (times.length === 1) {
      Alert.alert('One reminder time is required');
      return;
    }
    onChange(times.filter((_, itemIndex) => itemIndex !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  return (
    <Card>
      <Title>{title}</Title>
      <Body>Tap a time to edit it, or add another reminder.</Body>

      {times.map((time, index) => (
        <View key={`${time}-${index}`} style={s.timeRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit reminder time ${format12Hour(time)}`}
            onPress={() => openEdit(index)}
            style={s.timeButton}
          >
            <Text style={s.timeText}>{format12Hour(time)}</Text>
            <Text style={s.editText}>EDIT</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove reminder time ${format12Hour(time)}`}
            onPress={() => removeTime(index)}
            style={s.removeButton}
          >
            <Text style={s.removeText}>REMOVE</Text>
          </Pressable>
        </View>
      ))}

      <Button title="+ ADD ANOTHER TIME" kind="secondary" onPress={openNew} />

      {editingIndex !== null && (
        <View style={s.pickerArea}>
          <Text style={s.pickerHeading}>
            {editingIndex === -1 ? 'Add reminder time' : 'Edit reminder time'}
          </Text>

          <DateTimePicker
            value={pickerValue}
            mode="time"
            display="spinner"
            minuteInterval={5}
            is24Hour={false}
            locale="en-US"
            onChange={(_, selected) => {
              if (selected) setPickerValue(selected);
            }}
            style={s.picker}
          />

          <Text style={s.preview}>
            Selected: {new Intl.DateTimeFormat('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            }).format(pickerValue)}
          </Text>

          <Button title="USE THIS TIME" onPress={applyTime} />
          <Button
            title="CANCEL TIME CHANGE"
            kind="secondary"
            onPress={() => setEditingIndex(null)}
          />
        </View>
      )}
    </Card>
  );
}

const s = StyleSheet.create({
  timeRow: { gap: 4, marginTop: 8 },
  timeButton: {
    minHeight: 70,
    borderWidth: 2,
    borderColor: colors.navy,
    borderRadius: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeText: { fontSize: 25, fontWeight: '900', color: colors.text },
  editText: { color: colors.navy, fontWeight: '900' },
  removeButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { color: '#9A2B1F', fontWeight: '900' },
  pickerArea: {
    marginTop: 12,
    borderTopWidth: 2,
    borderTopColor: colors.line,
    paddingTop: 14,
    gap: 8,
  },
  pickerHeading: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.text,
    textAlign: 'center',
  },
  picker: {
    height: 190,
    alignSelf: 'stretch',
  },
  preview: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    color: colors.navy,
  },
});
