# COX'S LAND — Master Development Blueprint
## Implementation contract for Google AI Studio / Gemini
Repository: aimantaha101-gif/COXS_LAND_AI_STUDIO  
Required working branch: feature/detailed-humanoid-hands-feet  
Protected branch: main — NEVER modify, overwrite, force-push, or target with sync.

This document is the authoritative implementation plan for the next development phases. It is not proof that any feature is already implemented. The developer/agent must inspect the current source, implement real functionality, run checks, and report evidence.

## 0. Non-negotiable workflow and repository safety
1. Confirm the checked-out repository and branch before editing. It must be the repository and feature branch named above.
2. Inspect the actual project tree, package scripts, current scene graph, coordinate system, world units, player controller, collision implementation, renderer, asset pipeline, and tests. Do not assume paths or APIs from this document.
3. Preserve existing working systems. Extend/refactor existing modules instead of creating duplicate parallel systems.
4. Never start a replacement project or overwrite the existing project with a template.
5. Never commit to or sync to main. Never force-push. Never delete branches, assets, or existing work.
6. Work in small phases and make a separate, descriptive commit on the feature branch after each verified phase.
7. Before each phase, record baseline behavior and tests. After each phase, run typecheck, tests, and production build using scripts that actually exist in package.json. Do not invent script names.
8. Do not claim a feature is complete because a mesh, data structure, placeholder, or UI label exists. Completion requires usable in-game behavior and test evidence.
9. If an important user decision is missing (especially exact placement of the new island, islet, or railway station), ask the owner. Do not silently choose the location.
10. Keep current environment secrets and multiplayer credentials blank. Do not invent or request credentials for this development phase.
11. Do not download copyrighted PUBG/Free Fire assets. Use original assets or assets with verified licenses and record source/license/attribution.
12. Keep mobile performance in mind from the beginning; do not solve performance by making the world visually empty.

## 1. Phase 0 — Source audit and technical baseline
Before implementation:
- Map the actual source tree and identify the real modules for world generation, scene composition, terrain, vegetation, player dimensions, camera, lighting, collision, input, buildings, vehicles, audio, UI, and tests.
- Identify the authoritative world coordinate system and units. Establish a documented reference scale: player height, door height, floor height, vehicle dimensions, and grass height.
- Inspect all current map regions and compare visible runtime output with source data. Distinguish implemented, partially implemented, placeholder, missing, and unverified features.
- Check whether the current preview failure is caused by build errors, runtime exceptions, WebGL/context loss, shader compilation, memory pressure, or AI Studio preview infrastructure. Capture exact console/build errors when available.
- Record baseline screenshots or short recordings from the actual running build where possible.
- Add/update a status table with file paths, current behavior, missing behavior, proposed change, and verification method.
- Do not modify gameplay code in Phase 0 except a minimal diagnostic fix approved by the owner.
Deliverable: docs/PHASE_0_BASELINE_AUDIT.md with factual findings and a prioritized implementation order.

## 2. Phase 1 — World scale, map expansion, and geography
### 2.1 Map area
- Expand the playable world to at least 2× the current playable land/world area, measured from the current baseline rather than guessed from a visual impression.
- Preserve the recognizable Cox's Bazar coastal identity and existing working landmarks.
- Document the old and new world bounds, playable area, coordinate reference, and major region boundaries.
- Do not claim 2× expansion unless the measured playable area confirms it.
- Avoid simply scaling the old terrain mesh: add meaningful, traversable regions with roads, terrain transitions, points of interest, cover, and navigation.

### 2.2 Required world regions and landmarks
Audit and preserve/improve the planned Cox's Bazar locations and features, including:
- Kolatoli, Sugandha, Laboni and Dolphin Mor / dolphin roundabout.
- Realistic coastal roads, junctions, sidewalks, curbs, road markings, hotels, shops, signboards and building massing.
- Hills, forest, vegetation, beaches, wet sand, shoreline, ocean and inland terrain.
- River/water channel and a traversable bridge where specified in the existing design.
- Airport region, with placement checked against geographic references and documented as provisional until approved if uncertain.
- Army Camp and its gameplay spaces, retaining existing working raid features.

