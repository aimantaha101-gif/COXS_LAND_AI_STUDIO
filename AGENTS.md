# COX'S LAND — Persistent AI Development Instructions

## Global Ultra-Detail Standard (MANDATORY)

COX'S LAND must consistently target extremely high-detail, realistic, production-minded quality across the ENTIRE game. This requirement is global and applies to every current and future feature, not only terrain.

It applies to:
- World scale, terrain geometry, elevation, soil, rocks, beaches, mountains, cliffs, caves, waterfalls, rivers, ocean and underwater environments.
- Weather, rain, fog, clouds, wind, sunlight, global illumination, reflections, shadows and atmospheric effects.
- Vegetation, species-appropriate trees, leaves, trunks, roots, grass, bushes and ground cover.
- Cities, districts, landmarks, roads, bridges, railways, stations, airports, buildings, facades, interiors, furniture, props and signage.
- Characters, anatomy, clothing, equipment, materials, facial detail, rigs, animation, locomotion, hand IK, foot IK and collision.
- Weapons, attachments, reloads, recoil, projectiles, hit effects, explosions, particles and VFX.
- Vehicles, wheels, suspension, handling, damage, interiors, lights and audio.
- UI, HUD, maps, minimaps, menus, accessibility, feedback and transitions.
- Audio, ambience, positional sound, footsteps, weather, water, combat, vehicles and UI feedback.
- Gameplay systems, physics, AI, navigation, interactions, networking, persistence, performance and reliability.

### Quality requirements

1. Do not settle for generic, flat, repetitive, placeholder, primitive-only or visibly under-detailed results when a production-quality implementation is required.
2. Detail must be grounded in believable real-world structure, scale, materials, motion, physics and environmental context. Do not add random decoration as a substitute for correct geometry or behavior.
3. Prefer layered, physically plausible materials: albedo, normal, roughness, ambient occlusion and displacement/geometry detail where useful and supported.
4. Avoid obvious tiling, repeated procedural patterns, uniform colors, smooth featureless surfaces, floating objects, clipping, z-fighting, incorrect scale and mismatched collision.
5. Implement complete behavior, not just visual mockups. A UI control must work; a map must correspond to the real world; an audio event must have a verified asset; a network indicator must reflect a real transport.
6. Preserve existing project architecture, public APIs, save compatibility and user-approved design decisions. Inspect dependencies before modifying shared contracts.
7. Do not claim a feature is implemented, tested, online, production-ready or visually verified unless the code and relevant tests/device evidence support that claim.
8. Add regression tests for meaningful logic changes. Run typecheck, unit tests, production build and manifest verification when available. Report any checks that could not be run.
9. Maintain mobile performance with scalable quality profiles, chunking, LOD, instancing, texture atlases, culling, bounded effects and careful GPU/CPU budgets. Never solve detail by blindly increasing polygon counts or draw calls.
10. Do not remove or weaken this standard in future sessions. Read this file before every development task and preserve it when editing project instructions.

## Safe Git workflow

- Work only on the explicitly selected feature branch; never write to main/default branch unless the owner explicitly requests it.
- Read current files and blob SHAs immediately before editing.
- Make focused, reviewable changes; do not overwrite unrelated work.
- Never force-push, reset remote history or replace main.
- After changes, report exact files changed, commit SHA, checks run, known limitations and manual visual/device checks still required.

## Current development rule

Treat audit findings and known limitations as real work items. Distinguish implemented, partially implemented, placeholder/proxy, missing, and unverified features. Do not hide missing functionality behind comments, labels or mock UI.

## COX'S LAND vegetation and wildlife requirements

- Preserve the currently approved coconut palm appearance unless the owner explicitly requests a redesign.
- Jhau/Casuarina must have a recognizable natural coastal silhouette, fine detailed needle-like foliage, layered branching and subtle wind response; avoid oversized flat billboard cards and crude cone-shaped crowns.
- Mango and jackfruit must be distinct species, not one generic broadleaf canopy. Give each believable trunk, branching, species-appropriate leaves, crown shape and visible hanging fruit.
- Fruit must ultimately be a real gameplay interaction: players should be able to harvest or knock fruit down, collect it, and use/throw it where the interaction and inventory systems support it. Decorative fruit alone is not a completed harvest feature.
- Other tree species must use believable species-specific leaf shapes, branches, trunk bark, roots and crown silhouettes.
- Bushes and shrubs must use multiple natural silhouettes and detailed leaves, varied height and density; do not use a few generic ellipsoid blobs as finished foliage.
- Birds and wildlife must be visually recognizable, appropriately scaled and animated with believable flight, wing motion and, where practical, perching/landing behavior. A few tiny generic low-poly silhouettes do not satisfy the requirement.
- Preserve biome placement: beach, coastal Jhau belt, roadside, riverbank and inland jungle should not all use the same vegetation mix.
- Optimize with shared geometry/materials, instancing, LOD, culling and bounded counts. Do not trade mobile performance for uncontrolled polygon or draw-call growth.
- Before claiming vegetation complete, inspect the in-game result at close, medium and distance views; report any unimplemented interaction such as fruit harvesting separately.

## COX'S LAND realistic sunlight, character lighting and dynamic shadows

