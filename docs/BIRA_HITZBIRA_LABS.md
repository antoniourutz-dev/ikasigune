# Bira — HitzBira: catálogo lingüístico compartido (piloto)

## Alcance y fuente

La instantánea pública de HitzBira procede de `antoniourutz-dev/hitzbira@93036f47061585dad697f52430173b064ea61186`: 1.867 registros auxiliares (4 sistemas y 11 modos), 144 formas de 8 verbos sintéticos, 60 modelos de declinación y 20 etiquetas de caso/construcción. Las formas, variantes y referencias se conservan; los ejemplos de contexto no se han importado. La revisión lingüística final está pendiente. No se han modificado permisos, tablas ni datos de Supabase/Lexikoa. El catálogo no se sincroniza automáticamente.

## Uso en IkasiGune

En el mundo de Bira, abre **Mundos** y activa **Probar banco HitzBira (piloto)**. Después abre:

| Capítulo | Fuente del piloto |
|---|---|
| Kaiako Zubia | Casos básicos y singular determinado de sustantivos concretos |
| Errekako Aditz-Jauzia | Auxiliares según nivel seleccionado, en presente y/o pasado |
| Erloju-Tximista | Casos y auxiliares del mundo Plaza; conectores e idiomatismos existentes |
| Aditz-Gailurra | 2 retos de condicional/consecuencia, 2 de potencial y 2 de subjuntivo por sesión de seis |

El piloto está desactivado por defecto. Los juegos originales siguen disponibles, y se conservan como respaldo si no hay suficientes preguntas adecuadas. En el piloto los resultados se muestran sin guardar XP, estrellas, récords, sesiones ni dominio oficial. El taller gramatical permite consultar los mismos datos y practicar por escrito.

## Contrato técnico

- `hitzbiraCatalog.ts`: única capa de consulta y comprobación de las formas importadas, con filtros provisionales por mundo.
- `catalogChoiceCore.js`: genera opciones usando únicamente formas del mismo grupo de distractores; excluye las variantes válidas, opciones vacías o duplicadas y preguntas sin suficientes distractores.
- `catalogGameAdapter.ts`: adapta los datos al juego y al idioma de ayuda; mantiene identificador, procedencia y estado editorial. Los enunciados piloto preguntan por formas aisladas, no simulan traducciones de frases que no han sido revisadas.
- `catalogGameAdapter.test.ts`: pruebas de integridad, opt-in, opciones, variantes, dificultad, equilibrio de modos y rotación del arcade.

La comprobación aislada del motor sobre la instantánea ha simulado 700 sesiones de 6 preguntas en siete combinaciones de mundo/tipo/nivel. Se verificaron 4.200 preguntas de las sesiones, además de todas las candidatas de cada uno de los siete conjuntos (incluyen solapamientos). Esta comprobación no equivale a compilar ni probar el navegador.

## Puerta de publicación

Antes de sustituir los bancos originales por defecto, ejecutar `bun install --frozen-lockfile`, `npm run test`, `npm run lint`, `npm run build` y revisar visualmente los cuatro juegos en móvil y escritorio. El flujo de GitHub Actions de esta rama permite ejecutar estos controles sin desplegar. La clasificación por nivel es provisional y los datos necesitan revisión lingüística independiente. Publicar únicamente un subconjunto aprobado, con control de versión y procedencia, y conectar más adelante a un catálogo de lectura autorizado en Lexikoa sin abrir el banco editorial privado.
