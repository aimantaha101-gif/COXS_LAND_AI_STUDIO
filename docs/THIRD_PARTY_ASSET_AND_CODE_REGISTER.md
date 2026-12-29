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


---

## 8. Expanded developer resource catalogue — reviewed 2026-12-29

The following **11 additional source entries** were researched and added on 2026-12-29. These are source/library registrations, not claims that their binary files have already been downloaded into the game.

### A. Additional environment, model and animation assets

#### Kenney — free individual packs / optional paid mega-bundle
- Main library: https://kenney.nl/assets
- All-in-1 collection: https://kenney.itch.io/kenney-game-assets
- The individual Kenney asset packs are generally released under CC0; check the specific pack page/readme.
- The All-in-1 collection advertises 60,000+ assets but is a paid bundle (currently listed at USD 19.99). Do not treat the mega-bundle as free or purchase it without separate approval. Some individual packs can be obtained free.
- Strong uses: UI icons, inventory props, vehicles/props, environment prototypes, sound/UI placeholders. The clean stylized art direction means most assets should not be dropped into realistic world scenes unchanged.
- Licence/source: https://kenney.nl/support

#### Quaternius — environment, vegetation, props, characters and animations
- Library: https://quaternius.com/
- Current licence: https://quaternius.com/license
- FAQ: https://quaternius.com/faq
- Quaternius packs may be CC0 or use the Quaternius Asset License (QAL v1.0, updated 2026-08-28). Both allow commercial game use and modification without attribution, but QAL prohibits redistributing the asset itself as a standalone asset/pack. Check each pack's included licence file.
- The creator lists 70+ packs and 2,500+ models. Useful for rapid prototypes and selected props/animations; many packs are low-poly/stylized, so visual-match testing is mandatory before using in realistic COX'S LAND.
- Never republish the raw pack or make a standalone asset download inside our game.

#### CGBookcase — additional CC0 PBR texture source
- Library: https://www.cgbookcase.com/
- Creator's licence statement: https://www.dorianzgraggen.com/projects/cgbookcase/
- CC0 is stated by the creator for the texture library, including commercial use. Recheck the selected texture's page and keep its source metadata.- Useful for supplementary stone, concrete, soil, wood, tile and surface-detail maps. Treat it as a secondary source after Poly Haven and ambientCG.

#### Sketchfab downloadable model catalogue
- Free model discovery: https://sketchfab.com/features/free-3d-models
- Every model has its own licence. Filter for downloadable assets and inspect the actual model page. Prefer CC0; CC-BY may be used only with the creator attribution preserved; do not use NC/ND assets in the shipped game without explicit permission.
- The page also points to Fab's paid royalty-free marketplace; paid and free licences are not interchangeable.
- Strong uses: scanned rocks, trees, buildings, vehicles, animals and cultural props. Inspect polygon count, UVs, PBR maps, rig, file format and commercial rights individually.

#### Adobe Mixamo — character rigging and humanoid animations
- Official FAQ: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html
- Adobe says Mixamo characters and animations can be used royalty-free in personal, commercial and non-profit projects, including video games, subject to Adobe's terms.
- Useful for prototyping humanoid locomotion, combat and interaction animation. It does not solve animal-specific locomotion; horse, deer, tiger and bird animation must be sourced or authored separately.
- Check current Adobe terms before each production import; retain exported files and the source/terms snapshot. Do not assume the Mixamo service or every third-party character upload has identical rights.

### B. Additional developer code and runtime libraries

#### Rapier — 2D/3D physics engine
- Documentation: https://www.rapier.rs/docs/
- Repository: https://github.com/dimforge/rapier.js
- Licence: Apache-2.0.
- Features include rigid-body physics, collision detection, joints, forces, sensors and JavaScript/TypeScript bindings. Potential uses: vehicle physics, dropped items, throwable objects, collision queries and ragdoll experiments.
- Do not replace the current physics/gameplay layer wholesale. Benchmark wasm size, startup, memory and mobile CPU cost; compare with existing systems and integrate only for a demonstrated need.

#### three-mesh-bvh — accelerated mesh queries
- Repository: https://github.com/gkjohnson/three-mesh-bvh
- Licence: MIT.
- Accelerates raycasting and spatial queries on dense Three.js meshes. Potential uses: terrain interaction, accurate hitscan/interaction queries and complex static geometry.
- It is not a renderer or a general physics engine. Use selectively; avoid building BVHs for every tiny object.