- Drive all direct sunlight and shadow direction from the existing match-clock `LightingSnapshot.sunDirection`; do not hardcode a fixed sun direction.
- The sun-facing side of characters, trees, vehicles and terrain must receive stronger direct illumination, while the opposite side receives natural, soft shadowing.
- Cast shadows must extend away from the sun and continuously change direction as the sun moves.
- With the sun high overhead, shadows must be short and close beneath objects. At low sunrise/sunset angles, shadows must become long and stretch away from the sun.
- Keep character feet grounded with convincing contact shadows; avoid detached/floating shadows, shadow acne, jagged edges, unstable shimmering and excessive blur.
- Improve the visible sun glow/atmospheric halo using a physically inspired smooth radial falloff and subtle bloom-like scattering. It should be more luminous but never cartoonish, oversized, harsh white, or a hard-edged glowing sphere.
- Preserve natural exposure, ACES tone mapping, cloud/weather attenuation, sunrise/sunset color response and night behavior. Do not make overcast/rain lighting as bright as clear daylight.
- Use quality-scaled shadow-map resolution, a sensible camera frustum that follows the player, limited dynamic shadow casters and lightweight glow to protect mobile performance.
- Inspect the actual in-game result at high sun, low sun, side-lit sun and cloudy/rain conditions before claiming completion. Code-level tests alone do not prove visual correctness.



## COX'S LAND northern mountain jungle expansion

- The Sitakunda-inspired north/northeast massif and the separate northwest mountain ridge must both carry extensive Bangladesh hill-forest vegetation.
- Forest cover must use a deterministic spatial density field with natural gradients: open glades and thinner forest at selected edges, medium woodland on transition slopes, and very dense multi-layer jungle across broad interior sections. Preserve exposed rocky summits, cliffs, trails, roads, river corridors, bridge sightlines, building footprints and playable traversal.
- Use species-diverse canopy layers (tall broadleaf trees, bamboo, banyan/fig-like trees, understory trees), dense shrubs, ferns, vines, sedges, grasses and forest-floor detail.
- Forest floor must include close-up readable natural detail: leaf litter in varied sizes/orientations, twigs, exposed fine roots, damp dark soil, moss patches, small stones and occasional fallen branches. These details must sit flush with terrain and never float or z-fight.
- Grass and understory must visually cover bare sky gaps at ground level in dense forest patches, while remaining species-appropriate and never growing implausibly above player height. Use layered density, not a single flat green carpet.
- Create density variation in irregular patches and corridors; avoid uniform grid placement and repeated identical silhouettes.
- Preserve player navigation and collision: dense foliage may obstruct sightlines but must not create invisible solid walls. Only substantial trunks/rocks should use meaningful collision.
- Optimize with instancing, shared geometry/materials, spatial chunks, distance LOD, frustum/distance culling and quality-scaled density. Keep near-player forest-floor detail high and reduce distant clutter.
- Validate both mountain regions in close, mid-range and aerial views, including slope transitions and forest-floor inspection. Do not claim visual quality verified without an actual rendered/device inspection.


## Layered mountain jungle transitions, waterfall clearing, and Army Camp edge

- Never create a hard forest boundary where the jungle abruptly starts or stops. Use broad overlapping deterministic density fields with gradual transitions: sparse scattered trees and grasses at the outer edge, increasingly layered woodland through the mid-zone, and very dense multi-layer jungle in the mountain interior.
- Preserve irregular natural pockets and small clearings; avoid obvious circular rings, uniform bands, grid placement, or a single abrupt biome threshold.
- Keep a lightly wooded viewing corridor around the upper river / waterfall approach so the waterfall remains visible from safe viewpoints. The surrounding slopes should still carry jungle; do not clear the whole waterfall valley.
- The Army Camp should feel located at the forest edge: some surrounding trees and undergrowth should visually enter the outer perimeter approach, while the compound, gate, roads, and immediate tactical sightlines remain readable and accessible. Do not bury the camp deep inside dense canopy or alter its footprint/coordinates.
- Density must transition smoothly in all directions and across elevation changes, with denser interior pockets and lighter outer edges. Maintain playable navigation and preserve existing river, bridge, roads, structures, and cliff safety.


## Open-world visual direction: cinematic high realism inspired by premium open-world games

- Target a cohesive, cinematic, high-realism open-world presentation comparable in ambition to premium titles such as GTA V, while retaining COX'S LAND's own Bangladesh/Cox's Bazar identity, geography, architecture, vegetation and gameplay.
- Do not copy GTA V assets, maps, characters, branding or proprietary content. Use original, locally grounded art direction.
- Increase tree population thoughtfully in dense mountain-forest interiors and selected transition zones. Prefer species diversity, irregular natural clustering, varied mature/young tree scale, canopy layering and believable gaps over uniform high counts.
- Preserve the approved coconut palm design. Keep Jhau coastal and species-correct; maintain distinct mango, jackfruit, banyan, bamboo and other native tree silhouettes.
- Forest composition must read at multiple scales: distant canopy massing, mid-range distinct tree crowns and trunks, and close-up branches, leaf clusters, roots, leaf litter, moss and soil.
- Use physically plausible PBR materials, natural color variation, detailed bark/leaf surfaces, believable wind response, atmospheric depth, grounded contact shadows and coherent sun direction.
- Keep tree placements deterministic and avoid obvious grids, repeated clones, intersecting trunks, floating roots, trees inside roads/buildings/camp pads, and obstructed critical routes or waterfall sightlines.
- Do not blindly increase draw calls or per-tree polygon counts. Use shared species geometry/materials, instancing, spatial chunks, frustum/distance culling and appropriate LOD. High detail must remain strongest near the player.
- Graphics quality tiers must be Medium, High and Ultra/Higher-High; do not add a Low preset. Target stable 60 FPS where hardware allows and accept 40 FPS as the minimum target on supported mobile devices, using scalable settings and performance profiling rather than flattening the visual quality.
- Never claim GTA-V-level visual fidelity from code changes alone. Validate actual gameplay screenshots/video on representative devices and report remaining visual gaps honestly.


