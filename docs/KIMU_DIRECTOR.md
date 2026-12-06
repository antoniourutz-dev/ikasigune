# Kimu — Dirección pedagógica del campus (piloto v1)

## Responsabilidades

- Ku: elige un tema real de la etapa matemática activa según intentos, aciertos, indicador de progreso y lista de temas pendientes. Sin evidencia suficiente propone una comprobación inicial, no diagnostica una carencia.
- Doinu: detecta conceptos musicales con bajo rendimiento registrado y selecciona una actividad relacionada a través del catálogo de juegos existente. La actividad no garantiza que se evalúe exactamente el mismo ítem musical.
- Bira: consulta el tutor de repaso espaciado y prioriza sus formas pendientes. Si no existen, utiliza el reto diario y las evidencias generales de euskera.
- Kimu: combina las propuestas, considera la antigüedad de la última actividad registrada, rota los empates por fecha y selecciona bloques según tiempo disponible. No usa XP para ordenar el itinerario.

## Itinerario diario

La pantalla Hoy con Kimu se sitúa antes del mapa. El plan de 15 minutos es el predeterminado: hasta tres materias (6/5/4 minutos). El plan de 10 minutos propone hasta dos (6/4); el de 5 propone una. Si hay menos necesidades identificadas, el tiempo estimado puede ser inferior. No es un cronómetro, no bloquea la exploración ni obliga a realizar trabajo adicional cuando no hay propuestas.

El itinerario se guarda al iniciarlo para que las actividades no cambien mientras el alumno avanza; el enlace de retorno permite retomar la primera pendiente. Caduca con la fecha local. Una etapa matemática cambiada o una pérdida de las evidencias base invalida el plan incompatible.

## Evidencias de práctica

- Matemáticas: nuevas respuestas registradas en el tema seleccionado (3 o 5 según el bloque).
- Música: un nuevo intento con preguntas en el juego relacionado, en la fecha del plan; no prueba de dominio de un concepto concreto.
- Euskera: nuevas recuperaciones escritas en las formas originalmente programadas (hasta 2 o 3 según duración y disponibilidad). Aciertos de selección no sirven de sustituto.
- Reto diario: fecha de finalización registrada por la materia.

No se cuenta la mera visita a una pantalla. Una respuesta errónea sigue siendo evidencia de práctica, no de dominio. El motor de Bira conserva por separado sus reglas de recuperación y retención. Las recomendaciones anteriores y la guía manual de seis pasos permanecen como recursos secundarios.

## Límites

El director consume datos de los módulos existentes. Ku y Doinu todavía no implementan un modelo de retención equivalente al de Bira. Umbrales de 70%, muestra de 3 intentos y ponderaciones de prioridad son reglas piloto, no validadas pedagógicamente. Los tiempos son estimaciones, no medición real. El historial es local al mismo navegador y origen web, sin sincronización entre dispositivos ni perfiles separados. No se modifican Supabase ni las métricas oficiales, XP o recompensas.

Pruebas: `src/campus/kimuDirector.test.ts`; validación de la rama con `npm run test`, `npm run lint` y `npm run build`. Antes de publicar, comprobar rutas y flujo completo de retorno en móvil/escritorio y realizar revisión pedagógica independiente.
