# COX'S LAND — Environment + Realism A-to-Z Audit
**Audit date:** 2026-12-29  
**Repository:** `aimantaha101-gif/COXS_LAND_AI_STUDIO`  
**Audited branch:** `feature/survival-item-systems-2026-12-29`  
**Audited HEAD:** `cf765533ced42f96c26bf39de7dc5786a2d36423`  
**Latest verified CI at audit time:** Run `52474759673` — dependencies, Type-check, Unit tests and Production build all passed.

> This is a source-code and project-document audit. It is not a screenshot/preview/device visual sign-off. A passing TypeScript build cannot prove that a tree, waterfall, temple or rain effect looks realistic in-game.

## 1. Executive result

The project has a meaningful procedural world foundation, a tropical/coastal vegetation catalog, a terrain/river/ocean renderer, a weather wetness system, a central road bridge, a basic audio manager and multiple gameplay foundations.

However, the owner's requested mountain-temple-waterfall environment correction is **not complete**. The saved `docs/ENVIRONMENT_VISUAL_CORRECTION_MASTER_PLAN.md` is a specification/handoff, not proof of implementation. Current source still has the following critical gaps:

- No two anchored temple compounds (large temple on waterfall mountain; small temple on green meadow mountain).
- No complete two-stage waterfall with a visible snowmelt source, upper fall, intermediate pool, lower fall, plunge pool and continuous river merge.
- No implemented summit snow/ice mask or bear habitat integration.
- Coconut palm renderer has green fronds only; no attached dead/brown fronds.
- Mango/jackfruit leaf geometry is distributed radially across the crown; jackfruit leaves can read as flower/rosette clusters. Fruit geometry is still simple procedural sphere/icosahedron geometry.
- Broadleaf population is capped at 720, bushes at 1,500 and ground vegetation at 10,800. The requested approximate 2× tree/grass increase is not implemented as a measured density increase.
- Rain has 720 point droplets and 720 line streaks, but no complete transient ground-impact splash/ripple system. Wet-ground response exists but still needs visual correction and validation.
- Existing large offshore island is radius 90 m (about 5.6% of current 380 m-radius mainland footprint), with a separate 22 m islet. The island is not connected to the mainland by the requested proper traversable bridge; the existing jetty is not that bridge.
- Headphone audio has basic distance attenuation and stereo panning, but no complete camera-relative 3D emitter/occlusion/HRTF implementation or real-earphone QA.

**Do not label the environment correction finished until the missing systems are implemented and close/medium/far/aerial preview plus physical Android checks have been recorded.**

## 2. Status definitions

- **Implemented foundation:** code exists and is connected for a limited purpose; it may still be visually incomplete.
- **Partial:** some relevant code exists, but the owner requirement is not fully met.
- **Missing:** no adequate implementation found in the audited source.
- **Unverified:** code may exist, but no preview/device/listening evidence is available.

## 3. Detailed environment audit