## Bangladesh-realistic paved roads and weather-responsive asphalt

- Roads must read as real roads from Bangladesh's Cox's Bazar/coastal and regional context, not generic gray ribbons. Preserve locally believable asphalt tone, aggregate grain, bitumen variation, repaired patches, faint tar seams, restrained hairline wear, and tyre-polished wheel paths.
- Use a dedicated shared road-rendering/material system with procedural albedo, normal and roughness detail. Reuse shared materials and geometry; do not create a unique expensive material per road segment.
- Lane markings must be plausible and legible: slightly weathered white edge lines, broken or solid center markings chosen by road type, junction arrows/crosswalks only where appropriate. Do not bake city-only markings indiscriminately onto every rural road.
- Urban roads may have concrete curbs, sidewalks, drains and streetlights. Regional roads and highways should use compacted gravel/earth shoulders, drainage edges, reflectors and guardrails only where the terrain/safety context requires them.
- Road geometry must follow terrain smoothly with realistic crown/crossfall, gentle gradients, banked or smoothly transitioning curves where needed, no floating/buried surfaces, and collision aligned to the rendered road.
- Weather response is mandatory: rain progressively darkens asphalt, lowers roughness, creates irregular shallow water films/puddles and soft reflections without turning the entire surface into a perfect mirror. After rain stops, roads should remain damp and dry gradually rather than instantly snapping to dry.
- Keep puddle distribution irregular and restrained; avoid uniform glossy coating, oversized puddles, exaggerated mirror reflections or animated water that looks like flowing paint. Wetness should respond to the existing match-clock rain intensity and time.
- Inspect road appearance in dry daylight, active rain, after-rain damp conditions, low-angle sunlight and night lighting. Do not claim visual completion without an actual rendered/device inspection.
- Keep all road materials and effects mobile-friendly through shared PBR maps, controlled shader complexity, mipmaps, anisotropy limits and scalable quality settings.


## Dynamic monsoon weather, wet ground, mud, footsteps and rain audio

- Rain is a whole-world state, not only falling particle sprites. The match weather state must drive ground saturation, terrain albedo/roughness, asphalt wetness, foliage response, puddles, mud and ambience together.
- Soil and low-lying ground progressively darken and become saturated during rain. Mud appears in irregular lowland patches and natural depressions; puddles are shallow, broken up, non-uniform and reflective without turning the terrain into a mirror.
- Ground retains moisture after rain stops. Use a gradual drying reservoir influenced by wind, exposure and elapsed time; never snap immediately from wet to dry.
- Rainy movement must produce subtle wet-footstep/mud splash visuals and a distinct damp squelch sound. Footstep effects should be stride-paced, grounded at terrain height and stop when the player is idle, swimming or airborne.
- Rain ambience should respond smoothly to rain intensity and wind, with mobile-safe audio and graceful fallback when browser audio is unavailable or not yet unlocked by a user gesture.
- After a shower, clouds and overcast lighting should linger while the terrain remains damp and dries gradually. Preserve clear, cloudy, rainy and post-rain visual differences.
- Wet foliage should darken subtly, leaves should carry restrained highlights and occasional droplets, and forest floor litter/moss should become damp without changing species colors unnaturally.
- Do not represent mud by making all terrain uniformly brown or all surfaces glossy. Use height, slope, drainage/depression masks, surface type and irregular noise to localize effects.
- Verify dry, active-rain, post-rain, forest, road, beach, night and mobile-performance cases in the running game before declaring the feature complete.


## EP survival system — implemented rules

- GameplayManager owns the authoritative local survival vitals, including EP (0–100); starting EP is 0 and starting inventory contains exactly one EP Injection.
- EP Injection restores up to 60 EP, is consumed exactly once per successful use, cannot be used when EP is full, the player is down, or inventory is empty, and never raises EP above 100.
- While HP is below 100 and EP is available, consume exactly 1 EP to restore exactly 1 HP every 2 seconds. Carry frame time in one accumulator; stop at full HP or zero EP.
- HUD displays EP and the remaining EP Injection count and disables the use control when it cannot be used.
- Future hunting/crafting may provide additional injections, but ordinary loot must not create unlimited injections. Do not implement wildlife/hunting as part of this EP feature unless separately requested.

## Aircraft, airport and vehicle work — pending implementation

