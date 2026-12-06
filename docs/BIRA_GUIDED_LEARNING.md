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

## Contrato de consolidación
- Fase de descubrimiento, explicación, reconocimiento, recuperación, uso comunicativo, comprobación y recuperación posterior.
- Las dos últimas preguntas ya no consisten en elegir o completar una única forma: se pide producir una pregunta y una presentación completas. Se admiten las variantes explícitamente incluidas; no se pretende evaluar texto libre general.
- Una visita al cuaderno durante una pregunta pendiente se registra como ayuda observada. No se afirma que la ausencia de esa visita garantice autonomía absoluta.
- La escucha conserva la clasificación más conservadora si se usa la alternativa escrita en cualquier intento. La práctica oral permanece autodeclarada.
- El repaso de tres situaciones nuevas se abre el siguiente día local; registra una respuesta inicial por ítem y su corrección, no el texto. Es una primera comprobación de recuperación, no retención consolidada.
- El mismo almacenamiento por perfil conserva la aventura, sus ayudas y el repaso. El contenido tiene versión 4, de una rama de desarrollo no publicada; estados de versiones anteriores de este piloto se reinician, sin migrar ni alterar las sesiones históricas del módulo.
- Se añade una comprobación Chromium sobre la compilación real, en 1440×900 y 390×844: navegación, error/reintento, recarga, alternativa de lectura, cuaderno, variantes, cambio de día y resultados. El workflow conserva capturas. No equivale a una revisión visual humana ni a validar audio en un dispositivo real.

## Revisión lingüística focalizada (6/12/2026)
Autorrevisión no ciega; no equivale a aprobación independiente del conjunto.
- ZUZENDU: «agur» no debe considerarse una respuesta incorrecta por el mero hecho de ser un encuentro. Euskaltzaindia, *Euskararen Gramatika*, 2.17, lo incluye entre las interjecciones de saludo; el EHHE documenta su empleo al encontrarse en la tradición septentrional y al despedirse en la meridional. Se retira el distractor y se contextualiza la traducción «adiós» en la escena. Fuentes consultadas: https://www.euskaltzaindia.eus/index.php?Itemid=1675&kodea=0217&lang=eu-ES&option=com_liburuak&task=gramatika ; https://www.euskaltzaindia.eus/index.php?Itemid=&lang=eu-ES&mark=009-02&option=com_ehhe&task=hiztegia .
- ZAIN: calibración por edad, revisión independiente de todas las actividades, pruebas con alumnos y validación de una voz vasca en un dispositivo real.

## Refinamiento de la experiencia
- Portada y escena de llegada reutilizan la ilustración oficial del pueblo costero del repositorio. El diálogo se representa como conversación con traducción de consulta voluntaria.
- Las actividades declaran tres fases consecutivas (descubrir, practicar, utilizar), independientes de la clasificación académica.
- Tras el primer fallo se ofrece una pista contextual; el modelo o explicación completa aparece tras resolver o a partir del segundo error.
- El repaso aplaza las correcciones hasta terminar sus tres ítems, para evitar que una respuesta anterior revele la siguiente. Su informe muestra correcciones por ítem y separa una consulta al cuaderno registrada del resultado de la primera respuesta. No garantiza ausencia de ayuda externa.
- No se añaden aventuras ni se alteran respuestas válidas, IDs, estados históricos o versión 4. Las mejoras de presentación no reinician el progreso.

## BIRA-06 — Refuerzo y comprensión escrita
- Se mantiene la aventura existente (versión 4) y sus registros. No se amplía escucha ni expresión oral. Se incorpora una lectura vinculada, disponible después de completar la aventura, con tres mensajes y tres preguntas, vocabulario de consulta y justificación al finalizar.
- Se añade un tutor de reglas deterministas: detecta errores al primer intento, errores del repaso y consultas registradas por tema (saludos, izan, preguntas con nor). No infiere una competencia general ni un nivel; el refuerzo no borra evidencia histórica.
- Ocho ejercicios de refuerzo separados de evaluación (dos de saludos, tres de izan, tres de nor). Una práctica puede repetirse sin cambiar el resultado original; su estado se normaliza con el progreso local. No se guardan las respuestas libres.
- El cuaderno permite abrir la ficha exacta desde un error y regresar a la actividad anterior. Desde las fichas se puede abrir práctica asociada. Las consultas y la navegación a ayuda durante ejercicios se mantienen como ayuda observada, no garantía de independencia absoluta.
- El material nuevo es de autoría propia, adaptado al mismo contexto de la misión. Revisión lingüística/pedagógica independiente pendiente. No se modifica la base editorial ni se sincroniza progreso remoto.

