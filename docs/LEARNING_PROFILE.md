# Perfil pedagógico longitudinal de Kimu — piloto v1

## Modelo de evidencia

- Los tres tutores conservan su propio estado y calendario, sin una nota global, ranking de aptitud o modificación de XP.
- La traza común versionada se añade a cada objetivo: fecha local, modalidad, número de intentos y resultados satisfactorios. En Ku y Bira la unidad es la respuesta, en Doinu el bloque que cumple el criterio de su tarea. No se comparan esas unidades entre sí.
- Un avance real de etapa del tutor registra una comprobación. Si consta una comprobación previa y la continuidad de las observaciones, se registra el intervalo desde el último día de práctica observado; no el intervalo que estaba programado. Si falta evidencia, el intervalo queda desconocido. Una práctica anticipada reduce el intervalo observado. Esto no demuestra ausencia de práctica fuera del sistema ni dominio de toda una competencia.
- La evidencia histórica de una comprobación tras 14 días o más puede coexistir con un repaso actual pendiente. Los errores posteriores no borran esa comprobación histórica.
- Las dificultades repetidas requieren resultados no satisfactorios en al menos dos fechas observadas. Se conservan por separado los indicios de Ku en variantes controladas; no se diagnostican causas, trastornos ni capacidades individuales.
- La comparación de modalidades de Bira usa formas observadas en ambas modalidades, al menos cinco intentos por modalidad y dos fechas; es descriptiva, no controlada. Las demás modalidades muestran resultados y tamaño de muestra, no un estilo de aprendizaje fijo. En música se muestran éxitos por bloque, no aciertos individuales ni precisión instrumental general.
- Las etapas anteriores siguen disponibles como evidencias del tutor. No se reconstruyen fechas, intervalos o resultados históricos a partir de contadores acumulados.

## Interfaz

El panel Mi perfil de aprendizaje se integra en el panel existente del alumno, antes de las estadísticas de actividad y recompensas. Incluye resumen separado por guardián, estado del objetivo, comprobaciones fechadas, indicios repetidos, resultados por modalidad, filtros y paginación. Los próximos objetivos proceden del coordinador diario y planificador semanal; el acceso vuelve al itinerario, conservando su lógica y el registro de inicio. No crea una planificación paralela.

## Persistencia y privacidad

Se guarda una traza compacta de hasta 16 fechas por objetivo, con una ventana de 180 días respecto a su última observación; la vista filtra los últimos 180 días respecto a hoy. El almacenamiento sigue siendo local, sujeto a las limitaciones de espacio y del origen web. No se guardan respuestas libres, grabaciones, nombres adicionales ni datos remotos. Restablecer el progreso de cada tutor restablece su traza.

La copia JSON v1 añade opcionalmente el tutor de Bira y la memoria semanal si incluye las tres materias. Los estados de Ku y Doinu ya forman parte del progreso de sus materias. Restaurar una materia sustituye su historial; en una copia antigua de euskera sin tutor se retira la memoria previa de Bira para no mezclar historiales. El itinerario diario se invalida al restaurar materias. La memoria semanal se restaura con una copia completa que la incluya; en una restauración parcial o antigua se reinicia. No se sincronizan perfiles, dispositivos ni cuentas.

## Validación

Pruebas de intervalos reales, errores en días distintos, muestras, comparaciones, rondas de los tres tutores, migración, límites y copias. Pendiente comprobar interfaz y almacenamiento con uso intensivo y obtener revisión pedagógica independiente. El perfil constituye la base del futuro panel de familias/profesores, no una evaluación escolar certificada ni un sistema de acceso de terceros.