- Existing match aircraft and airport aircraft must be treated as separate systems. The airport requires correctly scaled, grounded, realistic commercial aircraft placed in verified airport/runway/parking geometry; do not claim airport aircraft exist until integrated and tested.
- Match aircraft must support realistic transport-aircraft visuals and the existing intended jump/freefall/parachute deployment flow.
- Bangladesh bus liveries requested: HANIF, SAUDIA, BIPUL and BRTC. Do not use generic buses with only a name decal; model believable operator-specific body proportions, window layout, colors and graphics. Use references and avoid claiming exact replicas without verified reference assets/rights.
- Vehicle interiors, doors, destructible windows, entry collision and searchable loot containers are pending until implemented as working gameplay, not just exterior meshes.
- Preserve the Global Ultra-Detail Standard above and keep all future work mobile-optimized.


## Aircraft and Bangladesh vehicle progress (2026-12-29)

- Added `src/engine/render/aircraftModels.ts` with reusable procedural commercial-airliner and military-transport exterior builders. These models are geometry/material foundations; they are NOT yet instantiated in the live scene, connected to airport stands/runway, or wired to a match flight route.
- Upgraded `buildCompositeVehicle` in `src/engine/render/islandScene.ts`: buses now use separate side window panes/pillars, front/rear glazing, visible cockpit and passenger seats, steering wheel, roof AC detail, multiple axle wheels, lights and an operator livery texture; cars/jeeps have separate windows, cabin seating, dashboard and steering wheel.
- World vehicle definitions now include named HANIF, SAUDIA, BIPUL and BRTC bus operators. These are stylized in-game representations, not verified exact licensed replicas.
- Important unresolved map blocker: current `worldStructures.ts` and `mapCoordinates.ts` contain no Cox's Bazar Airport/runway/terminal definition or confirmed airport coordinates. Do not guess placement coordinates. Airport aircraft placement requires the confirmed airport anchor/runway geometry.
- Important unresolved gameplay blocker: vehicle windows/doors are still visual meshes; there is not yet an integrated damageable-glass state, door hinge interaction, enterable vehicle collision/interior navigation or vehicle loot search flow. Do not describe these as completed until implemented and tested.
- Match aircraft flight route, player jump/freefall/parachute sequence and aircraft deployment integration also remain pending. The aircraft builder alone does not constitute a working deployment system.


## Vehicle interaction and deployment aircraft implementation update (2026-12-29)

- `src/systems/gameplay/vehicleInteraction.ts` now tracks per-vehicle door state, windshield and side-glass damage, cabin search state, deterministic loot, player-in-cabin state, interior player anchor, and safe exit anchor.
- `GameplayManager` owns the vehicle interaction system; app context action routes to vehicle interactions before other context actions. Firing checks the forward cone for nearby vehicle glazing and pushes the damage state to the renderer.
- Renderer/scene bridge exposes vehicle state updates. Vehicle side glass panes and windshield panes are separately named; bus and car doors are separate hinged groups and open with the interaction state.
- Vehicle entry anchors the local player inside the cabin and movement input is suppressed while inside; exit returns the player beside the vehicle. This is a first playable interaction pass; do not claim fully drivable vehicles, suspension physics, multiplayer replication, or comprehensive collision meshes until implemented.
- Added an animated high-altitude military transport flyover across the island using `createMilitaryTransportAircraft`. This is a visible match-plane flyover only; jump timing, freefall, parachute steering/landing and match route synchronization are still pending.
- Commercial aircraft builder exists, but no airport terminal/runway/stand anchor is present in current world definitions. Airport passenger aircraft cannot be correctly placed until the owner confirms the airport location/map anchor.
- Vehicle interaction tests cover opening, entering, cabin loot once-only, exiting, directional glass damage, and player anchor placement.


## Final detail pass update

- Vehicle window break visuals now spawn persistent small refractive glass-shard debris; broken panes are hidden individually while shards remain visible.
- Vehicle cabin loot summary is published to the survival HUD after collection.
- Corrected bus collision footprints to match the long coach body axis and raised collider ceiling to clear the roof. Regression coverage checks all four Bangladesh operators.
- The animated military transport flyover is integrated in the live island scene and disposed with the scene.
- Maintain strict separation between the airborne match transport and future static airport passenger aircraft.

- Aircraft turbofan intakes now include individual fan blades, intake lips, wing-root fairings and maintenance access panels.
- Bangladesh bus fronts now include a destination board, layered grille, wiper arms, registration plate and separate headlamp/tail-lamp clusters.


## COX'S LAND mountain jungle, temple clearing, waterfall and wildlife direction

- The two northern mountain masses must read as a connected, large primary massif and a smaller secondary ridge, with a genuinely dense forested valley between them.
- Increase tree canopy density substantially in the mountain interiors and connecting valley; target approximately double the previous broadleaf tree placement budget while preserving traversable irregular clearings, correct ground contact, collision, LOD and mobile instancing.
- Preserve natural forest cover on mountain slopes and ridges. Keep only the actual temple/monument compound immediate footprint open; do not clear the entire mountain or valley around it.
- The temple surroundings should transition into a deliberate open grassland meadow with varied short and tall native grasses, flowering ground plants and visible bird activity. Do not use the meadow treatment as a substitute for dense forest outside the clearing.
- Add groups of believable local monkeys around the temple approach and nearby forest canopy only after anchoring them to the real temple location in the world definitions. Do not invent a temple coordinate if no temple anchor exists.
- Waterfall and river must share one physically continuous water path. The waterfall lip, falling sheet, plunge pool, banks, river surface and terrain must meet without gaps or z-fighting. Water must not appear to pass through soil. Sample the same terrain height field for the bed and bank collision; keep water surfaces above the bed with a small stable offset, and use bounded spray/foam effects.
- The owner has authorized choosing a sensible aircraft placement at the existing aircraft flyover/arrival area; use the existing flight route and terrain sampling, do not place an airport terminal or runway without a separate map-layout audit.
- Any deliberate mobile joystick movement while auto-run is active must immediately cancel auto-run and switch to manual walking. Releasing the joystick must not silently resume auto-run; the player must tap RUN again.