| Feature | Source status | What exists now | Required remaining work |
|---|---|---|---|
| Main island scale | Partial | `EXPANDED_ISLAND_RADIUS = 380`; terrain/world bounds and streaming use this scale. | Expand actual playable land/world footprint to the approved approximate 2× target. Update terrain, world bounds, collision, navigation, roads, river, POIs, spawn, minimap and chunk streaming together. |
| Two mountain masses | Partial | Integrated Sitakunda-inspired massif and secondary northwest ridge are present in `terrainHeightAt`. | Make two clearly separate large/small mountain masses with a deep valley; enlarge and raise the waterfall-side mountain and make a broad traversable upper plateau. |
| Large mountain plateau | Missing to target | Terrain relief exists. | Allocate approximately 10% of expanded mainland land area to a usable upper plateau/terrace with ridges, shoulders, rock shelves, approach routes and temple space. |
| Large temple | Missing | No large-temple world anchor or temple compound found in `worldStructures.ts` / `islandScene.ts`. | Add a data-driven anchor, foundation, courtyard, steps, veranda, columns, railings, roof, interior/access and collision on the waterfall-side large mountain. |
| Small temple | Missing | No small-temple anchor/compound found. | Add the second, smaller temple on the other mountain, surrounded by green meadow, flowers, grass and light bird activity. |
| Veranda support clipping | Missing / not yet addressable | No requested temple veranda structure exists in the audited source. | Once the temple is implemented, align columns/support feet with slab top, add footings and collision, and test for clipping, floating gaps and z-fighting. |
| Waterfall source | Missing | No anchored high-altitude spring/snowmelt outlet found. | Build a visible spring emerging from rock/ice/snow; no sky emitter or floating water source. |
| Two waterfall levels | Missing | Main river ribbon exists; no complete two-stage waterfall, intermediate pool or lower plunge pool found. | Build two separate gravity-driven cascades with rock lips, visible sheets/ribbons, intermediate basin, second drop, foam, spray and mist. |
| River merge | Partial / insufficient | A central river is carved in terrain and rendered as a continuous ribbon to the estuary. | Connect lower plunge pool to a visible channel and merge it continuously into the river, without water clipping through or disappearing inside the mountain. |
| Wet waterfall rocks | Partial | Coastal/river rock geometries and shoreline wet-rock material exist. | Add waterfall-specific wet/dry rock transitions, local moss/algae, water film and roughness variation around both pools and cascade ledges. |
| Snow and ice | Missing | No adequate altitude/slope/aspect-driven snow/ice system found in the audited mountain renderer. | Add localized snow patches and ice around the upper large mountain, temple and waterfall source; preserve green tropical lower mountain. |
| Conifers / snow trees | Missing | Jhau/Casuarina and tropical trees exist; these are not a high-altitude conifer habitat. | Add natural mountain conifer silhouettes with restrained snow accumulation and LOD. |
| Bears | Missing | Existing wildlife renderer contains generic coastal birds and a wreck, not the requested bear habitat/AI. | Add habitat anchor on the snowy large mountain and integrate bears through the existing wildlife/animal AI system, navigation, animation and audio. |
| Birds at small temple | Partial | Generic procedural coastal birds exist. | Add a small local bird presence tied to the small-temple meadow, with perching, takeoff, landing and flight behavior. |
| Coconut green crown | Implemented foundation | 14-frond, three-tier palm crown and coconut cluster are generated. | Keep the approved green crown, improve leaflets/frond silhouette where needed. |
| Coconut dead fronds | Missing | No brown/dead frond geometry or renderer attachment found. | Add roughly 1–3 attached dry tan/brown fronds to selected mature palms, drooping from old crown positions with dry leaflets and broken tips. |
| Mango leaves | Partial / visually weak | 180 curved blades are generated per mango tree. | Replace small radial distribution with readable lanceolate leaves attached alternately along fine twigs; add midrib/vein silhouette and believable size at gameplay distance. |
| Jackfruit leaves | Partial / known defect | 155 curved blades are distributed using a radial golden-angle crown layout. | Redesign as broad elliptic leaves in orderly branch-tip clusters; remove flower/rosette appearance and improve silhouette, thickness, midrib and overlap. |
| Mango fruit | Partial | Eight small elongated sphere-derived fruits are generated. | Improve taper, stem attachment, scale variation, skin variation and branch placement; avoid ornament-like uniform distribution. |
| Jackfruit fruit | Partial / known defect | Six small deformed icosahedra are generated. | Replace toy/spiky primitive appearance with large elongated hanging fruit, short stems, fine irregular rind bumps and natural green/yellow-green variation. |
| Tree count | Partial | Broadleaf placement cap is 720; other tree families are capped separately. | Increase tree population to approximately 2×, especially in the two mountains and valley, with density/biome audit, spacing, clearance, collision and LOD. Do not just duplicate low-detail meshes. |
| Shrubs / bushes | Partial / visual defect | Four procedural shrub variants exist; total placement cap is 1,500. | Rebuild with branching stems, layered species-correct leaves, irregular silhouettes and interior shadowing; improve placement and density. |
| Ground grass | Partial | 54-entry Bangladesh vegetation catalog and several 3D ground forms exist; placement target is 10,800. | Increase valley and small-temple meadow coverage to about 2×, add clearer blades, varied heights/widths, root clumps, seed heads, color variation and path/structure masks. |
| Forest floor | Missing / weak | Ground vegetation exists; no full leaf-litter/organic-debris layer found. | Add individual fallen leaves, damp/old leaf variation, twigs, roots, moss, stones and occasional wind-drift leaves with ground conformity and LOD. |
| Flowers | Partial / insufficient | Ground-vegetation catalog includes species diversity; no small-temple-specific flowering meadow anchor/placement found. | Add small native flowering plants around the small temple, with varied low scale and restrained colors. |
| Rain in air | Partial | 720 point droplets plus 720 line streaks; dt clamp 0.05 s. | Improve varied streak lengths, perspective, wind deflection, highlights and particle shape; ensure no large identical dots. |
| Rain ground impacts | Missing | No full transient irregular ground splash/crown and micro-ripple layer found in the rain system. | Add small short-lived irregular impacts only on wettable surfaces; remove perfect circular plastic discs/polka-dot marks. |
| Wet soil | Partial | Shared rain wetness and gradual ground saturation reservoir exist. | Tune albedo/roughness transitions, damp-to-dry patches, soil grain, mud and puddle depression response; avoid plastic-sheet appearance. |
| Wet grass/leaves | Partial | Foliage wetness uniform is updated from rain/saturation. | Add subtle leaf droplets and localized sheen/darkening without glossy plastic foliage. |
| Lightning danger zone | Planned / missing | No complete localized lightning-strike gameplay system found in this environment pass. | Add storm strike zones, warnings/telegraphing, damage resolution and valid indoor/protected shelter checks. Trees/bushes must not count as safe shelter. |
| Clouds / sky | Implemented foundation; visually unverified | Soft layered cloud canopy and sky dome exist. | Preserve current improvement; validate in preview and on target phones. |

