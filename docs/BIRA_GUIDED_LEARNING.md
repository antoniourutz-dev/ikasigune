# Bira — recorrido guiado (BIRA-01/02/03)

## Alcance
La rama introduce una misión vertical inicial, «Kaixo, Bira!», con 10 pasos, seis ejercicios corregibles, dos fichas de gramática, práctica oral autodeclarada y una actividad de comprensión que distingue voz vasca disponible en el navegador de una alternativa de lectura. Los estados de aprendizaje y la primera respuesta se conservan dentro del progreso local existente y su normalización. Las respuestas libres no se guardan. No se asigna un nivel oficial ni se confunde el progreso de la misión con XP.

La clasificación A1–C1 permanece interna en los metadatos curriculares y los bancos existentes. La interfaz del recorrido no muestra esos códigos. Los mundos y juegos permanecen accesibles para exploración libre; el camino guiado no da por dominados los ejercicios del catálogo anterior.

## Fuente y estado editorial
Consulta de solo lectura al grupo Lexikoa `editorial_lexical_groups/ez-a1a2-a1-nor-naiz`: 43 entradas revisadas y grupo aún en borrador. Se reutilizan como selección temática diez términos comunes; los ejemplos, diálogos ficticios, reglas y preguntas del incremento son de nueva autoría. No se publica ni se copia el borrador editorial, ni se cambian permisos o tablas. La adaptación y revisión lingüística/pedagógica independiente siguen pendientes antes de aceptación educativa.

## Persistencia y privacidad
El estado usa el progreso local por perfil, no registra voz ni datos identificativos de la actividad. No se incorpora sincronización remota ni reconocimiento de voz. Cuando el navegador no dispone de voz de síntesis en euskera, la alternativa de lectura no acredita comprensión oral. Las demás aventuras se muestran explícitamente en preparación; no se simula su disponibilidad.

## Validación
`npm run test`, `npm run lint`, `npm run build` y comprobación visual en móvil y escritorio. Los tests del motor incluyen bloqueo de salto, reintento, evidencia y restauración del recorrido, y acumulación de gramática. No se debe fusionar ni desplegar a producción hasta revisar las pruebas y la UX.
