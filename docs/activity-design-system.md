# Sistema de diseño de actividades · fase 2.2

Los componentes de `src/campus/ui/ActivityUI.tsx` son presentacionales. No determinan el dominio, los XP, la modalidad de una evidencia ni cuándo se guarda un intento.

- `activityStyles(subject)`: superficies, preguntas, campos, opciones, acción primaria y secundaria. Ku conserva violeta, Doinu cobre y Bira turquesa; los estados de respuesta son independientes del color de materia. Controles de al menos 44 px de alto y foco visible.
- `ActivityProgress`: posición y recuento real de pasos completados (0…total), proporcionados por la materia.
- `ActivityHint`: orientación o aviso, no registra ayuda por sí solo.
- `ActivityFeedback`: texto e icono para correcto, asistido, reintento, incorrecto y solución consultada; anuncio de estado y acción separada. Mostrar con texto los reintentos, ayudas registradas y cambios de modalidad cuando el evaluador disponga de esos datos.
- `ActivityMetrics`: valores y denominadores proporcionados por el evaluador. Los XP tienen categoría de recompensa, no calificación.
- `ActivitySurface`: estructura visual de pregunta, respuesta y resultado. Se conservan partituras, audio, diagramas, textos y personajes.
- `canUseActivityShortcut`: no interceptar activación nativa ni edición de controles.

Adopción inicial: práctica adaptativa y tutor Ku; contenedor de juegos musicales, lectura de notas y lanzamiento del tutor Doinu; aventura guiada, repaso y taller de práctica Bira. Los juegos especializados mantienen su interacción propia. Pendiente: extender las opciones y retroalimentación internas al resto de juegos, laboratorios, actividades de ritmo, Arena y revisión humana de accesibilidad y traducciones. No se cambian contratos de persistencia ni criterios de evaluación.

Validar cada migración con acierto, error, ayuda/segunda oportunidad, resultados, modo teclado, móvil, persistencia y regresiones existentes. En las actividades auditivas respetar el acceso al estímulo y distinguir lectura de escucha. En actividades que difieren las correcciones hasta el final, no introducir feedback inmediato.
