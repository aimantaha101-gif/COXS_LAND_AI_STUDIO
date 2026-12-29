# COX'S LAND — Full Environment & Terrain Engineering Audit
**Date:** 2026-12-29  
**Branch:** `feature/world-layout-poi-foundation-2026-12-29`  
**Backup:** `backup/pre-world-terrain-audit-2026-12-29`  
**Status:** Source-level audit and implementation design. No visual/device validation is implied.

## Executive finding

The current terrain renderer has a material/geometry mismatch: `buildTerrainMesh()` creates a single 2600m × 2600m plane with 400 segments per axis (approximately 6.5m vertex spacing) and applies one beach-sand PBR texture set/material to the entire mesh. Vertex colors distinguish some broad surface categories, but they do not provide independent soil/grass/mud/rock microstructure, normal response, roughness response, or physically meaningful material transitions. This is a primary reason the ground can read as a large flat, uniformly sand-textured surface despite color variation.

The current implementation is not a blank placeholder: it already has deterministic height generation, multiple terrain relief frequencies, a river carve, mountain massifs, forest-density fields, shoreline response, rain wetness and separate road/rock systems. The rework must preserve these working systems and improve their integration rather than replace them indiscriminately.

## Verified source findings

### 1. Terrain geometry and heightfield
- `src/engine/render/islandScene.ts` — `buildTerrainMesh()` builds a 2600m plane at 400 segments per axis. The nominal grid spacing is 6.5m; close-up ground forms smaller than a cell cannot be represented by the terrain geometry itself.
- The mesh samples `world.terrainHeightAt(x,z)`, `world.surfaceAt(x,z)`, and `world.slopeAt(x,z)` once per vertex and writes vertex colors.
- The vertex palette distinguishes beach sand, riverbed, road shoulder, camp pad, coast grass, lush grass, forest floor and exposed rock. This is useful macro color information, but not a multi-material terrain system.
- `src/systems/world/islandWorld.ts` already has deterministic multi-frequency relief, coastal shaping, two mountain masses, river carving, bridge ramps, an Army Camp plateau and a waterfall runout carve.
- `slopeAt()` estimates gradient using a 1.6m finite-difference offset. Any finer geometry or material mask must use consistent sampling and must not silently diverge from player height/collision queries.
- `surfaceAt()` currently returns broad classes (deep/shallow water, river, beach, road, campPad, grass, forest, hill, rock). It does not expose dedicated soil composition, moisture, drainage, sediment, exposed bedrock, or forest-humus weights.

### 2. Terrain PBR materials
- `src/engine/render/materialLibrary.ts` currently generates procedural beach-sand and coastal-rock texture sets.
- `buildTerrainMesh()` creates `createBeachSandPBRTextures()` and passes that single texture set to `createTerrainWetSandMaterial()` for the entire terrain mesh.
- The wet-sand shader includes shoreline swash and global rain/saturation effects. Those effects are useful but are currently layered onto the beach-sand material, so non-beach terrain does not get its own material-specific albedo, normal and roughness response.
- The existing 256×256 procedural maps are a useful base for a procedural pipeline, but material variety, scale separation, height-aware transitions and close-range detail need to be expanded and profiled.
- Shader patching currently uses `MeshStandardMaterial.onBeforeCompile`. Three.js documents this as a WebGLRenderer customization hook; it is sensitive to shader chunk changes, so custom shader changes need explicit version-aware compile tests and a stable program cache key.

### 3. Rain and moisture
- `src/engine/render/weatherSurface.ts` has shared rain-wetness and soil-saturation uniforms with gradual wetting/drying.
- The terrain shader uses broad low-ground/noise masks for mud and puddle response. It does not yet model soil-specific drainage/retention by surface class, slope, basin position or substrate.
- Wetness should alter albedo, roughness and restrained specular response; it must not turn all ground glossy or brown.

