# COX'S LAND — Third-Party Asset & Open-Source Code Register

**Purpose:** Reuse high-quality, legally usable external resources where they improve COX'S LAND. Do not recreate everything from scratch.
**Project renderer:** Three.js 0.180.0 / WebGL on Android (Capacitor).
**Status:** Research and source selection recorded. No new external texture/model/audio binary has been imported by this register. A source being listed here does not mean its files are already in the game.

## 1. Approved-first material sources

### Poly Haven — primary PBR texture, HDRI and model source
- Website: https://polyhaven.com/
- Asset licence: CC0 for Poly Haven assets; commercial use and modification allowed without attribution.
- Official licence: https://polyhaven.com/license
- API: https://polyhaven.com/our-api
- Use offline downloaded files in the game build. If integrating the live API into a shipped service/app, follow its separate API conditions, including visible Poly Haven credit and a unique User-Agent.
- First material families to evaluate:
  - Beach / sand: `coast_sand_01` (candidate reference from the MIT Three.js terrain sample below).
  - Grass / exposed soil: `aerial_grass_rock` (candidate reference).
  - Forest floor: `forest_floor` (candidate reference).
  - Mountain rock: `rock_boulder_cracked` (candidate reference).
  - Snow: `snow_01` (candidate reference).
- Candidate IDs have not yet been individually downloaded or verified against the live catalogue in this commit. Before import, resolve each asset page/API metadata, exact download URLs, map types, resolution, author and hash.
- Mobile import target: start with 1K/2K maps; retain source masters outside the APK. Convert runtime copies to GPU-friendly KTX2/Basis where the current loader supports it. Import only required maps (base colour, normal, roughness, AO/height only when useful). Avoid shipping unused 4K/8K maps.

### ambientCG — secondary PBR source
- Website: https://ambientcg.com/
- Licence: CC0 as stated by ambientCG.
- Use for missing soil, mud, gravel, leaf-litter, bark, concrete, metal and construction materials. Verify the individual asset page and download size before adding it.
- Do not download broad packs; choose only materials that fill a real visual gap.

## 2. Open-source Three.js code candidates

### yomotsu/vegetation
- Repository: https://github.com/yomotsu/vegetation
- Reviewed source revision: `aade61cb2eec00aa8297df683ebe2cd10d085504` (main, 2026-12-01).
- Licence: MIT (verified from its package metadata and repository).
- Compatibility: package declares Three.js >= r170; COX'S LAND currently uses r180.
- Useful published techniques: deterministic procedural generation, five LOD levels (including billboard impostor), Web Worker generation, grass/flower/tree/rock/pebble generation and collider data.
- Important limitation: the repository describes its vegetation as stylized. Do NOT drop its default art into COX'S LAND's realistic world. Treat it as a code/architecture reference or selectively adapt geometry/LOD/worker techniques only after visual and performance review.
- If any source code is copied into this repository, preserve its MIT copyright and licence notice in a vendor notice file and document every copied/modified file.

### HackettYam/threejs-terrain-generator
- Repository: https://github.com/HackettYam/threejs-terrain-generator
- Reviewed source revision: `d8505a45209ea8c9eff2169dc1f20a72b8760f28` (main, 2026-08-11).
- Licence: MIT (repository declares MIT).
- Useful ideas: biome splat weights, six biome classes, deterministic seeds, texture blending and instanced decoration.
- Important limitation: small, lightly adopted project; its reported performance figures are author-provided, not independently validated. It is a reference, not a production dependency. Review source, tests, edge cases and shader compatibility before copying any code.
- The README identifies Poly Haven source textures; independently verify every asset ID and licence before use.

### Three.js official examples and docs
- Examples: https://threejs.org/examples/
- Documentation: https://threejs.org/docs/
- Repository: https://github.com/mrdoob/three.js
- Current project dependency: Three.js `0.180.0`; official `r180` tag commit reviewed: `0af9729d0c143a86a1d725d6e2c3ad83301f3f34`.
- Use official examples for supported Three.js APIs, instancing, LOD, loaders, environment lighting and shader patterns. Do not copy large example scenes wholesale. Project's existing Three.js dependency is already MIT-licensed; do not add a duplicate Three.js package.

## 3. Sound libraries