## COX'S LAND mobile battle-royale HUD layout

- Keep the gameplay HUD landscape-first and mobile-safe, with touch targets clear of system safe areas.
- Minimap belongs at the upper-left; match performance (real FPS and real network ping only) belongs near the upper middle; live match counters belong in the top status strip.
- Quick music and sound toggles and the Settings entry belong in the upper-right. The full settings panel opens only after the Settings control is pressed.
- Keep the aiming reticle centered; movement joystick lower-left, auto-run around the left-middle, scope above the run area, and combat/action controls on the right.
- Keep HP and EP bars together near the bottom center. Never fabricate kills, hunted-animal totals, online ping, or other unavailable gameplay/network metrics; display an unavailable marker until real data exists.
- All mobile control positions and scales must remain editable through the existing control-layout editor. Preserve touch pointer capture, landscape safe-area behavior, and mobile performance.
- Crouch/prone buttons must not be represented as fully functional character movement until the player movement/animation system actually supports those stances. Scope/zoom must use the real camera settings.
- Preserve this entire GLOBAL ULTRA-DETAIL STANDARD and all project-wide requirements in AGENTS.md for future coding sessions.


## Graphics quality settings

- Keep graphics presets inside the in-game Settings panel under the GRAPHICS / FPS tab; do not scatter quality buttons across the gameplay preview.
- Supported presets are LOW, MEDIUM, HIGH and ULTRA. LOW is a mobile fallback targeting 30 FPS with reduced pixel ratio, draw distance, shadows, vegetation density and active wildlife.
- The gameplay FPS HUD item opens the Graphics / FPS Settings tab. Respect the saved quality preset on startup and persist changes.
- Never promise a fixed FPS: show the target preset separately from measured live FPS, which depends on device and scene conditions.


## Session continuity / handoff requirement

- After each substantial coding session, update `docs/DEVELOPMENT_STATUS.md` and `docs/SESSION_HANDOFF.md` with what is actually committed, what is only partially implemented, what has been tested, and the exact ordered next steps.
- On the next session, read the handoff first and continue from the current branch HEAD. Never rebuild or re-add features already committed; verify them first.
- Distinguish source implementation, automated test/CI success, browser preview, and physical mobile-device verification. Never claim one as proof of another.


## COX'S LAND wildlife anatomy, animation and horse quality standard

- Every species requires its own believable skeleton/rig, body proportions, locomotion and animation profile. Do not reuse a single generic quadruped or bird loop across species.
- Animate actual limb chains and foot contacts: upper/lower limbs, joints, toes/hooves, phase offsets, stance/swing, ground adaptation and smooth gait transitions. Avoid foot sliding, floating, limb twisting and mirrored robotic timing.
- Locomotion must include weight transfer, acceleration/deceleration, turning, body pitch/roll, spine flex, neck/head counter-motion, tail secondary motion, breathing, blinking, eye/pupil gaze and independent ear/head attention.
- Birds must remain recognizable at close, gameplay and far camera distances. Give species-specific silhouette, beak, feet, eye/face markings, feather layering, primary/secondary wing feathers, tail fan, wing folding, flap, glide, takeoff, landing, perch, hop and peck behavior. Use LOD and texture detail intelligently; never reduce all birds to tiny generic dots.
- Horses are a signature wildlife attraction: configure 10–15 per match with deterministic coat, marking, body-size and proportion variation. Implement distinct walk, trot, run and gallop gait cycles, anatomically correct hoof contacts, hindquarter drive, neck counterbalance, ear tracking, mane/tail dynamics and rider-ready sockets.
- Horse model standard: detailed shoulder/scapula, rib barrel, croup/hindquarters, neck, muzzle, eyes, tendons/joints, fetlocks and separate hoof anatomy. Coat, mane, forelock and tail need layered groom clumps/curves/cards with visible strand breakup at close range, natural growth direction and anisotropic sheen. Avoid impractical one-mesh-per-hair construction; use mobile LOD and strand reduction.
- Horse bonding and riding must be real gameplay: approach/calm/trust interactions, persistent bond state, startle/cooldown behavior, mount/dismount, rider seat/leg IK, collision and movement integration. Never allow mounting solely because a UI button was pressed.
- Keep animation updates mobile-budgeted: distance LOD, skeletal update throttling, pooled entities, shared materials, culling and bounded active high-detail animals. Never spawn every world animal as a full-detail animated mesh simultaneously.
- Treat animation profile data as a contract, not a finished rig or clip. Do not claim a species is implemented until its model, rig, animation and runtime integration exist and have been verified.


## Combat VFX — tasteful realism, hit-location fidelity and performance

