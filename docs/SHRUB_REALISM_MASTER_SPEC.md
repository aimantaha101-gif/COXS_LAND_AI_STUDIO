# COX'S LAND — Realistic Shrub & Bush Reconstruction

Status: source implementation updated on `feature/environment-first-22-2026-12-29`; automated CI and live visual verification must be checked separately.

## Problem being corrected
The previous bush geometry used many narrow, flat curved blades as leaf substitutes. Even though it had four variants and branch-like elements, the resulting silhouettes could read as stylized/cartoon foliage instead of real shrubs.

## Required visual result
All shrub instances must use natural, dense, species-inspired foliage. A shrub is a leafy woody plant, not grass, a flower, a tree-canopy sphere or a smooth green blob.

Four distinct reusable forms are required:
1. **Layered rounded broadleaf shrub:** irregular outer contour, woody branch structure, overlapping oval/pointed leaves, visible dark interior gaps and natural crown depth.
2. **Low spreading coastal shrub:** wider than tall, branches and leaves extending laterally close to the ground; suitable for coastal/riverbank transitions.
3. **Palm-like / pandanus-like shrub:** upright central base with long narrow arching strap leaves radiating in irregular tiers. It must read as a compact palm-like bush, not a full-size coconut palm.
4. **Irregular jungle understory shrub:** multi-stem, asymmetric, dense leaf clusters with varied height and branching.

## Geometry and material rules
- Every leaf must have a real pointed/oval silhouette, taper toward both ends, subtle cupped curvature, a raised central midrib and natural orientation.
- Use individual leaf geometry and woody branching; avoid flat rectangular strips, radial flower/rosette arrangements and uniform spheres.
- Build layered leaf clusters with varied length, width, tilt, overlap and orientation.
- Use natural muted forest greens, olive and occasional younger-leaf tones. No neon green, yellow-green plastic tint or uniformly bright foliage.
- Preserve dark interior occlusion and readable leaf silhouettes at close and medium distances.
- Vary each instance's overall scale using deterministic placement values already present in the world. Some shrubs must be small, some medium and some large; maintain plausible real shrub proportions and ground contact.
- Keep shrubs clearly separate from grass. Do not alter grass coverage or grass geometry as part of this task.
- Maintain the existing 3,000-instance placement ceiling unless profiling supports a measured change.

## Engineering and performance
- Reuse four shared geometries and instanced rendering; do not create a unique mesh/material per shrub instance.
- Keep draw calls bounded, share materials, preserve frustum culling and avoid uncontrolled polygon growth.
- Preserve existing biome masks, road/river/structure exclusions, slope limits and deterministic placement.
- Add geometry regression tests for all four variants: non-empty finite geometry, plausible bounds, color attributes and distinct silhouettes.

## Acceptance and verification
- Automated: type-check, unit tests and production build pass.
- Visual: inspect all shrub types at close, medium and gameplay-camera distances in Google AI Studio Preview or an equivalent live renderer.
- Check natural leaf silhouettes, branch visibility, interior density, size variation, terrain contact, lighting and wind response.
- Verify LOW/MEDIUM/HIGH/ULTRA profiles remain within mobile budgets.
- Code-level tests do not prove visual realism. Mark visual quality pending until rendered inspection is performed.

## Gemini implementation instruction
Inspect the current shrub implementation before changing it. Improve all shrub instances, not only a sample. Preserve the four forms and their biome distribution. If Preview shows any remaining cartoon-like shapes, iterate on the actual geometry/materials and retest. Do not change grass to solve a shrub problem.