### 2.3 New island and small islet
- Build a substantial offshore island and a separate smaller islet with believable coastlines, elevation, beaches/rocks, vegetation, structures and navigable ground.
- Add the planned water channel/sea separation and a traversable bridge/road connection where the approved layout requires it.
- Ensure the islands are distinct landforms, not green discs or decorative meshes.
- Make shoreline transitions, water depth/colour, collision, boat access and navigation coherent.
- Do not decide the exact map position or orientation without owner approval. First provide a map-layout proposal or use already approved coordinates if documented.

### 2.4 Map and minimap UI
- Add a usable full map and minimap, not just a decorative image.
- Show player position, heading, named points of interest, team members when supported, safe-zone/flight-path markers when the relevant game mode exists, and readable zoom/pan controls.
- Keep map markers synchronized with actual world coordinates.
- Test touch interaction and readability on phone-sized screens.

## 3. Phase 2 — Realistic sun, lighting, day/night and shadows
Inspect and improve the existing lighting system rather than adding a second competing sun.
- A visible sun whose direction and elevation correspond to the directional light.
- Time-of-day progression with distinct morning, midday, afternoon, sunset, night and dawn states.
- Sun direction, light colour, intensity, sky/ambient contribution, fog and exposure transition smoothly.
- Real-time shadows for the player, buildings, trees, rocks and important environmental objects, subject to mobile quality settings.
- Shadows change direction and length as the sun moves. Avoid fixed fake shadows that do not match the sun.
- Contact shadows/AO may supplement, but must not replace coherent directional shadows.
- Correct tone mapping, colour space, material response and exposure. Avoid washed-out terrain, black interiors, overbright sand and unnatural lighting.
- Water, wet sand, foliage, windows and metal respond plausibly to changing light.
- Interiors are darker than sunlit exteriors where physically appropriate, with window/door openings allowing light in.
- Quality profiles are explicit: Low/Medium uses controlled shadow maps and sensible update frequency; High improves shadow quality; Ultra uses the highest supported quality without unbounded GPU cost.
- Handle WebGL capability limits and context loss safely. Never crash if shadow maps or a shader feature is unsupported.
- Avoid excessive shadow-casting lights. Prefer one primary sun light plus controlled ambient/hemisphere contribution.
- Add visual checkpoints at morning, noon, sunset and night. Verify shadows on a character, tree, building and vehicle.

## 4. Phase 3 — Realistic character proportions, grass and vegetation
### 4.1 Character scale
- Establish a documented human reference height and apply it consistently to player rigs, doors, stairs, furniture, vehicles, grass and camera.
- Fix the visibly undersized/chibi player proportions. The character must look like a believable adult human relative to doors, windows, vehicles and vegetation.
- Preserve believable head-to-body, torso, arm and leg proportions.
- Improve hands, palms, thumbs, fingers and feet/toes with a practical mobile-ready mesh or rig. Fingers must be distinguishable at normal gameplay camera distance; do not create oversized cartoon hands.
- Ensure feet contact the ground, animations do not float/sink, and hands align with weapons and interactions.
- Use shared geometry/materials and LODs to control draw calls.

### 4.2 Grass and vegetation
- Audit grass species, geometry, scale, density, colour, normals, wind and placement.
- Preserve the existing Nani grass only if it is genuinely at the desired realistic height; use it as a scale reference, not as the only acceptable grass type.
- Create varied species and clumps: short ground cover, medium grass, tall grass, reeds/coastal grass, shrubs and bushes.
- Use natural variation in blade height, width, bend, hue and density. Avoid tiny repeated green patches, uniform carpets, neon green, and grass taller than a human without a plausible species/location.
- Set heights relative to documented human scale and test beside the player in the same screenshot.
- Bushes should range from partial cover to occasional player-concealing cover, with believable silhouettes.
- Add wind sway with stable phase/variation and avoid excessive shader cost.
- Provide LOD, distance culling and density controls for mobile performance.
- Ensure grass does not block roads, building entrances, stairs, loot or required paths.

