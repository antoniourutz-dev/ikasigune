# Validación de la integración

## Comprobaciones realizadas

- 142 archivos TypeScript/TSX revisados por el analizador sintáctico de TypeScript 5.8.3: sin errores sintácticos.
- 506 referencias de importación/exportación relativas, incluidas importaciones dinámicas: todos los archivos de destino existen.
- 38 recursos gráficos conservados de los dos ZIP; las 27 rutas de imagen explícitas encontradas en el código tienen su archivo.
- 176 archivos de `src/` originales idénticos byte a byte; los dos archivos originales modificados son `src/modules/musika/App.tsx` (limpieza de audio al salir) y `src/modules/musika/i18n/index.tsx` (limpieza del tema y del idioma del documento al salir). Se integraron por separado los dos puntos de entrada y hojas CSS de origen.
- 70 casos de pruebas originales ejecutados (12 archivos de pruebas, transpilados temporalmente con TypeScript a CommonJS y ejecutados mediante Node.js): 70 aprobados, 0 fallidos.
- `soundLibrary.test.ts` se conserva en el proyecto, pero no se ejecutó por requerir `@tonejs/midi`.

## Pendiente

La instalación offline de npm no pudo completarse: `ENOTCACHED`, sin respuesta de registro disponible para `@google/genai`. Por ello no se han ejecutado `npm run lint`, `npm run build` ni el conjunto de pruebas en el entorno original de Vite/tsx. Tampoco se ha probado la interfaz renderizada, el sonido real, la navegación táctil o el funcionamiento de IndexedDB desde la nueva URL.

## Pruebas recomendadas en AI Studio

1. Instalar todas las dependencias y ejecutar lint, build y test.
2. Abrir la portada y entrar/salir de los dos módulos. Comprobar el historial del navegador.
3. Completar una actividad de matemáticas y una de música; volver al campus y comprobar sus XP por separado. Recargar.
4. Probar un laboratorio de matemáticas y una aventura. Revisar la interfaz y la barra de navegación en móvil.
5. Probar piano, ritmo, entrenamiento auditivo, partituras y biblioteca sonora; cambiar a matemáticas mientras se reproduce audio.
6. Activar modo oscuro e idioma euskera en MusikaLab, salir y volver a entrar.
7. Si se van a usar datos de las apps originales alojadas en URL distintas, acordar primero una estrategia explícita de migración.
