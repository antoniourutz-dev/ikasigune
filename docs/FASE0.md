# Fase 0: integridad del progreso

## Definiciones

- Intento: cada respuesta distinta y no vacía enviada antes del cierre de una pregunta. El primer fallo también cuenta; repetir la misma opción fallada no crea un intento.
- Acierto: una respuesta aceptada; resolver tras fallar no concede acierto inicial.
- Respuesta asistida: respuesta emitida con pista o después de un fallo. El contador mide respuestas asistidas, no pulsaciones en el botón de pista.
- Precisión de práctica matemática nueva: aciertos / respuestas registradas desde esta actualización. No incorpora aventuras ni contadores históricos cuyos errores omitidos no pueden reconstruirse. Los contadores originales, XP y estrellas se conservan.
- Objetivo de práctica matemática: indicador interno >=80 y al menos tres respuestas registradas del tema. Es una heurística, no certificación de dominio ni aprendizaje retenido.
- Lecciones, lecturas y unidades completadas: participación. No se suman como dominio.
- No existe porcentaje global entre materias. Música informa sobre sus últimas 80 sesiones; euskera sobre sus contadores acumulados. Sus procedimientos de evaluación siguen siendo distintos.

## Restauración

La importación valida tamaño, formato y versión, muestra una confirmación con el alcance, crea un diario de deshacer antes de mutar y verifica las escrituras. Un fallo intenta revertir las claves, incluidas las ausentes. Si no puede, conserva el diario y bloquea el arranque normal hasta recuperar el estado anterior. No comunica éxito tras un fallo.

Solo se reemplazan materias incluidas. El perfil y el idioma se reemplazan; una última asignatura ausente se elimina. El resto de materias y claves ajenas se conserva. Los archivos musicales de IndexedDB no están incluidos. Cerrar las otras pestañas antes de importar: localStorage no ofrece transacciones entre pestañas; el diario protege frente a fallo/interrupción de esta operación, no frente a escritores simultáneos de otras pestañas o versiones antiguas.

Límite de entrada: 2.000.000 bytes UTF-8, tanto en el archivo como en el analizador; la exportación comprueba el mismo límite. El diario requiere espacio adicional; si no cabe, la importación no empieza. No sustituye a una copia externa ni protege frente al borrado del almacenamiento por el usuario o navegador.

## Regresiones

Las pruebas cubren envío real de práctica con error-pista-acierto, repetición y cierre; migración sin inventar evidencia; umbral común; separación entre finalización y práctica; importación válida, errores en cada escritura, recuperación tras interrupción, fallo persistente, diario corrupto, versión futura y tamaño excesivo.

Comprobación manual: enviar error y acierto en tablas; comprobar 1/2 y 0 aciertos iniciales; recargar; exportar; importar cancelando primero y aceptando después; revisar que las materias omitidas no cambian. Ejecutar solo en un perfil de prueba.

## Verificación realizada

- 171 pruebas aprobadas (27 regresiones nuevas y 144 existentes).
- Comprobación de tipos con TypeScript 5.9.3 del entorno. No se afirma validación con TypeScript 7.0.2 declarado.
- Compilación con Vite 8.4.1 y dependencias disponibles; quedan las advertencias previas de tamaño y __dirname.
- Navegador local: error, pista, acierto y panel con 50%, conservado tras recargar.
- Los fallos de almacenamiento se prueban con adaptadores aislados; no se ha provocado una cuota real agotada en un navegador de usuario.
- Rama codex/fase0-integridad desde 3ccd755. Sin despliegue.

## Revisión antes del PR

Se corrigieron bloqueo del arranque sin acceso a almacenamiento, falta de verificación del diario y de su eliminación, datos internos inválidos en importaciones, incompatibilidad entre límite UTF-8 y tamaño del archivo, fallo sin feedback al exportar y discrepancias del umbral en mapa/recomendaciones/colores.

La validación conserva los formatos actuales de composiciones (rejillas de melodía y percusión) y sesiones de euskera (campo title). No es una certificación de autenticidad de las copias ni de los resultados escolares.

El archivo vercel.json impide autodespliegues exclusivamente para codex/fase0-integridad. No se ha desplegado ni fusionado. El plan de registro de alumnos está en ALUMNOS_REGISTRADOS.md y no activa infraestructura.