- Combat blood effects must be restrained, readable and grounded in the confirmed hit location. Do not use graphic gore, exposed tissue, dismemberment or exaggerated blood volume.
- Never create a wound effect from a speculative, rejected or zero-damage hit. Visual-only blood systems must never alter health, damage, death, movement or authoritative gameplay state.
- Use distinct body-zone profiles and rig/GLB bone-local anchors. Do not place every wound at the character root or guess a hit location from a weapon name.
- Blood droplets and marks must respond to gravity, target movement, surface material and cleanup lifecycle. Do not place ground decals on water or vegetation by default.
- Pool particles and decals, use shared materials/instancing, cap active wounds and marks, deduplicate network/prediction events, and scale effects by camera distance and quality profile.
- Verify local player, enemy and bot behavior through shared contracts while preserving each rig's anatomy and animation. Do not claim runtime visuals until the actual renderer and gameplay event path are connected and visually inspected.
- Preserve the GLOBAL ULTRA-DETAIL STANDARD in this file for the entire game. Future coding agents must read and retain it; quality applies to every system, not only the current feature.


## Body-part hit reaction and character animation integration
- Use authoritative successfully-applied hit events only; never animate rejected/zero-damage hits.
- Distinguish head/neck, chest, abdomen, pelvis, each arm/hand and each leg/foot. Preserve hit side and source direction.
- Long-range/sniper and heavy hits may be stronger/longer; close-range SMG responses should be faster. Do not force headshots through a generic chest-clutch animation.
- Layer reactions additively over locomotion and ADS; call stride/locomotion pose first, then hit reaction. Death/ragdoll has higher priority and must not be overwritten by a hit flinch.
- Rig profile data is not a finished animation clip. Verify actual runtime player, enemy and bot rigs before claiming visual completion.
- Preserve reaction timing, cleanup and pooling within mobile performance budgets; no graphic gore.


## Approved equipment progression and medical balance (2026-12-29)
- Helmet progression is capped at exactly Level 1, Level 2 and Level 3. Never introduce Level 4 or a higher-numbered helmet unless the owner explicitly changes this rule.
- Preserve the approved Level 3 helmet silhouette from the game-lobby concept, including its compact crown-mounted camera/sensor accessory. This is the signature top-tier helmet; do not redesign it into a different variant.
- Medical items are separate loot: a detailed glass Antidote Bottle and a recognizable Syringe Injection prop.
- A standalone Syringe restores 25 HP points (25% of the 100-point health scale) and does not directly restore EP.
- A standalone Antidote Bottle restores 40 EP points.
- Super Medi consumes one Syringe and one Antidote Bottle, then fully restores HP and EP to 100. For example, EP 1 becomes EP 100.
- Medical items cannot revive a player whose HP is 0; teammate revive is a separate interaction.
- Preserve these values consistently across authoritative gameplay, UI, tests and documentation unless the owner explicitly changes them.
- The five equipment tasks are: (1) 10m ground-anchored Deployable Shield with 50 durability/front-arc blocking, (2) Vest L1-L3 protection/durability, (3) Helmet L1-L3 head protection/durability, (4) functional held/used Knife, and (5) fictional throwable Bomb gameplay. A rendered prop alone does not complete any gameplay task.


## COX'S LAND combat and medical audio production standard
- Read and preserve `docs/COMBAT_AUDIO_PRODUCTION_SPEC.md` before changing weapon, combat, shield, bomb, syringe, antidote or Super Medi audio.
- Every one of the 35 firearm definitions must route to its correct weapon-class audio profile; do not use one generic gunshot as the final sound for all weapons.
- Separate firing, reload stages, dry click, casing ejection/landing and impact material sounds. Sync reload cues to the actual reload animation and cancel scheduled cues on interruption.
- Use hit-material-specific events for flesh, armor, helmet, wood, metal, concrete, glass and the round Deployable Shield. The approved shield is not a Gloo Wall.
- Bomb sounds are original fictional game audio only. Never include real-world construction or handling instructions in assets/prompts.
- Normal standalone Syringe use animation/audio duration is 2.0 seconds; Super Medi use duration is 3.0 seconds. Normal Syringe is prefilled and does not open/puncture the antidote bottle. Super Medi opens the intact glass bottle's rubber stopper, inserts the syringe, draws medicine, withdraws, injects, and finishes. The bottle must not shatter.
- Fire/reload/casing/hit-material audio should be routed from authoritative accepted gameplay events through `getWeaponAudioProfile`, `getWeaponReloadTimeline` and `AudioManager.playEventSequence`; do not play sounds for rejected shots or failed reloads.
- Do not mark any audio asset present until the real WAV bytes are in the exact public folder, format/duration/peak are verified and playback is auditioned. Event registry or generated prompt alone is not a delivered asset.
- Keep audio event routing synchronized with authoritative gameplay, positional mix, animation cancellation, mobile voice limits and audio settings.


