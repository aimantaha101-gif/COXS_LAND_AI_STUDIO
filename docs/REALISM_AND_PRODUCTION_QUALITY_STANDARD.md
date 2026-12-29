# COX'S LAND — Realism & Production Quality Standard

**Created:** 2026-12-29  
**Applies to:** Every system, asset, feature, scene and future development phase.

## 1. Project facts and non-negotiable constraints

The inspected project uses React 19, Three.js 0.180.0, WebGL, Vite 7 and Capacitor 9 for Android. This is the implementation baseline. Do not migrate to Godot, Unity, Unreal, Babylon.js or another renderer as part of ordinary feature work. Do not add a second rendering/physics/audio framework without a measured, documented reason and owner approval.

Read `AGENTS.md`, `docs/SESSION_HANDOFF.md`, `docs/DEVELOPMENT_STATUS.md`, the relevant feature specification and the existing source before coding. Current branch at the time this standard was created: `feature/survival-item-systems-2026-12-29`. Re-check HEAD; never assume it remains current.

The goal is premium, cohesive, locally grounded realism inspired by the craft of high-quality open-world games, not a claim that a small Android/WebGL project can reproduce the full fidelity or content scale of a AAA title. Preserve COX'S LAND's own Cox's Bazar/Bangladesh identity. Never copy proprietary game assets, maps, branding or code.

## 2. Research foundation

Use these recognised references as technical foundations, not as a checklist to implement every expensive technique:

1. **Game Engine Architecture, 4th Edition — Jason Gregory (2026), CRC Press/Routledge.** Architecture, game loop, asset pipelines, rendering, lighting, animation, collision/physics, audio, tools, profiling and memory.
   - https://gameenginebook.com/
   - https://www.routledge.com/Game-Engine-Architecture-Two-Volume-Set/Gregory/p/book/9781041162605
2. **Physically Based Rendering: From Theory to Implementation, 4th Edition — Matt Pharr, Wenzel Jakob, Greg Humphreys (2023), MIT Press.** Light transport, material response, physically based shading and rendering correctness.
   - https://mitpress.mit.edu/9780262048026/physically-based-rendering/
   - https://www.pbr-book.org/
3. **Real-Time Rendering, 4th Edition — Tomas Akenine-Möller, Eric Haines, Naty Hoffman.** GPU pipeline, shading, textures, shadows, acceleration and real-time rendering trade-offs.
   - https://www.realtimerendering.com/
   - https://www.routledge.com/Real-Time-Rendering-Fourth-Edition-4th-Edition/Akenine-Moller-Haines-Hoffman/p/book/9781138627000
4. **Game Programming Patterns — Robert Nystrom.** Maintainable gameplay architecture, state, components, event queues, object pools, data locality and spatial partitioning.
   - https://gameprogrammingpatterns.com/
5. **Three.js official documentation and examples.** The authoritative API baseline for this project; prefer APIs compatible with installed Three.js 0.180.0.
   - https://threejs.org/docs/
   - https://threejs.org/examples/
6. **Khronos glTF 2.0 ecosystem.** Interchange format, model/animation validation and asset pipeline interoperability.
   - https://www.khronos.org/gltf/
   - https://github.com/KhronosGroup/glTF
7. **Godot 4.8 performance/rendering documentation** may be used only for general transferable concepts (LOD, culling, instancing, profiling, mobile trade-offs). It is NOT the project's engine/API guide.
   - https://docs.godotengine.org/en/4.8/tutorials/performance/optimizing_3d_performance.html
   - https://docs.godotengine.org/en/4.8/tutorials/rendering/renderers.html

Do not claim that reading or citing a book proves an implementation is correct. Confirm techniques against the current Three.js API, browser/WebGL capabilities and real Android hardware.

## 3. Production quality principles

### A. Real-world reference and scale
- Start from credible visual/physical references for local terrain, coastal weather, Bangladesh roads, architecture, vegetation, animals, vehicles, clothing and equipment.
- Establish consistent world units (normally metres), scale guides and shared coordinate conventions. Verify player height, doors, stairs, road widths, vehicle dimensions, tree heights, water depth and collision against the same scale.
- Use measured/traceable source references where practical. Do not invent precise geography or claim exact replicas without evidence.
- Design materials and objects by real-world structure and use, not by adding random decorative noise.

### B. Physically based rendering and materials
- Use a coherent PBR workflow: linear colour handling, base colour/albedo, roughness, metalness only for actual metals, tangent-space normal maps and AO/detail maps only where useful.
- Avoid using metalness as a generic shine control. Most soil, sand, bark, leaves, concrete, fabric and skin are non-metallic.
- Use physically plausible roughness ranges and calibrated lighting/exposure; avoid crushed blacks, blown highlights, oversaturated greens, plastic-looking foliage and uniformly glossy wet surfaces.
- Use correct texture colour spaces, mipmaps, UV scale, normal-map conventions and anisotropy limits. Avoid visible tiling with macro/micro variation and biome-aware blending.
- Use high-quality source maps selectively; create mobile runtime variants (often 1K/2K or lower after measurement), atlases and GPU-friendly compression only when the actual WebGL loader/device path supports them.
- Never add expensive maps or shaders without verifying visual benefit and device cost.

