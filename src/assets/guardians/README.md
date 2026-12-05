# Guardianes de IkasiGune

Recursos de la familia visual aprobada para la plataforma. Los cuatro personajes
se han aislado a partir de la misma lámina de referencia; se conserva la pose de
cuerpo entero de la fila superior y la identidad de cada guardián.

| Recurso | Personaje | Ámbito | Rasgos que deben conservarse |
| --- | --- | --- | --- |
| `kimu.webp` | Kimu | Guía general | Cabeza verde compacta, una pequeña cresta curva y rostro crema. |
| `ku.webp` | Ku | Matemáticas | Silueta de montaña en capas, piedra violeta y mano abierta. |
| `doinu.webp` | Doinu | Música | Ondas ámbar, rostro crema, cinta clara y gesto que marca el ritmo. |
| `bira.webp` | Bira | Euskera | Onda de río turquesa, cuerpo fluido, cinta clara y palma abierta. |

## Formato y uso

- WebP con canal alfa real y perfil de color sRGB.
- Composición cuadrada, cuerpo completo y fondo transparente.
- La conversión a WebP conserva la resolución y la composición originales.
- Se utiliza calidad 90, calidad de alfa 100 y esfuerzo de compresión 6.
- Mostrar con `object-fit: contain`; no recortar, estirar ni aplicar filtros de color.
- Los nombres y la información necesaria deben seguir disponibles como texto.
- En contextos decorativos, utilizar texto alternativo vacío y evitar anuncios
  repetidos por lectores de pantalla. Cuando la imagen identifica al personaje,
  proporcionar su nombre mediante el componente que la contiene.

## Verificación de los recursos

Los cuatro archivos tienen dimensiones de **1254 × 1254 píxeles**, cuatro canales
RGBA y las cuatro esquinas completamente transparentes. Peso total: **459.960 bytes**.

| Recurso | Bytes | Límites visibles en píxeles, alfa > 127 |
| --- | ---: | --- |
| `kimu.webp` | 93.956 | `(268, 58) – (982, 1157)` |
| `ku.webp` | 126.044 | `(137, 69) – (1189, 1158)` |
| `doinu.webp` | 113.370 | `(232, 43) – (1084, 1198)` |
| `bira.webp` | 126.590 | `(159, 87) – (1134, 1181)` |

Los límites ayudan a alinear los pies al dibujar en canvas. Para elementos de
interfaz normales, mantener el lienzo cuadrado y dejar que el componente gestione
su tamaño.

Los PNG de origen se mantienen fuera del repositorio para evitar duplicar el peso
de los recursos que se distribuyen con la aplicación. Esta carpeta contiene los
recursos de producción. No contiene una biblioteca de poses ni una certificación
de disponibilidad comercial de los nombres.
