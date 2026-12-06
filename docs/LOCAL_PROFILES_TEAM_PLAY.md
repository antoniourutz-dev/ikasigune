# Perfiles individuales y juego de grupo — piloto local

## Identidad en el dispositivo

- El perfil inicial `principal` conserva exactamente las claves de progreso previas y su base de datos de medios. Los perfiles nuevos se crean vacíos, con alias e ID aleatorio, sin duplicar registros del perfil anterior.
- El selector está disponible desde la portada y el panel del alumno. La selección se mantiene en sessionStorage por pestaña; para cambiar de alumno se recarga la aplicación y se vuelve al campus. La identidad activa es inmutable durante la vida de la aplicación para evitar que las escrituras tardías de un módulo anterior alcancen el perfil nuevo.
- Cada perfil utiliza su propio espacio de nombres para las tres materias, tutor de Bira, planificador, memoria longitudinal, itinerario diario, preferencias y copias. Los medios musicales importados usan una base IndexedDB separada. No se toca el contenido curricular compartido.
- La copia de seguridad sigue siendo de un único alumno (el activo). No exporta todos los perfiles ni los archivos de medios de IndexedDB. Restaurarla reemplaza las materias incluidas solo del perfil activo, con las reglas anteriores de invalidación. No mezclar copias de diferentes personas.
- El registro admite hasta 12 perfiles locales, incluidos el inicial. Una pestaña nueva sin selección abre el perfil inicial. Dos pestañas con el mismo perfil pueden tener conflictos de escritura; utilizar una pestaña por alumno. No hay sincronización ni borrado selectivo desde la interfaz en este piloto.
- La separación es funcional, **no es autenticación ni una frontera de seguridad**. Cualquier persona con acceso al navegador puede seleccionar un perfil, acceder a almacenamiento o exportar datos. Usar alias ficticios; no introducir datos personales de menores en este piloto. Se mantienen los datos en el origen web actual; las URL de preview tienen almacenes distintos.

## Juego compartido

Desde el campus, Jugar en equipo abre Reto de los guardianes. Hay dos modalidades: cooperación de 2–4 jugadores, con una puntuación común, y duelo de dos equipos, con seis turnos por equipo. Cada partida tiene 12 preguntas distintas (cuatro por mundo). Se rotan las materias para que cada participante tenga contacto con las tres. No hay cronómetro. Los jugadores pueden hablar, razonar y pasar para consultar la explicación.

Se reutilizan las familias diagnósticas de Ku (Exploradores o Constructores), las formas del catálogo piloto de Bira (A1/A2/B1) y las preguntas textuales del banco Music Trivia. Las preguntas que necesitan sonido no se reutilizan sin sonido. Se conserva la respuesta fuente y se muestra explicación al terminar cada turno. Matemáticas conserva los enunciados en castellano.

El estado de partida es efímero y no contiene IDs de alumnos. No se otorga XP, no se modifica ningún tutor o repaso ni se atribuye acierto o error al alumno que está conectado. Los resultados del grupo no son evidencias individuales. No hay sala online, comunicación, ranking público ni historial de partidas. Una recarga o cierre pierde la partida.

## Siguiente frontera: cuentas y permisos reales

Antes de permitir seguimiento desde otro dispositivo o de publicar un panel de adultos:
1. Identidad de adulto autenticada y creación/vinculación controlada de perfiles de menores. Los perfiles locales no son cuentas verificadas.
2. Relación explícita de familia con cada menor, y relación docente con grupos/alumnos asignados por un centro; autorización del servidor por cada lectura/escritura, revocable y limitada por finalidad.
3. Separación de roles: alumno accede a sus actividades; familia solo a sus hijos vinculados; docente solo a los alumnos asignados; administración técnica con privilegios mínimos. Ningún enlace compartido, alias, parámetro URL o selector cliente concede acceso.
4. Sincronización con IDs de eventos, versionado y detección de conflictos. Exportación, corrección, eliminación, plazos de conservación, revisión de seguridad y privacidad de menores antes de tratar datos reales.
5. Paneles diferenciados de adultos a partir del modelo de evidencias, con informes descriptivos, no rankings de aptitud o diagnósticos. Los permisos se prueban con cuentas no vinculadas y revocadas, no solo con la interfaz.

Esta fase no crea cuentas, sesiones de adulto, autorización de servidor, conexiones nuevas ni tablas remotas. El modelo de permisos anterior es una especificación pendiente, no una funcionalidad existente.

## Validación

`localProfilesAndTeam.test.ts` comprueba el espacio de nombres, conservación del perfil original, selección por pestaña, creación fallida, turnos y bancos de los tres mundos, duplicación de respuestas y ausencia de accesos al almacenamiento desde la partida. También detecta usos directos de localStorage en los módulos. Revisión visual, táctil y de aislamiento en navegador real pendiente.
