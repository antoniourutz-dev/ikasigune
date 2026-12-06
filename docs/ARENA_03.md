# ARENA-03 — Ku adventure adapters

Six native games are exposed in Arena. No alternative quiz or copied graphical game is created. The shared GameShell renders a contextual social HUD, also in focus mode; the original canvases, interactions, animations, hints and scenario rules remain intact. Each completed objective advances the common session and rotates the operator in shared runs.

| Game | Local mode | Result |
| --- | --- | --- |
| Puente | 2-player race, same seeded six-step Adventure difficulty | elapsed time + 10s/error + 5s/hint |
| Radar | two precision heats, six native missions | fewer errors, then fewer hints |
| Laberinto | 2–4 players, five crystals, one shared map | common completion |
| Pociones | 2 vs 2, separate shared five-order runs | fewer errors, then fewer hints |
| Cañón | two precision heats, six native missions | fewer errors, then fewer hints |
| Faro | 2–4 players, one shared six-wave defense | common completion |

No time pressure in the precision and cooperative modes. Local cooperation uses alternating operators and spoken guidance, not separate simultaneous controllers. Both teams tackle the same fixed orders; each duel uses identical native missions or a seeded bridge. The second player must not watch the first heat to avoid learning answers; this is friendly local play, not a secure ranked examination.

The social adapter accepts native completion metrics without calling personal progression functions. No XP or account updates, no database changes, no persistence. The original personal victory dialog is suppressed only in Arena. Solo launch and native completion remain available. Transition timeouts and cannon projectile frames are cancelled on unmount. Arena hides individual restart while the group is in play.

## Verification
- npm run test, npm run lint, npm run build
- Browser: try all six games; verify actual native scene, role changes, result, abandonment and return to Arena; verify no change to learner progress. Verify fullscreen HUD and mobile controls.
- Adventure configuration/HUD is in Spanish, matching the original Ku games; catalog has existing locale labels. Full localization, registered-avatar auto-selection, online rooms, independent controls and persistence remain future work.
