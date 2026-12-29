# COX'S LAND — Humanoid Character 3D Asset Master Specification

Status: **design specification + reusable GLB runtime foundation**. The final character mesh, textures, animation clips and in-game replacement are not yet created or verified.

## 1. Goal

Create one high-quality, realistic, modular humanoid character base suitable for the local player and future NPC/bot variants. It must fit the existing Three.js renderer and preserve the current procedural character as a fallback until a reviewed GLB asset is available.

The visual target is grounded, realistic, tactical-survival art. Avoid exaggerated proportions, toy-like materials, glossy plastic skin, oversized heads/hands, or generic low-detail geometry.

## 2. Required deliverables

- player_base.glb: neutral full-body humanoid with clean deformation topology, UVs, PBR materials and a named skeleton.
- player_base_preview.png: front, side, rear and three-quarter views under neutral lighting.
- A turntable review capture.
- Animation clips in the GLB or separately versioned GLBs, using the names below.
- An asset manifest recording source tool, generator/model version, creator, date, license/usage terms, polygon count, texture sizes, rig type and source project file.
- Blender source .blend when available, plus exported GLB. Never treat an AI preview render as the actual 3D asset.

## 3. Character anatomy and proportions

- Human adult proportions; consistent shoulder, pelvis, limb and head scale.
- Anatomically readable torso, shoulder girdle, upper/lower arms, elbows, wrists, palms, five fingers and thumb.
- Legs with pelvis/hip, thigh, knee, calf, ankle, heel and toe volume.
- Neck/head with jaw, ears, nose, eye sockets and brows; facial detail should remain natural and not cartoonish.
- Correct hand size and finger lengths for weapon grip; no fused fingers or mitten hands.
- Correct foot orientation and sole contact; avoid floating heels or toe penetration.
- Neutral A-pose or relaxed T-pose, centered at ground origin, forward axis documented, real-world height documented.
- Keep skin, cloth, rubber, leather and metal as distinct material groups.

## 4. Skeleton and animation contract

Use a humanoid skeleton compatible with Mixamo-style naming or provide a bone-name mapping. Required semantic bones:
- Hips/pelvis, spine, chest/upper chest, neck, head.
- Left/right upper arm, forearm, hand and finger chains.
- Left/right upper leg, lower leg, foot and toe.
- Weapon grip points and optional backpack attachment point.

Animation clip names should be stable and case-insensitive:
- Idle, Walk, Run, Jump, Fall, Land, Swim, Death.
- Later additions: CrouchIdle, CrouchWalk, ProneIdle, ProneCrawl, AimIdle, AimWalk, Reload, WeaponSwap, HitFront, HitBack, HitLeft, HitRight, Climb, Vault, ParachuteFreefall, ParachuteSteer, ParachuteLand.

Motion requirements:
- Walk/run must have believable weight transfer, pelvis movement, opposing arm swing and foot roll.
- Feet must not visibly slide during planted phases; stride rate must follow actual movement speed.
- Knees and ankles bend naturally; no reverse joints or severe foot twisting.
- Idle includes subtle breathing and small balance corrections, not continuous exaggerated sway.
- Weapon aiming must use a dedicated upper-body pose; do not rely on the full-body running cycle.
- Landing, hit and death clips must preserve existing gameplay event/authority contracts.

## 5. Materials and texture delivery

- Use PBR base color/albedo, normal, roughness, metallic and ambient occlusion maps where appropriate.
- Keep skin roughness natural; avoid metallic skin.
- Cloth should have subtle weave/normal detail; seams and stitching must follow real garment construction.
- Metal plates, buckles, weapon parts and zippers must have physically plausible roughness/metalness.
- Use texture atlases/material consolidation where it does not visibly damage quality.
- Target 2K textures for the main player as the initial practical budget; evaluate 4K only if close-up quality demonstrably needs it and memory permits.
- Pack ORM maps when the export pipeline supports it reliably.

## 6. Mobile performance budgets (initial targets; validate on device)

- Main local-player mesh: aim for 20k–45k triangles before optional equipment; do not exceed without measured justification.
- Distant NPC LODs: progressively reduce geometry and material count; no fingers or tiny details at far distance.
- LOD0 / LOD1 / LOD2 with measured screen-size thresholds and hysteresis to prevent flicker.
- Prefer one or a small number of material groups; avoid a separate draw call for every stitch or finger nail.
- Use frustum culling, shared materials, animation update throttling for distant actors and bounded shadow casters.
- Do not use a high-poly cinematic model for every bot in a mobile match.
- Measure frame time, draw calls, triangles, texture memory and animation CPU cost on target devices.

## 7. Existing project integration points

- Current renderer: src/engine/render/renderer.ts.
- Current procedural fallback rig: src/engine/render/humanoidMesh.ts.
- Existing asset abstraction: src/engine/assetStore.ts.
- New GLB runtime helper: src/engine/render/characterAssetRuntime.ts.
- Player movement state source: src/systems/player/playerSystem.ts.
- renderer.ts already imports GLTFLoader, but the live player currently uses createHumanoidRig() procedural geometry. Do not claim the GLB is active until renderer integration and Preview checks are complete.

## 8. Import and validation gates

1. Confirm the GLB loads without console errors and all textures are embedded or correctly referenced.
2. Confirm model height, ground origin, forward direction and camera framing.
3. Inspect skeleton semantic bone coverage and all required animation clips.
4. Test idle, walk, run, jump, fall, land and swim transitions.
5. Test weapon grip, backpack attachment and hit-reaction compatibility.
6. Verify no mesh deformation collapse at shoulders, elbows, hips, knees, wrists or fingers.
7. Verify LOD switching, shadows, culling and mobile memory/frame-time budgets.
8. Keep the procedural rig as fallback if loading fails or a required animation is missing.
9. Run typecheck, all unit tests and production build; then separately inspect actual Preview and a target Android device.

## 9. Current implementation status

- Implemented: reusable GLTF clone/runtime helper, common animation-name resolver, humanoid bone inspection, safe mixer update and lifecycle.
- Implemented: automated unit tests for name normalization, animation resolution, bone inspection and runtime lifecycle.
- Not implemented: final character mesh, PBR textures, Blender source, animation assets, renderer replacement, retargeting, IK, cloth simulation or device verification.
- The helper intentionally does not dispose shared GLTF geometry/materials; the future asset cache owns GPU-resource disposal.

## 10. Global quality rule

Preserve the full GLOBAL ULTRA-DETAIL STANDARD in repository AGENTS.md. This character specification is one part of that game-wide standard, not a replacement for it. Every future character, clothing, animation, VFX and asset task must remain realistic, functional, testable and mobile-optimized.