## BIRA-07 — Laboratorio reutilizable
- 12 actividades originales y 10 mecánicas de presentación, con cinco formatos de corrección: ordenar, campos escritos, selección por filas (incluye emparejamiento y clasificación), respuesta escrita acotada y selección simple.
- Cada actividad tiene identificador, versión, tema, instrucciones en tres idiomas, pista y explicación; puede enlazar una ficha gramatical existente. Las actividades de orden reconstruyen un modelo explícito, sin afirmar un orden único del euskera.
- El laboratorio es práctica libre vinculada a la primera aventura. Los resultados son separados de la evaluación, conservan primer y último intento, resolución y consulta de ayuda, no guardan textos o elecciones del alumno. No otorgan nivel ni cambian XP, lectura o repaso. Las actividades guiadas aceptan variantes explícitas; no se evalúa redacción abierta.
- El tutor incorpora errores de laboratorio por tema y distingue comprensión lectora de gramática. El cuaderno y el tutor abren actividades filtradas; una consulta desde una actividad vuelve a esa actividad. El material original requiere revisión lingüística y pedagógica antes de aprobación general.
- Sin cambios en Supabase ni en escucha o expresión oral. Se mantiene la versión de misión existente y el historial local.

- La prueba de navegador recorre las doce actividades en ambos tamaños de pantalla, verifica filtros, reordenación, campos incompletos, exclusión de duplicados en emparejamientos, clasificación reutilizable, variantes escritas, acceso exacto a gramática, retorno, registro de ayuda, recomendaciones de lectura y restauración tras recargar. Comprueba que la aventura, lectura anterior y práctica anterior no cambian.

## BIRA-08 — Banco pedagógico y transferencia controlada
- Se mantienen los doce ejercicios previos y se incorporan 24 actividades originales: 16 de aprendizaje/práctica/refuerzo (4 por tema) y 8 de comprobación (2 por tema). Total: 28 ejercicios libres y 4 comprobaciones de dos ítems, 36 actividades.
- Metadatos internos: objetivo, competencia, dificultad ordinal 1–3, misión, concepto, versión y referencia de origen. La nomenclatura curricular no se renderiza. La dificultad no ha sido calibrada con alumnado.
- La preparación exige resolver los dos ejercicios nuevos de descubrimiento y práctica de cada concepto. La comprobación tiene ítems distintos, registra exclusivamente la primera respuesta y muestra correcciones al completar ambos. No se mezcla con la práctica libre ni se infiere dominio; no es un examen seguro ni acredita ausencia de ayuda externa.
- El tutor incorpora fallos de comprobaciones finalizadas, distingue lectura y gramática, y conserva la evidencia histórica. La práctica sugiere el siguiente ejercicio del mismo tema, priorizando errores pendientes y orden pedagógico. No altera misión, repaso, lectura ni XP.
- Fuentes revisadas: Lexikoa, grupo ez-a1a2-a1-nor-naiz (43 entradas aprobadas en revisión, estado editorial borrador); Hitzbira commit 93036f47061585dad697f52430173b064ea61186, bidea/data.js (P1 y a1a2-k2-i1); Sustrai Irakurmena commit 80706d8ad161a30a529158e64234bd7f0777ca85, reading-kit.js, app.js, jokoak/zinok/core.js, jokoak/mintzakats/core.js y jokoak/teusk/core.js. Se reutilizan patrones de contexto, corrección, exclusión de distractores y modo práctica/comprobación mediante el motor Bira. Diálogos, textos, instrucciones y respuestas son de nueva autoría; no se copia contenido adulto ni borradores de fuentes.
- Revisado también el generador de crucigramas de Sustrai (admin/gurutzegramak/crossword-engine.js y documentación); su integración requiere una actividad de cuadrícula específica y queda fuera de BIRA-08. Sin audio, voz, nuevas aventuras, sincronización ni cambios de Supabase. Revisión lingüística y pedagógica independiente pendiente.

