# COX'S LAND — Phase 3: Blood & Wound Visual Effects

Status: body-zone visual profiles, deterministic wound scheduling and surface-aware ground-mark lifecycle foundations. Not yet rendered in the live scene.

## Visual direction
- Grounded, readable, tasteful combat presentation; no graphic gore, exposed tissue, dismemberment or exaggerated blood volume.
- Use restrained dark-crimson hit bursts, small droplets and low-opacity marks. Prefer clothing/armor impact cues where the hit is covered.
- A visual wound starts only from positive, resolved damage. This system never applies damage or changes health.
- Keep wound anchors attached to moving targets through a target-root local offset. Renderer integration must map hit zones to actual rig/GLB sockets; never guess world points from a body-part label.

## Body-zone profiles
Distinct profiles exist for head, neck, chest, abdomen, pelvis, both arms/hands and both legs/feet. Profiles specify initial burst count, spray cone/speed, drip rate, duration, droplet scale and ground-mark budget. Damage tiers scale intensity within strict caps; head, hand and foot profiles remain restrained.

## Continuing bleed scheduler
- Deterministic event-ID deduplication prevents duplicate local-prediction/authority events from creating duplicate wounds.
- Wounds follow target movement using the hit point's local offset from the target root.
- Per-target and global active wound caps prevent unbounded growth.
- Frame dt and per-update emission count are capped.
- Wound removal and target cleanup are explicit; no health/damage side effects.

## Ground marks
Surface policy permits restrained marks on sand, soil, stone, concrete and wood. Water, vegetation, glass, metal and unknown surfaces do not receive ground decals in this pass. Marks fade over time and use a bounded ledger.

## Integration findings
- renderer.ts owns the local player humanoid rig and frame update.
- islandScene.ts owns world geometry and update/dispose lifecycle.
- The current procedural humanoid rig exposes one general suit material and articulated limbs, but no per-body-zone wound sockets/material layers.
- app.ts has some direct damage calls and guard damage logic; no complete authoritative hit event emission was found in inspected paths.
- This phase therefore adds reusable, tested visual scheduling foundations without pretending they are already visible in gameplay. Next integration must route actual resolved hit events and map bone-local hit points to rig/GLB anchors.

## Mobile budget
- Maximum 48 active wounds, 4 per target, 10 drip emissions per scheduler update, 512 recent event IDs for deduplication, and 96 ground marks.
- Renderer integration must use pooled instanced particles/decal meshes, shared materials, camera-distance LOD, no per-droplet draw calls, no dynamic shadows for droplets and cleanup on scene disposal.
- Scale or disable persistent marks on Balanced/low-performance modes without changing hit results.

## Verification
Tests cover profile variation, severity caps, duplicate suppression, target-follow offsets, lifetime cleanup, wound caps, surface rules and mark fading. Typecheck, CI and runtime visual/device checks are tracked separately; these files alone do not create visible gameplay effects.
