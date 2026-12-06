# IkasiGune — campus educativo modular (0.1.0)

Campus educativo modular con Ábaco Vivo (matemáticas), MusikaLab (música) y Euskara Gunea (euskera). La portada conecta las actividades y el progreso local de los tres módulos.

## Guardianes de IkasiGune

Kimu orienta en el campus, Ku acompaña matemáticas, Doinu música y Bira euskera. La identidad compartida utiliza las ilustraciones aprobadas con transparencia, mantiene los perfiles guardados y vincula cada personaje con acciones reales de su módulo.

Consulta [la guía de integración](docs/GUARDIANES.md) para los puntos de contacto, criterios de interfaz, compatibilidad y validación de esta incorporación.

## Probar en local

Requisitos: Node.js compatible con las versiones de Vite declaradas en los proyectos originales; se recomienda utilizar una versión LTS reciente que satisfaga los requisitos de Vite. Con conexión a internet:

```bash
bun install --frozen-lockfile
npm run dev
```

Abrir la URL que muestra Vite. Para comprobar TypeScript, generar una versión de producción y ejecutar las pruebas originales:

```bash
npm run lint
npm run build
npm run test
```

Se utiliza el `bun.lock` existente para reproducir las dependencias. La instalación con npm sin este lockfile puede resolver versiones con conflictos de dependencias opcionales; no es necesario regenerar el lockfile para trabajar en la interfaz.

## Estadísticas y errores

`src/campus/metrics.ts` envía, solo en producción y si el navegador no pide «no rastrear», dos cosas al proyecto Supabase Lexikoa (Fráncfort): un contador por día, pantalla e idioma (`ikasigune_daily_views`) y los errores de JavaScript (`ikasigune_client_errors`). No hay identificadores ni cookies. El navegador solo puede llamar a las funciones `ikasigune_track_view` e `ikasigune_report_error`; las tablas no se pueden leer desde la web. Para consultarlas, en el editor SQL de Supabase:

```sql
select day, route, lang, views from ikasigune_daily_views order by day desc, views desc;
select created_at, route, message, source, app_version, browser from ikasigune_client_errors order by created_at desc limit 100;
```

## Integración continua

Cada push y pull request ejecuta `.github/workflows/ci.yml`: instalación con `bun install --frozen-lockfile`, `npm run lint` (TypeScript), `npm test` y `npm run build`. La build de cada ejecución queda disponible como artefacto `dist` durante 7 días.

## Privacidad: fuentes y sonidos propios

- Las fuentes (Bricolage Grotesque, Plus Jakarta Sans, IBM Plex Mono) se empaquetan con `@fontsource` y se sirven desde el propio dominio.
- Las grabaciones de MusikaLab (bancos de `smplr`) se sirven desde el bucket público `ikasigune-sounds` del proyecto Supabase Lexikoa (Fráncfort). `src/modules/musika/audio/soundMirror.ts` redirige ahí cualquier petición a los hosts originales; nunca se contacta con ellos. Se puede cambiar el origen con `VITE_SOUND_BASE_URL`.
- Para (re)llenar el bucket: añadir los secretos `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en GitHub y lanzar el workflow **Sync sounds** (Actions → Sync sounds → Run workflow). Copia los archivos de `scripts/sounds-manifest.txt` (ogg y m4a/mp3, ~320 MB). Si se añade un instrumento al catálogo, hay que añadir sus archivos al manifiesto.
- La política de privacidad está en `public/privacidad.html` (es/eu) y enlazada desde el pie del campus.

## Estructura

- `src/App.tsx`: portada, navegación de campus, acceso a cada asignatura y resumen del progreso local.
- `src/modules/abaco/`: lógica, juegos, componentes, mapas, laboratorios, progreso y pruebas de Ábaco Vivo.
- `src/modules/musika/`: motor de audio y MIDI, biblioteca, cursos, juegos, partituras, traducciones y progreso de MusikaLab.
- `src/modules/euskara/`: actividades, contenidos, mundos y progreso de Euskara Gunea.
- `src/guardians/`: catálogo, textos localizados y componente compartido de los cuatro guardianes.
- `src/assets/guardians/`: ilustraciones transparentes optimizadas para web.
- `src/assets/images/`: ilustraciones en WebP (tamaño completo y variante de 640 px). Se referencian desde `src/assets/images/index.ts` (`IMAGES` y `srcSetFor`) para que Vite las incluya con hash en la build.
- `src/index.css`: estilos compartidos, conservando las utilidades originales y las reglas de notación de MusikaLab.

Rutas de campus: `#/`, `#/panel`, `#/matematicas`, `#/musica`, `#/euskara`. Los módulos se cargan bajo demanda. La incorporación de los guardianes no añade dependencias.

## Decisiones de integración

- IkasiGune es un nombre de trabajo. Se conserva la marca propia de cada asignatura.
- El campus y MusikaLab disponen de español, euskera e inglés. Ábaco Vivo mantiene su interfaz en español y Euskara Gunea su interfaz y apoyos lingüísticos existentes.
- Cada módulo conserva sus claves de almacenamiento, XP, niveles y reglas. Se consultan sus datos desde el campus, sin sumar puntuaciones incompatibles.
- Al cambiar de asignatura se desmonta su interfaz; se conserva el progreso persistido, no una partida incompleta. Se añadió una limpieza de audio y del tema de MusikaLab al salir del módulo.
- El progreso y los archivos musicales cargados por el usuario dependen del origen web y del navegador (localStorage e IndexedDB). Los ZIP originales no incluyen los datos del navegador. La nueva aplicación no migra automáticamente datos desde otras URL.
- El panel de estudiante reúne el progreso local de los tres módulos. No se añaden cuentas ni sincronización entre dispositivos.
- Se eliminaron los restos de Google AI Studio (`@google/genai`, `express`, `dotenv`, `metadata.json`, `.env.example` y el plugin que copiaba `src/assets` a `dist`). La aplicación no usa ninguna API ni servidor propio.
- La portada solo carga los resúmenes ligeros de cada módulo (`dailyBasics`, `topicIndex`, `adventureChapters`, textos resumidos de MusikaLab). Los generadores de problemas y el contenido de Euskara se cargan al entrar en su módulo.

## Estado de validación

Consultar `VALIDACION.md`. La integración es una versión inicial de código, no una compilación publicada ni una prueba de navegador finalizada. No distribuirla a alumnado sin comprobar antes la ejecución completa.
