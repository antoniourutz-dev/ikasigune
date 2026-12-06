# Ku — Tutor matemático adaptativo (piloto v1)

## Alcance

Se conserva el currículo existente de 63 temas (25 Exploradores, 22 Constructores y 16 Estrategas). El mapa organiza todos los temas de la etapa seleccionada, mantiene las actividades anteriores y añade relaciones orientativas de prerrequisitos. Estas relaciones no son un currículo homologado y no bloquean el aprendizaje.

El banco de comprobación escrita contiene 21 familias parametrizadas (hasta 48 variantes por familia): multiplicación, aritmética, cálculo mental, redondeo, fracciones, decimales, unidades, recetas/proporciones, división, área, problemas cotidianos, enteros, jerarquía, operaciones con fracciones, porcentajes, estimación, ecuaciones, problemas de proporcionalidad, cálculo mental porcentual, Pitágoras y modelización. El alcance se limita a estas familias; los otros temas conservan la práctica habitual y el registro de primera respuesta.

## Evidencias y diagnóstico prudente

- La práctica habitual registra la primera respuesta numérica válida antes de la segunda oportunidad y separa escritura/selección y uso de pistas. No modifica la semántica histórica de XP ni de los resultados oficiales.
- El tutor propone tres ejercicios escritos distintos sin opciones, con pistas voluntarias y explicación tras responder. Solo se conserva la categoría observada, contadores y claves de ejercicios generados, nunca el texto de la respuesta del alumno.
- Una coincidencia con un resultado erróneo previsto sugiere un aspecto a comprobar; no demuestra la estrategia seguida. Dos variantes diferentes sin pista permiten mostrar el patrón como indicio repetido. No se diagnostican causas a partir de errores genéricos.
- Para avanzar una etapa se requieren dos respuestas correctas, distintas, sin pista, en un día de repaso. Máximo un avance por día y tema; respuestas anticipadas no adelantan el calendario, errores reinician la etapa. Intervalos 1/3/7/14/30 días. No se otorga crédito de recuperación a las opciones ni a la práctica ordinaria.
- La evidencia de retención se refiere al banco y a los procedimientos practicados, no al dominio de un tema completo ni a una certificación. No se mide velocidad ni se afirma verificar que el cálculo se hizo mentalmente.

## Navegación, coordinación y datos

En la ruta matemática aparece Tutor de Ku. El botón Practicar ahora dirige al repaso pendiente cuando existe; el tutor incluye el mapa, recomendaciones de base y enlaces a la práctica habitual. Kimu prioriza un tema pendiente de Ku y lo abre mediante `#/matematicas?view=tutor&topic=...`. Tres intentos escritos nuevos del tema completan ese bloque de práctica, incluso si hay errores; la retención requiere sus propios criterios.

El estado versionado `kuTutor` se guarda dentro del objeto local de progreso de matemáticas. Las estadísticas antiguas siguen siendo utilizables sin inventar historial de recuperación. Restablecer el progreso restablece también el tutor. No se modifican Supabase ni la producción.

## Validación

`kuTutor.test.ts` y `kimuDirector.test.ts` cubren grafo, banco, equivalencias numéricas, hipótesis, repaso, persistencia e integración. Revisar visualmente móvil/escritorio y obtener una revisión pedagógica independiente de las familias, pistas y prerrequisitos antes de presentarlo como validado. Quedan pendientes la granularidad dentro de cada tema y la observación directa de todos los minijuegos, laboratorios y procedimientos de resolución.
