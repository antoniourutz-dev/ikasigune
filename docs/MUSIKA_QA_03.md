# MUSIKA QA-03 — reloj de audio en los cuatro estudios

7 de diciembre de 2026. Incremento sobre QA-02 (`ed0476d`).

## Migración

RhythmLab, GridSequencer, Orkestra y piano utilizan `StudioTimeline`. Los temporizadores musicales particulares se han eliminado. El transporte precarga los instrumentos necesarios, establece un origen en `AudioContext.currentTime` y rellena cada 25 ms una ventana de 120 ms con instantes absolutos de audio. Los fotogramas solo observan la posición para dibujar pasos, partitura, teclas y músicos activos.

- **RhythmLab:** 16 pasos sobre cuatro negras. El swing retrasa el paso impar 0,045 negras: cada pareja sigue durando media negra y el bucle mantiene cuatro. Se conservan bancos, mute de filas, presets y edición de pads.
- **GridSequencer:** notas polifónicas y percusión comparten origen y cuadrícula de semicorcheas. Se precargan las muestras antes del primer paso. Detener restablece el principio.
- **Orkestra:** cada evento conserva su posición fraccionaria en pulsos. Los instrumentos simultáneos reciben el mismo instante, y el bucle se programa antes de cruzar el final. Cambiar pieza comienza desde cero; tempo y selección de músicos conservan la posición.
- **Piano:** reproducción automática, partitura y rollo toman la posición del reloj de audio. Pausar captura la posición aunque no haya fotogramas; reanudar usa esa posición, y reiniciar vuelve a cero. La velocidad cambia la conversión pulso/segundo. Los bucles ya no dependen de la animación.

El modo espera del piano coloca barreras en los acordes: no programa notas automáticas, congela la posición y exige todas las teclas correspondientes. Una tecla incorrecta no libera el reloj. Las teclas manuales suenan normalmente; durante pausa no cuentan ni liberan barreras. Cada vuelta del bucle vuelve a exigir las notas.

## Cancelación y cambios en directo

Silencio, salida, desmontaje y sustitución invalidan cargas pendientes y cancelan fuentes futuras. Un cleanup antiguo no puede parar el transporte que lo sustituye. Los cambios de tempo, swing, patrón o instrumentos vacían la cola, conservan la posición y crean un nuevo origen con 50 ms de margen. Esto puede cortar una nota sostenida o introducir una transición breve; no se promete edición continua sin cortes. Se conserva la API de audio de juegos y Arena.

Ante un bloqueo prolongado se omiten las notas vencidas, manteniendo el origen musical y evitando ráfagas. La ventana anticipada no garantiza continuidad si el navegador suspende JavaScript más de 120 ms. Un contexto suspendido no avanza ni rellena la cola.

## Pruebas

- `bun run test`: 338 pruebas correctas, incluidas ocho regresiones nuevas del transporte: cuadrícula, bucles sin RAF, swing, pausa/reanudación con cambio de tempo, reinicio, bloqueos, espera de acordes, pausa durante espera, final sin RAF y cancelación de cargas/mute.
- `bun run lint`: TypeScript correcto.
- `bun run build`: correcto; permanecen avisos de Vite sobre configuración y fragmentos grandes.
- `scripts/smoke-musika-consumers.mjs`: regresiones React de QA-02 con cargas simuladas retrasadas en los tres estudios y controles de escucha de juegos.
- `scripts/smoke-musika-studios.mjs`: Chrome con muestras reales. Verifica los cuatro estudios, programación anticipada aun bloqueando RAF, parada sin inicios tardíos, swing y duración de su bucle, un bucle completo del piano, pausa/reanudación, cambio de velocidad, reinicio y espera de las dos manos. Funciona en Vite, preview y producción.

Los scripts usan `MUSIKA_BASE_URL`, `PLAYWRIGHT_MODULE` y `CHROME_PATH` como los de QA-02. La prueba inspecciona inicios de fuentes Web Audio y el estado musical; no sustituye una escucha humana ni mide la latencia acústica. La verificación del SHA, alias y recorrido de producción se comunica al finalizar el despliegue.

## Pendiente

Siguen pendientes la matriz Safari/iOS, Firefox y Android, interrupciones/cambios de dispositivo, evaluación acústica de jitter y latencia, edición sin cortes, reloj de final/bucles de MIDI y callbacks de las demás secuencias. Tampoco se modifican las reglas didácticas o de puntuación de los juegos. Los elementos HTMLAudio externos y la gestión completa de caché durante cargas continúan fuera de esta migración.
