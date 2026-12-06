# ARENA-02 — Local arcade pilot

- Arena replaces the campus social launcher; the two existing guardian challenges remain available as multidisciplinary games.
- The playable arcade catalog initially contains the existing Contrarreloj and Rayo de Tablas modes of ArcadeView. Each supports local two-player duels and four-player team heats (2 vs 2).
- The match owns temporary aliases and avatar IDs from the existing 16-character sprite sheet. No account is created, modified or impersonated. Avatar selection does not modify the student's saved avatar.
- The original game is launched directly in a social mode: no learner progress object or individual completion callback is passed. The original solo behavior remains the default. Arena receives score, correct, total and best combo only. No XP, individual record, tutor, review or competency changes.
- All participants get the same generator, seed, stage and 60-second time limit. The seeded sequence is deterministic by round; same-device observers could learn answers, so the interface instructs other players not to watch. This is a local friendly competition, not a secure ranked examination.
- The time limit is measured using a monotonic clock. Repeated/stale completion events are rejected by the session engine. A tie is shown as a tie. Four-player team seats alternate; points are summed.
- Only Contrarreloj needs a math stage; Rayo de Tablas has a fixed scope. No music or Euskera setting is shown in either arcade mode. The game content is in Spanish, matching the original.
- Legacy guardian games retain their existing settings, since they are explicitly multidisciplinary. Unsupported arcade modes and worlds are not advertised as playable yet.
- No persistence, online rooms, profile linking, cooperative arcade mechanics or automatic age balancing in this release. Future adapters should implement the same separation of social scores and personal evidence.

## Verification
- npm run test (includes arenaEngine.test.ts)
- npm run lint
- npm run build
- Browser smoke: home > Arena > Mathematics > Rayo de Tablas > two aliases/avatars > play each 60s heat > verify both scores and winner/tie; repeat with Contrarreloj and teams; verify individual profile before/after, legacy games, mobile layout and timer.
