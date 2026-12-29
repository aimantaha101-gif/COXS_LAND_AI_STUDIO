# Licensed PBR Material Imports

This folder is reserved for selected, locally bundled PBR material sets used by COX'S LAND.

## Preferred sources
- Poly Haven: https://polyhaven.com/ — CC0 asset licence: https://polyhaven.com/license
- ambientCG: https://ambientcg.com/ — CC0 materials.

## Import rules
- Import only materials selected for an identified terrain/prop gap.
- Keep the source asset name, creator, source URL, download date, exact licence, resolution, map list and SHA-256 in `ASSET_LICENSES.md` or the third-party register.
- Prefer 1K/2K mobile runtime maps; retain source masters outside the Android build.
- Keep base colour in sRGB; normal, roughness, metallic, AO and height data in linear/no-colour space as appropriate.
- Do not include unused 4K/8K maps, source archives, Blender files or demo scenes in the mobile bundle.
- Validate tiling, UV scale, normal orientation, roughness response, mipmaps and Android GPU memory before marking a material integrated.
- Never put a material into the game merely because it is free; it must match the realistic COX'S LAND art direction.

No external material binary has been imported into this folder yet. See `docs/THIRD_PARTY_ASSET_AND_CODE_REGISTER.md` for researched sources and the acquisition order.
