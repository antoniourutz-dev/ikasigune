# MUSIKA QA-04 — bucles y final MIDI en el reloj de audio

7 de diciembre de 2026. Incremento sobre QA-03 (`b82fd70`).

## Cambio

`MusikaMidiEngine` conserva un origen de audio y una posición musical sin envolver. La ventana anticipada de 220 ms puede contener tanto el final del fragmento como las primeras notas de su siguiente vuelta. Cada aparición recibe un instante absoluto calculado desde el mismo origen; ya no se reinicia desde el instante de un fotograma ni se añade una pausa de 30 ms en cada vuelta.

El programador de 35 ms detecta el final comparando `AudioContext.currentTime` con la duración musical. Mantiene el comportamiento anterior de detener y volver al principio (o al inicio del rango al detener manualmente un bucle). La animación solo observa posición y partitura: no controla vueltas ni finalización.

Se conserva la precisión del primer tempo parseado (microsegundos MIDI), redondeando solo su presentación. Así no se pierde la primera nota de un compás al comparar tiempos con un tempo redondeado.

La posición que se muestra y se conserva al pausar se envuelve dentro del rango seleccionado, incluso tras varias vueltas sin animación. Se mantienen tempo escalado, pistas, mute/solo, transposición y percusión. Los cambios de rango o activación de bucle capturan primero la posición anterior, vacían la cola y arrancan de nuevo si se estaba reproduciendo; durante precarga invalidan el arranque pendiente.

Las notas cuyo inicio queda fuera del fragmento no entran en su cola. Se limita la duración de las notas melódicas al final del rango, conservando el mínimo de 60 ms del motor; las colas acústicas/reverberación y los golpes de percusión no se redefinen. Esto no equivale a un corte acústico exacto de toda resonancia en la frontera.

Si JavaScript se bloquea, se omiten los inicios vencidos y las vueltas perdidas en vez de dispararlos juntos. No se desplaza el origen musical. Un contexto suspendido no rellena la cola ni finaliza. La ventana anticipada no garantiza continuidad cuando el navegador suspende el programador durante más tiempo.

También se impide que un observador que detiene la reproducción durante una notificación deje vivos nuevos temporizadores o fotogramas.

## Pruebas de regresión

`bun run test`: **350 pruebas correctas**, incluidas doce nuevas en `audio/midiClock.test.ts`:

- Programación de la siguiente vuelta antes de la frontera, sin ejecutar RAF; ausencia de inicios duplicados y de notas ajenas al rango.
- Duraciones que atraviesan el límite, percusión y origen estable tras saltar varias vueltas por un bloqueo.
- Final natural único, limpieza de temporizadores, retorno a cero y nueva reproducción sin RAF.
- Pausa tras varias vueltas, cambio de tempo y parada al inicio del rango.
- Desactivación y cambio de rango durante reproducción, invalidación durante precarga y mute.
- Suspensión del contexto y cancelación síncrona desde observadores de estado o animación.

`bun run lint` y `bun run build`: correctos. Permanecen los avisos previos de Vite sobre configuración y fragmentos grandes.

## Navegador

`scripts/smoke-musika-midi.mjs` utiliza Chrome, la biblioteca clásica y muestras reales. Selecciona los compases 5–8 del minueto, comprueba el cruce de vuelta a tempo 180 con programación anticipada y bloquea los callbacks RAF. Después verifica pausa, posición escalada al cambiar a tempo 120, reanudación, desactivación del bucle, final natural, nueva reproducción y parada manual, sin excepciones de página.

El recorrido funciona en Vite, preview y producción mediante `MUSIKA_BASE_URL`. Como los scripts anteriores, acepta `PLAYWRIGHT_MODULE` y `CHROME_PATH`. La detección del estado del test usa un sondeo independiente de RAF para no bloquear el propio comprobador al congelar la animación.

Las comprobaciones de Web Audio no sustituyen una escucha humana ni una medición acústica. El SHA, estado READY, alias y resultado del recorrido sobre producción se comunican al terminar el despliegue.

## Pendiente

- Mapas completos de tempo y compás: las notas conservan sus tiempos parseados, pero la selección por compases sigue usando el primer tempo y la primera indicación de compás. Esta fase no reinterpreta esos mapas.
- Cambios de tempo/rango/pistas sin cortes: siguen vaciando voces y aplicando el margen de arranque de 50 ms.
- Polifonía real, control de colas acústicas en fronteras, latencia/calibración, dispositivos y matriz Safari/iOS, Firefox y Android.
- Los callbacks de otras secuencias, caché y elementos HTMLAudio externos siguen pendientes según QA-02/QA-03.