- Cobertura de navegador ampliada a los 28 ejercicios libres y las cuatro comprobaciones (8 ítems) en escritorio y móvil; caso de error y consulta gramatical, bloqueo previo a la preparación, reanudación tras recargar, filtros por objetivo y no alteración del progreso anterior. El hueco de lectura mantiene el texto fuente junto a la pregunta, siguiendo el patrón revisado de Sustrai Reading Kit.

## BIRA-09 — Biraren istorioak
- La primera serie es «Portuko gutun misteriotsua». Conserva «Portuko mezuak» como prólogo y utiliza su evidencia previa sin migración ni reinicio. Tres capítulos nuevos de autoría propia (relato, diálogo, relato), nueve preguntas y un arco narrativo con Lide, Peru, Bira, Ane e Iker que conduce hacia el bosque. No se crean aventuras curriculares nuevas.
- Patrón reutilizado: Sustrai Irakurmena, commit 80706d8ad161a30a529158e64234bd7f0777ca85, reading-kit.js y app.js (contexto, respuestas, huecos, justificación); se reutilizan también los controles y evaluador de BIRA-07. No se importa material de adultos. Los capítulos comparten la ilustración costera original del repositorio; no se han generado ilustraciones específicas.
- Los capítulos se desbloquean por finalización del anterior, no por puntuación, para sostener la motivación. Cada pregunta conserva el primer resultado; las correcciones solo aparecen al acabar el capítulo e identifican los párrafos de evidencia. Se puede consultar el texto; abrir el vocabulario queda registrado como ayuda desde ese momento. No se guarda texto del alumno. No se atribuye el resultado a dominio gramatical ni se acredita lectura autónoma.
- Gramática y práctica enlazadas al final de cada capítulo; tutor recomienda releer capítulos con errores. Los datos se guardan por capítulo, versión e ítem dentro del progreso local existente; se validan prefijos y prerrequisitos, y se conservan las extensiones previas.
- Se incorporan instrucciones en tres idiomas y textos en euskera. Dificultad interna ordinal no calibrada; sin etiquetas MCER visibles. La revisión lingüística y pedagógica independiente sigue pendiente. La continuación en el bosque aún no está escrita. Sin ampliación de escucha/voz, Supabase o sincronización.

## BIRA-10 — Bosque: ampliación coordinada
- Tres fichas originales (izan plural, non/egon y nora/joan), tres conceptos del laboratorio, 12 ejercicios libres y 6 preguntas de comprobación nuevas. Total del laboratorio: 40 actividades de aprendizaje y 14 ítems de comprobación, distribuidos en siete temas. Referencia curricular de Hitzbira: bidea/data.js, commit 93036f47061585dad697f52430173b064ea61186, a1a2-k2-i2, A1-3-8 y A1-5-5.
- Tres capítulos de continuación de la historia: el cruce, la casa pequeña y la segunda pista. El relato pasa del puerto al bosque y prepara la llegada a la plaza. Nueve preguntas nuevas con evidencia textual, reutilización de ilustraciones existentes del bosque. Total: seis capítulos y el prólogo. No se modifica la versión de las actividades anteriores ni se reinicia su evidencia.
- Se enlazan las fichas al laboratorio y al tutor. Resolver al menos una actividad relacionada registra la regla como trabajada (no dominada). Nuevas recomendaciones por tema basadas en errores del laboratorio y comprobaciones. No se cambian datos de Supabase, audio, autenticación ni producción. Revisión lingüística y calibración independiente pendientes.

