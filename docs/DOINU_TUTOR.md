# Doinu — tutor musical adaptativo (piloto v1)

## Mapa de objetivos

44 objetivos operativos de siete juegos existentes: lectura (15), oído (6), dictado (9), teoría (9) e interpretación rítmica (5). Los objetivos identifican la clave/nivel, modo de oído, compás/nivel, modo teórico o patrón de interpretación que el juego realmente evalúa. Las relaciones de prerrequisitos son orientativas. No se asigna un nivel musical global ni se confunde una actividad auditiva con lectura o teoría. Los juegos mixtos, de cultura, arcade y laboratorios conservan sus estadísticas originales, pero no aportan crédito de retención al tutor v1.

## Evidencias

- Lectura y teoría: bloques completos del mismo objetivo; se contrastan total, puntuación, conceptos practicados y errores. La selección y construcción con feedback son evidencias de la tarea, no una demostración de recuerdo sin ayuda.
- Oído: seis modos independientes. Cada respuesta debe estar precedida de reproducción programada correctamente, con tiempo suficiente para el estímulo, contexto de audio activo y sonido no silenciado. En dictado se exige la finalización de la reproducción del patrón objetivo. Estos controles no demuestran que la persona haya oído el sonido.
- Interpretación: cinco patrones del evaluador existente, con recuento de pulsaciones correctas, adelantadas, tardías, omitidas y extras, y desplazamiento medio. Para la comparación piloto se fija la referencia de 80 BPM y la tolerancia de la dificultad del patrón (135/90/55 ms). La calibración y el dispositivo influyen en las mediciones. No se evalúa ejecución instrumental, afinación vocal, técnica, expresión ni interpretación de repertorio.
- Las sesiones con datos insuficientes, modos mezclados o resultados de arcade no se convierten en evidencia nueva; las actividades ordinarias siguen registrándose y otorgando sus recompensas sin cambios.

## Repaso y coordinación

Un bloque comparable con al menos el 80% de aciertos avanza una etapa en una fecha programada; en ejecución se exige además ausencia de pulsaciones extras. Los intervalos son 1, 3, 7, 14 y 30 días. Máximo un avance por objetivo y día. Un resultado bajo reabre el repaso; practicar anticipadamente no lo aplaza. La evidencia de retención (etapa >= 2 sin repaso pendiente) es específica del objetivo, no una certificación. Los umbrales son iniciales y requieren validación pedagógica.

El tutor está disponible desde la portada y navegación musical. Cada objetivo abre la actividad real; salir vuelve al tutor. Las rutas por compás/patrón son explícitas. Kimu prioriza objetivos vencidos o previstos para hoy y exige un nuevo bloque comparable del objetivo seleccionado para completar la práctica, no solo una sesión del mismo juego. La dificultad no obliga a obtener un acierto para completar el bloque de Kimu.

El estado versionado doinuTutor se guarda dentro del progreso local musical; no se infieren etapas a partir de estadísticas anteriores. Restablecer el progreso restablece el tutor. No se guardan grabaciones, audio del alumno, tiempos individuales de pulsación ni datos en Supabase. Se conservan contadores, fechas, identificadores y medidas agregadas de ejecución.

## Verificación

doinuTutor.test.ts y kimuDirector.test.ts cubren el mapa, rutas, elegibilidad, separación de competencias, calendario, rendimiento, datos antiguos y coordinación. La revisión visual, de audio real y de eficacia pedagógica sigue pendiente; no promover a producción sin comprobar móvil, escritorio, auriculares y calibración.
