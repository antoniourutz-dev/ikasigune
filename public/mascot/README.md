# Kimu Mascot Assets (`/public/mascot/`)

Esta carpeta almacena las ilustraciones de **Kimu**, el compañero visual transversal de IkasiGune.

## Archivos actuales (base vectorial lista para usar)
- `kimu-neutral.svg` — Expresión neutral
- `kimu-happy.svg` — Expresión feliz (`happy`)
- `kimu-thinking.svg` — Expresión pensando (`thinking`)
- `kimu-encourage.svg` — Expresión animando (`encourage`)

## Cómo sustituir por los PNG definitivos
1. Coloca tus archivos PNG transparentes (recomendado `512×512 px`, fondo transparente) en esta misma carpeta con estos nombres exactos:
   - `public/mascot/kimu-neutral.png`
   - `public/mascot/kimu-happy.png`
   - `public/mascot/kimu-thinking.png`
   - `public/mascot/kimu-encourage.png`
2. Abre `src/campus/kimu/kimuConfig.ts` y cambia una sola línea:
   ```ts
   export const KIMU_ASSET_EXT: KimuAssetExt = 'png';
   ```
3. Si falta algún archivo PNG individual, `KimuGuide` mostrará automáticamente un respaldo visual limpio para no romper la interfaz.
