# COX'S LAND — Environment Visual Correction Master Plan
**Owner-approved correction brief — 2026-12-29**  
**Target branch:** `feature/survival-item-systems-2026-12-29`  
**Purpose:** Correct the mountain/temple/waterfall/vegetation/weather scene based on the owner's visual review. This document is a coding handoff and acceptance specification, not evidence that the scene has already been corrected.

## 0. Audit findings from current source

The source audit found:
- `src/systems/world/islandWorld.ts` now uses the owner-approved 500 m main-island radius, 150 m large offshore island radius, and 25 m small offshore islet. The large offshore landform is already defined, but its visual prominence/bridge access must be checked; the existing wooden jetty is retained as a separate prop; a new paved offshore sea bridge is now implemented in source with collision rails.
- Current broadleaf placement is capped at 720; shrubs at 1,500; ground vegetation at 10,800. These population targets remain separate from the new island-scale update. The existing counts and deterministic density field do not guarantee readable, convincing foliage.
- `src/engine/render/realisticVegetation.ts` has procedural palm, fruit-tree, grass and shrub builders. The current mango/jackfruit leaf builder distributes a limited set of curved blades around a radial crown; this can read as flower-like or tiny dotted foliage. The fruit trees are not yet visually convincing enough.
- `src/engine/render/islandScene.ts` instantiates the vegetation and the ocean, but the audited scene code did not reveal a complete, clearly anchored two-stage mountain waterfall system with source spring, intermediate pool, plunge pool and continuous connection into the river.
- `src/engine/render/waterSurface.ts` is the Bay of Bengal ocean shader; it is not by itself a mountain waterfall/river cascade solution.
- `src/engine/render/weatherSurface.ts` already has rain wetness and a gradual ground-saturation reservoir, but the owner's reported plastic-looking wet ground and weak rain-impact visuals still require material/VFX corrections and visual validation.
- `docs/MAP_EXPANSION_BLUEPRINT.md` and `AGENTS.md` contain earlier approved mountain, temple meadow, dense forest, waterfall continuity and global-detail requirements. Preserve them; this plan makes the current corrections more explicit.
- A small temple anchor and large temple anchor must be located/defined in world data before placing architecture, flowers, birds, bears or snow features. Do not scatter temple props at arbitrary coordinates.

## 1. Overall world and mountain scale

1. Make the visible/playable environment substantially larger than the current presentation, targeting roughly **2× the current overall land/world footprint** as requested. Do not merely scale the rendered mesh: update terrain height sampling, world bounds, navigation, collision, roads, rivers, bridge approaches, structures, spawn, prop distributions, minimap/world-to-map transforms and streaming together. Keep existing POIs and routes proportionally coherent.
2. Create two clearly distinct mountain masses with a deep, broad, densely vegetated valley between them:
   - **Large mountain / large-temple side:** visibly taller, wider, more imposing, with a broad usable upper plateau and a two-stage waterfall.
   - **Smaller mountain / small-temple side:** lower and greener, with a broad meadow, dense grasses, flowers and light bird activity.
3. The large mountain's upper plateau should occupy about **10% of the expanded main-island land area** as the owner's approximate layout target. This means a genuinely broad traversable summit/terrace, not a tiny spike. Use believable ridges, shoulders, saddles, rock shelves, slopes and erosion.
4. Keep the two mountain masses separated by a visible valley corridor. Increase the grass/ground-cover density in the valley and other currently sparse areas to roughly **2× their previous placement density**, with natural irregular patches rather than a uniform carpet.
5. Preserve playable slopes, trails, forest sightlines, road/bridge clearance, structure footprints and safe navigation. Do not create steep decorative terrain that the player cannot traverse unless it is an intentional cliff with clear collision boundaries.

## 2. Temples and their exact placement relationship

- Add **one large temple** on the large mountain, on the same side as the waterfall. The waterfall and large temple must be visually associated in one scenic vista. Leave enough flat upper land for a believable temple compound, courtyard, stairs, veranda and surrounding snow/rock environment.
- Add **one smaller temple** on the other/smaller mountain. Its surroundings should be a green highland meadow with native grasses, small flowering plants and a few birds.
- Temple foundations, floor slabs, stairs, veranda columns, railings and balcony supports must meet correctly. Fix the current issue where veranda/balcony support legs penetrate into or appear embedded inside the concrete floor/slab. Supports must terminate at the correct surface with proper footings, no floating gaps, no clipping and no z-fighting.
- Add correct walkable collision to steps, platforms and veranda. Do not add invisible collision walls across the approach.
- Architecture should feel grounded in the environment, not like a low-detail primitive placed on top of a hill.