### Sonniss GDC Game Audio Bundle 2026
- Official page: https://gdc.sonniss.com/
- Licence: https://sonniss.com/gdc-bundle-license/
- The current page advertises 7.47GB+ and 347+ files. Its licence grants worldwide, non-exclusive, royalty-free use and modification in commercial games/media projects without attribution.
- Do NOT commit the entire multi-gigabyte archive. Download outside the repository, inspect the track list, audition candidates and import only selected, technically validated sounds.
- Do NOT redistribute the raw sound collection as a standalone pack, library or SDK. Bundle sounds only as part of COX'S LAND.
- Keep the licence version, download date, source filename and asset hash with every imported clip.

### Freesound
- Official FAQ: https://freesound.org/help/faq/
- Every sound has its own licence. Prefer CC0. CC-BY is acceptable only when the exact creator, sound URL and attribution are recorded. Reject CC-BY-NC for a commercial/monetized game unless separate written permission exists.
- Do not assume all uploads are lawful or correctly labelled; inspect each sound's page and content.

### Existing 37 imported WAV files — provenance warning
- Repository inventory: `public/audio/IMPORTED_AUDIO_INVENTORY.json`.
- Purpose guide: `docs/IMPORTED_AUDIO_PURPOSE_GUIDE.md`.
- The inventory records 37 WAV files, byte sizes and SHA-256 hashes. The purpose guide says they were imported from Part 1–4 archives in the source COXS_LAND repository.
- Their presence and hashes are recorded, but the exact original archive licence is not recorded in the current root `ASSET_LICENSES.md`. Do not present them as licence-cleared until the original archive/source licence is located and recorded.
- Do not rename, replace or delete the existing audio files during this review.

## 4. Models and sample assets

### Khronos glTF Sample Assets
- Catalogue: https://github.khronos.org/glTF-Assets/
- Use to test GLB/glTF loaders, PBR material support, texture transforms, animation and GPU-instancing support.
- Each sample model has its own licence information. Check the individual model's licence before using it in the shipped game. The catalogue is not one blanket licence.

### Unity Terrain sample projects
- HDRP: https://assetstore.unity.com/packages/3d/environments/unity-hdrp-terrain-terrain-sample-project-213198
- URP: https://assetstore.unity.com/packages/3d/environments/landscapes/unity-urp-terrain-terrain-sample-project-213197
- Useful for studying terrain layering, GPU-instanced detail, foliage, sky/fog and shadow strategies. They are Unity pipeline projects under Unity's asset terms; do NOT copy Unity-specific shaders or assets into the Three.js game without checking the licence and converting/re-authoring them.

## 5. Import quality and licensing gate (mandatory)

For every proposed third-party item:
1. Record exact item name, creator, source URL, download date, version, file hash and licence name/version.
2. Read the actual asset's licence, not just a site's general marketing text.
3. Confirm commercial/monetized game use and modification rights.
4. Record attribution exactly when required.
5. Inspect the real file: dimensions, maps, resolution, polygon count, rig/animation, sample rate, channels, duration and file integrity as applicable.
6. Test in COX'S LAND's existing Three.js renderer and on Android-target budgets.
7. Keep the original source master and licence/provenance record. Store optimized game copies separately.
8. Do not ship unused source maps, demo scenes, editor files, huge archives or redundant dependencies.
9. Do not claim an item is imported or integrated until its binary exists in the repository, is in the runtime asset manifest and passes validation.
10. Never copy proprietary assets/audio from PUBG, Free Fire, GTA, Call of Duty or another commercial game. Use only independently licensed assets and techniques.

## 6. Recommended acquisition order

1. CC0 PBR ground materials: grass/soil, forest floor, wet mud, sand, rock and snow.
2. CC0 environment HDRI/sky assets, selected and optimized for mobile.
3. Small, realistic foliage/rock/flower/prop GLB assets with verified licences.
4. Sonniss / CC0 ambience: birds, insects, wind, rain, river, waterfall, ocean and footsteps missing from the current library.
5. Character/animal/vehicle/weapon models only after checking topology, rigging, animation, draw calls, LODs and commercial-use rights.

## 7. Project-specific policy

- Preserve the GLOBAL ULTRA-DETAIL STANDARD and LOW-CLUTTER CODE STANDARD in `AGENTS.md`.
- External assets are welcome; unnecessary reinvention is not a goal.
- Do not import an entire engine, framework or large dependency to obtain one shader or mesh.
- Prefer offline assets bundled locally; no runtime dependency on a third-party download service.
- Keep COX'S LAND's realistic visual identity. Stylized resources may be used only if deliberately approved for a specific UI or stylized area.
- Profile Android performance after each meaningful asset batch.