## 5. Phase 4 — Building architecture, interiors and vertical traversal
### 5.1 Building interiors
- Create reusable modular building/interior systems rather than one-off decorative rooms.
- Buildings selected for gameplay must have complete walkable interiors: floors, ceilings, walls, doors, windows, rooms, furniture and collision.
- Include appropriate bedroom, living room, kitchen, bathroom, stairwell and rooftop details depending on building type.
- Add furniture and props with believable size and placement. Prioritize enterable gameplay buildings rather than over-detailing distant buildings.
- Add interior/exterior lighting transitions and avoid visible gaps, z-fighting, clipping and light leaks.

### 5.2 Multi-floor and rooftop traversal
- Players can walk from ground floor to upper floors and continue by stairs all the way to the roof.
- Build actual stair geometry with correct step height, tread depth, width, landings, head clearance and railings where appropriate.
- Implement player-controller support for ascending/descending stairs, slope handling, grounded state, floor transitions and reliable collision.
- Ensure stairs connect continuously to each floor and roof. No invisible walls or collision gaps.
- Add door interaction (open/close where supported), window vault/jump traversal and roof access.
- Add collision for walls, floors, ceilings, stairs, doors, furniture and roof edges. Prevent falling through floors, walking through walls, clipping through ceilings, or being trapped.
- Add jumping and vaulting with clear height/range limits and landing checks.
- Test entering, ascending every floor, reaching roof, descending, approved window vaults, and collision at edges.
- Test with keyboard and mobile touch controls.

## 6. Phase 5 — Bus, train, and vehicle interiors
### 6.1 Bangladesh buses
Include recognizable fictionalized/appropriately licensed visual liveries for Saudia, Bipul and BRTC and other approved Cox's Bazar route buses. Do not use unlicensed logos if rights are unclear.
Each enterable bus should have:
- Exterior body, wheels, mirrors, headlights, tail lights, doors and windows.
- Driver cockpit with seat, steering wheel, dashboard and controls.
- Passenger seats in believable rows, aisle, steps, handrails, interior roof and floor.
- Interactable doors; enter/exit points with collision checks.
- Passenger movement through aisle and seat interaction if supported by gameplay.
- Loot points that do not block seats or paths.
- Accurate interior/exterior collision so players cannot walk through the shell or get stuck.
- Engine/door/ambient audio using licensed assets or clearly documented temporary silence; do not label synth placeholders as recorded audio.

### 6.2 Cox's Bazar railway station and trains
- Build the named Cox's Bazar Station and platform only after exact map placement is approved or already documented as approved.
- Add tracks, platform, signage, lighting, station props and a train with coherent scale.
- Enterable carriages include seats, aisle, doors, windows, floor, ceiling, carriage connectors and collision.
- Players can enter/exit and move between connected carriages where the design permits.
- Add loot locations in selected compartments without obstructing movement.
- Ensure the train is physically coherent and not merely a static exterior mesh.
- Test doorways, aisle width, carriage transitions, collision and mobile performance.

### 6.3 Other vehicles
- Clearly separate static display vehicles from drivable vehicles.
- Do not label a vehicle drivable until controls, acceleration, braking, steering, collision, enter/exit and camera behavior work.
- Add vehicle interaction and sound only when functional.

