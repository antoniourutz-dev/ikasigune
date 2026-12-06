# MUSIKA 01D.3 — Repertoire intake and local activity adapters

## Current candidate
- One normalized representation for Standard MIDI 0/1 (PPQ) and uncompressed score-partwise MusicXML. Original files are retained in a per-profile IndexedDB payload store. SHA-256 deduplication and separate lightweight catalogue index; 100 files/20 MiB per batch, 2 MiB per source, 500 local resources, 12,000 notes per piece, 32 tracks, 2,048 quarter beats. No new dependencies.
- MusicXML supports written-order pitches, explicit staves, rests, chords, backup/forward, duration divisions and contiguous sound ties. Grace/cue notes and performance marks are omitted with warnings; repeats not expanded. Unsupported score-timewise, compressed MXL, transposition, unsupported meters, unpitched XML and unresolved ties fail rather than guess. MIDI retains ticks, durations, velocity and meter/tempo events. Not an original audio recording.
- Heuristic difficulty 1–3 based on pitch span, density, shortest pitched duration, accidentals, concurrent notes and tempo/meter changes. Not a certified curricular level.
- Local review requires source, creator, license/permission and explicit confirmation. No central editorial clearance, account role enforcement or commercial publication. Do not equate the local status with the production rights gate in musicSourceRegistry.ts. Legacy Media Manager is not migrated by this block.
- From the Repertoire tab: import five staged MusicXML examples, import the real Groove MIDI example, or select a local batch. Review individual entries. Open eligible material in Interactive Piano, Note Reading or Rhythm Lab.
- Piano: fixed 2/4, 3/4, 4/4 and tempo; at most 8 complete measures; one/two identified piano hands, limited span, monophonic per hand. Keyboard expands to notes in the fragment. No invented fingering. Staff is pitch preview, not full score notation. Imported practice does not award XP or Doinu mastery.
- Reading: actual unique pitches from a selected eligible track; additional accidental choices; no curricular XP or evidence.
- Rhythm: quantized 16-step 4/4 adaptations for supported GM voices; exact source ticks and velocity remain in the original/normalized data. Report omitted/merged/shifted/approximated hits. The current drum grid does not faithfully reproduce all kits or dynamics.

## Groove example
Exact original MIDI blob c0d24fd997618fee415f7fc8eb9844fe9c84138c, 4793 bytes, CC BY 4.0 (Google LLC). See groove-source.md. Independent raw SMF inspection: PPQ 480, percussion channel 9, 410 paired notes, tempo ~138 BPM, 4/4. The current mapping derives 16 bars; 264 represented grid hits, 133 omitted (mostly unsupported ride cymbal), 13 merged, 274 shifted mapped source hits, 129 approximated mapped source hits. Counts overlap where appropriate. No audio recording imported.

## Acceptance and limitations
- All edits in fix/musika-01-audio-reliability only. Do not merge until prior audio patches and all tests, TypeScript, build, browser MusicXML parsing, local DB lifecycle, source reviews and real-device interaction pass. The XML test requires a browser DOMParser; Node intentionally skips it.
- No full Groove archive download, no automatic bulk extraction of external archives, no server database or object-storage connection, no import of new acoustic sample banks, no PDF generation, no full notation renderer. Source-specific commercial rights review remains necessary.
- Next: execute automated checks in a branch-only workflow, validate MusicXML on real browser, enable repeatable server-side catalogue export, expand the drum voice mapping, curate more Groove genres and source-specific MusicXML collections. 
