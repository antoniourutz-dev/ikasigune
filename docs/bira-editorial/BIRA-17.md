# BIRA-17 — Supabase editorial catalog v1

The complete curated Bira BIRA-01–16 snapshot was exported from commit `38bfafec47f07e417a3afed863e0cf63686ed02f`, run 47688801919, and inserted atomically into Lexikoa. 217 private rows: 11 missions, 42 grammar cards, 100 practice, 44 checks, 14 story chapters, 3 enrichment topics, 1 supplemental reading, 2 metadata rows. Mission payloads contain the full vocabulary, dialogue, reading and review steps. The separate Hitzbira legacy compatibility assets and unrelated Lexikoa tables are not part of this snapshot. 216 public-runtime rows after excluding editorial metadata.

## Editorial and security contract

- `bira_editorial.catalog_revisions` and `catalog_items`: immutable payload snapshots, state candidate/approved/retired, RLS, no anon/authenticated/service-role schema access.
- `item_reviews`: pending/approved/blocked with source, rights, linguistic, age, technical and public-safety flags; reviewer and review date required for approval.
- `release_history`: publication history. `public.bira_catalog_release`: one stable approved release; read-only public content, RLS, no public writes. `bira_editorial.publish_catalog(revision,publisher)` is an invoker-only administrative function. It rejects unapproved revisions and incomplete item reviews. It excludes private editorial metadata. No student data or secrets are exported.
- Live checks after migration: 217 pending reviews, zero published releases, no public private-schema access or write/publish grants, RLS active. The first publication remains intentionally blocked.
- Migrations applied through Supabase: bira_editorial_private_catalog_v1, bira_editorial_review_release_v1, bira_editorial_immutable_import_v1.

## Runtime (opt-in)

Set VITE_BIRA_CATALOG_MODE=remote, VITE_BIRA_SUPABASE_URL and the **publishable** key only after a compatible stable release is approved. The subject loader fetches before mounting Bira, validates the complete catalog and caches it in the active profile before installing. The embedded original remains a development fallback when mode is embedded, and a compatibility baseline. In remote mode a validated cache is allowed offline, but no cache/no approved release blocks Bira rather than opening a smaller local catalog that could discard progress. No background fetch or hot-swap. No privileged credential in the browser. Actual deployment and first remote release remain pending.

v1 accepts only additive grammar cards and optional reinforcement exercises on existing topics/mechanics. Existing IDs, payloads, ordering and exercise versions must remain exactly unchanged; it does not yet support replacing or removing existing questions, changing assessment requirements, new curricular units or new mechanics without a coordinated schema/progress migration. An older cached release cannot provide newly added content; a cross-device backup using unseen new items needs its matching/latest catalog before restoring. Before mounting the Bira progress store, remote mode blocks a load whose saved lab IDs are missing from the release. No learner-level certification.

## Repeatable intake

1. Obtain the latest approved runtime snapshot as JSON (the payload from stable release) through the read-only API, or export the bundled baseline locally before initial release: `node --import tsx scripts/bira-catalog-export.ts runtime-json 38bfafec47f07e417a3afed863e0cf63686ed02f > base-release.json`. This is a local content snapshot, not evidence of publication. CI emits counts only. Inspect source rights and extract patterns from Drive, Hitzbira or Sustrai; never publish adult source materials or private links verbatim.
2. Write private intake JSON: an array of objects with kind ("grammar" or "lab_practice"), payload (existing typed GrammarCard or BankExercise shape), and source {type:"drive"|"hitzbira"|"sustrai"|"original", locator:"private source reference", rights:"documented rights/permission statement"}; source locators stay in private item review notes. Use a public-safe source code in the exercise bank metadata, not the private locator.
3. Run `node --import tsx scripts/bira-catalog-candidate.ts base-release.json intake.json > candidate.sql`. This validates structure and compatibility, assigns stable content-derived revision, emits transactional SQL, verifies exact rows and creates pending item reviews. Exact unchanged previously published items can inherit prior approvals; additions cannot. Apply as authorized editor in Supabase; inspect generated SQL first. Do not commit the private files.
4. Review the new items independently. Only after all gates pass, explicitly mark revision approved and call the administrative publisher. Do not do so on the BIRA-17 candidate yet.
5. The next Bira load consumes the compatible published release, without a frontend deployment. New exercise mechanics or destructive changes require code and progress migration.

The current implementation is a controlled intake procedure, not automatic ingestion or review of every Drive/Hitzbira/Sustrai document.