## 3. Two-stage waterfall — source, fall, pools and river continuity

This is a critical visual and physical correction.

### Source
- Water must visibly originate from a believable high-altitude spring/snowmelt outlet among upper mountain rocks, ice and snow.
- Never spawn water from empty sky, a floating emitter, or an arbitrary point in front of a cliff.
- Build a visible source basin/channel and rock-shelf lip. The source must visually emerge from between/under rocks or from a spring channel.

### Two distinct waterfall levels
1. **Upper cascade:** water leaves the high source shelf as a clearly visible falling sheet/ribbon, with a natural broken edge, thin transparent edges, central volume, streaks, highlights and gravity-driven downward motion.
2. **Intermediate pool/terrace:** water visibly impacts a real rock basin, creating a plunge pool, ripples, foam and bounded spray. It must collect and then overflow from a second, lower rock lip.
3. **Lower cascade:** a second, separately readable falling sheet drops to the lower plunge pool/river approach.
4. **Final connection:** lower plunge pool spills through a visible channel and merges continuously into the existing river. There must be no gap, disconnected water plane, hidden underground stream or water disappearing into terrain.

### Camera readability and geometry
- From far away, both waterfall levels must be distinguishable as two separate drops. The water must appear in front of/over the cliff face, not as a blue strip apparently flowing through the mountain interior.
- Build rock ledges and a recessed water channel around the cascade so water has a visible path and does not look like a rounded Roblox-style tube.
- Use a consistent terrain/river height function for water bed, waterfall source, intermediate pool, lower pool, river surface and collision. Avoid z-fighting and water clipping through soil/rock.
- Use physically plausible water width, depth, speed, transparency, refraction-like highlights, foam and gravity. Avoid a single opaque blue ribbon or a uniform flat white sheet.
- Add subtle impact foam, droplets and mist at each impact point, with particle counts bounded by quality profile and distance.
- Wet rocks around both falls and pools: darker saturated stone, varied roughness, normal detail, glossy highlights only on wet faces, thin water films, moss/algae in sheltered crevices and dry-to-wet transition zones. Do not make all rocks uniformly shiny.
- Add regression tests for height continuity, source/lip/pool alignment, water-to-river connectivity and no unsupported floating emitters. Code tests cannot replace visual inspection.

## 4. Snow, ice and high-altitude habitat

- Add visible localized snow and ice on the upper large mountain, especially around and above the large temple and waterfall source. From a distance, snow must read as soft white patches/ridges on the summit rather than noise speckles or a fully white mountain.
- Use altitude, slope, aspect, shade and drainage masks. Snow should collect on colder/shaded ledges and upper shelves, thin out on sun-exposed steep rock and transition naturally into wet stone/soil lower down.
- Include a believable spring/snowmelt channel feeding the waterfall. Do not make water appear to start in the sky.
- Add appropriate high-altitude evergreen/conifer trees on the snowy side, with restrained snow accumulation on branches. The owner mentioned Christmas-tree-like mountain trees; interpret this as realistic conifer silhouettes, not decorative toy Christmas trees.
- Place the bear habitat on the snowy large-mountain side / upper woodland. Bear presence is a habitat requirement; actual animal AI/animation must be integrated through the existing wildlife system, not represented by static decorative statues.
- Preserve the green, tropical Bangladesh character on the lower mountain and small-temple side; do not blanket the whole map in snow.

## 5. Tree population and leaf readability

### Population
- Increase the current tree population to approximately **2× the previous amount**, especially in both mountain interiors and the valley between them. Current broadleaf placement cap is 720; use a measured increase and distribution audit rather than just adding random clones.
- Increase trees in currently sparse forest areas while preserving irregular clearings, trails, temples, waterfall sightlines, riverbanks, roads, bridges and playable spaces.
- Ensure the newly added trees have the same or better detail quality as the existing detailed species. Do not add low-detail hand-drawn-looking placeholders among high-detail trees.
- Use deterministic seeded placement, species diversity, varied age/height/crown width, natural spacing, correct slope alignment, ground contact, collision, chunking, instancing and LOD.

