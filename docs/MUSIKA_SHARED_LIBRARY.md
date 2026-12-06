# MUSIKA 01D.8 — biblioteca editorial compartida (v1)

## Qué se incorpora

La biblioteca de Doinu abre en Biblioteca común / Liburutegi komuna. El catálogo editorial es de solo lectura para el alumno, compartido por todos los perfiles sin cuenta adicional ni importación. Mis archivos sigue siendo el gestor privado local (IndexedDB por perfil). No hay migración de archivos personales ni cambios de permisos o datos del alumno.

- /musika/library/v1/catalog.json: manifiesto versionado, colecciones localizadas ES/EU/EN, identificadores únicos, tamaño, SHA-256, formato, origen, créditos/licencia.
- /musika/library/v1/assets/: archivos estáticos con nombres inmutables id-rN.ext, servidos desde el mismo origen. El catálogo se revalida y los archivos se solicitan solo al abrirlos. Se valida tamaño, SHA-256 y cabecera antes de mostrar o reproducir; se abortan peticiones obsoletas.
- Dos ejercicios originales (Escalera melódica, Tres tiempos), cada uno con WAV sintetizado, MIDI y MusicXML: seis archivos reales, sin reclasificar síntesis como grabación humana. Los WAV PCM mono de 16 kHz son modelos sencillos de escucha, no muestras orquestales. El alumno puede escuchar el WAV y consultar una vista de alturas de la partitura o descargar el MIDI/MusicXML. No se afirma que la vista parcial sea una edición completa ni que se reproduzca el MIDI en esta pestaña.
- Los otros módulos de la biblioteca (instrumentos, clásica, laboratorio, sonidos y archivos privados) siguen disponibles. En este piloto no se enlaza automáticamente el nuevo catálogo con todos los juegos.
- El audio respeta el silencio/volumen general, no empieza automáticamente y se libera al cerrar o cambiar el recurso. No se realizan peticiones de medios a proveedores externos ni se envían credenciales en las peticiones del catálogo común.

## Procedimiento editorial

1. Crear un ID estable y una colección, asignar nombre/objetivo en ES/EU/EN y clasificar el origen real: synthetic_audio, recording, sample, midi o score.
2. Obtener el archivo original y verificar autorización de uso comercial, autoría, intérprete/edición cuando corresponda y condiciones de atribución. No basta que una obra sea de dominio público para usar cualquier grabación. Para grabaciones externas el manifiesto exige una licencia de la lista admitida, fuente HTTPS y URL canónica de licencia; el filtro es técnico y no sustituye la revisión jurídica. Registrar cualquier adaptación y conservar las obligaciones de la licencia. Las muestras orquestales existentes no se redistribuyen sin confirmar sus permisos.
3. Normalizar formatos y revisar escucha, metadatos y calidad. Asignar un nombre id-rN.ext, calcular SHA-256 y tamaño real, actualizar catalog.json; los cambios en bytes exigen una nueva revisión de recurso y una revisión del catálogo. No sobrescribir una URL de recurso publicada.
4. Ejecutar npm run test, npm run lint y npm run build; comprobar en navegador móvil/escritorio, errores, accesibilidad y límites de volumen. Publicar por revisión editorial y despliegue. Para retirar un recurso, eliminar su entrada en el manifiesto; considerar purga/CDN por separado si la retirada exige eliminar bytes.
5. Para crecer a cientos de grabaciones, mover el mismo contrato a almacenamiento de objetos propio/CDN controlado con URL de entrega estable y revisión de acceso/caché. Este incremento evita infraestructura nueva y no presenta una base central externa como ya creada.

## Próxima importación (sin publicar)

- Soinuenea — TXISTUA eta DANBOLINA (Soinuenea JMBA bilduma 114-1065).webmhd.webm, Juan Mari Beltran, 2022, CC BY-SA 4.0. Fuente: https://commons.wikimedia.org/wiki/File:TXISTUA_eta_DANBOLINA_(Soinuenea_JMBA_bilduma_114-1065).webmhd.webm
- Jose María Mateos — Txalaparta 0002.ogv, 2009, CC BY 2.0. Fuente: https://commons.wikimedia.org/wiki/File:Txalaparta_0002.ogv

Las fichas de estas dos grabaciones se han localizado y sus licencias se han contrastado. La importación de sus bytes, posible transcodificación, revisión auditiva y publicación quedan pendientes. En el catálogo común v1 no se incorporan enlaces externos de reproducción: permanece de mismo origen. La pestaña separada Euskal musika se integra desde 01D.7 con tres referencias externas revisadas y un registro pendiente; consulta MUSIKA_HERITAGE.md. La reproducción real y compatibilidad en navegador siguen sujetas a verificación.

## Verificación

sharedCatalog.test.ts cubre catálogo, archivos reales, hashes, cabeceras, concordancia básica MIDI/MusicXML, rutas permitidas, licencias, carga bajo demanda y errores de integridad. La ejecución de la suite y validación visual requieren un entorno con dependencias. El control de publicación no debe confundirse con la revisión editorial.
