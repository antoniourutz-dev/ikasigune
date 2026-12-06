# Bira — HitzBira: catálogo lingüístico compartido (piloto)

## Alcance y fuente

La instantánea pública de HitzBira procede de `antoniourutz-dev/hitzbira@93036f47061585dad697f52430173b064ea61186`: 1.867 registros auxiliares (4 sistemas y 11 modos), 144 formas de 8 verbos sintéticos, 60 modelos de declinación y 20 etiquetas de caso/construcción. Las formas, variantes y referencias se conservan; se han incorporado 462 ejemplos originales con un único hueco (438 auxiliares y 24 sintéticos). Los ejemplos nominales existentes de IkasiGune se reutilizan solo cuando coinciden inequívocamente con la forma del catálogo. La revisión lingüística final está pendiente. No se han modificado permisos, tablas ni datos de Supabase/Lexikoa. El catálogo no se sincroniza automáticamente.

## Uso en IkasiGune

En el mundo de Bira, abre **Mundos** y activa **Probar banco HitzBira (piloto)**. Después abre:

| Capítulo | Fuente del piloto |
|---|---|
| Kaiako Zubia | Casos básicos y singular determinado de sustantivos concretos |
| Errekako Aditz-Jauzia | Auxiliares según nivel seleccionado, en presente y/o pasado |
| Erloju-Tximista | Casos y auxiliares del mundo Plaza; conectores e idiomatismos existentes |
| Aditz-Gailurra | 2 retos de condicional/consecuencia, 2 de potencial y 2 de subjuntivo por sesión de seis |

El piloto está desactivado por defecto. Los juegos originales siguen disponibles, y se conservan como respaldo si no hay suficientes preguntas adecuadas. En el piloto los resultados se muestran sin guardar XP, estrellas, récords, sesiones ni dominio oficial. Los errores en formas del catálogo alimentan una cola local de refuerzo separada del progreso oficial. El mapa ofrece el acceso **Ir al refuerzo**, y el taller incluye **Refuerzo · Piloto**.

## Contrato técnico

- `hitzbiraCatalog.ts`: única capa de consulta y comprobación de las formas importadas, con filtros provisionales por mundo.
- `catalogChoiceCore.js`: genera opciones usando únicamente formas del mismo grupo de distractores; excluye las variantes válidas, opciones vacías o duplicadas y preguntas sin suficientes distractores.
- `catalogGameAdapter.ts`: adapta los datos al juego y al idioma de ayuda; mantiene identificador, procedencia y estado editorial. Los enunciados piloto priorizan contextos originales y relacionados con el mundo; cuando no existe un contexto utilizan la forma aislada y mantienen el objetivo gramatical explícito. No se inventan traducciones ni se altera la frase original.
- `catalogGameAdapter.test.ts`: pruebas de integridad, opt-in, opciones, variantes, dificultad, equilibrio de modos y rotación del arcade.

La comprobación aislada del motor sobre la instantánea ha simulado 700 sesiones de 6 preguntas en siete combinaciones de mundo/tipo/nivel. Se verificaron 4.200 preguntas de las sesiones, además de todas las candidatas de cada uno de los siete conjuntos (incluyen solapamientos). Esta comprobación no equivale a compilar ni probar el navegador.

## Contextualización y refuerzo

- `catalogContexts.ts`: ejemplos ligados por identificador y forma exacta; transformaciones entre formas registradas (no reescritura automática de frases completas); reconstrucción de un modelo mostrado, sin penalizar otros órdenes como errores gramaticales.
- `biraReviewStore.ts`: cola local de hasta 400 formas falladas, con recuento de errores, prioridad, procedencia y dos aciertos posteriores para retirar un elemento. No almacena textos escritos ni nombres; no es una certificación de dominio.
- `BiraPracticeStudio.tsx`: escritura sin opciones, completar frases, transformar formas, reconstruir modelos, práctica libre por mundo y refuerzo de los errores registrados.
- `catalogContexts.test.ts`: comprueba los 462 ejemplos, las transformaciones, los juegos contextualizados y el ciclo de refuerzo.

El historial se conserva únicamente en el navegador (mismo perfil local) y puede borrarse desde el tutor o al restablecer el progreso de euskera. Consultar una solución o reconstruir un modelo no cuenta como acierto gramatical. Sigue pendiente una evaluación pedagógica independiente de las frases.

## Tutor adaptativo v2

- `biraTutor.ts`: planificación determinista por fecha local, intervalos de 1, 3, 7, 14 y 30 días; un avance de etapa como máximo por forma y día, solo después de recuperación escrita en una fecha programada. Los aciertos de selección aportan evidencia de reconocimiento, no avanzan la etapa. Los fallos reinician la etapa y hacen que la forma vuelva a estar pendiente.
- Migración conservadora de errores v1 no resueltos a etapa cero. No se infieren aciertos escritos ni recuperaciones espaciadas a partir del historial antiguo. Las dos aciertos de v1 dejan de ser criterio de retirada del tutor; v1 se conserva para compatibilidad interna.
- Competencias agrupadas por caso/determinación, sistema/modo verbal o lema/tiempo sintético: se muestran formas observadas, formas recuperadas en al menos dos días de repaso y pendientes. La señal provisional de retención requiere al menos dos formas, 60% de las observadas con etapa >= 2 y ninguna pendiente hoy. No equivale al dominio de la competencia ni al nivel MCER.
- Prerrequisitos orientativos: singular antes de plural/mugagabea, NON antes de locativos direccionales, presente antes de otros modos/tiempos y sistemas sencillos antes de NOR-NORI-NORK. Se comprueba una forma real relacionada si falta evidencia; no se bloquea el acceso al contenido. El bloque de hoy tiene hasta cinco tareas únicas, conserva las pendientes y permite otro bloque.
- `BiraPracticeStudio.tsx` muestra el calendario, el siguiente repaso, las competencias observadas y la práctica libre. Solo las tareas escritas sin mostrar la solución aportan recuperación; la reconstrucción de un modelo mostrado y la consulta de tablas no cuentan.
- Hoy con Kimu consume el plan del mismo navegador y reserva un hueco de refuerzo si hay formas vencidas o previstas para hoy. No desplaza una necesidad ya detectada de matemáticas o música ni modifica XP, dominio oficial o misiones. El acceso `#/euskara?view=tailerra&review=1` abre el tutor.
- El historial v2 guarda IDs de formas, contadores y fechas, sin texto libre, nombres ni datos de Supabase. Límite local de 1200 formas; se priorizan las pendientes si se alcanza. No hay sincronización entre dispositivos ni perfiles múltiples. Las reglas pedagógicas y umbrales son piloto, no validados científicamente para esta población.

## Puerta de publicación

Antes de sustituir los bancos originales por defecto, ejecutar `bun install --frozen-lockfile`, `npm run test`, `npm run lint`, `npm run build` y revisar visualmente los cuatro juegos en móvil y escritorio. El flujo de GitHub Actions de esta rama permite ejecutar estos controles sin desplegar. La clasificación por nivel es provisional y los datos necesitan revisión lingüística independiente. Publicar únicamente un subconjunto aprobado, con control de versión y procedencia, y conectar más adelante a un catálogo de lectura autorizado en Lexikoa sin abrir el banco editorial privado.
