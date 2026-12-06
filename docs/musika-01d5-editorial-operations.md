# MUSIKA 01D.5 — batch expansion and editorial operations

Catalogue version 1.1.0 contains 42 candidate resources: 28 MusicXML scores/excerpts (including 15 newly copied CC0 arrangements) and 14 MIDI performances (13 new). Sources, exact mirror Git blob IDs and original source URLs are pinned. The new Groove files were taken from the MEI-GMD research mirror; original dataset paths and selected metadata rows are retained. The official archive checksum was not independently compared. Two additional MIDI files with zero-duration notes were rejected, not silently altered. The 231 new MIDI measures are source time spans rounded up, not a count of successful rhythm projections.

## Operation

- `npm run musika:editorial -- status`: read-only counts of pending reviews, candidates ready to release, formats and collections.
- `npm run musika:editorial -- intake batch.json`: append candidate entries after adding source files. Input contains `catalogVersion` (increased version) and `resources` (complete candidate records). Exact ID uniqueness, immutable source/asset hashes, and pending approvals required.
- `npm run musika:editorial -- review decisions.json`: record explicit reviewer decisions, not automated blanket clearance. Example shape: `{"resources":[{"id":"...","revision":1,"assetBlob":"...","review":{"technical":{"status":"passed","reviewer":"actual reviewer","date":"YYYY-MM-DD","evidence":"actual review evidence"}}}]}`. For rights pass, add `rights: {commercialUse:true, redistribution:true, adaptations:true, territory:"ES/EU"}` to the decision. Source declarations and automatic checks do not replace the required decision.
- `npm run musika:editorial -- release release.json`: explicit IDs, revisions and assetBlob values plus increased catalogueVersion. Rejects any stale identity or missing signed-off category. All-or-nothing in a single registry change, then use PR/review, npm test, lint, build.
- `npm run musika:editorial -- withdraw withdrawal.json`: version bump and resource identity, reason, reviewer, date. Removed from subsequent generated indices; previous deployed URLs may remain cached until deployment/cache expiry. No revision overwrite.

The Chromium job now runs on Ubuntu 24.04, downloads the index separately, verifies each asset and computes real adapter compatibility, including a rhythm mapping report. It stores results as a CI artifact for editorial review. No automatic acoustic clearance or pedagogical mastery awarded. Style/format filtering helps navigate the expanding shared catalogue. The shared storage remains versioned static hosting; neither Supabase nor an object bucket was changed.

## Release state

Initial 14 assets previously passed the actual browser parsing test in GitHub Actions run 47689344281. The expanded batch needs a fresh browser report and actual audition, rights and pedagogy review. No candidates in the normal production manifest. No production deployment or merge into the independently advanced main branch.
