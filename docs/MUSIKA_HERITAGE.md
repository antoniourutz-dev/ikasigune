# MUSIKA 01D.7 — patrimonio sonoro vasco (piloto)

Nueva pestaña Música vasca / Euskal musika en la biblioteca de Doinu. Cuatro documentos originales con créditos y licencia: txistu (fandango), tobera, txalaparta y kaskamelan. El catálogo es estático y común, versionado en Git, independiente de IndexedDB. Incluye una propuesta de escucha y una pista por grabación, en ES/EU/EN. No registra notas, no añade evidencias adaptativas ni simula instrumentos tocables.

## Entrega y derechos

Los archivos originales permanecen en Wikimedia Commons. No se modifican. Cada ficha conserva el título original, autor/intérprete cuando se identifica, enlace de procedencia y licencia. El reproductor nativo se monta solo al pulsar Abrir reproductor, sin reproducción automática y con preload=none; hay aviso previo del origen externo, fallback a ficha original, parada al cambiar de instrumento y sincronización con el silencio/volumen general. El proveedor externo puede recibir datos técnicos de conexión del navegador; no se envían identificadores del alumno desde este código.

Fuentes:
- https://commons.wikimedia.org/wiki/File:TXISTUA_(Soinuenea_JMBA_bilduma_114).webm — Soinuenea, CC BY-SA 4.0.
- https://commons.wikimedia.org/wiki/File:Tobera_soinua.mp3 — Juan Mari Beltran / Soinuenea, CC BY-SA 4.0 (también figura 3.0).
- https://commons.wikimedia.org/wiki/File:Txalaparta_0002.ogv — José María Mateos, CC BY 2.0.
- https://commons.wikimedia.org/wiki/File:Kaskamelan_hotsa.ogg — Soinuenea, CC BY-SA 4.0 (también figura 3.0).

## Puerta de publicación

La procedencia y licencias fueron contrastadas en las fichas originales. No se han descargado ni reproducido los bytes en el entorno de autoría. Antes de promover a main/producción, verificar npm test, npm run lint y npm run build, reproducción efectiva en Chrome, Firefox y Safari/iOS, fallo de red, silencio general, cambio de ficha/pestaña, navegación y las tres lenguas. El formato OGV puede necesitar alternativa compatible. Para un entorno de menores, priorizar almacenamiento propio/CDN controlado con medios validados, formatos compatibles, licencia y créditos preservados, y revisión de privacidad y rendimiento. No afirmar que los cuatro archivos son bancos de muestras afinadas.

Siguiente incremento: incorporar grabaciones propias o licenciadas de alboka, trikitixa, txistu, txalaparta; cuando existan muestras aisladas por nota y manifiestos validados, integrarlas como instrumentos virtuales, no confundir con estas audiciones.