### C. Lighting, atmosphere and weather
- Maintain one coherent match-clock-driven sun/weather state. All relevant systems consume the same authoritative time, sun direction, cloud cover, rain intensity and wind values.
- Sun-facing surfaces, shadows, sky, exposure, fog, water and foliage response must agree. Shadows extend away from the sun and change with its direction.
- Distinguish clear, overcast, active rain, post-rain, sunset and night. Rain must attenuate daylight; wetness must build and dry gradually.
- Use atmospheric depth and restrained bloom/glow. Avoid a flat fog wall, giant artificial sun disc, hard-edged glow, uniform darkness or cinematic grading that destroys gameplay readability.
- Use quality-scaled shadow maps, limited shadow casters, sensible shadow camera bounds and fallback paths for WebGL/mobile devices.

### D. Environment, terrain and vegetation
- Terrain must have believable landforms, slope transitions, drainage, erosion cues, shorelines, riverbeds and terrain-water continuity.
- Biomes must transition spatially and ecologically. Use deterministic seeded placement, natural clustering, clearings and species-specific density; avoid grids, repeated clones and abrupt biome rings.
- Trees need species-specific trunk, branch architecture, leaf shape, crown silhouette, roots and scale. Grass needs visible blade/tuft variation close to the player and controlled density at distance. Forest floors need grounded leaf litter, twigs, roots, stones, damp soil and moss.
- Roads, paths, bridges, buildings and landmarks must be grounded, traversable and collision-aligned. Preserve approved map coordinates and footprints unless the owner explicitly approves a change.
- Water must meet terrain, riverbeds, waterfall lips, pools and shorelines without gaps, floating sheets or water passing through land. Surface motion, foam, spray, reflections and audio must match scale and flow direction.
- Avoid visual detail that creates invisible walls, blocks navigation, obscures critical gameplay sightlines or produces excessive draw calls.

### E. Characters, animals, vehicles and physical interactions
- Use anatomy- and species-specific models, rigs, locomotion, weight shifts and secondary motion. Do not reuse one generic animation across species.
- Foot/hoof contact must be grounded; prevent foot sliding, floating, limb twisting, abrupt state changes and root-motion/collision disagreement.
- Animation must connect to gameplay state: movement, stance, attack, reload, hit reaction, death, mounting, harvesting and interaction. UI-only toggles are not complete gameplay.
- Vehicles require believable wheel placement, suspension/ground contact, steering, braking, collision, entry/exit and appropriate audio. Do not present a static mesh as a functional vehicle.
- Physics and interaction should be deterministic enough for gameplay, use appropriate collision proxies and be bounded for mobile. Do not simulate every cosmetic object as a rigid body.

### F. Audio, feedback and game feel
- Route audio from real gameplay events, not decorative timers. Use positional attenuation/panning, distance, occlusion where practical, environmental sends and distinct material responses.
- Separate ambience, Foley, UI, weapon, vehicle, water and wildlife layers; provide user volume controls and respect browser/mobile audio unlock rules.
- Footsteps, splashes, impacts, reloads, animal calls and vehicle sounds must match the action, surface, location and animation timing.
- Reuse licensed source assets where appropriate. Record exact creator, source URL, licence, attribution, source hash and processed output hash. Do not assume a public upload is reusable.
- Never claim audio is integrated until a real file exists, loads, plays through the intended event route and has been auditioned.

### G. Gameplay, UI and reliability
- Every control must connect to authoritative gameplay state and have correct enabled/disabled, success/failure and feedback states.
- Do not fabricate FPS, ping, kills, inventory, wildlife counts or server status. Label target FPS separately from measured FPS.
- Keep HUD readable at phone aspect ratios, safe areas and touch sizes; test multitouch and control persistence.
- Preserve save compatibility and existing system contracts. Use explicit state ownership and data-driven configuration where it simplifies maintenance.
- Networking, persistence, inventory, survival, AI and combat must be real systems, not mock UI or placeholder values.

## 4. Android/WebGL performance policy

Do not optimise by guesswork. Measure first, identify the bottleneck (CPU, GPU, fill-rate, memory, draw calls, shader compile, network or audio), change the narrowest cause and measure again.