### 4. Existing systems to preserve and integrate
- `src/systems/world/islandWorld.ts`: deterministic terrain, terrain-height query, slope query, surface classification, river/waterfall stream and POI foundations.
- `src/engine/render/shorelineInteraction.ts` and `waterSurface.ts`: existing wave-driven shoreline behavior.
- `src/engine/render/weatherSurface.ts`: shared weather state.
- `src/engine/render/realisticVegetation.ts`: species-aware ground vegetation geometry.
- `src/engine/render/realisticRoadSystem.ts`: separate road material path.
- `src/ui/autoRunController.ts`: already cancels persistent auto-run on joystick movement. This needs integration/input-path tests and settings support rather than a blind rewrite.
- `src/systems/settings/gameSettings.ts` currently has general control opacity/layout, but no persisted auto-run policy, joystick takeover sensitivity or dead-zone setting. Any added settings must be sanitized, migrated and actually consumed by the runtime/UI.

## Terrain/soil target material system

Build one coherent terrain material model with these physically distinct families. Exact albedo hues and surface appearance must be calibrated against the owner's soil reference image when supplied; do not invent a reference palette.

1. **Dry coastal beach sand:** warm Cox's Bazar sand, fine grains, wind ripples, shell/mineral specks; high dry roughness.
2. **Compacted damp shoreline sand:** darker packed grains, smoother response and a wave-driven wet/dry boundary.
3. **Inland mineral soil / lateritic earth:** warm ochre, muted rust and brown mineral variation appropriate to exposed paths and eroded slopes; no uniform red paint.
4. **Grassland topsoil:** dark earth visible between grass, roots and small stones; subtle organic variation, not a flat green carpet.
5. **Forest humus:** deep brown organic soil, leaf litter, fine twigs, decomposing leaves, exposed roots, moss and scattered stones.
6. **Wet mud / alluvial silt:** localized to low points, stream margins, footpaths and drainage basins; soft irregular patches, water retention and restrained puddles.
7. **Weathered bedrock / scree:** angular mineral strata, cracks, coarse grains and slope-aware triplanar projection to prevent texture stretching.
8. **Riverbank sediment:** mixed silt, fine sand, gravel and damp edge deposits with a continuous transition into the stream bed.

### Blend inputs
- Use continuous masks derived from elevation, slope, curvature/convexity where available, biome/land-cover, distance to river/shore, drainage/depression, and the shared weather saturation state.
- Keep the existing broad surface classification as a semantic prior, not the only material selector.
- Store/derive normalized layer weights (splat weights) and use height-aware blending where it materially improves sand/pebble/soil boundaries.
- Avoid hard rectangular or circular biome borders, camouflage-like noise, obvious repeated texture tiles and abrupt vertex-color bands.
- Use world-space mapping; use triplanar projection for steep rock faces and cliffs. Do not stretch a top-down soil UV over vertical slopes.
- Separate macro color variation (tens of metres), meso soil/vegetation patches (metres), and micro grain/normal detail (centimetres). Keep the scales stable as the camera moves.
- Calibrate colors under the existing ACES/exposure/sun/weather pipeline; do not compensate for bad lighting by over-saturating albedo.

## Geometry and player grounding plan
- Do not simply increase the full-world grid density. First profile the 400×400 base mesh and its 160,801 vertices, then introduce a camera/player-centred near-field detail strategy or nested terrain patches if required.
- Keep a single authoritative height function for rendered terrain, player grounding, footsteps, prop placement, road/bridge approaches and collision sampling.
- If local high-detail displacement/mesh patches are introduced, they must reconcile to the same base heightfield and blend continuously at patch boundaries.
- Add regression tests for height continuity, slope bounds, river channel, road/bridge/camp alignment, vegetation ground placement and no unexpected discontinuities.
- Add visible but physically plausible rolling relief, eroded gullies, shallow depressions, ridges and local mounds. Do not add high-frequency bumps that destabilize movement or cause foot sinking/floating.

