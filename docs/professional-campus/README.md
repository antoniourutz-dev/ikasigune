# Campus profesional + IkasiGune Social — fase 2 (preview)

## Escape Room
The social catalogue contains two games: the previous mixed challenge (cooperative or two teams) and a cooperative escape room for 2–4 people sharing a device. The escape room has 3 chambers, 4 questions per chamber, 12 distinct objectives, and all 3 guardians in every chamber. The questions reuse Ku's numeric diagnostics, Bira's source-grounded pilot forms and Doinu's textual bank; the final music clue uses the duration of existing rhythm blocks. It tests beat counting, not hearing or instrumental performance. The focus task in each chamber gives a seal (number, beat count, word/form). All 8 final doors are combinations of the two alternatives for each of the 3 seals. Every individual seal appears on four doors and only one door matches all three. No timer, no lockout, optional explanations, and retries. The group summary distinguishes first-try success and requested help. No pupil data, XP, tutor evidence, online chat, room servers or persistent social ranking.

## Professional campus — security boundary

This repository does not yet have a dedicated remote campus database. Existing content and opposition databases must not become stores for children's records. The family/teacher UI is a clearly marked simulation with fictional aliases and reports; it does not read or upload local records, grant access or offer a role switch as authentication. The local pupil selector remains a convenience feature, not a protected account.

The candidate SQL in this directory is intentionally not an installed migration. It defines a dedicated API schema with:
- Pseudonymous pupil records; explicit revocable learner/family/teacher links provisioned only by a trusted server/operator after verification. No client mutation of links or pupil identity, no self-claimed role or public catalogue of children.
- RLS and minimum table grants. Only linked permanent authenticated accounts see active pupils and their reports. Only the linked learner may append a report; adults read, not alter. Revoked or inactive pupils fail closed on new requests. The schema must be explicitly exposed only on the dedicated staging project after review.
- Reports separated per pupil and subject with integer aggregate fields, no raw answers, recordings, email, detailed goals, XP or free notes. Immutable revision streams: stale/gapped revisions fail; concurrent writers cannot both commit the same revision. Server timestamps and bounds. These summaries are client-reported pilot evidence, not certified academic marks.
- SQL policy tests on disposable PostgreSQL 17 in CI; the bootstrap emulates JWT claims and is never part of a live deployment. It tests RLS/ACL behavior, not JWT signature verification, email confirmation, session revocation or a deployed Supabase API.

The TypeScript projection uses actual tutor evidence without pooling incompatible units; the report synchronization contract compares the last known revision and returns conflict rather than silently replacing another device's changes. The transport requires an externally supplied Auth access token and a publishable key, with explicit schema headers and column selection; it contains no credentials, no token storage, no app-level activation and no automatic network traffic. Unit tests use fake endpoints only. No user-facing authentication, remote writes or full study-state synchronization are activated. Reports are not equivalent to synchronizing all guardian traces and Kimu schedules.

## Activation gate
1. Create/select a dedicated **staging** campus project with confirmed owner, region and budget. Keep Lexikoa and Oposik untouched.
2. Review child-data minimization, adult identity/link verification, school membership provisioning, deletion/retention, privacy notices, processor arrangements, authentication and authorization threat model. Configure a maintained Auth SDK and invite-only flows; verify signed sessions server-side for privileged provisioning, short expirations and revocation. No learner email collection by default without a justified policy. Never expose a secret or service-role key.
3. Generate an actual migration using the Supabase CLI after reviewing and testing the candidate schema. Configure Data API exposure and grants; verify with real Auth users, anonymous sessions, wrong links, revoked sessions and school/tenant isolation. Audit RLS, transport and session lifecycle.
4. Bind the real adult panels to the authorized records and enable explicit user-controlled report sync in staging. Handle unlinked/empty/offline/error/stale states and avoid publishing stale or unauthorized data. Add controlled enrollment and unlinking, then groups and assignments; server permissions must be tested before activation.
5. Introduce full learning-event synchronization and reconciliation separately, with idempotent event IDs, conflict recovery, retention and deletion. Never automatically upload the existing shared-device backup or raw media.
6. Test mobile/tablet/browser flows, accessibility, learning efficacy and use with synthetic records; production activation requires independent review and consent/appropriate authorization.

## Verification
- Unit/regression tests: room/door uniqueness, help/retry, local-only state, reports and revision conflicts, adapter header/identity validation.
- PostgreSQL contract tests (scratch database only): learner/family/teacher isolation, unauthorized reads/writes, revocations, no client role changes, append-only stream, invalid counter and stale revisions.
- Preview stays on the feature branch. Live Auth and database integration, UI inspection and educational review remain pending.
