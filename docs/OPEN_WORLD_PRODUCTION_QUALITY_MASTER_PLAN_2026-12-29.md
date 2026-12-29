# COX'S LAND — Open-World Production Quality & Integration Master Plan

**Date:** 2026-12-29  
**Target branch:** `feature/world-layout-poi-foundation-2026-12-29`  
**Status:** Owner-facing engineering requirements and implementation gates. This is not a claim that the listed systems are already implemented.

## 1. Product direction

COX'S LAND should feel like a coherent, explorable, living open-world action/survival game, with the production ambition, environmental immersion and systemic depth associated with premium open-world games such as GTA V. GTA is a quality and experience reference only. All assets, map layouts, characters, missions, brands, dialogue, UI and code must be original and grounded in Bangladesh/Cox's Bazar identity. Do not copy proprietary GTA content.

The target is not merely a large map or photorealistic screenshots. The world must be continuous, navigable, reactive, populated, performant and consistent across visuals, physics, AI, audio, UI and gameplay.

## 2. Non-negotiable engineering principles

1. **Audit before editing:** inspect current branch HEAD, AGENTS.md, handoff/status, source modules, tests, asset manifests, quality settings and dependencies before changing a system.
2. **One source of truth:** terrain height, water depth, POI anchors, vehicle state, weather, time, player state and interaction state must have authoritative owners. Do not create parallel conflicting representations.
3. **Systemic integration:** a rendered object must have correct placement, scale, collision/interaction where relevant, lighting, audio and lifecycle. A mesh alone is not a completed gameplay feature.
4. **No superficial completion:** do not call placeholders, proxy meshes, static props, visual-only interactions or unverified assets production-ready.
5. **Preserve owner decisions:** do not move POIs, change map scale, replace existing working systems, alter branch strategy or merge to main without approval.
6. **Originality and local grounding:** use researched Bangladesh-relevant architecture, road details, vegetation, wildlife, transport, signage, weather and coastal ecology. Do not invent factual local details or species.
7. **Performance is part of quality:** high detail must be spatially budgeted, streamed, culled and LOD-managed. Never solve quality by blindly increasing global polygon, texture, particle or draw-call counts.
8. **Evidence-based reporting:** label every feature implemented, partial, planned, blocked or visually unverified. Automated tests do not prove visual fidelity.

## 3. Open-world world architecture

### 3.1 World scale and traversal
- Preserve the owner-approved map dimensions and POI relationships. Keep a single documented coordinate system and unit scale.
- Create continuous traversal between beaches, villages/urban POIs, mountains, forest, river, waterfall, bridges, Saint Martin-inspired offshore island, airport/transport hubs and other approved locations.
- Roads, paths, bridges, shoreline, rivers and terrain must connect without gaps, impossible slopes, floating/buried geometry or collision mismatches.
- Use spatial world sectors/chunks with deterministic generation, stable IDs and controlled activation/deactivation. Avoid loading the entire high-detail world at once.
- Preserve landmark silhouettes and long-distance visual orientation while streaming local detail around the player.
- Keep route accessibility and playable clearances; visual density must not create invisible walls or trap the player.

### 3.2 World streaming and persistence
- Define sector ownership, dependencies, load/unload thresholds, hysteresis and memory budgets.
- Ensure objects do not pop abruptly, duplicate, reset unexpectedly or lose gameplay state when sectors unload/reload.
- Persist only the state that needs persistence; define save schema/versioning, migration, deterministic IDs and safe failure behavior.
- Use pooling for frequently spawned entities and particles. Dispose GPU resources when sectors or scenes are released.
- Do not add network or persistence claims until an actual tested backend and authority model exist.

### 3.3 POI and building quality
- Every major POI requires a documented anchor, footprint, elevation, access routes, nearby terrain, collision, navigation and minimap representation.
- Buildings should have coherent proportions, facade depth, roofs, doors/windows, materials, weathering, interiors where gameplay needs them, and grounded foundations.
- Interior visibility and interaction must agree: do not show a room as enterable unless the doorway, collision, player transition and exit path work.
- Avoid repeated identical building clones. Use modular kits with controlled variation, local architectural references and shared materials.
- Do not invent airport runway/terminal coordinates or relocate landmarks without a map-layout audit and owner approval.