#### meshoptimizer — mesh and geometry optimization
- Repository: https://github.com/zeux/meshoptimizer
- Licence: MIT.
- Optimizes vertex/index cache and overdraw order, supports mesh simplification and compression workflows. Potential uses: offline GLB asset optimization and LOD generation.
- It is primarily a C/C++ library with tooling and language bindings; do not add a native runtime dependency to the mobile web app merely to optimize assets. Prefer an offline build pipeline.

#### glTF Transform — glTF/GLB processing pipeline
- Website/docs: https://gltf-transform.dev/
- Repository: https://github.com/donmccurdy/glTF-Transform
- Licence: MIT.
- Useful for pruning unused resources, resizing/compressing textures, quantization, mesh optimization, instancing and validating GLB assets before import.
- Best fit is an offline asset-preparation tool. Preserve source masters and compare visual quality after every compression/quantization step.

#### Howler.js — browser audio playback library
- Repository: https://github.com/goldfire/howler.js
- Licence: MIT.
- Supports multiple web audio formats, sprite-based audio and playback controls. Potential uses: one-shot effects, UI feedback and ambience playback.
- COX'S LAND already has an audio system; inspect current implementation first. Do not add a second audio engine unless it solves a measured limitation. Use mobile browser audio unlock/autoplay rules correctly.

#### Basis Universal / KTX2 — GPU texture compression
- Basis Universal repository: https://github.com/BinomialLLC/basis_universal
- KTX Software repository: https://github.com/KhronosGroup/KTX-Software
- Basis Universal reference encoder/transcoder uses Apache-2.0 with third-party components carrying their own licences; inspect the repository's LICENSES/NOTICE before redistributing modified tools.
- Potential use: compress PBR textures into KTX2/Basis Universal for GPU-supported transcode targets, reducing download/storage and texture memory versus shipping large PNG/JPEG maps.
- Check the target device's supported GPU formats and current Three.js KTX2Loader/transcoder setup. Do not assume ASTC is available on every low-end Android device; retain supported fallback formats and profile real devices.

### C. Standards and sample validation resources

#### Khronos glTF Sample Assets — per-model licence
- Catalogue: https://github.khronos.org/glTF-Assets/
- Every model has its own licence metadata. Use the catalogue primarily to validate GLB loading, PBR material support, animation, instancing, meshopt, KTX and other glTF extensions. Only ship a sample after checking its individual licence.
- This source was already registered above; this section expands its developer testing role and does not count it as a new source entry.

#### OpenGameArt — conditional discovery source, not blanket-approved
- Website: https://opengameart.org/
- Assets have different licences and creator conditions. Only use an individual asset after verifying its own licence and attribution requirements. Exclude non-commercial assets from a commercial/monetized release unless separate permission is obtained.
- Useful for searching for audio, sprites, textures, UI and occasional 3D props. It is not counted among the 11 new approved/registered sources because licence consistency is per-item and must be checked first.

## 9. Resource selection scorecard

| Source | Main use | Licence confidence | Art/technical fit | Decision |
| --- | --- | --- | --- | --- |
| Poly Haven | Photoreal PBR/HDRI/3D | High: CC0 site-wide | High for realistic environment | First-choice |
| ambientCG | PBR materials | High: CC0 | High | First-choice |
| CGBookcase | PBR materials | High: creator CC0 statement | High | Secondary |
| Quaternius | Models/rigged animation | High when pack licence file checked | Mixed; often stylized | Selective |
| Sketchfab | Scanned 3D models | Per-model | Potentially high | Per-item approval |
| Kenney | UI/props/audio | Per-pack; many CC0 | Often stylized | UI/prototype first |
| Mixamo | Humanoid animations | Adobe's stated game-use rights | Humanoid only | Animation prototype |
| Sonniss | Professional SFX | High: current GDC bundle licence | High | Audio priority |
| Rapier | Physics | High: Apache-2.0 | Requires integration benchmark | Evaluate only if needed |
| three-mesh-bvh | Mesh queries | High: MIT | High for targeted spatial queries | Evaluate |
| meshoptimizer | Offline geometry optimization | High: MIT | High | Tool-pipeline candidate |
| glTF Transform | Offline GLB optimization | High: MIT | High | Tool-pipeline candidate |
| Howler.js | Audio playback | High: MIT | Existing audio system overlap | Audit before adding |
| Basis Universal/KTX2 | Texture compression | High with component notices | High for mobile asset pipeline | Evaluate |
| OpenGameArt | Mixed assets | Per-item | Mixed | Watch-list only |

