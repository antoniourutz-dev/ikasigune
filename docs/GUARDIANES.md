# Guardianes de IkasiGune

Integración de la familia aprobada en el campus y sus módulos. Kimu utiliza la revisión de cabeza compacta y cresta corta; se conserva el carácter de bosque sin la corona de hojas del primer boceto.

## Papel de cada personaje

| Personaje | Ámbito | Puntos de contacto |
| --- | --- | --- |
| Kimu | Campus | Bienvenida de la portada y orientación del panel de progreso |
| Ku | Matemáticas | Tarjeta de asignatura, bienvenida, pistas, retos, colecciones y aventuras de Ábaco Vivo |
| Doinu | Música | Tarjeta de asignatura, bienvenida de MusikaLab y accesos a oído, ritmo y creación |
| Bira | Euskera | Tarjeta de asignatura, bienvenida, acompañamiento, retos y colección de Euskara Gunea |

El nombre de la asignatura sigue visible junto al guardián. Los personajes orientan hacia actividades existentes; los mensajes no atribuyen diagnósticos ni recomendaciones personales que la plataforma no haya calculado.

## Criterios de interfaz

- Una bienvenida principal por pantalla. Las tarjetas de acompañamiento de matemáticas y euskera se muestran después de cerrar su bienvenida.
- Ilustración completa, con transparencia real y sin recortes circulares. No se sustituye el dibujo por un icono genérico.
- Sin superposiciones flotantes nuevas ni animación continua de los personajes.
- Las acciones principales preceden a la ilustración en la lectura móvil. Los contenedores permiten ajustar el tamaño y envolver los textos.
- El campus y la nueva bienvenida de música incluyen textos en español, euskera e inglés. Los otros módulos conservan sus idiomas y apoyos.
- Las ilustraciones que acompañan un nombre o explicación son decorativas para lectores de pantalla. `decorative={false}` permite una imagen con nombre accesible cuando se necesita.
- Dimensiones reservadas, carga diferida de imágenes secundarias y prioridad para la bienvenida. Si una ilustración no carga, el componente muestra el nombre del personaje.
- Las superficies del campus y música incluyen variantes para el modo oscuro. El resto de módulos mantiene su comportamiento de tema existente.

## Organización del código

`src/guardians/guardianCatalog.ts` centraliza nombres, imágenes, superficies y la relación entre asignatura y guardián. Las URL estáticas mediante `new URL(..., import.meta.url)` permiten que Vite emita recursos versionados y que las pruebas de lógica se ejecuten también en Node.

`src/guardians/GuardianAvatar.tsx` ofrece el componente común. Su tamaño es una caja cuadrada que se adapta al espacio disponible. El arte se conserva con `object-contain`; una caída en la carga de la imagen no impide usar las actividades.

`src/guardians/guardianCopy.ts` reúne los textos del campus en sus tres idiomas. MusikaLab usa sus diccionarios existentes para Doinu.

Los cuatro WebP suman **459.960 bytes** y tienen una resolución de **1254 × 1254 píxeles**, con canal alfa real. Los detalles de cada archivo y los márgenes de las figuras están en [el catálogo de recursos](../src/assets/guardians/README.md). No se incluyen PNG duplicados en el repositorio.

## Compatibilidad con el progreso

Se mantienen las claves de almacenamiento, los esquemas de progreso y los identificadores guardados. No se necesita una migración de localStorage.

- `kibo-mini`, `kibo-taller` y `kibo-pro` siguen representando los perfiles de las etapas de matemáticas. En la interfaz se muestran como Exploración, Taller y Estrategia de Ku.
- `lur`, `axeri` y `mendi` siguen siendo opciones válidas para las preferencias de acompañamiento de euskera. Bira presenta los enfoques de palabras y relatos, juegos y rimas, y expresiones e ideas.
- Se conservan los desbloqueos y la selección de accesorios. Se muestran como distintivos junto a la ilustración, evitando superponer sobre el nuevo dibujo los antiguos sombreros y gafas SVG.
- Los nombres históricos de componentes y campos internos permanecen como adaptadores. Los textos visibles usan los guardianes nuevos.
- Los canvas matemáticos comparten una imagen cacheada de Ku y alinean sus pies usando los márgenes del recurso. Conservan el movimiento propio del juego. El dibujo anterior solo actúa como respaldo si falla la imagen.

La primera integración utilizaba una ilustración por guardián. La ampliación de poses descrita al final de esta guía conecta ahora los estados de ánimo con ilustraciones y gestos distintos.

## Validación de esta integración

Validación realizada sobre el código de esta incorporación:

- TypeScript: `npm run lint`.
- Producción: `npm run build`; los cuatro WebP se emiten con nombres versionados.
- Pruebas existentes: **96 aprobadas**, incluidos agregación del campus, perfiles guardados, progresión, retos y lógica de música y euskera.
- Revisión visual de las cuatro ilustraciones y comprobación de sus dimensiones, peso y transparencia.
- `git diff --check` sin problemas de formato.

En el entorno de trabajo el CLI de `tsx` no pudo crear su socket IPC. La misma suite se ejecutó correctamente con el importador de `tsx` y el runner de Node:

```bash
node --import tsx --test src/campus/*.test.ts src/modules/*/*/*.test.ts
```

La revisión interactiva de navegador no pudo completarse: el navegador disponible no tiene acceso al servidor local y el repositorio no expone una vista previa configurada en los archivos revisados. No se da por validado el aspecto en dispositivos reales ni la interacción del canvas en navegador. Al disponer de una URL de pruebas, revisar bienvenida y cierre, selección de perfiles, un juego de canvas, navegación de Doinu, los tres idiomas y una pantalla de 320–390 px. Esto no sustituye las verificaciones automatizadas ya realizadas.

La compilación informa de paquetes grandes y del uso de `__dirname` en la configuración de Vite; esta integración no cambia esa configuración.

## Poses e interacciones — 5 de diciembre de 2026

Se añaden tres poses por guardián: saludo, reflexión y celebración. Las cuatro ilustraciones originales se conservan como estado de reposo y respaldo. Los nuevos recursos están en `src/assets/guardians/{kimu,ku,doinu,bira}-poses.webp`: cuatro tiras de 2172 × 724 píxeles, tres celdas cuadradas y transparencia real; 541.534 bytes en total. Las imágenes se generaron a partir del original de cada personaje y se convirtieron a WebP conservando el alfa. No se modifican los sprites de los juegos canvas.

Kimu y Doinu incluyen controles opcionales en español, euskera e inglés para saludar, pensar juntos y celebrar. El mensaje de cada gesto se anuncia mediante una región de estado accesible; estos controles no reproducen voz ni conceden XP. Se pueden usar con teclado, admiten repetición y envuelven su contenido en móvil.

Ku saluda en su tarjeta interactiva, reflexiona al abrir un reto express y celebra con los eventos existentes. Bira saluda mediante su botón de saludo, reflexiona al seleccionar un reto o pasar al siguiente, anima tras un error y celebra con los eventos existentes. Las reglas anteriores de puntos, perfiles y accesorios permanecen intactas.

Las animaciones son breves, se ejecutan una sola vez y quedan desactivadas con `prefers-reduced-motion: reduce`. Si falla la tira de poses se recupera el original; si también falla, aparece el nombre del guardián.

Validación: compilación de producción correcta y 96 pruebas existentes aprobadas. Revisión interactiva local en escritorio y móvil de los gestos de Kimu y Doinu y las reacciones de Ku y Bira. El chequeo alternativo con TypeScript 5.9.3 encuentra los mismos dos errores de estrechamiento de `BackupParseResult` en `StudentPanelView.tsx:118,120` que la versión anterior; no encuentra nuevos errores. La descarga local de la versión 7.0.2 declarada en el proyecto se interrumpió, por lo que no se declara aprobado el chequeo con esa versión.

### Instrucciones de generación de los recursos

Generación integrada de imágenes, una llamada por personaje. Imagen de entrada: el WebP original del personaje correspondiente. Transparencia solicitada. Prompt común, sustituyendo `{name}` por `kimu`, `ku`, `doinu` o `bira`:

> Use case: identity-preserve. Edit target: the attached approved {name} mascot. Create ONE production sprite pose strip, a wide 3:1 transparent PNG containing exactly three equal square cells in a single horizontal row with NO drawn grid, NO labels, NO text. Same full-body character at identical scale and baseline in every cell, completely within its own cell with 10% transparent padding on all sides. Left cell: greeting with one open hand raised to wave. Middle cell: thinking, hand near chin, slight curious head tilt. Right cell: celebrating a discovery, both arms lifted happily and a lightly lifted foot. Preserve EXACT identity from reference: silhouette, head shape and crest/hair, palette, facial oval, simple dark oval eyes, mouthless face, body proportions and soft matte dimensional illustration. Only change arm/leg posture and slight head inclination. No added clothes, props, symbols, stars, scenery, ground shadows or background. Clean real alpha transparency. Each of the 3 figures centered in its exact third of the image, uniform camera, no cropping or contact between figures. The short compact crest of Kimu must remain compact if this is Kimu. Do not redesign.