## 4. World proportions and island/bridge

Current world constants in `src/systems/world/islandWorld.ts`:
- Mainland radius: 500 m (updated owner-approved target).
- Large offshore landform: radius 150 m; owner-approved nominal radius.
- Small offshore islet: radius 25 m.
- Ocean swim bound: 540 m.

The owner-approved target is:
- Approximately 2× overall mainland/playable land footprint.
- Large offshore island about 7% of the expanded mainland land area.
- Preserve the existing tiny islet.
- Proper bridge connecting mainland to the large offshore island.

The current central bridge in `BRIDGE_DEF` crosses the mainland river; it does **not** connect the offshore island. The wooden jetty remains a separate island prop; a new paved offshore sea-bridge system is now implemented in source. Do not confuse these two structures.

A 2× land-area expansion is not the same as doubling the radius: for a roughly circular footprint, doubling area requires radius × √2. Final dimensions must be derived from the chosen island silhouette, not by scaling only the render mesh. The offshore island radius must then be recalculated against the expanded mainland area so the 7% target remains meaningful.

## 5. Audio / earphone audit

### What exists
- One AudioManager with Master, Music, SFX and Ambience buses and settings.
- Event registry with 86 event keys.
- Distance attenuation and stereo panning using StereoPanner where supported.
- Procedural ambience layers for ocean, wind, rain, waterfall, leaves and jungle.
- Audio unlock/resume lifecycle and active voice cap.

### What remains
- Current waterfall ambience uses the upper river approach as a provisional zone; it is not anchored to a finished waterfall location.
- No full camera-relative 3D emitter update with elevation-aware spatialization and terrain/building occlusion was confirmed.
- Stereo panning is not equivalent to HRTF/binaural audio. Do not advertise full 3D headphone audio without implementation and listening tests.
- The audio manifest reports 0/37 original WAV assets present at their canonical production paths. The repository's imported-audio inventory lists 37 WAV files under `public/audio/imported/part-*/...`, but they are not yet registered as verified production assets at the manifest paths. The audio tests currently assert that all 86 registry entries remain marked missing and that `toAssetManifestEntries()` returns zero.
- The additional combat/medical audio pack is still awaiting generation/file delivery in the manifest.
- No evidence of listening QA with wired/USB-C/Bluetooth earphones or phone speakers.

### Required next audio actions
1. Map each of the 37 imported files to its exact gameplay purpose by listening, not filename alone.
2. Validate file encoding, duration, loudness, loop points and license/attribution.
3. Copy only approved files into canonical manifest paths and update asset map/status.
4. Add camera-relative positional emitters for waterfall, river, birds, weapons, vehicles and movement.
5. Add low-pass/occlusion approximation for sound behind rock/buildings and distance/elevation cues.
6. Test stereo, mono fallback, phone speakers and earphones; measure voice/memory/latency budget.