## 10. Daily acquisition accounting

See `docs/RESOURCE_ACQUISITION_LEDGER.md` for the dated cumulative count and exact distinction between:
- source/library entries researched and saved as developer references;
- code repositories recorded for possible adaptation;
- binary assets actually downloaded into the repository;
- assets integrated into the runtime.

Never count a link, licence note or sample catalogue as an imported game asset. Never count an imported binary as integrated until the runtime uses it and validation passes.


## 11. Further developer resources found in the same 2026-12-29 review

These are **5 additional source entries**, bringing the catalogue to 26 distinct source/library entries. They are candidates for selective use, not imported dependencies/assets.

### Blendkit (formerly BlenderKit) — 3D materials and models
- Website: https://www.blendkit.com/
- Official licence explanation: https://www.blendkit.com/docs/licenses/
- Official FAQ: https://www.blendkit.com/faq-frequently-asked-questions/
- Its catalogue distinguishes Royalty Free and CC0. Both permit commercial use; Royalty Free does not allow reselling the asset itself as a model/asset pack, even if modified. Check the exact downloaded item and account/download terms.
- Potential use: detailed surface materials and selected environment/prop models. Since the library targets Blender workflows, test exported textures/GLB and re-author materials for Three.js rather than importing Blender-only node graphs.

### ZapSplat — professional sound-effect catalogue
- Library: https://www.zapsplat.com/
- Standard licence: https://www.zapsplat.com/license-type/standard-license/
- Free Basic users may use sounds in commercial projects, but attribution to ZapSplat is required and free downloads are MP3 with account/download limits. Premium may change attribution/format rights; retain the licence snapshot matching the download.
- Potential use: missing footsteps, cloth, doors, tools, wildlife and vehicle sounds. Do not use its clips without the correct credit in game credits/documentation. Check each clip's own licence; some are CC0 and others use the Standard Licence.

### Yuka — JavaScript game AI toolkit
- Repository: https://github.com/Mugen87/yuka
- Documentation: https://mugen87.github.io/yuka/
- Licence: MIT.
- Includes steering behaviours, autonomous-agent design, navigation/pathfinding, perception, triggers and fuzzy logic.
- Potential use: wildlife steering, herd/animal behaviour prototypes, NPC perception and navigation experiments. It is not a drop-in replacement for our current game AI; test update cost and deterministic behaviour before use.

### cannon-es — lightweight JavaScript 3D physics
- Repository: https://github.com/pmndrs/cannon-es
- Licence: MIT (package metadata declares MIT).
- Potential use: lightweight rigid-body prototypes and comparison baseline against Rapier or existing project physics.
- Do not add it just because it is small; compare collision stability, feature coverage, mobile performance and current physics architecture. Avoid shipping both Rapier and cannon-es without a measured reason.

### three-pathfinding — Three.js navigation mesh toolkit
- Repository: https://github.com/donmccurdy/three-pathfinding
- Licence: MIT.
- Computes paths over 3D navigation meshes, supports multiple zones and movement clamping.
- Potential use: NPC/wildlife navigation around buildings, obstacles and terrain zones. It requires a valid navmesh authoring/baking workflow; not suitable as a substitute for continuous off-road animal steering on its own.

## 12. Additional source decision notes

- Blendkit, Quaternius, Sketchfab and Mixamo are not blanket CC0 libraries. The downloaded item's licence must be recorded.
- ZapSplat Basic is usable in commercial projects with attribution, but Sonniss's current GDC bundle is a stronger first choice when the required sound exists because its published bundle terms do not require attribution.
- Yuka and three-pathfinding solve different problems: steering/agent AI versus navmesh pathfinding. They may complement each other, but should not both be added unless the gameplay needs both.
- Rapier and cannon-es are alternative physics candidates, not a recommendation to install both.
- Keep the existing project architecture first; benchmark alternatives in isolated tests before replacing anything.

## 13. Audio, VFX, animation and social-source expansion — researched 2026-12-29

**This section adds 14 distinct provider/project entries to the cumulative catalogue (26 → 40).** These are developer-source registrations only. No sound, animation, model, texture, or VFX binary was downloaded or integrated by this documentation update.

