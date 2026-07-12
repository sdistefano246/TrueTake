# Developer Handoff Checklist

## Priority 1 — make the starter production-backed
- Apply Supabase migration.
- Add sign-up, sign-in, sign-out, password recovery/passwordless flow.
- Implement repository interfaces for medications, schedules, dose instances, and event sync.
- Build idempotent offline event queue keyed by `client_event_id`.
- Generate/replenish future dose instances server-side.

## Priority 2 — reminders
- Replace text HH:MM inputs with native time pickers.
- Implement selected weekdays.
- Cancel and replace notification IDs when schedules change.
- Replenish iOS future notifications and test platform pending-notification limits.
- Recalculate on device time-zone change.
- Keep medication labels hidden on lock screen by default.

## Priority 3 — caregiver
- Invite caregiver by email.
- Signed invitation token flow.
- Explicit accept/decline.
- Register Expo push tokens.
- Finish escalation function push batching, receipts, and invalid-token cleanup.
- Read-only caregiver dashboard.
- Revoke immediately.

## Priority 4 — commercial
- Implement store-managed subscriptions.
- Restore purchases.
- Gate paid features by verified entitlement.
- Account deletion.
- Privacy policy and store disclosures matched to actual SDKs and data flows.

## Hard safety rules
- Never say an unconfirmed dose was missed.
- Never tell a user to take another dose.
- Never calculate a dose.
- Never allow caregiver to mark a user's dose as taken in V1.
- Keep an append-only dose event history; corrections append events.
