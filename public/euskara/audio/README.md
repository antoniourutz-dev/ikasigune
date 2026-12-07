# Grabaciones de Euskara · recursos locales
No hay grabaciones revisadas incorporadas en este incremento. No se distribuye ninguna voz ni se afirma que la síntesis del navegador sea una grabación validada.

Para incorporar un archivo bajo `/euskara/audio/v1/`:
1. Grabar con consentimiento y licencia explícita de distribución (persona adulta, no voces de alumnado).
2. Revisar la coincidencia literal del texto con la locución, pronunciación, naturalidad, velocidad, ausencia de pistas involuntarias y calidad sonora con una persona competente en euskera.
3. Registrar texto exacto, ruta local, lengua eu, derechos/licencia, procedencia, revisor y fecha en `APPROVED_BASQUE_RECORDINGS` de `src/modules/euskara/logic/basqueAudio.ts`. Verificar que el archivo existe y se reproduce en dispositivos reales.
4. Si cambia la frase o la respuesta, revisar el contrato de versión del catálogo: no reescribir en silencio el catálogo inmutable de Bira ni reinterpretar respuestas históricas.

La reproducción local revisada tiene prioridad; si no existe se ofrece una voz declarada en euskera por el navegador. Si no está disponible o falla, se puede leer el texto; no se atribuye comprensión oral a la lectura. No se usa una voz en castellano ni una API externa añadida por la aplicación.