## BIRA-11 — Herriko plaza: mercado, reloj y llaves
- Siete fichas nuevas: nondik (origen), nire/zure/haren, artículo determinado NOR singular/plural, demostrativos, ukan (NOR-NORK y número del objeto), números de 1 a 10, adjetivos. Se explicita que -ak no es exclusivamente plural y que bi tiene variantes de posición; las actividades escritas se limitan a modelos concretos. Los nuevos recursos son de autoría propia, pendientes de revisión independiente.
- 42 ítems nuevos (28 actividades de descubrimiento/práctica/refuerzo, 14 comprobaciones). Total del banco: 68 actividades libres y 28 ítems de comprobación, 96 actividades en 14 temas. 12 fichas gramaticales. Las fichas enlazan con el laboratorio y el tutor incorpora errores por tema. No se modifican los IDs/versiones previos.
- Cuatro capítulos que continúan la historia desde el bosque: el gran reloj, la mesa del mercado, las tres llaves y el secreto de la torre. Doce preguntas, evidencia textual y glosarios. Total: 10 capítulos más prólogo. Se utiliza la ilustración existente de la plaza. La cima queda como continuación aún no escrita.
- Patrones consultados: Hitzbira bidea/data.js (93036f47061585dad697f52430173b064ea61186), A1-1-2, A1-3-4, A1-5-1, a1a2-k2-i3, G1-3-2 y G1-3-7; no se importan fichas editoriales ni ejercicios adultos. Sustrai Irakurmena aporta el patrón de lectura y evidencia ya integrado. Sin cambios en Supabase ni en escucha/expresión oral.
- Corrección CI: el runner Node 24 no resuelve los imports TypeScript sin extensión de los datos nuevos; se utiliza el cargador tsx ya instalado para el test de navegador. Se amplían las pruebas de banco y capítulos, incluida la conservación del prefijo de seis capítulos completados. Las nuevas actividades son una ampliación de desarrollo de la primera unidad, no una certificación curricular ni una nueva aventura guiada. No se publica producción sin validación.

- Ajuste del test de catálogo: selección por título exacto del ejercicio, evitando coincidencias parciales como «Destinos». Prueba adicional de acumulación de las siete reglas nuevas sin alterar la aventura ni la evidencia histórica.

## BIRA-12 — Esaldietatik istorioetara
- Ocho fichas, 32 prácticas y 16 preguntas de comprobación; 100 prácticas, 44 comprobaciones, 20 fichas y 22 temas en total. Cuatro nuevos capítulos de la cima (12 preguntas), hasta 14 capítulos y prólogo. Se cierran las pistas del primer arco sin reiniciar el progreso. La asignación A1/A2 es interna y provisional; los contenidos de destinatario, pasado y conjunciones requieren especial atención a los prerrequisitos.
- Biblioteca editorial de Drive localizada: material de Euskaltzaindia (Euskararen Gramatika 2021, EGLU I–VII, Euskal aditz batua), Euskal Gramatika Osoa, KURRIKULUM. Se han leído Aditzak lehenaldian (selección contextual de formas), WORLD BANK ADITZAK v0.1 (distinción de tiempo, aspecto y persona; 123 candidatos con estados de revisión), WORLD BANK B2 GRAMATIKA 1–88 v0.1 (contraste de juntagailuak y lokailuak, dativo y concordancia, pasado). Solo patrones de aprendizaje adaptados y ejemplos originales; no se copian pasajes de adultos ni se publican candidatos. La biblioteca normativa se ha localizado, no contrastado página a página. No se incluyen IDs privados de Drive en el repositorio ni se necesita Drive en runtime.
- Pendientes revisión lingüística independiente, derechos de cualquier futuro contenido importado, secuencias curriculares separadas de la primera misión, calibración real con alumnado. Sin modificaciones de Supabase, audio, autenticación ni producción.

- Catálogo agrupado por cuatro objetivos comunicativos, buscador por título y tema (insensible a mayúsculas y diacríticos), filtros combinables, navegación al itinerario al seleccionar grupo o tema y carga incremental en lotes de 12 tarjetas. Los grupos no sustituyen el currículo interno ni muestran niveles. Pruebas de cobertura de grupos y búsqueda, y ajuste de las pruebas de navegador al nuevo acceso.