### A. Game-ready sound libraries and audio source collections

#### SFXFree — large CC0 sound-effects discovery library
- Website: https://sfxfree.com/
- YouTube discovery channel: https://www.youtube.com/@sfxfreeaudio
- The channel describes the site as a library of 180,000+ CC0 sound effects/music tracks, with no attribution and game use allowed. Treat this as the provider's stated policy, not a substitute for checking the exact asset page and current terms.
- Useful searches: animal calls, birds, frogs, insects, horses, footsteps, vehicles, doors, impacts, UI, ocean, rain and ambience.
- Do not download from a YouTube video/audio rip. Follow the creator's official download link and preserve the exact asset page and licence snapshot.

#### Pixabay — sound effects, music, video, images and 3D assets
- Library: https://pixabay.com/
- FAQ: https://pixabay.com/service/faq/
- Licence summary: https://pixabay.com/service/license-summary/
- Pixabay states that content may be used, modified and adapted commercially without attribution, subject to prohibited uses. Standalone redistribution is prohibited. The full current Content License is legally controlling; some content may carry third-party trademark, privacy or publicity rights.
- Good for missing natural ambience, birds, wind, rain, ocean, water, footsteps and selected environmental video references.
- Record the individual item URL, contributor, download date and licence. Do not ship raw files as a sound pack or asset library.

#### Mixkit — Sound Effects Free License only
- SFX library: https://mixkit.co/free-sound-effects/
- Exact SFX licence: https://mixkit.co/license/modal/sfxFree/
- Mixkit's Sound Effects Free License expressly lists video games and permits use in commercial end products; attribution is not required. It prohibits standalone redistribution, stock/asset-pack resale and supplying the sound as a source file.
- **Important distinction:** Mixkit's free Stock Music licence explicitly excludes video games. Do not use Mixkit free music in COX'S LAND under that licence. This registration is for sound effects only unless a separate licence expressly allows game use.

#### Meta Open Sound — official open audio collection
- Repository: https://github.com/facebookincubator/Meta-open-sound
- Contains instrument sample libraries and game/VR sound effects in WAV/OGG.
- The repository describes the instrument samples as CC0 1.0; the Oculus Audio Pack/game and VR SFX are CC BY 4.0 and require attribution. Preserve the exact folder-level licence and notices; do not apply CC0 to the whole repository.
- Useful for interface/interaction/game feedback and audio prototyping. Not a substitute for recorded environmental Foley where realism matters.

#### FilmCow — creator-published royalty-free sound library
- Creator channel: https://www.youtube.com/watch?v=rR5Qc766QVg
- Official library linked by creator: https://filmcow.com/
- The creator's published video describes 4,000+ sounds as free for personal and commercial use. Confirm the current download-page terms and exact clip restrictions before importing; the video statement alone is not a complete licence record.
- YouTube is a discovery route only: download from the creator's official library, not by extracting audio from the video.

#### DailySounds — short game sound effects
- Library: https://dailysounds.org/
- A public creator post on itch.io describes downloadable MP3/WAV/OGG SFX for commercial games and prohibits raw sound-pack redistribution. Treat this as a promising source pending confirmation of the current first-party licence page and exact clip provenance.
- Useful categories: UI clicks, coins, jumps, hits, whooshes, explosions and ambience loops. Verify the official terms before production use.

#### Free SFX Library — curated GitHub collection
- Repository: https://github.com/Robj1925/free-sfx-library
- Repository describes 7,863 files sourced from 13 upstream collections, with CC0, public-domain or Unlicense terms and SHA-256 duplicate detection.
- This is an aggregator, not a blanket licence. Preserve the upstream source and exact licence for every selected clip; reject any file whose origin/notice cannot be traced. Avoid copying the whole 2GB archive into COX'S LAND.
- Useful for rapid discovery of UI, impacts, movement, foley and environmental clips after provenance review.

#### YouTube Audio Library — video-only unless separately cleared
- Official help: https://support.google.com/youtube/answer/3376882
- YouTube describes its Audio Library as copyright-safe music and sound effects for YouTube videos. That statement does **not** grant a general game-engine/game-distribution licence.
- Use for COX'S LAND promotional videos only within YouTube's stated terms. Do not put these files into the shipped game unless a separate licence explicitly grants video-game use.
- YouTube creator channels such as SoundReality may point to a separately licensed Pixabay/download page. The actual linked asset licence controls, not the YouTube title/description or the phrase "no copyright".

