# MUSIKA 01D - Source audit (2026-12-06)

Scope: all 52 entries, source declarations and driver metadata. No audition, live download, conversion or independent legal certification. The registry at src/modules/musika/library/musicSourceRegistry.ts lists discovery sources, NOT permission to copy whole collections.

- Correct Musyng Kite attribution from CC BY to CC BY-SA 3.0; this includes environmental effects. Review source provenance and attribution before commercial release.
- Use ElectricPiano CP80 and WurlitzerEP200 instead of duplicated generic GM EP banks. Browser port is CC BY 3.0, Greg Sullivan / kinwie. Actual audio QA pending.
- Disable both Mellotron banks in the candidate branch: upstream describes their license as unknown. Keep their IDs; no false audio substitute.
- Piano and LM-2: distributor declares Public Domain; original archive chain needs confirmation. MIT is a code license, not a blanket audio license.
- 3 Basque banks still unavailable. Trikitixa is a candidate, not an available bank.

## Authentic Basque instruments

| Instrument | Reference | Acquisition |
|---|---|---|
| Txistu | Soinuenea Zortziko, instrument collection | Isolated notes, measured tuning/register, dynamics |
| Alboka | Soinuenea historical and 2020 recordings | Sustained individual sounds, authentic tuning and breathing |
| Txalaparta | Soinuenea historical recordings and Commons Txalaparta 0002.ogv (CC BY 2.0 file declaration) | Single strikes per board and dynamics, no equal-temperament assumption |
| Trikitixa | Soinuenea and Commons Baserritarrak Guera Gu (1924; PD declaration) | Bellows push/pull and actual melody/bass note mapping |

A performance is not a multisample bank. Contact Soinuenea and relevant players for authorization or commission isolated recordings under CC0/CC BY. Do not copy site recordings or scrape archives without permission. The historical recordings require a separate composition, performer and recording rights check for Spain/EU.

## Ingestion and acceptance

1. Register exact item, version, contributor, source file, license text, territory, permission to adapt and redistribute, hash and attribution. Distinguish composition, edition/arrangement and recording/sample rights.
2. Stage sources outside the shipped app; retain masters and create lightweight versioned web derivatives. Preserve actual mappings. No hidden substitution.
3. Sound QA: decode/play range, dynamics, attack/sustain/release, clipping, noise, tuning and recognizability; check Chrome/Firefox/Safari, mobile touch, cold/warm network and offline cache. Record metrics per instrument.
4. Scores: MusicXML for notation and exercise generation, MIDI for playback, PDF for print; verify musical equivalence, meter, key, repeats, timing, transposition and arrangement rights. MIDI rendering is not a real performance.
5. Curate age-appropriate material in the editorial environment; no unsupervised external search for children. The review helper is an initial contract, not yet integrated with every import path.
6. Prefer CC0 and CC BY; handle CC BY-SA derivatives separately; exclude NC/ND, unknown and restrictive sampler assets unless authorized.

Pilot targets (not imported): 10 acoustic instruments; 4 modern banks (electric guitar, bass, drums, world percussion); 40 beginner scores; 20 authorized Basque melodies; 40-60 Groove MIDI patterns; 20 authentic listening excerpts; 4 Basque multisample banks.

No release until 01B, 01C and 01D pass npm test, TypeScript, build and real-device checks. Do not infer improved sound quality from source metadata.
