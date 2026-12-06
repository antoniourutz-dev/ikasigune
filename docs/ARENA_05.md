# ARENA-05 — Bira local language games

Arena includes eight native Bira games, reusing existing React components, content and generators. The new arena catalog only lists game metadata; there is no duplicated vocabulary or new database. The native individual game paths remain unchanged in their content scopes.

| Game | Local mode | Participants | Level ceiling |
|---|---|---|---|
| Kaia-zubia | Accuracy race, time breaks ties, native 3 lives | 2 | A1–B1 |
| Azoka-bikoteak | Shared 12-card board, 1 point per pair; rotate after every attempt | 2–4 | A1–C1 |
| Tximista | Same seeded 60-second sprint; native score | 2 | A1–C1 |
| Baso-zopa | Shared six-word board, 1 point per found word; rotate after each valid straight-line selection | 2–4 | A1–C1 |
| Hitz-ehiza | Same native six vocabulary rounds; correct answers | 2 | A1–C1 |
| Esaldi-eraikitzailea | Shared five token puzzles, rotate after each | 2–4 | A1–B1 |
| Erreka-aditzak | Shared native river and lives; relay after each verb | 2–4 | A1–B1 |
| Bertso-errima | Same rhyme exercises; correct answers | 2 | B1–C1 |

The selected level is a common maximum. The selected level is prioritized, then lower-level review fills shortages; higher-level fallback is prohibited in Arena, including distractors. B1 rhyme has one available item; B2 word search reuses the native B1 theme. Bridge A1 has five native declension challenges; no new material is invented. Existing sentence ordering accepts the authored token sequence, not arbitrary alternatives; a future editorial update can add validated alternative orders. The native Hitz-ehiza is vocabulary multiple choice, not a new real-time arcade game.

The production content currently available to these eight native games is versioned in vocabulary.ts, grammarAndReadings.ts and c1AndWorldsContent.ts. The separate HitzBira generated grammar catalog is pilot_unreviewed and explicitly opt-in. Arena does not activate that pilot, record pilot review attempts or claim a live Supabase editorial connection. A later source integration should replace the central native data access once approved, not create an Arena-specific bank.

A temporary progress object and explicit completion callback are used only inside the social game. No personal XP, chapter stars, records, review history, account/avatar writes, persistence, online rooms or Supabase schema changes. The common HUD shows active player and avatar; cooperation is on a shared device, not simultaneous controllers. Seeded identical heats require not watching the rival's answers. Spanish/Basque/English support language is independent of the CEFR ceiling; vocabulary translation uses Spanish or English.

Verification: npm run test; npm run lint; npm run build. Browser smoke all eight, full-screen HUD, mobile touch, transitions, timer, profile isolation, and exit/restart. Confirm native solo behavior. CI validation is necessary but does not replace browser verification.
