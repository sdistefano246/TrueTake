# TrueTake Production Source Starter

TrueTake is a React Native + Expo + TypeScript production starter based on the TrueTake developer specification.

## What is implemented
- Expo Router native app structure
- Elderly-first responsive UI
- Local demo data persistence
- Add one medication with three reminder times
- Android notification channel and local scheduled notifications
- Today dashboard
- Taken, Snooze, Unsure, and Skipped event flows
- Duplicate-confirmation guard
- History screen
- Large-text and high-contrast settings
- Safety/help screen
- Caregiver and subscription product screens as explicit backend/billing integration boundaries
- Supabase production schema and Row Level Security migration
- Caregiver escalation Edge Function skeleton
- EAS Build / Submit configuration

## Important: what remains before public sale
This is a production source-code starter, not a completed store binary. These integrations still require real vendor accounts and secrets:
1. Create Expo/EAS project and replace `REPLACE_WITH_EAS_PROJECT_ID`.
2. Create Supabase project, apply `supabase/migrations/001_initial.sql`, and configure `.env`.
3. Replace local AppStore persistence with Supabase repository methods and offline sync queue.
4. Implement full authentication UI and protected route logic.
5. Implement native time pickers and recurring weekday scheduling.
6. Implement push-token registration and complete Expo Push API delivery/receipt handling in the escalation function.
7. Implement caregiver email invitation/acceptance flow.
8. Integrate Apple/Google subscriptions or an approved subscription service.
9. Add account deletion and data export flows.
10. Complete device, accessibility, RLS, DST, and beta testing before app-store submission.

## Run locally
```bash
cp .env.example .env
npm install
npx expo start
```
For local notification and UI review, leave `EXPO_PUBLIC_DEMO_MODE=true`.

## Development build
Push notifications require a development build rather than Expo Go. After configuring the Expo project:
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios --profile development
eas build --platform android --profile development
```

## Production builds
```bash
eas build --platform ios --profile production
eas build --platform android --profile production
```

## Submit
```bash
eas submit --platform ios --profile production
eas submit --platform android --profile production
```

## Safety positioning
TrueTake provides reminders and recordkeeping only. It does not diagnose, treat, or provide medication or dosing advice. TrueTake cannot verify that medication was taken. Never infer a missed dose from an unconfirmed reminder.
