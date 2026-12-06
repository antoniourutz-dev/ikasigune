# Plan de alumnos registrados — propuesta para el siguiente ciclo

Estado: diseño para revisar; este PR no crea cuentas, backend ni migraciones de datos.

## Objetivo y límites

Permitir que cada alumno continúe su progreso en distintos dispositivos sin mezclarlo con el de sus hermanos o compañeros. Las identidades, permisos y evidencias deben controlarse en el servidor. Un apodo local y la pestaña Familias y Docentes no son autenticación ni autorización.

Primero hay que acordar qué piloto arranca: familias, un centro, o ambos con ámbitos separados. No asumir que una familia puede leer datos escolares, ni que un docente puede leer práctica doméstica, sin una relación explícita y una finalidad acordada.

## Modelo recomendado para 8–13 años

- Cuenta adulta verificada para familia o personal del centro. Recuperación de acceso y protección reforzada para personal con permisos amplios.
- Perfil infantil seudónimo, sin exigir correo al niño ni fecha de nacimiento completa por defecto. Guardar solo la franja necesaria para las actividades.
- Acceso del niño mediante un mecanismo apropiado para el contexto, por decidir: perfil desde sesión familiar o código escolar con credencial individual. Un código de clase no basta para leer o modificar todos los alumnos.
- La sesión infantil nunca hereda el permiso de administración del adulto. Cambiar a gestión familiar requiere reautenticación; ocultar botones no basta.
- Mostrar siempre quién está usando el dispositivo. Cerrar sesión y cambiar alumno limpia cachés, datos temporales, consultas y audio del perfil anterior.
- Mantener exploración como invitado, indicando que su progreso es local y no se sincroniza.

## Roles y autorización

| Actor | Acceso propuesto | Denegaciones obligatorias |
| --- | --- | --- |
| Alumno | Actividades y progreso de su perfil | Otros alumnos, gestión familiar, datos de clase |
| Responsable familiar | Perfiles vinculados explícitamente y gestión doméstica | Hijos de otra familia; datos escolares sin vínculo autorizado |
| Docente | Alumnos y tareas de sus grupos activos | Otras clases o centros; actividad doméstica por defecto |
| Administrador de centro | Altas y asignaciones dentro de su centro | Otros centros; uso comercial de perfiles |
| Soporte | Acceso mínimo temporal y registrado solo cuando sea necesario | Lectura indiscriminada o suplantación sin trazabilidad |

Comprobar estos permisos en cada lectura/escritura del servidor, incluidas exportaciones, archivos y enlaces compartidos. Probar acceso por ID ajeno y relaciones revocadas. La selección de un perfil en localStorage no concede acceso.

## Entidades mínimas y relaciones

- accounts: identidad autenticada adulta, estado y preferencias mínimas.
- students: ID estable, apodo, franja opcional, estado y ámbito de creación.
- guardian_links: cuenta, alumno, vínculo verificado, ámbito y fecha de revocación.
- organizations, memberships, classes, enrollments: centro, personal, grupos y pertenencias con vigencia.
- assignments: tarea, grupo o alumno y configuración de ayudas/tiempo.
- activity_sessions: alumno, actividad, versión de contenido, origen y estado.
- response_events: event_id, session_id, student_id, ordinal de pregunta/respuesta, resultado, ayuda, fecha de ocurrencia y recepción, versión del esquema.
- progress_projections: agregados derivados y versionados, nunca la única evidencia.
- import_receipts: importación, perfil destino, estado, versión y digest para evitar duplicados.
- audit_events: cambios de vínculo, acceso administrativo, exportaciones y borrado. No copiar respuestas infantiles en logs generales.

IDs y claves ajenas no sustituyen autorización. Establecer separación por alumno y centro en el servidor y en las políticas del almacenamiento elegido. La tecnología de autenticación y base de datos queda pendiente de elección; este documento no autoriza crear infraestructura.

## Evidencia, migración y sincronización

1. Definir contrato de evento común. Conservar respuesta inicial, reintentos, ayudas y resultado final como dimensiones distintas; no usar XP como dominio.
2. Transacciones e idempotencia: reenviar event_id no duplica intentos ni recompensas. El servidor valida actividad, límites y secuencia; no confía en un total de XP enviado por el navegador.
3. Migración voluntaria desde invitado: mostrar resumen y perfil de destino, pedir confirmación y conservar una copia local antes de importar. Un navegador compartido puede contener actividad de varias personas; no atribuirla automáticamente.
4. Históricos importados se identifican como heredados y no verificables. No reconstruir fallos ausentes ni elevarlos a evaluación oficial. La práctica nueva conserva su versión y fecha de inicio.
5. Sincronizar eventos y derivar agregados. No sobrescribir el perfil completo con la última copia de localStorage. Probar dos dispositivos, reintentos, duplicados, orden alterado y desfase de reloj.
6. Si se permite uso sin conexión, cola separada por alumno; nunca enviar al alumno B eventos pendientes del A tras cambiar sesión. Definir expresamente qué ocurre con eventos tras revocar un vínculo o eliminar un perfil.
7. Restablecer copias de una cuenta en servidor requiere autorización del propietario y transacción; no debe reutilizarse la restauración local como permiso para escribir datos remotos.

## Privacidad y operación antes del piloto

Documentar responsable y encargados según el contexto familiar/escolar, base jurídica por finalidad, información a menores y adultos, proveedores y transferencias, conservación, cierre de curso, exportación y borrado con propagación a copias y colas. Revisar necesidad de evaluación de impacto con el responsable de privacidad. No activar analítica identificable o publicidad como requisito de acceso.

Definir verificación del vínculo familiar/escolar, invitaciones de un solo uso con caducidad, recuperación de credenciales, revocación de sesiones, límites de intentos y respuesta ante pérdida de un dispositivo. No registrar contraseñas, tokens, nombres completos ni contenidos privados en logs.

## Entregas y puertas de aceptación

1. Decisiones de producto y privacidad: contexto piloto, responsables, datos mínimos, matriz de roles y políticas aprobados.
2. Identidad y aislamiento: alta adulta, perfiles infantiles, sesión y revocación. Pruebas negativas entre dos familias, dos centros y roles diferentes; cero acceso cruzado.
3. Persistencia remota: contrato versionado de eventos y proyecciones. Reenviar una respuesta diez veces debe producir un único evento contabilizado.
4. Migración y dispositivos: importar dos veces no duplica datos; salir y entrar con otro alumno no mezcla colas, cachés ni resultados; un fallo de importación conserva el estado anterior.
5. Piloto: entorno separado de producción, datos de prueba, recuperación ensayada, exportación/borrado verificados y soporte definido.

## Decisiones que requieren acuerdo antes de implementar

- ¿Piloto doméstico o escolar primero? Recomendación: un ámbito inicial, con registro preparado para extenderse sin mezclar permisos.
- ¿Quién da de alta y vincula al menor? ¿Cómo se resuelve una disputa o vínculo revocado?
- ¿Qué pueden compartir familia y escuela? Recomendación: acceso separado por defecto.
- ¿Se requiere uso sin conexión y en dispositivos compartidos?
- ¿Qué proveedor, región, contratos y presupuesto operativo se aprueban?

No se necesitan respuestas para revisar la fase 0; sí antes de activar el registro real.
