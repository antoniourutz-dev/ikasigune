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

El historial se conserva únicamente en el navegador (mismo perfil local) y puede borrarse desde Refuerzo o al restablecer el progreso de euskera. Consultar una solución o reconstruir un modelo no cuenta como acierto gramatical. No se ha implementado todavía el repaso espaciado ni una evaluación pedagógica independiente de las frases.

## Puerta de publicación

Antes de sustituir los bancos originales por defecto, ejecutar `bun install --frozen-lockfile`, `npm run test`, `npm run lint`, `npm run build` y revisar visualmente los cuatro juegos en móvil y escritorio. El flujo de GitHub Actions de esta rama permite ejecutar estos controles sin desplegar. La clasificación por nivel es provisional y los datos necesitan revisión lingüística independiente. Publicar únicamente un subconjunto aprobado, con control de versión y procedencia, y conectar más adelante a un catálogo de lectura autorizado en Lexikoa sin abrir el banco editorial privado.
