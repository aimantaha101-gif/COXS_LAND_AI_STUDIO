# COX'S LAND — Ultra-Detail Grass Ecosystem Master Specification

## Approved art direction
- Detail: ULTRA.
- Flowers and seed heads: natural, sparse, habitat-appropriate distribution.
- Mountain slopes: mixed grass, shrubs, exposed rock and soil.
- Distribution: irregular natural patches with dense clumps, sparse gaps and fully bare pockets; never a uniform green carpet.
- Preserve the existing approved world scale, terrain, structures, roads, bridge, river, forest, shrubs and gameplay.

## Eight ecological habitats
1. Dense tropical grassland: multi-height grass clumps, irregular gaps, green and aged blades.
2. Sparse open grassland: separated tufts and clearly visible mineral soil.
3. Tall/flowering grass: taller species in selected patches, with sparse flowers and mature seed heads.
4. Coastal mountain grass: slope-aware mixtures of grass and low shrubs, with increasing exposed ground on steeper faces.
5. Rocky mountain vegetation: mostly bare rock; only occasional small tufts in cracks and soil pockets.
6. Jungle floor: shade-appropriate low grass, sedges and understory forms; retain leaf litter and soil visibility.
7. Riverbank/wetland: moisture-tolerant sedges and taller grasses close to, but not inside, water.
8. Sandy coast: low, salt/wind-tolerant runners and dune grasses; retain broad exposed sand.

## Deterministic ecological field
- Combine macro, meso and micro spatial noise to create continuous, irregular patch distributions.
- Use deterministic coordinate hashing so the same seed produces the same world independently of candidate iteration order.
- Density is a placement probability, not a binary 8m grid mask.
- Use slope, elevation, forest density, river distance and coastal distance as ecological inputs.
- Maintain exposed soil/rock in sparse and steep areas; do not force grass onto sheer cliffs.
- Permit very rare grass growth on rocky surfaces only where crack/soil-pocket signals allow it.
- Use weighted species selection and habitat-specific forms; do not select every species uniformly.
- Flowers and seed heads are separate shared geometries, instanced only when per-placement deterministic ecology flags permit them.

## Botanical geometry
- Grass blades must be tapered, curved, subtly twisted, individually varied and visibly three-dimensional.
- Add restrained longitudinal ribbing/central keel and fine edge variation; avoid plastic discs, flat cards and exaggerated serration.
- Use natural per-vertex color gradients from darker bases to sunlit tips, with instance-level color variation.
- Flower geometry must be small and botanically restrained: thin stem, five subtle petals and a small center.
- Seed-head geometry must be narrow and species-inspired, with a central stem and fine awns/spikelets.
- Keep accents as shared instanced geometry; never create one unique material or geometry per plant.

## World integration and exclusions
- Preserve paved roads, shoulders, bridges, building footprints and door-to-road access corridors as grass-free.
- Exclude rivers and waterfall stream water from terrestrial grass placement.
- Do not place grass inside the Army Camp plateau or other structure exclusion zones.
- Keep existing shrubs and trees intact; avoid obvious trunk intersections and floating vegetation.
- Ground placement must use the terrain height and retain natural ground contact.

## Mobile performance
- Preserve instancing and shared materials/geometries.
- Keep the existing bounded vegetation target and graphics-profile scaling.
- Avoid per-frame CPU vertex edits; use the existing GPU wind path.
- Flowers and seed heads must share geometry/materials and participate in the same quality scaling.
- Never infer stable 60 FPS or 40 FPS without measured device evidence.

## Validation requirements
- Test deterministic profiles, biome selection, slope/rock suppression, wetland density, accent geometry and road/bridge/access/water exclusions.
- Run typecheck, unit tests, production build and manifest verification.
- CI must be checked for the latest pushed commit.
- Actual close/mid/distance visual inspection and Android FPS/RAM checks remain separate evidence requirements. Never claim those checks without performing them.