Use techniques compatible with the existing Three.js/WebGL path:
- spatial chunking and bounded world streaming/activation;
- frustum and distance culling, occlusion strategies only where useful;
- geometry LOD and HLOD/impostors with smooth transitions;
- InstancedMesh/batched geometry for repeated vegetation/props;
- shared materials, texture atlases and bounded material variants;
- pooled particles, decals, audio voices and temporary objects;
- capped active AI/animation updates with distance/visibility tiers;
- compressed, correctly sized textures and GLB optimisation;
- avoid per-frame allocations, repeated scene traversal, excessive raycasts, expensive transparent overdraw and unnecessary post-processing;
- scalable quality presets, resolution/pixel-ratio caps, shadow distance/resolution and effect density;
- graceful fallbacks for WebGL context loss, missing extensions, unsupported formats and browser audio restrictions.

Targets must be explicit and measured on representative devices. Treat FPS values as targets until benchmark evidence exists. Report device, browser/WebView, viewport/resolution, graphics preset, scene, test duration, average FPS, 1% low or frame-time distribution where available, memory observations and thermal/throttling conditions. Do not claim stable 60 FPS based only on editor preview or a code constant.

## 5. Required engineering workflow for every task

1. Read persistent instructions, handoff, status and the relevant feature specification.
2. Confirm current branch and HEAD. Work only on the selected feature branch.
3. Inspect the actual source, call sites, data contracts, tests, asset manifest and existing implementations before changing anything.
4. Write a short audit: already implemented, partially implemented, placeholder, missing, risky and unverified. Do not duplicate existing work.
5. Define acceptance criteria before coding, including visual, functional, performance, licensing and regression requirements.
6. Reuse verified external assets/code when they are better than a rushed custom replacement. Verify exact licence and compatibility first; keep source notices and provenance.
7. Implement in small coherent changes. Preserve public APIs, saved data, approved coordinates, art decisions and unrelated work.
8. Add/update tests for logic, state transitions, boundaries, failure cases, asset loading and regression risks.
9. Run available checks: `npm run typecheck`, `npm test`, `npm run build`, `npm run verify`. Report skipped commands and exact reasons.
10. Inspect the running game at close, medium and far distances and under relevant lighting/weather states. Test touch controls in a mobile landscape viewport and on Android hardware when available.
11. Profile before/after on representative target hardware. If hardware is unavailable, mark device performance unverified.
12. Update `docs/DEVELOPMENT_STATUS.md`, `docs/SESSION_HANDOFF.md`, the asset/licence register and relevant feature specs. Record exact files, commit SHA, checks, measured results, limitations and next steps.
13. Never call a feature complete based only on code presence, a prompt, a model, a screenshot, passing unit tests or a successful build. State exactly which evidence exists.

## 6. Visual/functional acceptance checklist

A feature is accepted only when all applicable items are satisfied:
- [ ] Correct real-world scale, silhouette, material and local context.
- [ ] No obvious floating, clipping, z-fighting, UV stretching, repeated patterns or incorrect collision.
- [ ] Behaviour is connected to actual gameplay state and has meaningful failure/edge cases.
- [ ] Animation, physics, VFX and audio are synchronised to the same event/state.
- [ ] Quality scales down gracefully without destroying core readability or function.
- [ ] No unbounded object/particle/AI/audio growth; resource cleanup and pooling are verified.
- [ ] Typecheck, tests, production build and manifest checks pass, or blockers are reported.
- [ ] Visual preview and representative Android tests are performed, or explicitly marked not performed.
- [ ] Asset provenance/licence is recorded and redistribution terms are compatible.
- [ ] Status documentation and handoff are updated honestly.

## 7. Priority order

When several improvements compete, prioritise:
1. Correctness, stability, real gameplay functionality and data integrity.
2. Visual foundations: scale, geometry, materials, lighting, environment continuity.
3. Animation/physics/audio coherence and interaction feel.
4. Performance profiling and scalable quality tiers.
5. Fine detail, secondary VFX, cosmetic polish.

Do not spend time polishing a small leaf, particle or HUD animation while a core system is fake, broken, ungrounded or unmeasured.

## 8. Resource acquisition accounting

Maintain separate counts for:
- discovered references;
- licence-verified sources;
- binary assets actually downloaded;
- assets imported into the repository;
- assets used by runtime code;
- assets visually/audio QA-approved.

A catalogue link is not a downloaded asset. A downloaded file is not an integrated feature. Preserve untouched source masters, hashes, exact licence terms and attribution. Keep the current 45-source ledger accurate and do not increment it for duplicate URLs or variants from the same source family unless the counting rule is changed.

## 9. Persistent instruction

This standard supplements, and does not replace, `AGENTS.md`. Read both before every future task. Preserve the GLOBAL ULTRA-DETAIL STANDARD and LOW-CLUTTER CODE STANDARD in all future changes. Any AI agent working on COX'S LAND must retain this standard in its persistent project instructions and update it only with owner-approved, evidence-backed changes.
