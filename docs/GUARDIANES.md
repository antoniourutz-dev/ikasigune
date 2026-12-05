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

La primera integración utiliza una ilustración por guardián. Los estados de ánimo del componente mantienen compatibilidad con los eventos existentes, pero no representan todavía una biblioteca de poses distintas. El texto y los estados de la interfaz comunican las respuestas.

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