### B. Animation and motion capture

#### Rokoko — free mocap animation collections
- 263 mocap assets: https://www.rokoko.com/resources/download-263-rokoko-motion-capture-assets
- 12 sports animations: https://www.rokoko.com/resources/rokoko-mocap-12-free-sports-animations
- Rokoko states these collections may be used in games and commercial projects; the published packs include FBX files and Mixamo/Unreal/HumanIK skeleton variants. Confirm the download-specific licence and included notices.
- Best candidates: humanoid locomotion, sports/movement, actions and animation-retargeting tests. These are not animal locomotion clips; horses, birds and wildlife need species-specific motion capture or authored rigs.
- Retarget to the existing COX'S LAND skeleton and test foot sliding, root motion, hand/finger deformation, frame rate and file size. Do not import an entire pack before testing a representative clip.

### C. 3D scans, VFX and asset discovery

#### Babylon.js Assets — CC-licensed public asset collection
- Repository: https://github.com/BabylonJS/Assets
- Asset Librarian documentation: https://doc.babylonjs.com/features/featuresDeepDive/toolsAndResources/assetLibrarian/
- The Asset Librarian documentation describes many built-in models, materials, particles, sounds and textures as CC0. However, the repository root states CC BY 4.0 unless an asset folder specifies otherwise. **Resolve the exact folder/file licence before reuse; do not assume the entire repository is CC0.**
- Useful for particles, skyboxes, textures, sounds and sample models. Babylon-specific scene files/shaders may need conversion or recreation for Three.js.

#### itch.io — free animated/VFX asset discovery
- Free animated VFX: https://itch.io/game-assets/free/tag-animated/tag-vfx
- Free CC0 VFX: https://itch.io/game-assets/free/tag-cc0/tag-vfx
- This is a marketplace/discovery filter, not a blanket licence. The CC0 tag is a useful first filter, but inspect each creator's asset page and included files. Avoid non-commercial, no-derivatives or unclear licences for the commercial game.
- Search targets: rain splashes, water impacts, fire, smoke, dust, muzzle flashes, explosions, hit sparks, blood alternatives, weather sprites, particle textures and UI transitions. Prefer shader/texture references that can be adapted to the game's 3D visual style.

#### Mint — CC0 3D model catalogue
- Library: https://mint.gg/free-cc0-3d-models
- The catalogue describes its listed free models as CC0 1.0, including commercial use and modification. Verify that each selected model is in the CC0 collection and keep its item page and provenance.
- Potential candidates: palm trees, terrain props, fish, ships, rocks and environmental objects. Inspect GLB size, triangle count, UVs, PBR maps, normals and mobile LOD needs before use.

#### SceneCrate — photogrammetry scans and lightweight GLB assets
- Library: https://scenecrate.com/
- The catalogue describes selected plant, animal and prop scans as CC0 1.0, with standard and lightweight GLB variants and embedded PBR textures. Verify the exact model's CC0 label and included licence before use.
- Particularly relevant candidates: mossy boulders, ferns and plants. Prefer lightweight GLB variants for mobile, then test alpha foliage overdraw and texture memory.

#### GameDev Market — mixed free and paid creator assets
- Marketplace: https://www.gamedevmarket.net/
- Support/licence guidance: https://www.gamedevmarket.net/support
- The marketplace states that hundreds of assets may be free and that creator credit is generally not required under its marketplace terms. Still inspect the exact asset licence, free/paid status, allowed platforms, source-file restrictions and redistribution rules.
- Use as a discovery source for SFX, animation, VFX, UI and environment packs; never assume every listing is free or has identical rights.

### D. Social-platform source and copyright rule

- Facebook, Instagram, TikTok, YouTube and other social feeds are **discovery channels, not blanket asset licences**. A public post, Reel, Short, video description, "no copyright" label or creator upload does not automatically grant permission to download and ship its audio/video/model in a commercial game.
- Save the creator's original asset-store/download URL and written licence/permission. Prefer CC0, MIT/Apache/BSD code, or a clearly worded commercial game asset licence. For CC-BY, preserve creator/title/source/licence/version and required credit. Reject NC/ND or unclear terms unless the rights holder grants written permission.
- Never rip game sounds, music, animations, models, textures or VFX from PUBG, Free Fire, GTA, films, other games or social videos. Reuse only independently published assets and code with clear rights.
- Do not bypass platform download controls or scrape private/restricted content.

