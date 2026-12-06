# MUSIKA 01D.4 — Shared editorial catalogue

Source of truth: docs/musika/catalog/editorial-v1.json. Raw files and exact original provenance live under docs/musika/catalog/assets; original LilyPond files remain under docs/musika/pilot/sources.

The generator validates original Git blob IDs and produces a versioned JSON index and immutable SHA-256 file URLs. It requires a documented rights, technical and pedagogical decision (reviewer, date, evidence), explicit commercial use/redistribution/adaptation rights in ES/EU, and state=released before allowing ordinary production output. Candidate and withdrawn assets are excluded. DEV or explicit VITE_MUSIKA_CATALOG_PREVIEW=1 includes candidates for testing; this switch is not authentication. Legacy pilot URLs are preview-only. Personal import and the existing Media Manager are outside the central release gate.

The catalogue is shared static hosting, not a central database yet. Clients fetch the index, then the selected score only when an activity is requested. File size and hash are checked before parsing; no duplicate copies in per-profile IndexedDB. Browser HTTP cache reuses immutable file URLs. Large audio/sample banks require future object storage. Only MusicXML and MIDI are supported here.

Initial catalogue: 13 MusicXML scores/excerpts, 603 written pitched events (tied notes may normalize to fewer notes), plus one authentic Groove MIDI with 410 percussion notes and 16 projectable bars. Five Mutopia excerpts and eight OpenTiles CC0 arrangements. The eight OpenTiles source records declare upstream review by KunalGehlot, 2026-10-09. All 14 remain candidates pending internal rights, technical and pedagogical review. Six overlapping collection labels; Basque and instruments/sounds have no items in the initial common catalogue.

## Review and release
1. Add exact bytes, pinned source revision, original and asset Git blob IDs, provenance, localized titles and collection. Increment resource revision when bytes change and catalogue version when releasing. Preserve previous versions in Git.
2. Record actual three-category QA in the editorial registry. Rights include composition, edition and recording/sample rights separately, Spain/EU territory, commercial use, redistribution and adaptations. Never substitute an upstream review for internal QA.
3. Compare source, exercise adapters and actual audio; verify real devices and suitability for learners. Run npm test, npm run lint and npm run build. Do not mark QA passed automatically.
4. Only then change state to released. Default build excludes candidates and withdrawn assets; an earlier approved deployment supports rollback. No cloud credentials in frontend.
5. Next: authenticated editorial management and object-storage/CDN adapter for larger media.

No production deployment in this phase.
