# COX'S LAND — Realistic Grass and Road Integration Master Specification

## Purpose
Maintain a dense, natural, individually readable ground-grass system while keeping every road, bridge deck, building footprint and usable building entrance corridor clear. This specification is the permanent handoff for future AI/developer sessions.

## Current implementation (source-level)
- `src/systems/world/islandWorld.ts`
  - The grass placement pass now calls `isGrassExcludedAt(x, z)` rather than checking only the hard-coded road, river and building-footprint predicates.
  - `isGrassExcludedAt` excludes existing road/bridge/water/structure masks and additionally checks the actual `structures.pavedRoads` polylines with a clean shoulder margin.
  - During world construction, a deterministic access corridor is precomputed from each enterable building's door face to the nearest point on the nearest paved-road segment, when that road is within 55m.
  - The access corridor width is based on the door width with a minimum clear width. The exclusion is a grass-free natural-ground corridor, not a newly paved road mesh.
  - Remote buildings with no nearby paved road (for example offshore huts) do not receive an invented long corridor.
- `src/engine/render/realisticVegetation.ts`
  - Individual curved grass blades use a more segmented width profile and additional edge curvature.
  - The roadside tuft geometry contains 18 individually varied blades with golden-angle placement to reduce artificial radial/flower repetition.
  - The jungle clump geometry contains 16 staggered blades with varied height, width, curvature and radial offset.
  - Geometry remains shared by vegetation form and rendered through instanced meshes.
- `tests/world.test.ts`
  - Regression coverage checks road, bridge and building-door-to-road grass exclusion.
  - Geometry tests check that tuft and clump contain dense segmented blade geometry and computed normals.

## Non-negotiable visual requirements
1. Grass must be made from many individual 3D blades grouped into small natural tufts, not a green-painted terrain surface.
2. Keep natural soil visible between clumps and blades, including at close camera distance.
3. Vary blade height, width, curvature, orientation, tint and spacing. Avoid identical radial flower patterns and uniform carpets.
4. Preserve different ground vegetation forms: tuft, runner, clump, tallGrass, sedge and fern. Species and biome placement must remain appropriate.
5. Keep roads, bridges, road shoulders, building footprints and entrance access corridors free from grass.
6. Keep the ground around a door connected to a nearby road through a clear, walkable route. Do not create arbitrary disconnected rectangles.
7. Grass must follow terrain elevation and must not float or visibly penetrate roads, curbs, walls or buildings.
8. Preserve natural soil/humus colour. Green must come from vegetation geometry, not painted ground.

## Coverage and performance
- The former 43% macro mask remains exported for legacy regression diagnostics only; it is no longer the active grass placement gate.
- Active placement uses deterministic macro/meso/micro ecological probability fields and habitat-specific surface, slope, elevation, forest, river and coast inputs. It is intentionally not a single island-wide percentage target.
- Current world vegetation placement target remains 48,000 accepted placements; candidate budget is now 720,000 to allow low-density mountain cracks and coastal/wetland habitats to be sampled without forcing unsuitable placements.
- Final visible coverage must be inspected after road, structure, water and terrain exclusions. Do not force grass onto unsuitable surfaces to hit a percentage.
- Keep shared geometry/materials, instancing and quality-scaled vegetation rendering.
- LOW/MEDIUM/HIGH/ULTRA must remain supported. Actual device performance is not verified by source changes alone.

## Camera and interaction requirements for future work
- Close-to-ground and prone camera views should reveal individual blades, small tufts, soil gaps and natural depth.
- Near grass may enter the foreground naturally; do not allow foliage to unnaturally obscure the player's face or critical gameplay view.
- Existing wind and player-proximity bending should be preserved. Do not claim persistent flattened trails unless implemented and tested.
- Add LOD/density changes carefully so near grass stays detailed and distant grass remains efficient.

## Verification boundaries
- Source and regression tests have been added for road/access exclusion and geometry density.
- Actual rendered coverage, close-camera appearance, prone view, road-edge appearance, wind response and 3–5 GB Android performance require Preview/device inspection.
- Never label those visual/device checks VERIFIED without actual evidence.
- Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run verify` where the project environment permits. Inspect the GitHub Actions run for the exact pushed commit.

## Future development instructions
1. Read this document, `AGENTS.md`, `docs/SESSION_HANDOFF.md` and `docs/DEVELOPMENT_STATUS.md` before changing grass.
2. Preserve the road-aware `isGrassExcludedAt` contract and extend it when new roads or building entrances are added.
3. Add regression tests for each new road class and door-access layout.
4. Inspect actual Preview at close, mid and gameplay distances, including prone camera height.
5. Measure rendered blade coverage separately from the macro mask ratio.
6. Profile all graphics presets on target Android hardware.
7. Save all source, test and documentation changes; commit and push only to the approved feature branch. Never force-push or merge into main without explicit approval.


## Eight-habitat ultra-detail ecosystem update (2026-12-29)
- See `docs/GRASS_ECOSYSTEM_ULTRA_DETAIL_MASTER.md` for the full approved design and acceptance requirements.
- Added deterministic ecological profiles for dense tropical grassland, sparse open ground, tall/flowering grass, coastal mountain, rocky mountain, jungle floor, riverbank/wetland and sandy coast.
- Multi-scale coordinate noise produces irregular patches, bare pockets and small density transitions instead of a hard repeating 8m mask.
- Grass species are selected with habitat-aware weighted pools; slope, elevation, forest density, river distance and coast distance affect placement and height.
- Rocky mountain density is deliberately very low; only crack/soil-pocket samples may host small tufts. Cliff faces remain predominantly exposed.
- Flower and seed-head accents use separate shared geometries and InstancedMesh batches. Per-placement ecology flags keep them naturally sparse.
- Blade geometry now includes subtle longitudinal ribbing and fine edge waviness.
- Waterfall stream is included in grass exclusion alongside river water, roads, bridges, structures and door-access corridors.
- No actual visual/Android/FPS/RAM verification has yet been performed for this update.