### E. COX'S LAND audio and VFX acquisition priorities

1. **Highest audio priority:** monsoon rain layers (light/medium/heavy), wind gusts, distant thunder, rain-on-leaf/roof/soil, ocean surf, shoreline foam, river current, waterfall, wet footsteps/mud, dry grass/leaf footsteps, jungle insects, bird species calls, frog choruses, horse hoofbeats/breathing/neighs, vehicle engines/tyres/horns and aircraft/rotor sounds.
2. **Combat audio:** weapon handling, reloads, dry fire, projectile pass-by, bullet impacts by material (soil/wood/metal/stone/water), suppressed and unsuppressed shots, ricochet, casing drops, hit reaction, armour/health feedback and distant combat tails. Use independently licensed recordings; do not extract from commercial games.
3. **VFX:** rain surface splashes, puddle ripples, runoff, wet ground spray, waterfall mist, river foam, ocean spray, dust, sand kick-up, grass displacement, leaves, muzzle flash, smoke, impact decals, debris and restrained lightning.
4. **Animation:** humanoid locomotion/combat/interaction, hand IK and foot IK references; species-specific horse/deer/boar/bird/fish movement; vehicle suspension/wheel rotation; doors, ladders, harvesting and item handling.
5. **Mobile audio:** use short/streamed loops appropriately, avoid decoding many long WAVs at once, pool one-shots, use positional attenuation and priority limits, and test browser audio unlock/resume on Android.



## 14. Additional sound, mocap and VFX sources — second sweep 2026-12-29

Five further entries were researched after the initial audio/VFX/animation catalogue. These remain reference-only; no binaries were downloaded or integrated.

### 99Sounds — royalty-free sound design packs
- Website: https://99sounds.org/
- About/licence statement: https://99sounds.org/about/
- The publisher describes its sound libraries as 100% royalty-free for commercial and non-commercial use. Check the exact release page, included licence/readme and any creator-specific notices before import.
- Useful for cinematic impacts, whooshes, braams, field recordings, rain and designed ambience. Do not assume all sounds are suitable as realistic field Foley; audition individually.

### KinemIQ — game animation and mocap library
- 35-animation CC0 pack: https://github.com/Kinemiq/free-game-animations
- 460-clip catalogue: https://kinemiq.app/free-game-animations/
- The 35-animation FBX/GLB pack is labelled CC0 1.0, including commercial use without attribution. The broader 460-clip catalogue mixes 175 CC0 handmade clips with 170 CC BY 4.0 clips and 115 CC BY 3.0 clips; attribution must follow each clip's embedded/source metadata.
- Particularly useful because GLB exports can be tested directly in Three.js. Use humanoid clips only after skeleton/retarget, root-motion, foot-slide and transition QA. It does not provide species-correct animal motion.

### CMU Graphics Lab Motion Capture Database
- Database: https://mocap.cs.cmu.edu/
- The database says its motion data may be included in commercially sold products, but may not be resold directly, even in converted form; its FAQ and per-recording notes must be followed.
- Research/animation reference and possible motion source for humanoid locomotion/combat. Preserve source/citation and verify each motion file's terms before redistribution inside a game build. Do not crawl the site.

### Brackeys VFX Bundle — particle textures and flipbooks
- Asset page: https://getassetpack.com/asset/brackeys-vfx-bundle
- The listing labels the bundle CC0, allowing commercial use and modification without attribution. It is a repack/remix of work by Kenney, Picster, Thomas Iché and CodeManu; inspect the included files and original creator notices before using.
- Contains particle textures, flipbooks and sprite sheets. Potential reference/use for hit sparks, smoke, fire, dust and transitions. Its pixel/sprite style may not match the realistic world directly; use only suitable textures or as a reference for original 3D particle effects.

### ThreeJS Water — advanced water rendering reference (licence pending)
- Repository: https://github.com/jeantimex/threejs-water
- Demonstrates water displacement, reflections/refractions, caustics and interactive geometry using Three.js.
- The repository page reviewed in this pass did not establish a licence clearly enough to approve code reuse. **Reference/demo only; do not copy code or ship assets until the repository's current LICENSE and upstream Evan Wallace terms are verified.**
- Evaluate only the relevant water shading/simulation ideas; this is not a drop-in solution for the current ocean/river system and may be too expensive for low-end Android.

