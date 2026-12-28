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
