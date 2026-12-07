# MUSIKA QA-02 — cancelación y metrónomo piloto

Incremento acotado sobre `main` (`d101894`), 6 de diciembre de 2026.

## Comportamiento implementado

- `stopAll()` invalida las peticiones pendientes de contexto, instrumentos y decodificación. La descarga puede terminar y quedar en caché, pero la petición cancelada no inicia audio ni callbacks de finalización.
- Secuencias, escalas/arpegios, intervalos, partituras, acompañamientos, patrones rítmicos, grabaciones y MIDI reemplazan el transporte anterior. Notas, acordes, golpes y feedback conservan la polifonía necesaria para tocar y para los estudios.
- El silencio global cancela las fuentes presentes y futuras y el transporte pendiente. Quitar el silencio no reanuda una petición cancelada. Los controles de escucha de los juegos se liberan y la evidencia de escucha interrumpida se invalida; cancelar no equivale a completar una audición.
- El bus maestro se construye antes del primer `await` de inicialización. Otra llamada concurrente no puede cargar muestras directamente contra el destino, saltándose volumen/silencio/efectos.
- Se registran y detienen los osciladores de clic, incluidos los que todavía no habían empezado. Se desconectan sus nodos y los de las grabaciones al terminar.

## MIDI y consumidores

MIDI mantiene una única petición de arranque durante toda la precarga y la reanudación del contexto. Pausa, parada, carga de otra obra, búsqueda, cambios de tempo, mute global o reemplazo invalidan esa petición. Un instrumento activo que no carga impide iniciar una interpretación parcial silenciosa. La pausa toma la posición de `AudioContext.currentTime`, incluso sin un nuevo fotograma; detener restablece el principio o el inicio del bucle.

Los cambios de mute/solo/volumen/instrumento y transposición vacían las voces programadas reiniciando desde la posición conservada. Esto prioriza cancelar correctamente sobre la continuidad sin huecos al editar pistas.

Se revisaron las entradas desde juegos, biblioteca, estudios, secuenciador y Arena. Piano, Orkestra y RhythmLab comprueban la generación después de sus propias esperas asíncronas. Sus programadores, y el del secuenciador, atienden la cancelación común. Pausar/detener elimina también muestras pendientes. Las comparaciones de intensidad y pruebas de acordes no se activan al terminar una precarga ya cancelada.

Arena conserva sus adaptadores y reglas: sus salidas y relevos siguen usando `stopAll()`, que ahora invalida también esas esperas. No se modifican puntuaciones, contenidos, niveles, selección de juegos ni registros de progreso.

## Metrónomo piloto

`MusikaMetronome` utiliza un origen y una cuadrícula en segundos de audio. Un temporizador de 25 ms rellena una ventana de 100 ms; cada clic recibe su instante absoluto de Web Audio. `requestAnimationFrame` solo actualiza el pulso visible cuando llega su instante.

Un bloqueo largo de JavaScript salta los pulsos vencidos, sin lanzar una ráfaga ni desplazar el origen. Cambiar tempo, compás, subdivisión o acento cancela la cola anterior y comienza una nueva desde el primer pulso. Parar, silenciar, cambiar de herramienta y desmontar cancelan también el arranque pendiente. El cleanup de una instancia antigua no puede detener a su sustituta.

Se preserva la interpretación previa de los controles de compás y subdivisión, incluido 6/8. No se ha redefinido en esta fase la unidad de tempo del compás compuesto.

## Pruebas de regresión

`bun run test`: **330 pruebas, 330 correctas**, incluidas 26 nuevas regresiones en `audio/playback.test.ts` y las pruebas existentes de Arena, teoría, estudios y biblioteca. Se simulan las fronteras de navegador/muestras para controlar cargas pendientes y tiempos; no se deduce calidad acústica de estas pruebas.

Cubren cancelación de nueve rutas de audio durante carga, decodificación de grabaciones, efectos ambientales durante inicio, clics pendientes, sustitución fuera de orden, polifonía, callbacks cancelados, MIDI durante pausa/parada/mute/recarga/búsqueda, doble reproducción durante inicio, fallo de muestras, posición de pausa y cuadrícula/cola del metrónomo con un bloqueo simulado.

Se fija LF en las partituras MusicXML versionadas mediante `.gitattributes`: la conversión automática a CRLF en Windows alteraba sus tamaños y SHA-256 sin cambiar el contenido musical.

## TypeScript y build

`bun run lint` y `bun run build`: correctos. Vite mantiene avisos sobre `__dirname` en su configuración y fragmentos grandes; esta fase no los resuelve.

## Navegador

Pruebas ejecutadas en Chrome real sin interfaz gráfica:

- `scripts/smoke-musika-audio.mjs`: contexto de audio activo, cuadrícula de 96 BPM con programación anticipada, arranque/parada rápidos, cambios de tempo/compás/subdivisión, silencio sin reanudación automática, desmontaje y navegación SPA hacia Arena en anchura móvil. Sin excepciones de página durante el recorrido.
- `scripts/smoke-musika-consumers.mjs`: integración React en Vite con muestras simuladas y retrasadas. Salir durante la precarga de RhythmLab, Orkestra y piano no inicia reproducción posterior; la cancelación común detiene sus programadores. Tres juegos de escucha liberan sus controles al silenciar.
- Comprobación adicional local con el xilófono real: muestras cargadas al 100 %, contexto `running`, `playNote()` aceptada y sin peticiones fallidas. No se realizó escucha humana del resultado.

Para repetir los recorridos, disponer de Playwright y Chrome, iniciar Vite y ejecutar los dos scripts con Node. `MUSIKA_BASE_URL` selecciona la dirección; `PLAYWRIGHT_MODULE` permite indicar un módulo instalado fuera del repositorio y `CHROME_PATH` un ejecutable local. El primer script también funciona sobre el build y producción; el segundo necesita los módulos de desarrollo de Vite. `MUSIKA_SCREENSHOT_DIR` guarda opcionalmente una captura móvil de Arena.

## Fases siguientes y límites

1. Migrar RhythmLab, GridSequencer, Orkestra y piano al programador anticipado; en esta entrega se corrige su ciclo de cancelación, pero conservan sus relojes musicales anteriores.
2. Separar el avance de bucles/final de MIDI de `requestAnimationFrame`, aplicar mapas completos de tempo y compás, evitar huecos al cambiar pistas y comprobar la polifonía real. MIDI ya tenía lookahead; no se presenta como reescrito por completo.
3. Sustituir todos los temporizadores de resaltado/final de secuencias por callbacks asociados al reloj de audio. Consolidar las colas particulares de pruebas de acordes y demás consumidores en transportes con propietario.
4. Tratar suspensión de pestañas, interrupciones de dispositivo, latencia/calibración y cambios de salida. La ventana anticipada de 100 ms no garantiza continuidad cuando el navegador suspende JavaScript durante más tiempo.
5. Validar escucha humana y dispositivos/navegadores adicionales (Safari/iOS, Firefox y Android), todas las muestras y las catorce experiencias completas. No se ha realizado esa matriz exhaustiva ni una medición acústica de jitter.
6. Continuar QA didáctico: dictados con estímulos distinguibles, escucha previa, tolerancias rítmicas y evaluación. Esta fase no altera las reglas académicas.
7. Completar la gestión de caché durante cargas, deduplicación de efectos ambientales y coordinación de elementos HTMLAudio externos al motor.

La comprobación de producción debe corresponder al SHA integrado: estado READY, alias de producción y repetición del primer recorrido de navegador. Los resultados del despliegue se informan separadamente de las comprobaciones locales anteriores.