## 4. Living world simulation

### 4.1 Pedestrians and NPCs
- Establish distinct NPC archetypes, clothing, body proportions, schedules, idle/action loops and POI associations appropriate to the setting.
- NPCs should use navigation and obstacle avoidance, avoid walking through buildings/vehicles, and respond to nearby player actions where supported.
- Use bounded population simulation: nearby NPCs receive detailed updates; distant groups use cheaper simulation or deterministic ambient representation.
- Avoid spawning crowds through walls, inside water, on roofs or in blocked geometry.
- Do not imply complex civilian AI, dialogue, missions or crowds are complete until their real behavior is implemented and tested.

### 4.2 Traffic and vehicles
- Road traffic must follow road graphs, lane direction, speed constraints, intersections and obstacle avoidance. Vehicles must not simply move on arbitrary straight lines.
- Vehicle handling should account for acceleration, braking, steering, wheel contact, suspension response, slope and collision.
- Static vehicle props must be clearly distinguished from drivable vehicles. Enterable cabins, doors, windows, loot and damage need real state and collision integration.
- Traffic density, vehicle AI and physics frequency must scale with distance and device capability.
- Preserve Bangladesh operator identities and locally plausible vehicle forms; do not claim exact licensed replicas without validated references and rights.

### 4.3 Wildlife and ecology
- Use habitat, time, weather, terrain and water constraints to determine wildlife placement and behavior.
- Species-specific anatomy and locomotion matter more than raw counts. Prevent clipping, floating, impossible habitat placement and synchronized robotic behavior.
- Separate terrestrial, coastal, river and underwater ecosystems. Use researched species names and habitats.
- Animal interaction, hunting, harvesting and inventory rewards must be implemented as actual gameplay before being described as available.

### 4.4 Time, weather and world response
- The match clock, sun direction, cloud cover, rain, wind, fog, wetness and ambient audio must share coherent state.
- Rain should affect roads, soil, vegetation, puddles, footsteps, visibility and audio with consistent timing; post-rain drying must be gradual.
- Night lighting should use plausible street/building/vehicle light sources and controlled exposure. Avoid uniformly bright night scenes.
- Weather transitions should be smooth and deterministic where required for replayable tests.

## 5. Visual fidelity and rendering

- Use physically plausible material response and coherent color management across terrain, vegetation, buildings, characters, vehicles and water.
- Preserve macro/mid/micro detail hierarchy: distant shape and atmosphere, mid-range readable structures, close-up surface anatomy and contact detail.
- Prioritize correct silhouettes, proportions, scale, grounding and lighting before decorative micro-detail.
- Use world-space or appropriately projected material mapping, correct texture color spaces, mipmaps and bounded anisotropy.
- Prevent texture repetition, noisy camouflage patterns, plastic-looking surfaces, harsh outlines, z-fighting, shadow acne, excessive bloom and inconsistent exposure.
- Use screen-space or expensive effects only when supported by the renderer and quality tier; provide graceful fallbacks.
- Validate representative views in daylight, sunset, night, rain, post-rain, shallow water, deep water, forest, roads, POIs and interiors.

## 6. Underwater and coastal ecosystem integration

Read and implement together:
- `docs/OCEAN_COASTAL_WATER_ENGINEERING_AUDIT_2026-12-29.md`
- `docs/UNDERWATER_ECOSYSTEM_MARINE_LIFE_SPEC_2026-12-29.md`
- `docs/ENVIRONMENT_TERRAIN_SOIL_ENGINEERING_AUDIT_2026-12-29.md`

