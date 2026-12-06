# Kimu — Planificador semanal (piloto v1)

## Función

Kimu utiliza el coordinador diario existente y las fechas reales de los tutores de Ku, Doinu y Bira. No modifica calendarios, XP, resultados oficiales ni competencias de los módulos. El itinerario diario guardado conserva prioridad sobre los cambios de configuración semanal.

- Semana de lunes a domingo, con previsión de la semana siguiente. Los repasos vencidos aparecen en hoy; cada fecha futura refleja únicamente las fechas conocidas, no una simulación de aciertos o retrasos.
- Configuración inicial: cinco días (L–V), 15 minutos orientativos. Se pueden elegir 3 días (L/X/V), 5 o 7 y sesiones de 5/10/15 minutos. Los días flexibles permiten descansar o realizar un repaso opcional de 5 minutos. No hay acumulación de minutos ni bloqueo del juego libre.
- La previsión muestra el enfoque por guardián y una muestra de los objetivos concretos ya programados. Se equilibra por bloques registrados, no por XP ni por el número bruto de formas (las unidades de los tutores no son comparables).
- Al planificar el día, los repasos programados tienen prioridad; el equilibrio semanal y la previsión ajustan el orden. Se mantienen los objetivos pendientes del coordinador anterior.

## Introducción de contenidos

Cuando no hay repaso pendiente, hay un día de estudio y no se ha recomendado reducir la carga, puede proponerse un objetivo explícito todavía no observado en el tutor: tema de Ku de la etapa actual, competencia concreta de Doinu o forma de Bira del mundo/nivel actual. Se prefieren conocimientos previos comprobados; los prerrequisitos son orientativos, no certificaciones ni bloqueos. Se reutilizan juegos/laboratorios y su feedback; no se generan temarios paralelos ni se asignan contenidos futuros como obligaciones cerradas. Las misiones generales pueden incluir otras novedades. Explorar no equivale a dominar o desconocer.

En Bira, el deep link abre la forma exacta del catálogo piloto; revelar el modelo no equivale a un intento escrito. Ku y Doinu admiten objetivos nuevos con baseline cero, sin inventar historial. Los bloques de exploración y repaso se evalúan con las reglas reales del tutor correspondiente.

## Adaptación y registro

El tiempo habitual es un máximo orientativo del plan diario. Si dos de los últimos tres recorridos observados (dentro de 14 días, al menos dos bloques, alguna práctica real) quedan parcialmente registrados, Kimu propone reducir un escalón de tiempo (15→10 o 10→5). No atribuye el motivo a cansancio, incapacidad o falta de esfuerzo. El alumno puede elegir otra duración. Las fechas sin evidencia no se usan para penalizar ni reducir automáticamente la carga.

El historial semanal guarda un registro por día de los bloques del itinerario iniciado: materia, minutos estimados, objetivo cuantitativo y evidencia observada. Se actualiza al volver al campus durante ese día y al refrescar el snapshot de progreso; no reconstruye un resultado de ayer a partir de contadores de hoy. Si no se volvió al campus antes de cambiar de fecha, la comprobación puede quedar incompleta. Solo se cuentan los bloques con evidencia suficiente para completarse, no visitas. Se conserva un máximo de 42 días del registro local. No mide tiempo real ni toda la práctica libre, no envía datos al servidor y no sustituye un historial longitudinal por alumno.

## Validación

`kimuWeekly.test.ts` cubre calendario, días flexibles, previsión, prioridad de repasos, equidad, ajuste de carga, registros observados, objetivos nuevos y estabilidad del plan. Revisión visual y pruebas de flujo real en móvil/escritorio y revisión pedagógica independiente pendientes. Los ajustes, umbrales y horarios son iniciales, no validados. No hay sincronización entre dispositivos ni planificación escolar/parental ni prueba de mejora del aprendizaje.