## COX'S LAND licensed audio customization pipeline
- Use `docs/AUDIO_LIBRARY_ACQUISITION_AND_INTEGRATION_PLAN.md` and `docs/AUDIO_CUSTOMIZATION_WORKFLOW.md` for all external audio sourcing, licensing, processing and integration.
- Preserve untouched source masters outside the repository. Never download whole sound libraries into `public/audio/`.
- Use `scripts/master-audio-assets.mjs` only on individually selected, license-verified candidate recordings. Run a dry-run first; never use placeholder provenance as real source data.
- The mastering presets are conservative starting points, not automatic quality guarantees. Audition every processed clip against its source on headphones and phone speakers; reject processing that damages transients, dynamics, timbre or action identity.
- Master game-ready clips to 48 kHz / 24-bit PCM WAV where supported; use mono for positional one-shots and stereo only when appropriate for non-positional Foley/ambience.
- Keep dry weapon reports separate from world reverb/tails; do not use pitch-shifting alone to pretend one weapon is another. Preserve weapon-class identity and multiple authentic variations.
- Record source URL, exact license, creator, download date, attribution requirements, processing preset and final target path. Reject non-commercial, unclear or incompatible licenses.
- Never mark an audio event loaded/present until the file exists, metadata is validated, it has been auditioned, and the actual gameplay event is tested.
- Preserve the GLOBAL ULTRA-DETAIL STANDARD in this file; audio production must remain detailed and realistic while meeting mobile memory/CPU budgets.


## COX'S LAND owner visual correction — 2026-12-29
- Follow `docs/ENVIRONMENT_VISUAL_CORRECTION_MASTER_PLAN.md` as the authoritative detailed correction brief for the two mountain/temple areas, two-stage waterfall, snowmelt source, snow/ice, large offshore island bridge, vegetation, fruit trees, grass/meadow, leaf litter, rain and headphone audio.
- The large temple belongs on the taller/larger snowy mountain on the waterfall side; the smaller temple belongs on the greener opposite mountain with a flower meadow and light bird activity. Fix all veranda/balcony supports so columns/legs meet the top of the floor slab without penetrating concrete.
- The waterfall must visibly originate from a high-altitude rock/snowmelt spring, have two separately readable falling levels and an intermediate pool, then a lower plunge pool that physically joins the river. Never emit water from the sky or make it appear to flow inside the cliff. Use wet, detailed rocks and restrained impact spray/foam.
- Preserve the small distant islet and make the large offshore island clearly visible and properly connected by a traversable bridge. Target the owner's latest approximate island-area request (~7% of expanded mainland); update terrain, collision, roads, navigation and minimap together.
- Target roughly 2× the previous tree population and 2× grass/ground-cover density in the mountain valley and sparse meadow zones, but use measured deterministic biome-aware placement, instancing and LOD rather than random clones or uncontrolled draw calls.
- Mango leaves must be long/narrow lanceolate; jackfruit leaves broader elliptic and arranged along branches, never radial flower/rosette clusters. Make fruit species-correct and non-toy-like. Add a few naturally dried brown drooping coconut fronds among green fronds. Improve shrub silhouettes and add grounded forest-floor fallen leaves, twigs, moss and roots.
- Improve rain streaks and tiny irregular ground splashes; remove exaggerated perfect round plastic-looking ground spots. Wet soil, grass, leaves and rocks need physically plausible albedo/roughness response, not uniform glossy plastic.
- Headphone/earphone audio must build on the existing AudioManager with clear stereo positioning, left/right direction, distance and source-following cues, plus occlusion where supported. Keep swimming splashes distinct from river-current ambience. Every sound candidate must be auditioned and previewed before approval.
- Do not claim any of these visual/audio corrections are complete until typecheck, tests, build, live preview visual review and relevant Android/headphone device checks are actually completed. Keep this standard project-wide and preserve this file.

## COX'S LAND waterfall spring, mountain ground cover and manual sprint — 2026-12-29

- The upper waterfall source must read as a high-altitude spring emerging from beneath a layered, irregular natural boulder lip. Preserve a visible water path from the shadowed rock gaps into the upper cascade; do not make water appear from empty air or inside a solid cliff.
- The spring mouth is a restricted rock barrier. Keep the boulders visually grounded and collision-aware so enemies cannot pass through the source opening. Preserve the downstream cascade and pool visibility.
- Upgrade shrubs from generic/cartoon-looking clumps to species-inspired natural woody branching and layered leaves. Use mixed broad and narrow leaf shapes, varied sizes, natural green/olive/yellow-green and restrained seasonal tones, plus realistic roughness and wind response. Avoid a uniform all-green leaf palette.
- Increase ground vegetation population to approximately 2× the prior baseline, emphasizing dense layered jungle across both mountain faces and the connecting valley. Preserve readable human-scale hunting/traversal corridors and small natural clearings; do not turn the playable routes into invisible walls.
- Add a distinct flower meadow around the smaller green-mountain temple, with many individually readable flowers, varied natural petal colours and a clear approach to the temple.
- RUN is a manual sprint modifier, not auto-run. It must never generate forward movement by itself. The joystick/keyboard supplies direction; the character turns toward the live movement direction; releasing the joystick stops movement while RUN mode may remain selected.
- Maintain mobile performance with instancing, shared geometry/materials, LOD and culling. Never claim visual/device validation without inspecting the running Preview or device.


