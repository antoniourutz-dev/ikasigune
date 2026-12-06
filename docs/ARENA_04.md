# ARENA-04 — Doinu local music pilot

Seven original MusikaLab games are registered in Arena, with a Music filter. Guests choose existing avatars and temporary aliases. No new account, XP, personal competencies, individual results or preference writes are required. The music context supplies an explicit social activity boundary; individual sessions still use the original persistent progress provider.

| Game | Local mode | Result |
| --- | --- | --- |
| Rhythm Highway | Two heats, same native track and tempo | Native arcade points, hits break ties |
| Pitch Runner | Two heats, same course | Gem accuracy, then native points |
| Interval Invaders | Shared ship, 2–4 operators rotate at enemy transitions | Victory or defeat, shared hits and points |
| Falling Notes | Two heats, same seeded sequence of 12 notes, same speed/clef | Notes caught |
| Musical Memory | Shared 3/4/6-pair board, 2–4 players | One point per pair, rotate after every attempt |
| Melody Detective | 2 vs 2, same six seeded cases, alternate operators | Correct answers |
| Ear Training | Two heats, same seeded questions and exercise type | Correct answers; audio required |

Audio is explicitly prepared before each heat with a user gesture and native sample preloading. The game won't mount with muted, zero-volume, suspended or unavailable audio. Native stopAll invalidates relevant pending asynchronous note/chord/sequence/interval/metronome/feedback requests. The social HUD is available in normal and expanded play. Arena locks the native configuration and restart controls. Ear and detective require playback; ear shuffle and reveal are disabled. Rhythm input uses the time elapsed since the previous animation frame in addition to the native game clock.

Same device, output and volume are required for comparability; this is friendly local play, not a latency-certified competition. No simultaneous independent controllers, individual calibration, online rooms, persistence or Supabase changes. Ear instrument identification is not exposed in Arena in this pilot because it uses variable sampled instruments. Audio latency, visibility changes, mobile controls and full end-to-end games still require browser/device verification.

Validation: npm run test, npm run lint, npm run build; manually play all seven games, including muted/failed preload, changing turns, full-screen, leaving a match, and no change in personal progress.
