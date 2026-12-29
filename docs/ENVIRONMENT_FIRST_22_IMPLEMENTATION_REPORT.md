# COX'S LAND — First 22 Environment Corrections: Implementation Report

Date: 2026-12-29
Working branch: `feature/environment-first-22-2026-12-29`
Base branch: `feature/survival-item-systems-2026-12-29`
Scope: owner-requested items 1–22 only (world scale, mountain layout, temples, snow/ice and two-stage waterfall).

## Implemented in source

### 1. World footprint and mountain layout
- Increased `EXPANDED_ISLAND_RADIUS` from 380m to 520m. The nominal circular footprint is approximately 1.87× the previous area.
- Increased the terrain render plane to 1600m with 400 subdivisions, retaining approximately 4m vertex spacing.
- Increased the ocean swim boundary to 900m.
- Relocated the large offshore islet and tiny islet so the expanded main-island coastline does not swallow or overlap them. Their later bridge/shore-access work remains separate.
- Broadened the large Sitakunda-inspired massif and kept a distinct smaller northwest green massif.
- Added a broad high plateau to the large mountain (nominal ellipse radii 180m × 145m, about 82,000m², close to 10% of the nominal 520m-radius circular island footprint).
- Added a smaller summit bench to the green mountain (approximately 32m target elevation).
- Added a deterministic lower terrain blend between the two mountain masses to form a traversable valley.

### 2. Temples
- Added original procedural Three.js architecture for one large snowy-mountain temple and one smaller green-mountain temple.
- Both use stepped foundations, a continuous floor slab, rear sanctum walls, layered roofs, recessed doorway, front steps, veranda columns, column feet and capitals.
- Veranda columns are dimensioned from the top of the floor slab to the underside of the roof beam; their feet sit on the slab rather than being embedded in it.
- Both temple anchors sample the final terrain height and use the large/small mountain sides respectively.
- Corrected the foundation stack so the raised plinth fills the gap between the footing and floor slab; stair risers now use consistent heights and reach the slab datum.
- Added named structural meshes and regression checks proving all six veranda columns and their six feet meet the slab's top surface without penetrating it.

### 3. Snow and waterfall
- Added multiple irregular snow patches whose vertices sample `IslandWorld.terrainHeightAt`, including patches around the large temple and the waterfall spring side.
- Added a visible rock-ringed spring source.
- Added a weathered vertical cliff backdrop.
- Added exactly two separate falling water-sheet meshes with irregular edges and physically-inspired transparent/clearcoat materials.
- Added a receiving intermediate pool after the upper fall and a separate lower plunge pool after the second fall.
- Added restrained foam clusters at the two impact zones.
- Replaced the round tube-style runout with a broad surface-water ribbon directed toward the existing central river join.
- Exported `getWaterfallCascadeProfile()` so regression tests can assert that the source, intermediate pool and lower pool descend in two distinct stages.

## Regression coverage
- Added tests for the expanded 520m radius, large/small mountain elevation relationship, lower separating valley, two waterfall stage ordering and temple-side placement.
- Added a regression test for descending stream-bed heights and the waterfall-to-river water-query connection.
- Added geometry-structure tests for both temples, slab/plinth/support alignment, six support columns per temple and exactly two falling waterfall sheets with both receiving pools.
- Updated legacy ocean/fishing/swimming test coordinates that assumed the previous 380m island radius and old offshore-islet position.

## Validation evidence and limitations

- GitHub Actions run `52476173026` checked commit `6f9c4dfa525fd7a34c348dd5f96e5faad9f4fd78`.
- Type-check **passed** on that checked commit.
- Unit tests on that checked commit reported 158 passing and 2 failing. Both failures were stale coordinate assumptions caused by the island expansion: the old deep-sea fishing test point was now inland, and the old swim-test start was too far from the relocated islet.
- The two test coordinates were corrected in later commits. The latest branch head has not yet produced a new CI run, so the corrected full test suite is **not yet verified**.
- Production build has not been verified on the latest branch head.
- No Google AI Studio live Preview inspection, aerial/close/mid/far camera review, or Android target-device test has been performed.
- Temple collision/navigation proxies have not yet been added.
- The waterfall runout now follows a deterministic carved channel routed around the mountain flank (rather than cutting across the upper plateau) and has a matching surface-water ribbon. The lower pool is anchored to sampled basin terrain. Visual continuity, bank shape and possible intersections still require Preview inspection.
- The cascade uses procedural static geometry with subtle pool/opacity modulation; it is not yet a fully simulated fluid system with animated UV flow, refraction validation, or particle-based spray.
- Snow placement is procedural mesh geometry; no full temperature/aspect/weather accumulation simulation has been implemented yet.
- No claim is made that the visual appearance has been approved or that all first-22 issues are finished.

## Changed code files

- `src/systems/world/islandWorld.ts`
- `src/engine/render/islandScene.ts`
- `src/engine/render/mountainLandmarks.ts` (new)
- `tests/world.test.ts`
- `tests/expansion.test.ts`

## Review / merge safety

A draft PR is open against `feature/survival-item-systems-2026-12-29` for review and CI visibility:
https://github.com/aimantaha101-gif/COXS_LAND_AI_STUDIO/pull/1

It has not been merged. Do not merge to the base branch, Main, or any combat branch without explicit owner approval.

## Mandatory persistent project instruction

Preserve and save the project's GLOBAL ULTRA-DETAIL STANDARD in persistent project instructions/memory (such as `AGENTS.md`). It applies to the entire game and requires extremely detailed, realistic, functional quality with mobile performance optimization. Do not weaken or remove it.