### Clear leaf silhouettes (critical)
- Leaves must remain individually readable at close and medium camera distances. Do not render them as tiny dots, tiny speckles or Roblox-like pixel clusters.
- Build visible leaf clusters with recognizable outline, thickness/curvature, central midrib, subtle veins, natural overlap and varied orientation. Use enough leaf size and spacing that the foliage reads as real leaves at the normal gameplay camera distance.
- Avoid over-dense micro-geometry that merges into noisy dots. Detail must improve silhouette and material definition, not just vertex count.
- Use species-correct leaf shapes:
  - **Mango:** long, narrow lanceolate leaves with pointed tips, a clear midrib, alternate arrangement along fine twigs, and slightly drooping mature clusters. Keep leaf scale believable; do not make leaves oversized or flower-like.
  - **Jackfruit:** broader, thicker, elliptic leaves with rounded/short-pointed ends, visible midrib, dense but orderly clusters along branching twigs. Do not arrange leaves in radial flower/rosette patterns. The current radial curved-blade arrangement must be redesigned because it reads like flowers.
  - **Coconut palm:** preserve the approved green palm crown and trunk. Add a few (roughly 1–3 per mature tree, varied by age) naturally dried/dead fronds among the healthy green fronds. Dead fronds must be tan/brown, droop downward from the crown, show dry leaflets and broken tips, and remain attached at believable old-frond positions. Do not turn every palm brown or add random brown spikes.
  - **Jhau/Casuarina:** fine needle-like branchlets in layered drooping sprays, clearly distinct from broadleaf trees.
  - **Banyan/fig, bamboo and other trees:** preserve distinct branch/trunk/canopy silhouettes and species-appropriate leaves.
- Fruit must not look like toy/Roblox primitives:
  - Jackfruit should be large, elongated/oval, attached to trunk or thick primary branches on short stems, with a fine irregular rind of small polygonal bumps, natural green/yellow-green variation and believable scale.
  - Mangoes should be smaller, elongated/ovoid with a tapered end, hanging from fine stems near outer branches, with natural green/yellow/orange maturity variation and subtle skin texture.
  - Vary fruit size and orientation. Do not make fruit oversized spheres or uniformly spaced ornaments.
  - Keep fruit visible but integrated into foliage. Harvesting/knocking/collecting remains a gameplay feature and must not be claimed complete unless connected to actual interaction/inventory logic.

## 6. Dead leaves and forest floor

- Add a meaningful but natural amount of dry fallen leaves under tree canopies and throughout jungle floor: individual leaf silhouettes, varied sizes, colors, rotations and partial burial.
- Include a few freshly fallen leaves, older dark damp leaves, broken twigs, small branches, exposed fine roots, moss, tiny stones and irregular patches of organic debris.
- Add occasional dead leaves caught in shrubs, low branches and around palm roots. Do not use a uniform carpet or repeated identical leaf decals.
- During wind, allow a small number of leaves to drift/fall and settle. Avoid constant blizzard-like leaf particles.
- Leaves and litter must conform to terrain height and slope; no floating, z-fighting or clipping through paths, temple floors, roads and water.
- Keep near-player litter detailed; use merged/instanced geometry, atlases, chunk culling and distance LOD.

## 7. Bushes, shrubs, ground grass and meadow

- Redesign weak/incorrect bushes. Use several distinct natural shrub species/forms with visible branches, layered leaf clusters, varied heights and widths, interior shadowing and irregular silhouettes. Avoid round blobs, flower-like clusters and repeated identical balls.
- Increase grass/ground-cover density in the valley between the mountains and around the small temple to approximately **2× current sparse coverage**. Keep natural openings, footpaths and temple access.
- Grass must be clearly recognizable as grass blades: individually shaped curved/tapered blades, visible root clumps, varied blade heights, widths, directions and green/olive/yellow-brown tones. Do not rely on a green ground color to pretend grass exists.
- Create multiple height layers: close short turf, medium native grass tufts, occasional tall grass/reeds and forest-floor sedges/ferns. Keep species and biome placement sensible.
- Add flowers mainly around the smaller temple meadow and scattered clearings: believable small flowering plants, varied color, scale and density, not oversized decorative flower heads.
- Forest floor should contain visible leaf litter, twigs, roots, moss and damp soil between grass clumps. Avoid uniform flat green carpeting.
- Keep grass from growing through temple slabs, stairs, roads, bridges, rock faces or water. All placement must use terrain and structure masks.

## 8. Rain, droplets, wet soil and foliage