## 6. Tests and verification currently available

Latest audited CI run `52474759673` succeeded:
- Install dependencies — passed.
- Type-check — passed.
- Unit tests — passed.
- Production build — passed.

Existing test coverage includes:
- Deterministic terrain relief and finite slope checks.
- Mountain forest-density field and waterfall viewing corridor.
- Basic tree/vegetation geometry finite-vertex checks and non-empty fruit geometry.
- Rain wetness/saturation reservoir transitions.
- Audio registry integrity and left/center/right pan calculations.
- Existing bridge/vehicle/world behavior.

Missing regression coverage for owner acceptance:
- Main-island area expansion and 7% offshore island area.
- Bridge physically landing on both offshore island shores with collision/navigation.
- Temple anchors and veranda support/floor alignment.
- Two-stage waterfall source/lip/pool/river height continuity.
- Snow/ice mask and habitat placement.
- Mango/jackfruit species-correct leaf aspect ratio, orientation and branch attachment.
- Coconut dead-frond count/attachment.
- Tree/grass density doubling by biome while preserving paths and sightlines.
- Fallen-leaf placement and no clipping.
- Rain-impact transient lifetime/shape and wettable-surface filtering.
- Lightning shelter/damage rules.
- Audio file presence, decoding, emitter movement and occlusion.

**Important:** CI validates code quality and automated assertions; it does not establish visual realism or stable FPS on Android.

## 7. Wider game readiness — gap to a GTA V-class experience

The current project is a Three.js/TypeScript web-game foundation, not a finished large-scale native open-world production. A GTA V-like level is a long-term target, not a feature that can be reached by increasing polygon counts alone.

The broader master status still lists major unfinished systems:
- Production character models/rigs, animation graph, facial detail, hand IK and foot IK.
- Final weapon GLB/GLTF assets, attachments, weapon-specific animation, recoil, ballistics, penetration, fire modes and complete inventory/loot.
- Full vehicle driving, seats, suspension, damage and enter/exit.
- Authoritative multiplayer server, matchmaking, server-side hit validation and anti-cheat.
- Full battle-royale loop: aircraft drop/parachute, loot, safe zone, knock/revive, spectate and match results.
- Full interiors, navigation, stairs, roof access, window vault and loot placement.
- NPC life simulation, full wildlife AI, habitat, behavior and destructible props.
- Complete licensed audio library and spatial emitters.
- Android APK/device validation, low-memory performance, long-session memory, battery and thermal testing.

A catalog entry, procedural mesh, UI label or event ID is not proof that the full feature is complete.

## 8. Recommended implementation sequence and effort

Effort is relative engineering size, not a guaranteed calendar promise.

| Order | Work package | Size | Completion gate |
|---|---|---:|---|
| 1 | World scale, mountain masses, both temple anchors, island/bridge coordinates and collision | XL | World geometry, navigation, collision, map and POIs agree |
| 2 | Snowmelt source, two waterfall levels, pools, river join, wet rocks | XL | Close/medium/far views + height/flow regression tests |
| 3 | Snow/ice masks, conifers, large-mountain bear habitat | L | Correct biome masks + wildlife-system integration |
| 4 | Mango/jackfruit leaf redesign, fruit redesign, coconut dead fronds | L | Geometry tests + close/medium silhouettes |
| 5 | Double tree/grass density, shrub redesign, meadow flowers, forest-floor leaves | XL | Count/biome tests + culling/LOD + visual review |
| 6 | Rain streaks, irregular ground impacts, wet soil/foliage and puddles | L | Dry/rain/post-rain visual cases + bounded VFX tests |
| 7 | Meadow birds and habitat-specific wildlife behavior | L | Animation/navigation/audio integration |
| 8 | Earphone spatial audio and imported recording validation | L | Actual asset decode + earphone/speaker listening QA |
| 9 | Full preview, LOW/MEDIUM/HIGH/ULTRA and Android performance QA | XL | Recorded FPS, memory, draw calls, thermals and screenshots |

### Honest completion estimate
- Existing procedural environment foundation: **present but incomplete**.
- Owner's requested environment corrections: **mostly pending**; exact percentage cannot be responsibly claimed before the above acceptance tests and visual review.
- Audio foundation: **partial**; imported recordings exist in an inbox structure but production-path verification/integration and earphone QA remain.
- Full GTA V-class target: **majority of production scope remains**, particularly final assets, animation, interiors, AI, vehicles, multiplayer authority, full game loop and device optimization.

