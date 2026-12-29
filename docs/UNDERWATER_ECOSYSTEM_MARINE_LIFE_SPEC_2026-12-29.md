# Underwater Ecosystem & Marine Life — Engineering Specification

Date: 2026-12-29
Repository: aimantaha101-gif/COXS_LAND_AI_STUDIO
Target branch: feature/world-layout-poi-foundation-2026-12-29

## Goal

Build a visually rich, believable, interactive underwater ecosystem for COX'S LAND. The seabed, water optics, fish, crabs, aquatic plants, rocks, sand, sediment and marine behavior must read as one coherent environment. Do not treat this as a collection of decorative models.

This document is a specification, not evidence that the features have been implemented.

## 1. Underwater visibility and optical depth

- Make shallow tropical water clear enough to see pale sand, stones, shells and moving animals below the surface where depth and lighting allow it.
- Use depth-dependent absorption/scattering: pale aqua/turquoise over bright shallow sand; progressively richer turquoise/teal and then blue at depth. Avoid a flat cyan tint.
- Keep surface reflections and wave distortion, but do not obscure the seabed excessively in shallow zones.
- Add restrained, moving caustic light patterns on suitable shallow seabed surfaces; avoid sharp, tiled or high-contrast fake grids.
- Use physically plausible view-distance fade and turbidity variation. Estuary/river water should be more sediment-rich than clear coastal shallows.
- Refraction/distortion must be stable on mobile GPUs and must not create broken edges, flicker or excessive blur.

## 2. Seabed and submerged terrain

Create material families with world-space scale and multi-scale variation:
- fine beach sand: grain, shallow wind/water ripples, small shell and mineral fragments;
- submerged sand bars and channels: gentle height variation, ripple direction aligned with local flow;
- gravel and mixed sediment: rounded pebbles with varied size, orientation and partial burial;
- coastal rock and reef-like outcrops: irregular strata, cracks, weathering, algae tint and wet/dark contact zones;
- river/estuary silt: finer, darker sediment, deposited along low-energy edges and behind obstacles;
- rock pools and tide shelves: damp margins, trapped debris and local depth changes.

Use macro, meso and micro detail. Avoid repeating obvious texture tiles, uniform noise, camouflage-like patterns, floating stones, hard circular material masks and over-saturated albedo. Grounding and collision must agree with authoritative terrain height. Add near-field geometry/detail only where it materially improves the view; do not densify the entire ocean mesh blindly.

## 3. Fish species and behavior

Build a small, performant but visually convincing species set appropriate to tropical Bangladesh coastal waters. Species selection must be researched and approved before final naming; do not invent a species and present it as locally native.

Each fish asset should include:
- species-specific body silhouette, proportions, fins, tail, mouth, gill cover and eye placement;
- layered material response with subtle scale patterning, natural color variation and controlled iridescence;
- fin and tail deformation rather than rigid propeller motion;
- body undulation, tail-beat frequency and speed-linked amplitude;
- acceleration, deceleration, turning, banking, schooling and obstacle avoidance;
- depth preference and habitat association (open water, rocky edge, vegetation, sandy bottom);
- gaze/feeding behavior where appropriate, with no cartoon facial expressions.

Use shared rigs/materials where practical, instancing and LOD. Distant fish can use cheaper animation/impostors; close fish need proper silhouette and deformation. Prevent school members from overlapping, swimming through rocks, beach sand or each other.

## 4. Crabs and shoreline creatures

Crabs must be grounded to the seabed/shore and use believable locomotion:
- articulated legs with alternating gait and lateral movement;
- claws with independent pose and restrained opening/closing;
- body height and foot placement adapting to uneven sand/rocks;
- turning, stopping, retreating, hiding under rocks and burrowing/partially burying where supported;
- species/size/color variation without random fantasy proportions;
- subtle eye-stalk movement and antenna/sensory motion only where anatomically appropriate.

Crab behavior should respond to nearby player movement and nearby threats: pause, sidestep, retreat or hide. Do not make every crab flee in exactly the same direction or at the same time.

## 5. Aquatic plants and marine habitat

- Add habitat-specific submerged plants/algae only where appropriate to light, depth, substrate and water clarity.
- Use varied leaf/blade shapes, attachment points, branching and natural density gradients.
- Animate with low-amplitude current-driven sway; roots/anchors remain fixed.
- Avoid placing dense vegetation in deep or high-energy zones where it would be implausible.
- Add small habitat details (shells, drift fragments, algae patches) sparingly and with grounded placement.

## 6. Ecosystem simulation

- Define deterministic spawn zones by habitat, depth, substrate, distance to shore/river and water clarity.
- Use seeded variation so the world remains reproducible.
- Animals need bounded swim/walk zones, obstacle avoidance, player awareness and sensible despawn/LOD transitions.
- Do not spawn marine life on dry terrain or above water; validate waterline and seabed clearance.
- Separate ocean, estuary, river, waterfall pool and puddle ecosystems. Ocean schooling behavior and wave motion must not be copied into narrow freshwater channels.
- Keep population density controlled to avoid visual clutter and mobile CPU/GPU overload.

## 7. Integration and performance

- Integrate with existing waterSurface, shorelineInteraction, islandWorld, terrain/material and weather systems; avoid parallel duplicate water-depth or height authorities.
- Share bathymetry/depth data between water optics, seabed materials, animal placement and interaction checks.
- Use pooled entities, spatial partitioning, instancing, LOD and capped update rates.
- Preserve existing quality tiers; do not introduce a new Low preset. Scale caustics, refraction, animation detail, population and shadow quality through existing tiers.
- Target smooth play on 3–5 GB RAM Android devices. Avoid per-fish expensive independent draw calls or full-rate AI updates for distant schools.
- Clean up GPU resources and dispose materials/geometries/textures correctly.

## 8. Interaction and audio

- Player proximity can cause fish to scatter naturally and crabs to retreat/hide.
- Swimming/diving interactions should respect water depth and player movement capability; do not imply a diving mechanic exists until implemented.
- Add underwater ambience, bubbles and localized movement sounds only when supported by the audio architecture; avoid constant repetitive loops.

## 9. Required validation

Before calling this complete:
1. Inspect and integrate with current water, shoreline, terrain and entity architecture.
2. Add unit tests for deterministic habitat placement, waterline/seabed clearance, spawn bounds and LOD transitions.
3. Run typecheck, unit tests and production build.
4. Check shader compilation and resource disposal.
5. Capture/inspect actual in-engine views: bright shallow sand, rocky shallows, deeper offshore water, river/estuary, underwater close-up fish, crab on uneven ground, and shoreline transition.
6. Validate day/night and clear/rain weather without losing underwater visibility or causing artifacts.
7. Profile on representative mobile hardware, including draw calls, GPU time, CPU AI cost and memory.
8. Report implemented vs deferred items separately. Passing automated tests alone is not proof of visual quality.

## 10. Non-goals and honesty

- Do not claim photorealism or completed marine life from a written spec.
- Do not use generic fish/crab placeholders as final assets.
- Do not claim underwater swimming, catching, fishing or harvesting gameplay unless those mechanics are actually implemented and tested.
- Do not invent exact local species without research.
- A single reference image cannot reveal hidden sides of an asset; use multiple references or clearly document inferred geometry.