- Remove the current exaggerated, round, plastic-looking circular ground splats. Rain impacts should be small, transient, irregular and physically plausible.
- Improve visible raindrops: varied streak lengths/sizes, perspective-aware motion, correct gravity direction, subtle highlights and wind deflection. Avoid large identical spheres or oversized dots.
- Ground impact should create tiny irregular splashes/crowns and short-lived micro-ripples only on wettable surfaces; no repeated perfect circular discs or permanent polka-dot marks.
- Add localized small puddles in terrain depressions, with broken edges, subtle ripple response and reflections that follow surface roughness. Avoid a plastic sheet or mirror-like ground.
- Wet soil should darken naturally with changing albedo and roughness, with damp-to-dry transitions, small mud patches and retained moisture after rain. Keep soil grain and micro-normal detail visible.
- Grass, leaves and shrubs should become subtly darker/wetter, with small specular highlights and occasional droplets. Avoid turning all foliage into glossy plastic.
- Use existing match-weather state and gradual saturation/drying logic; do not create a separate unsynchronized rain state.
- Validate dry, active rain, post-rain, temple meadow, forest floor and night cases.

## 9. Birds and wildlife placement

- Small-temple meadow: a light, believable presence of local birds, with occasional perching, takeoff, landing and natural flock/flight movement. Do not make all birds static dots in the sky.
- Large snowy mountain: bears and suitable mountain wildlife should occupy habitat-appropriate woodland/rocky areas. Bear AI must use the project's wildlife system and real navigation/animation hooks.
- Preserve existing species counts and animal-AI plans in `docs/WILDLIFE_ANIMAL_AI_MASTER_PLAN.md`; this environment pass should create habitat anchors and visual conditions, not duplicate or replace the wildlife system.

## 10. Large offshore island and bridge