Requirements:
- The visible seabed must use the same authoritative bathymetry/depth data as water optics, habitat placement and clearance checks.
- Shallow clear water should reveal plausible sand/rocks and animals; turbidity should increase appropriately in estuary/river environments.
- Fish, crabs, plants, shells and rocks must be habitat- and depth-aware, grounded, animated and performant.
- Ocean, estuary, river, waterfall pool and puddles need distinct water profiles and ecological populations.
- Do not claim diving/swimming/fishing/catching gameplay until player controls, physics, camera, oxygen/survival rules and interactions are implemented and tested.

## 7. Gameplay and interaction integrity

- Player movement, collision, animation, camera, weapons, vehicles, inventory, survival, interaction prompts, HUD and audio must reflect the same authoritative gameplay state.
- Input takeover, auto-run, joystick dead-zone, touch capture, pause/resume and control settings must be tested through the complete UI-to-runtime path.
- Every button and setting must have a real effect, persist where promised and have clear unavailable/disabled behavior.
- Combat feedback must align with hit detection, damage, animation, VFX and audio. Do not show fake hit markers, kills, network ping or performance metrics.
- Multiplayer is a separate architecture milestone: define server authority, replication, reconciliation, latency handling, anti-cheat boundaries, matchmaking and persistence before claiming online readiness.

## 8. Audio and environmental feedback

- Use spatial/positional audio for surf, rivers, waterfalls, rain, wind, wildlife, vehicles, footsteps, interiors and combat.
- Audio zones must align with real world positions and transitions. Avoid global loops that ignore distance or weather.
- Footsteps and surface sounds should reflect the actual surface and movement state.
- Keep audio assets licensed/owned and verify that each event references a real available asset. Avoid invented file paths.

## 9. Mobile performance and quality tiers

- Profile on representative 3–5 GB RAM Android devices as well as higher-end hardware.
- Use existing project quality tiers; do not add, remove, rename or reinterpret presets without inspecting the current implementation and owner approval. Resolve documentation conflicts against the actual settings code, not guesswork.
- Scale shadow maps, view distance, vegetation density, wildlife populations, water effects, texture resolution, post-processing and animation update rates independently where possible.
- Use instancing, batching, spatial culling, occlusion where reliable, LOD, texture atlases/arrays and compressed textures where the pipeline supports them.
- Track CPU frame time, GPU frame time, memory, draw calls, shader compilation, loading time and thermal behavior. Never promise a fixed FPS independent of hardware and scene complexity.
- Avoid sudden memory spikes, shader compile stalls, runaway particle systems and per-entity full-rate AI on distant populations.

## 10. Required engineering workflow

For each substantial feature batch:
1. Read current handoff/status and all relevant requirements.
2. Record branch HEAD and baseline checks.
3. Map affected modules, shared contracts, dependencies, assets and lifecycle.
4. Write a short technical design and identify risks before implementation.
5. Implement a coherent vertical slice rather than disconnected visual pieces.
6. Add regression tests for logic, bounds, deterministic placement, state transitions and lifecycle.
7. Run typecheck, unit tests, production build, asset/manifest checks and shader validation where available.
8. Capture and inspect actual rendered views; compare against supplied references. If reference files are unavailable, request them rather than inventing a match.
9. Profile on mobile hardware when possible and document what remains unverified.
10. Update `docs/DEVELOPMENT_STATUS.md` and `docs/SESSION_HANDOFF.md` with exact commit, branch, tests, completed work, limitations and next steps.

## 11. Definition of done

A feature is done only when all applicable conditions pass:
- correct visual result in actual runtime views;
- correct world placement, scale, collision and grounding;
- correct behavior and interaction, not just appearance;
- correct integration with shared world/gameplay state;
- regression tests and automated checks pass;
- resource lifecycle and mobile performance are acceptable;
- references, licenses and factual local details are handled correctly;
- remaining limitations are documented.

If a physical Android device or visual preview was not available, state that explicitly. Never substitute a successful build for visual validation.

## 12. Scope boundaries

This master plan is a quality and integration contract, not a promise that every open-world feature is already present. Work should be prioritized by dependency and playable value. Do not start every system simultaneously. Finish and validate foundational world, terrain, water, player traversal and streaming dependencies before expanding high-cost crowds, traffic, wildlife and multiplayer.
