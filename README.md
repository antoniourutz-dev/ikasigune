# IkasiGune — campus educativo modular (0.1.0)

Primera integración de los proyectos originales Ábaco Vivo y MusikaLab exportados de Google AI Studio. La portada conecta los dos módulos sin reescribir sus actividades.

## Probar en local

Requisitos: Node.js compatible con las versiones de Vite declaradas en los proyectos originales; se recomienda utilizar una versión LTS reciente que satisfaga los requisitos de Vite. Con conexión a internet:

```bash
npm install
npm run dev
```

Abrir la URL que muestra Vite. Para comprobar TypeScript, generar una versión de producción y ejecutar las pruebas originales:

```bash
npm run lint
npm run build
npm run test
```

También se conserva el `bun.lock` de MusikaLab (que ya incluía todas las dependencias de Ábaco Vivo), con el nombre del proyecto actualizado.

## Continuar en Google AI Studio

1. Descomprimir este ZIP.
2. Crear un repositorio nuevo y preferiblemente privado en GitHub. Subir los archivos descomprimidos al nivel raíz, incluyendo `package.json`, `src/`, `vite.config.ts` y `index.html`.
3. En AI Studio, abrir Build y seleccionar `+` / Add files → Import from GitHub. Seleccionar el nuevo repositorio.
4. Comprobar la vista previa, ejecutar las validaciones anteriores y revisar matemáticas, música, cambio de asignatura, audio, progresión y vista móvil.
5. Conservar los dos proyectos originales sin cambios.

Documentación oficial: https://ai.google.dev/gemini-api/docs/aistudio-build-mode

## Estructura

- `src/App.tsx`: portada, navegación de campus, acceso a cada asignatura y resumen del progreso local.
- `src/modules/abaco/`: lógica, juegos, componentes, mapas, laboratorios, progreso y pruebas de Ábaco Vivo.
- `src/modules/musika/`: motor de audio y MIDI, biblioteca, cursos, juegos, partituras, traducciones y progreso de MusikaLab.
- `src/assets/`: los recursos de ambos proyectos; sus URL originales se mantienen.
- `src/index.css`: estilos compartidos, conservando las utilidades originales y las reglas de notación de MusikaLab.

Rutas de campus: `#/`, `#/matematicas`, `#/musica`. No hay dependencias nuevas respecto a MusikaLab. Los módulos se cargan bajo demanda.

## Decisiones de integración

- IkasiGune es un nombre de trabajo. Se conserva la marca propia de cada asignatura.
- La portada está en español. MusikaLab conserva español, euskera e inglés y su modo oscuro; Ábaco Vivo conserva su interfaz original.
- Cada módulo conserva sus claves de almacenamiento, XP, niveles y reglas. Se consultan sus datos desde el campus, sin sumar puntuaciones incompatibles.
- Al cambiar de asignatura se desmonta su interfaz; se conserva el progreso persistido, no una partida incompleta. Se añadió una limpieza de audio y del tema de MusikaLab al salir del módulo.
- El progreso y los archivos musicales cargados por el usuario dependen del origen web y del navegador (localStorage e IndexedDB). Los ZIP originales no incluyen los datos del navegador. La nueva aplicación no migra automáticamente datos desde otras URL.
- No se añaden cuentas, sincronización entre dispositivos, un perfil único de alumno ni un módulo funcional de euskera. El campus deja espacio para ampliaciones posteriores.
- Se omiten los archivos temporales de AI Studio (`.aistudio/artifacts`), no necesarios para ejecutar la aplicación.

## Estado de validación

Consultar `VALIDACION.md`. La integración es una versión inicial de código, no una compilación publicada ni una prueba de navegador finalizada. No distribuirla a alumnado sin comprobar antes la ejecución completa.