## Rendering and performance architecture
- Prefer a small number of shared material families and packed texture/splat data over a unique material or draw call per patch.
- Keep expensive texture samples and triplanar projections limited by material family and quality tier; use simpler distant LOD and high-detail near-player rendering.
- Reuse generated maps and dispose GPU resources through the existing resource tracker.
- Use mipmaps, bounded anisotropy, correct color spaces, normal-map strength calibration and deterministic procedural seeds.
- Profile CPU generation time, GPU frame time, draw calls, texture memory and shader compilation on representative 3–5GB Android devices. Detail is not acceptable if it breaks stable gameplay.
- Keep the current quality tiers and do not add a Low preset.

## Required integrated audit beyond soil

### Waterfall / river
- Treat source, upper fall, receiving terrace/pool, lower fall, plunge pool, stream and main river as one continuous downhill water route.
- Check source elevation, each stage's lip/basin, flow direction, terrain carve, water surface, rocks, foam, collision/height queries and audio zone together.
- Check for floating sheets, water/rock gaps, z-fighting, terrain clipping and any uphill segment.

### Army Camp
- Preserve the currently approved POI footprint/coordinates unless a full dependency audit proves a relocation is necessary and the owner has approved the new location.
- Verify plateau, building transforms, collision, access road, gate, guard patrol, interactions, minimap, vegetation clearance and waterfall/river sightline together.
- Do not move only the visual compound or only the anchor.

### Vegetation
- Audit every tree archetype and ground-vegetation form for silhouette, trunk taper, branch hierarchy, leaf shape/volume, species identity, color response, wind and grounding.
- Remove generic blob/cone/card-like finished appearances where they are visible; do not merely multiply instances.
- Preserve approved coconut palm design; keep Jhau/Casuarina, mango, jackfruit, banyan, bamboo and coastal/riverbank species distinct.
- Layer canopy, understory, shrubs, ferns, vines, grass, leaf litter, roots and moss with biome-appropriate density and readable paths.

### Auto-run and joystick
- Keep the current safety rule: any deliberate joystick movement immediately cancels auto-run; releasing the stick never restarts it; only an explicit RUN action can activate it again.
- Test the actual UI -> app input -> controller -> movement command path, including tiny stick noise, dead-zone, vehicle mode, pause/resume and reset.
- Add persisted settings only where the UI and runtime both consume them; migrate existing settings safely.

## Implementation sequence and acceptance gates

1. **Dependency map and baseline:** read all affected modules, current tests, quality profiles, renderer lifecycle and resource disposal; record baseline typecheck/test/build and branch head.
2. **Soil material library:** create distinct deterministic PBR sets for the required surface families; test map dimensions, color space, disposal and deterministic output.
3. **Terrain blend model:** derive stable layer weights from world queries; add normalized-weight tests and boundary continuity tests.
4. **Shader integration:** implement world-space material sampling, height-aware transitions and slope-aware rock mapping; keep shoreline wave response beach-only and weather wetness substrate-aware.
5. **Terrain detail geometry:** add near-field detail without changing authoritative player/collision height; profile before/after.
6. **Integrated environment corrections:** waterfall/river, camp dependencies, vegetation and input/settings changes in separate reviewable sub-phases on this feature branch.
7. **Verification:** typecheck, unit tests, production build, asset manifest checks, shader compilation, deterministic seed tests and Android performance profiling.
8. **Visual validation:** capture the same terrain at close/mid/far range, dry/rain/post-rain, low/high sun, beach/forest/hill/rock/riverbank. Source-level success alone is not visual completion.

## Known missing evidence / blockers
- No soil sample/reference image is attached to the current request context. Exact color/material matching must wait for that image; do not guess what the user intended by the sample.
- The previously mentioned environment photo archive/screenshots are not available in the currently accessible repository context. Re-upload them before claiming image-by-image reconstruction or visual comparison.
- This audit is source-level. It does not claim that the terrain looks correct in a running browser or Android build.
- This branch is separate from `feature/survival-item-systems-2026-12-29`; work previously reported on that branch is not assumed to be present here. Do not merge branches or modify `main` without explicit approval.