## Whole-island realistic grass coverage and foot interaction — 2026-12-29
- Target a measured 40–45% macro grass-patch coverage across eligible land, not a green terrain albedo. The exposed terrain under and between blades must remain visibly natural earth/soil/humus/sand/rock according to biome; never paint the ground green to fake grass coverage.
- Grass must be dense, individual, curved 3D blades with varied height, width, direction, species, green/olive/yellow-green tones and natural root-to-tip shading. Avoid a flat carpet, billboard cards or one repeated tuft silhouette.
- Use a deterministic 8m macro patch mask targeting 43% of the island grid, then densely fill selected eligible cells with instanced blade clumps. Preserve roads, building footprints, water, exposed rock and deliberate gameplay clearings.
- Wind must visibly bend the upper blades while keeping roots pinned. Add player-foot proximity displacement so nearby grass parts/bends away and exposes the underlying soil; keep it GPU-driven and quality-scaled.
- Do not claim that 40–45% of the visible surface is physically covered until close/medium/far Preview captures and a measured coverage check confirm actual blade footprint. The macro mask ratio is only a placement target, not proof of rendered coverage.
- Validate deterministic mask ratio, generated placement count, shader compilation, mobile GPU performance, and visual ground/grass separation. Check LOW/MEDIUM/HIGH/ULTRA and compare the 3–5 GB RAM mobile target; avoid uncontrolled draw calls or per-frame CPU vertex edits.


## Mandatory realistic shrub and bush standard
- Treat shrubs/bushes as leafy woody plants, never as grass tufts, flower heads, smooth spheres or generic cartoon blobs.
- Preserve four distinct natural shrub silhouettes: layered rounded broadleaf, low spreading coastal, compact palm/pandanus-like strap-leaf and irregular multi-stem jungle understory.
- Use individual pointed/oval leaves with tapered ends, subtle cupping, raised midribs, natural overlap and visible woody branch structure. Keep foliage dense but irregular, with dark interior depth and readable leaf silhouettes.
- Vary shrub height, width and density naturally; some must be small, others medium and large. Keep all instances grounded and species/biome appropriate.
- Use muted natural greens and olive tones; avoid neon, plastic yellow-green and uniform spherical crowns.
- Keep shrub rendering instanced/shared and mobile-scalable. Do not change grass coverage or grass species to compensate for shrub quality.
- Read `docs/SHRUB_REALISM_MASTER_SPEC.md` before modifying shrub geometry, placement or materials. Do not mark shrubs visually complete until close, medium and gameplay-distance rendered inspection has been performed.

## COX'S LAND realistic grass and road integration

- Build grass from many individually curved 3D blades grouped into small natural tufts; never use green-painted terrain as a substitute.
- Preserve visible natural soil between blades and clumps. Vary blade height, width, curvature, orientation, tint and spacing; avoid uniform carpets and repeated radial/flower patterns.
- Grass placement must use `IslandWorld.isGrassExcludedAt(x, z)` so hard-coded roads, paved-road polylines, bridge decks, water, building footprints and precomputed door-to-nearest-road pedestrian corridors remain grass-free.
- When adding roads or enterable buildings, update the road/access exclusion system and add regression tests. Keep the door-to-road corridor connected and walkable; do not add arbitrary disconnected clear patches.
- Preserve all six ground vegetation forms and biome-specific placement. Keep the existing 43% macro mask described only as a placement-mask target, not a claim of visible blade coverage.
- Close/prone camera views must show individual blades, tufts and soil gaps without unnaturally obscuring the character. Preserve wind/player-proximity bending.
- Actual rendered coverage, camera appearance and Android performance require Preview/device evidence; never claim visual verification from code or unit tests alone.
- Read `docs/REALISTIC_GRASS_AND_ROAD_INTEGRATION_MASTER.md` before modifying grass or road integration.


## Ultra-detail eight-habitat grass ecosystem (approved 2026-12-29)

- Read `docs/GRASS_ECOSYSTEM_ULTRA_DETAIL_MASTER.md` before changing grass or ground vegetation.
- The approved direction is ULTRA botanical detail, naturally sparse flowers/seed heads, and mixed mountain slopes (grass + shrubs + exposed rock + soil).
- Use deterministic macro/meso/micro ecological patch fields. Never replace the natural patch system with a uniform green carpet or a hard repeating grid.
- Maintain eight habitat distinctions: dense tropical, sparse open, tall/flowering, coastal mountain, rocky mountain, jungle floor, riverbank/wetland and sandy coast.
- Grass density must respond to slope, elevation, forest density, river proximity and coast proximity. Steep cliffs remain mostly bare; rare tufts may occupy plausible cracks/soil pockets.
- Preserve visible soil, rock, leaf litter and sand. Grass must not fill every gap or cover the terrain material.
- Flowers and seed heads are separate shared instanced accents, placed only on eligible species/locations at low ecological probabilities. Do not add a blanket flower carpet.
- Keep roads, shoulders, bridges, building footprints, door access paths, river/waterfall water and the Army Camp plateau grass-free.
- Preserve shared geometry/materials, InstancedMesh rendering, GPU wind and quality-profile scaling. Do not introduce per-plant draw calls or uncontrolled geometry duplication.
- Add deterministic regression tests for ecological profiles, biome-specific density, sparse accents and all exclusions. Run typecheck, tests, build and manifest verification.
- Code-level tests do not prove visual realism or mobile performance. Inspect close/mid/distance views and benchmark representative Android hardware before claiming those outcomes.