## 9. Files inspected

- `AGENTS.md`
- `docs/ENVIRONMENT_VISUAL_CORRECTION_MASTER_PLAN.md`
- `docs/MASTER_REALISM_IMPLEMENTATION_STATUS.md`
- `docs/MAP_EXPANSION_BLUEPRINT.md`
- `docs/SESSION_HANDOFF.md`
- `docs/AUDIO_RUNTIME_IMPLEMENTATION.md`
- `docs/AUDIO_ASSET_MANIFEST.md`
- `public/audio/IMPORTED_AUDIO_INVENTORY.json`
- `src/systems/world/islandWorld.ts`
- `src/systems/world/worldStructures.ts`
- `src/systems/world/bangladeshGroundVegetation.ts`
- `src/engine/render/islandScene.ts`
- `src/engine/render/realisticVegetation.ts`
- `src/engine/render/waterSurface.ts`
- `src/engine/render/weatherSurface.ts`
- `src/engine/audio.ts`
- `src/data/audioRegistry.ts`
- `tests/world.test.ts`
- `tests/audio.test.ts`

## 10. Next implementation rule

Implement in the order above, one coherent package at a time. Preserve existing public contracts and deterministic placement. Before modifying a shared renderer or world function, inspect every caller and the relevant tests. Do not invent coordinates for the temples/waterfall until the world-layout anchors are selected. Do not add more low-detail tree copies to satisfy density. Keep `AGENTS.md`'s GLOBAL ULTRA-DETAIL STANDARD intact.

**This report records the source audit only. It does not mark the environment corrections as implemented.**


---

## 11. Follow-up source verification — latest branch HEAD

**Follow-up HEAD:** `0169fd21014dd7100c2cd4c44d9540b13cf52ea3`  
**CI:** GitHub Actions run `52485536045` completed successfully. Install dependencies, Type-check, Unit tests and Production build all passed.

The initial audit above was written at the previous HEAD. The following two vegetation changes were committed afterward and supersede the earlier "missing" statements for these exact items:

- `src/engine/render/realisticVegetation.ts` now exports `buildNaturalPalmDeadFronds()`, producing two drooping dry fronds with brown/tan leaflets per geometry.
- `src/engine/render/islandScene.ts` now instantiates dead-frond geometry on every third palm placement in the aged-palm subset.
- `buildDetailedFruitTreeGeometry()` now builds branch axes first and attaches alternating species-shaped leaves along the branches. Mango leaves are narrower; jackfruit leaves are broader. Fruit is attached to selected branch tips using stems and modified fruit geometry.
- `tests/world.test.ts` includes the dead-frond geometry in its finite-geometry set and asserts that the geometry has more than 500 vertices.

**Revised status:** Coconut dead-frond geometry and scene attachment are implemented in code and covered by a passing unit test. Mango/jackfruit branch-attached foliage and fruit geometry have been revised and pass the repository test suite. These are still **visual-unverified**: no current rendered screenshot, device preview or close/medium-distance silhouette review was available. The original owner complaint must not be declared fully fixed until that visual check passes.

No other major environment gap in Sections 3–8 is closed by these commits. In particular, both temple compounds, the full two-stage waterfall, snow/ice, conifer/bear habitat, offshore island bridge, measured 2× vegetation-density increase, complete forest-floor leaf litter, rain-impact system and full earphone spatial audio remain pending or partial as described above.

The successful CI run validates source compilation, automated tests and production build only. It does not validate visual realism, scene placement, Android FPS, audio asset playback or earphone output.


## 11. Owner-approved island, sea bridge and rain update — 2026-12-29

The following source changes have now been committed to this branch after the original audit:

- Main island nominal radius: **500 m** (was 380 m).
- Large offshore island nominal radius: **150 m** (was 90 m), repositioned to the north/east offshore approach at world coordinate (0, 728).
- Small offshore islet radius: **25 m** (was 22 m), repositioned to (-650, 400) so it remains offshore after the mainland expansion.
- Paved offshore bridge: new 110 m rendered deck/road corridor with a 90 m clear-sea-gap design target, 12 m road width, 5.2 m deck elevation, concrete/metal safety edges, lane markings and 10 deep-water pier supports. World road classification, walkable deck height, water exclusion and side-rail collision proxies are wired to the same bridge definition.
- Rain: the player-relative rain system now allocates 1,000 droplets and 1,000 streak segments (previously 720 of each).
- Terrain renderer: expanded to a 2,048 m square coverage with 384 subdivisions so the enlarged mainland and both offshore islands fit within the generated terrain surface.
- Audio lifecycle: `AudioManager.dispose()` now explicitly stops and disconnects procedural ambience nodes as well as loaded audio loops, avoiding retained Web Audio nodes on scene teardown.

**Verification boundary:** these are source-level changes and regression assertions, not a visual/device sign-off. In particular, inspect both bridge landings, the actual shore-to-shore water gap, island silhouettes, ocean coverage, vehicle clearance, and the 1,000-streak rain density on low/medium/high quality profiles. Audio disposal has source-level correction; imported WAV delivery, spatial occlusion/HRTF and real headphone listening tests remain outstanding. Do not mark those items complete until the relevant CI, preview and device checks pass.


## 12. Fifteen mountain/environment completion items — source implementation (2026-12-29)

Implemented in source on this branch:

1. Large mountain temple: stone sanctum, foundation, front entrance and layered roof.
2. Smaller mountain shrine with scaled architectural detail.
3. Covered veranda on both temple structures.
4. Structural veranda pillars and capitals.
5. Broad stepped temple approaches.
6. Upper waterfall cascade.
7. Lower waterfall cascade.
8. Snowmelt source spring.
9. Intermediate waterfall pool.
10. Lower plunge pool.
11. Downstream outlet channel toward the central river.
12. Terrain-sampled high-altitude snow cover and selected ice features.
13. Highland conifer grove.
14. Bear habitat rock den and mossy habitat dressing.
15. Increased broadleaf tree placement cap from 720 to 1,440 and ground vegetation target from 10,800 to 21,600, with twice the candidate attempts.

Implementation files: `src/engine/render/mountainLandmarks.ts`, `src/engine/render/islandScene.ts`, `src/systems/world/islandWorld.ts`, and `tests/world.test.ts`.

**Completion boundary:** the procedural source systems and regression tests have been added. A bear animal/AI is not included by the habitat-den item; waterfall flow animation, terrain-following snow coverage at all ridge faces, visual realism, temple/player collision, and mobile FPS still require running-scene/device QA. Do not describe those as visually signed off until inspected in preview and on target Android hardware.


## 13. Vegetation and bird-life implementation update — 2026-12-29

The following eleven vegetation/bird audit items now have source implementations on `feature/survival-item-systems-2026-12-29`:

1. Mature coconut palms: one-to-three attached drooping dry fronds by crown variant.
2. Mango leaves: narrow lanceolate leaves attached alternately along branch axes.
3. Jackfruit leaves: broader elliptic leaves attached along branches, not radial flower-like rosettes.
4. Mango fruit: tapered hanging fruit with visible stems and green-to-golden skin variation.
5. Jackfruit fruit: larger elongated hanging fruit with stems and subtle irregular rind bumps.
6. Tree population/archetypes: 1,440 broadleaf placements split across mango, jackfruit, rain tree, koroi and arjun.
7. Shrubs: target raised to 2,100, with added woody stems and root structure.
8. Ground grass: target 21,600; tall-grass seed heads and existing six detailed 3D forms retained.
9. Forest floor: instanced fallen leaves, twigs, moss, exposed roots and partly embedded stones.
10. Small-temple meadow: three restrained native flower variants around a clear access ring.
11. Birds: 55 birds across five requested categories, with habitat-local flight and perch/landing cycles.

Bamboo grove detail is an additional improvement: 120 clump placements are targeted, and each rendered clump has 34 culms with node rings and upper leaves.

**Verification boundary:** source and regression tests are added; visual quality and mobile performance still require live preview/Android checks. The separate mammal wildlife AI roster and horse bonding/riding/locomotion system remain pending, including deer, monkeys, elephants, foxes, hyenas, bears, tiger/tigress and 10–15 horses per match. Do not treat this eleven-item vegetation/bird pass as completion of the full animal AI master package.