## 7. Phase 6 — Player movement, camera, collision and gameplay integration
- Review movement and camera code for correct scale, slopes, stair climbing, jump/vault, swimming, ground contact and collision.
- Fix world-boundary and terrain penetration issues.
- Camera pitch allows requested upward/downward view without clipping through character or terrain; clamp only to sensible limits.
- Ensure camera collision and third-person follow behavior work inside buildings, stairwells, buses and train carriages.
- Preserve mobile controls and customizable control layout.
- Ensure doors, seats, loot, vehicles, stairs and building entrances use a consistent interaction system.
- Maintain the intended 30-player / 15-duo-team architecture as a target, but do not claim it exists unless implemented and tested. Preserve current branch work and document actual state.

## 8. Phase 7 — Audio, UI and content integration
- Audit audio registry and asset map. No sound file may be marked present until the actual file exists, decodes and loads successfully.
- Use licensed/original footsteps, foliage, doors, vehicles, buses, trains, water, wind, weapons and ambience.
- Add loading screen, lobby, pause/settings, full map/minimap and clear interaction prompts only after confirming existing UI architecture.
- Do not add buttons that do nothing. All visible controls must have real actions.
- Keep UI responsive and legible on Android.

## 9. Phase 8 — Preview stability, performance and Android validation
- Reproduce current Preview failure and capture exact errors. Distinguish infrastructure failure from app failure.
- Test production build locally/CI, not only AI Studio Preview.
- Test WebGL initialization, shader compilation, context loss/restoration, low-memory devices and software-renderer fallback.
- Track FPS, draw calls, triangles, memory, loading time and frame-time spikes in representative scenes.
- Use instancing, shared materials, geometry reuse, LOD, frustum/distance culling and sensible shadow budgets.
- Run actual available checks: typecheck, tests, lint if configured, production build, Capacitor sync and Android debug APK build.
- Do not claim Android compatibility until APK is built and installed/tested on a real device.
- APK workflow must run on the feature branch and upload a real artifact. A frontend must not expose fake or authentication-protected artifact URLs as public downloads.

## 10. Required documentation and acceptance evidence
Create/update:
- docs/PHASE_0_BASELINE_AUDIT.md
- docs/WORLD_AND_SCALE_SPEC.md
- docs/LIGHTING_AND_SHADOWS_SPEC.md
- docs/BUILDING_INTERIOR_AND_TRAVERSAL.md
- docs/VEHICLE_AND_TRAIN_INTERIORS.md
- docs/IMPLEMENTATION_STATUS.md
- docs/TEST_RESULTS.md

For every phase, report files inspected/changed, behavior implemented, exact tests/build commands and results, before/after screenshots or recordings for visual changes, known limitations and owner approvals, and the feature-branch commit SHA.

Acceptance gates:
- Player height looks human-scale beside doors, buses, grass and furniture.
- Player can enter a building, climb all stairs, reach the roof, and return without collision faults.
- Sun direction and shadows visibly change correctly over time.
- Expanded playable area is measured at 2× baseline.
- New island/islet and connecting water/bridge follow owner-approved placement.
- Grass species and heights look natural beside the player and vary by terrain.
- Bus and train interiors are enterable, traversable and collision-safe.
- Map and minimap correspond to actual world coordinates and are usable on mobile.
- Preview/build errors are recorded and resolved or clearly identified as external infrastructure issues.
- No feature is called complete without runtime evidence.

## 11. Recommended implementation order
1. Phase 0 baseline audit and branch verification.
2. Lock world scale and player dimensions.
3. Fix player proportions and movement/collision foundation.
4. Implement multi-floor building traversal using one test building.
5. Implement dynamic sun and shadow correctness.
6. Implement grass/vegetation scale and quality.
7. Expand map area and build approved island/islet layout.
8. Implement one complete enterable bus as the vehicle-interior reference.
9. Implement station/train placement after owner approval, then one complete enterable carriage.
10. Add more building interiors, bus variants, train carriages and POIs.
11. Integrate map/minimap, audio and remaining gameplay.
12. Run complete regression, Android APK build and device tests.

Final instruction: Do not attempt all phases in one uncontrolled code-generation pass. Complete one phase at a time, preserve existing work, show evidence, and wait for owner approval before moving to any phase that requires a design/location decision.