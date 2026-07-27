import type { ReminderIntensity, SpeechLanguage } from '@/types';

export const SPEECH_LANGUAGE_COPY: Record<SpeechLanguage, { title: string; locale: string }> = {
  en: { title: 'English', locale: 'en-US' },
  ar: { title: 'Arabic — العربية', locale: 'ar-SA' },
};

function reminderPhrase(language: SpeechLanguage, medicationLabel: string, intensity: ReminderIntensity): string {
  const checking = intensity === 'persistent';
  if (language === 'ar') {
    return checking
      ? `هل تحققت من دوائك: ${medicationLabel}؟`
      : `حان وقت تناول دوائك: ${medicationLabel}.`;
  }
  return checking
    ? `Did you check your medicine, ${medicationLabel}?`
    : `It's time for your medicine, ${medicationLabel}.`;
}

// expo-speech's native module isn't present in vanilla Expo Go (this project targets
// expo-dev-client for full native access) or on web. Load it lazily and fail silently
// rather than crashing every screen that imports this file.
function loadSpeechModule(): typeof import('expo-speech') | null {
  try {
    return require('expo-speech');
  } catch {
    return null;
  }
}

export function speakReminder(language: SpeechLanguage, medicationLabel: string, intensity: ReminderIntensity) {
  const Speech = loadSpeechModule();
  if (!Speech) return;
  Speech.stop();
  Speech.speak(reminderPhrase(language, medicationLabel, intensity), {
    language: SPEECH_LANGUAGE_COPY[language].locale,
  });
}

export function stopSpeaking() {
  loadSpeechModule()?.stop();
}