- Preserve the existing distant small islet.
- Make the separate large offshore island unmistakably visible from the mainland. Target approximately **7% of the expanded main-island land area** (owner's latest approximate target), with a coherent beach rim, raised rocky/green interior and distinct silhouette.
- Connect the large island to the mainland with a **proper traversable bridge**, not only a wooden jetty. The bridge must visibly land on both shores, have plausible supports/piers, deck, guard rails, collision, approach ramps and navigation. Keep it above water and avoid floating or buried ends.
- Preserve a navigable water channel and enough separation from the mainland for the island to read as a distinct landmass. The bridge should be a clear landmark.
- Update world coordinates, minimap, collision, terrain height, structures, road/path connections, prop placement, fishing/water zones and tests together.
- If the current 90 m radius offshore island is the intended large island, enlarge/reposition and bridge it rather than accidentally creating duplicate overlapping islands.

## 11. Headphone / earphone audio experience

- Continue from the existing AudioManager and audio registry. Do not create a second independent audio system.
- Provide convincing stereo positional cues for headphones/earphones: left/right panning, distance attenuation, elevation/near-far cues where supported, and smooth movement of sound position relative to the camera/player.
- Keep environmental ambience spatially anchored: waterfall/river sounds at the actual water feature, birds at their actual positions, rain as a broad ambience, footsteps close to the player, gunfire/explosions at their source, vehicle engine audio following the vehicle.
- Add occlusion/low-pass filtering or a lightweight equivalent when a sound source is behind terrain/rock/buildings; avoid pretending full HRTF/binaural support exists unless implemented and tested.
- Keep stereo headphone mix clear and avoid over-wide or harsh panning. Mono speaker fallback must remain understandable.
- Include separate master/music/SFX/ambience levels and a headphone-friendly test mode only if the existing settings architecture supports it. Respect audio unlock, active-voice limits and mobile memory budgets.
- Test with wired/USB-C/Bluetooth earphones and phone speakers. Do not claim headphone spatial audio complete without listening tests on actual devices.
- Muse/audio QA instruction remains: listen to every candidate recording, identify exact gameplay purpose, compare duplicates, mark keep/reject with reasons, and provide a playable preview for every kept file. Never infer sound identity from filename alone.
- Swimming audio must remain distinct from water-current ambience: swimming uses body/hand/foot splashes and optional bubbles; river/stream flow is environmental audio, never a substitute for swimming.

## 12. Engineering, quality and completion gates

1. Read `AGENTS.md`, this plan, `docs/MAP_EXPANSION_BLUEPRINT.md`, `docs/REALISM_AUDIT.md` and existing world/render contracts before editing.
2. Inspect existing coordinate anchors, renderer lifecycle/disposal, world height, collision, chunks, quality profiles and deterministic seed behavior.
3. Implement in focused modules; do not put all geometry/shaders/placement logic into one giant scene function.
4. Keep shared materials/geometries, instancing, atlases, LOD, frustum/distance culling, chunk streaming and quality-scaled particles. No uncontrolled draw-call or polygon explosion.
5. Preserve the project's graphics settings and mobile performance targets; report measured FPS separately from target FPS.
6. Add deterministic unit tests for map proportions, island/bridge continuity, terrain/water continuity, temple supports, tree counts/biome masks, leaf builder geometry, fruit placement, grass/leaf litter placement and weather transitions.
7. Run `npm run typecheck`, `npm test`, `npm run build`, `npm run verify` and CI where available.
8. Open the live Google AI Studio preview and inspect close, medium, far and aerial camera views. Check both mountain/temple sides, both waterfall drops, source and river merge, bridge and island, tree/leaf silhouettes, ground grass, rain and wet surfaces.
9. Test LOW/MEDIUM/HIGH/ULTRA profiles on target Android hardware; record FPS, memory, draw calls, thermal behavior and visual differences. Code/tests alone do not prove the visuals look correct.
10. Report implemented / partial / missing / unverified separately. Do not claim the visual corrections are finished until Preview/device evidence exists.

## 13. Recommended implementation order

1. World scale + two mountain masses + temple anchors + island/bridge coordinates and collision.
2. Waterfall source/snowmelt + two cascade levels + intermediate/plunge pools + continuous river join + wet rock materials.
3. Snow/ice masks + conifer habitat + bear habitat anchors.
4. Tree population density + mango/jackfruit leaf geometry + coconut dead fronds + realistic fruit.
5. Bushes + doubled valley/meadow grass + flowers + leaf litter.
6. Rain droplets + ground splash + wet soil/grass/foliage response.
7. Birds and wildlife placement/behavior integration.
8. Headphone positional audio, event anchors and listening QA.
9. Tests, build, preview, device performance, screenshots and honest completion report.

## Mandatory persistent project instruction

Preserve and save the project's GLOBAL ULTRA-DETAIL STANDARD in its persistent project instructions/memory (such as `AGENTS.md`), so future coding sessions retain it. This standard applies to the entire game, not only terrain, and requires extremely detailed, realistic, functional quality with mobile performance optimization.


## Owner-approved island and rain dimensions — latest update (2026-12-29)

- Main island nominal radius: **500 m**.
- Large offshore island nominal radius: **150 m**.
- Target clear-water separation from the mainland shoreline to the large island shoreline: **about 90 m**.
- Small offshore islet nominal radius: **25 m**.
- Connect mainland to the large island with a **paved road bridge above the sea**, sized for vehicles, with visible concrete/metal edge protection, lane markings, deep-water supports, walkable deck height and collision.
- Rain system target: **1,000 streaks**; the current implementation uses 1,000 streaks and 1,000 point droplets.
- Keep the old central river bridge as a separate structure. Do not confuse it with the new offshore road bridge.
- Recalculate and test actual shoreline-to-shoreline clearance from generated terrain samples; do not treat nominal radius arithmetic as proof of the visible sea gap.
- Recheck map bounds, ocean coverage, terrain coverage, spawn/navigation, vehicle pathing, streaming and mobile performance after the scale change.


## 15-item implementation update — 2026-12-29

The 15 source-level environment tasks listed in the audit follow-up are now implemented: two temple structures with veranda/pillars/stairs; two waterfall tiers, snowmelt spring, intermediate and plunge pools and river outlet; high-altitude snow/ice; conifer grove; bear habitat den; and doubled broadleaf/ground-cover population targets. Regression tests cover the landmark group structure and vegetation baseline. Visual preview, collision walk-through, dynamic waterfall appearance, animal AI and Android performance are still QA/follow-up work; source implementation must not be confused with visual sign-off.


## 2026-12-29 — Vegetation and bird-life source implementation status

Source implementation added for the eleven vegetation/bird audit items: mature palm dead fronds; mango and jackfruit species-correct foliage/fruit; separate rain-tree, koroi and arjun canopy builders; expanded shrubs; 34-culm bamboo clumps; doubled ground vegetation with seed heads; forest-floor leaves/twigs/moss/roots/stones; native flowering meadow around the small shrine; and 55 habitat-local birds with flight/perch cycles.

Automated regression tests cover tree geometry, ground-cover layers, density targets and bird population definitions. Visual Preview/Android QA remains pending. Full mammal wildlife AI and horse riding/bonding/locomotion remain a separate pending package.
