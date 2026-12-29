# COX'S LAND Development Status

## Latest UI work — 2026-12-29

Implemented on `feature/detailed-humanoid-hands-feet`:

- Reorganized gameplay HUD for a landscape mobile battle-royale presentation.
- Minimap moved to the upper-left corner.
- Top-center match strip shows live FPS, alive participants, team count, match timer and day phase.
- Network ping, kills and animal-hunt counters show `--` until genuine data sources are implemented; no fabricated values are displayed.
- Quick music and sound-effect toggles and a Settings entry are placed at the upper-right.
- Added a centered aiming reticle.
- Added bottom-center HP and EP bars with food, water and stamina indicators.
- Repositioned default movement joystick and run button; added customizable scope, zoom, crouch and prone controls to the mobile control editor.
- Scope and zoom buttons change the existing camera zoom setting.
- Increased the default camera shoulder offset slightly for a third-person shoulder view.
- Updated AGENTS.md with the persistent mobile HUD layout standard.

## Important limitations / next work

- Crouch and prone buttons are currently UI toggles only. Player movement, stance collision height, animation and weapon handling are not yet connected.
- The current project has no live multiplayer transport, so ping remains unavailable.
- The current gameplay data does not expose confirmed player kill or animal-hunt counters, so these remain unavailable.
- The current weapon system is not yet a complete aiming/ballistics system; the reticle is a HUD element.
- The map overlay is still schematic and represents the currently implemented world only.
- Scope currently uses camera zoom, not a weapon-specific optical scope or scope reticle.
- Need visual verification in Google AI Studio Preview on a real landscape mobile viewport; confirm touch targets, safe-area spacing, overlap and control dragging.
- Run typecheck, unit tests, production build and Android device checks when the project environment is available.

## Latest known commit

`545b6a30fe2d3030099504abcf97390ad3040e3f` — fixes scope toggle camera zoom behavior. A GitHub Actions CI run was observed queued; do not treat it as passed until its result is checked.


## Graphics / FPS Settings — 2026-12-29

Implemented and pushed:
- Added LOW graphics preset beside MEDIUM, HIGH and ULTRA.
- LOW targets 30 FPS, disables real-time shadows, reduces draw distance, pixel ratio, vegetation scale, wave detail and active wildlife count.
- Added a dedicated GRAPHICS / FPS tab inside the in-game Settings panel. Quality buttons are no longer placed as scattered preview controls.
- Tapping the gameplay FPS readout opens Settings directly on GRAPHICS / FPS.
- Quality preset is stored in the player's settings and restored at game startup.
- FPS overlay visibility toggle is also located in GRAPHICS / FPS.
- LOW bypasses the 1920-long-edge minimum render upscale so its lower pixel-ratio cap actually reduces GPU load. Other presets keep the existing minimum-HD render policy.
- Added tests for LOW preset tuning, device default selection, settings persistence and reduced render resolution.

Not yet verified:
- GitHub Actions for the latest commit must finish and be checked.
- No live Google AI Studio Preview or real-device visual test has been performed for the new graphics settings.
- No physical device FPS benchmark is available. Preset FPS values are targets, not guarantees.
- Continue mobile HUD preview checks, control overlap, safe areas, touch input, and saved control-layout reload.
- Crouch/prone remain UI toggles only; scope is generic camera zoom; reticle is visual only.


### CI correction note
- The first LOW-resolution regression test exposed a remaining unconditional 1920px minimum width clamp even after the pixel-ratio bypass.
- Fixed `getMinimumHdRenderSize()` so LOW bypasses both the minimum pixel-ratio upscale and the minimum output-width clamp; other presets retain the HD minimum.
- The failing CI test was on older commits before this final correction. Latest fix commit: `7d5397e000f3baa9b97fdb660f605d0d7642d5dc`.
- CI run for that fix was queued when this note was written. Do not mark it passed until the run finishes.


### Device-aware default
- Fresh installs now choose a conservative preset using available device memory: LOW for devices reporting 3 GB or less, MEDIUM for standard/unknown devices, HIGH for devices reporting 6 GB or more. User-selected quality is persisted and takes precedence.
- Added in `src/systems/settings/settingsStorage.ts`.
- Latest code commit: `907a2d7cbabfa82642bfdb2eee006936228197d3`. Its CI run was queued when checked.
- The previous LOW-resolution correction commit `7d5397e000f3baa9b97fdb660f605d0d7642d5dc` passed GitHub CI: type-check, unit tests and production build all succeeded.


## Wildlife & Animal AI — requirements prepared, implementation pending (2026-12-29)

The complete roster, approximate populations, habitat placement, behavior requirements, signature hyena/corpse/burial mechanic, architecture/performance requirements, acceptance criteria and copy-ready Google AI Studio/Gemini master prompt are saved in `docs/WILDLIFE_ANIMAL_AI_MASTER_PLAN.md`.

**No wildlife AI code has been implemented or tested yet.** This entry records the planned package only. Do not describe animals as already functional in-game.

Requested population: deer ~50; monkeys ~15; elephants 6 adult + 4 calves + 2–3 medium; foxes ~15; hyenas ~10; bears 4–5; tiger 1 and tigress 1; parrots 15; shalik/myna 15; crows 10; kites 10; “Elai moyna” 5. Bears and monkeys use the upper mountain woodland; localized snow/ice is required on the upper mountain; tiger/tigress inhabit dense jungle. Hyenas must detect and scavenge unburied enemy corpses and may attack the player; burying the corpse suppresses normal attraction. Implement via the real death/burial pipeline, not a fake demo.

Next: inspect existing source and architecture before coding; use data-driven habitat spawning, species AI/state machines, animation/audio hooks, corpse scent/burial integration, LOD and active simulation budgets for mobile, then tests. Optional wildlife must not replace or reduce the requested roster.


## Weapon Arsenal & Match Loadout — specification prepared, implementation pending (2026-12-29)

The complete weapon roster, match selection rules, visual/functional requirements, asset licensing requirements, architecture plan, acceptance criteria and copy-ready Google AI Studio/Gemini master prompt are saved in `docs/WEAPON_ARSENAL_MASTER_PLAN.md`.

User requirements: 30 distinct weapon types total including Desert Eagle; each match randomly/seededly selects 15–20 different weapon types, always more than 10 unique types. Weapons must have highly detailed, distinct models and complete gameplay behavior.

Source audit:
- `src/systems/gameplay/weaponCatalog.ts` currently has 24 fictional archetypes, not the requested 30 named guns.
- `GameplayManager` has basic cycling, fire cooldown, ammo decrement and reload. The inspected fire path does not establish a complete projectile/hit/damage implementation.
- `renderer.ts` currently attaches a generic rifle to the player rig; 30 distinct weapon models and weapon-specific ADS are not verified.
- This package is documentation/specification only so far. Do not claim the 30-weapon system is coded or tested.

## Wildlife implementation audit — existing scaffolding, full package pending (2026-12-29)

- `wildlifeAndWreck.ts` already builds 18 generic procedural coastal birds and a scenic aircraft wreck. It does not provide the requested species-specific bird roster or full wildlife system.
- `survivalTools.ts` already has remains records, timed shovel burial, and night hyena behaviors (hidden/prowling/investigating/scavenging/fleeing). `GameplayManager` seeds two hidden hyena records.
- Existing hyenas flee when a living player is close and do not yet implement the requested corpse-attraction-to-player-attack loop.
- Requested deer/monkey/elephant/fox/bear/tiger/tigress/hyena and bird species populations, habitats, full animal AI, detailed models/animations and integrated attacks remain pending. Extend current code; do not duplicate it.


## Weapon Arsenal — foundation code committed (2026-12-29)
Implemented:
- 35 firearm identities and explicit firearm pool IDs; legacy melee/crossbow utility entries remain excluded from match gun selection.
- Deterministic seeded 15–20 firearm selection with all six weapon classes represented.
- GameplayManager now stores the match-specific weapon pool and selects starter pistol/rifle from that pool.
- Per-firearm detailed visual specifications for silhouette, receiver, furniture, sight, material finish and micro-details.
- Automated tests authored for roster count/uniqueness, profile coverage, seed determinism, 100 match seeds, class coverage and bounds.
- Asset manifest created.

Pending/unverified:
- Latest CI must be checked; no success claim yet.
- Loot spawn pipeline is not yet connected to match pool.
- Final licensed 3D models, PBR textures, moving-part/handling/ADS animations, weapon-specific sound and VFX are not integrated.
- Full projectile/hit/damage resolution has not been verified.
- Google AI Studio Preview and physical-device testing not performed.


Additional source added: `src/systems/gameplay/weaponHandlingProfiles.ts` contains individual 35-weapon fire-mode/ADS/recoil/equip/animation/audio-event contracts. Actual animation clips and recorded audio remain pending. Test coverage added for all 35 handling profiles.


### Verification update (2026-12-29)
- GitHub Actions run #200 for source/test commit `fdc37fc379eeca75b2aa85864e36110b6e230245` completed successfully: Type-check, Unit tests, and Production build all passed.
- Later commits after that are documentation-only updates. Their own CI runs were still in progress at the last check.
- No Google AI Studio Preview or physical mobile visual/functional verification has been performed.


## Animal animation and horse foundation — 2026-12-29

Added source:
- `animalAnimationProfiles.ts`: 16 species-specific rig/gait data contracts, including horse walk/trot/run/gallop and small-bird perch/hop/fly/glide, plus limb/foot phase, spine/head/tail, neck/eye/blink and coat/feather detail requirements.
- `horseProfiles.ts`: 10–15 seed-deterministic horses per match, 12 coat colors, individual body/leg/mane/tail scale, marking and temperament variation; bonding/trust progression and mount eligibility.
- `animal-animation-horses.test.ts`: tests for species coverage, gaits, horse population determinism/bounds, mount gating and detail requirements.

These are code-level data/specification foundations only. Live Three.js animal models, rigs, animation clips, horse mesh/coat, hoof IK, mounting/riding, wildlife AI/spawning and bird flight are not yet implemented or Preview-tested. Existing requested wildlife counts/habitats and hyena corpse/burial mechanic remain required. Next: audit actual scene/entity loop, then integrate runtime animator and horse first.


### CI verification — animal/horse data foundation
GitHub Actions run #209 for code/test commit `ccafe0f0a66b582d043ea7cb237ab9501d236c73` completed successfully: Type-check, Unit tests and Production build passed. This verifies the TypeScript data/profile/test package only; it does not verify in-game animal meshes, skeletal animation, AI, horse riding or mobile visuals.


## Combat Architecture Phase 2 — hitscan integration (2026-12-29)

- Added a 3D anatomical hitscan resolver with distinct head/neck/chest/abdomen/pelvis/thigh/calf zones, nearest-target selection and range bounds.
- Integrated camera-yaw/pitch hitscan and world line-of-sight into the existing Army Camp guard fire path; removed the previous broad forward-cone guard hit test.
- Guard damage now uses weapon range falloff plus abstract body-zone multipliers and emits validated hit and impact events; lethal guard hits emit death-started events.
- Army Camp guard attacks on the local player also emit validated hit events and lethal death-started events.
- Added regression tests in `tests/combat-resolver.test.ts`.
- Full phase detail: `docs/COMBAT_ARCHITECTURE_PHASE_2.md`.

**Not verified / still pending:** GitHub Actions returned no workflow runs for the latest push, so typecheck/unit tests/build are unverified. No Preview or Android device test. Hit/VFX/death events do not yet have renderer or animation consumers; no ragdoll, real weapon drop, player/animal hit-target registry, multiplayer authority, weapon loot/pickup/drop, final 3D weapon assets, weapon-specific clips or recorded sound assets are complete.


## Weapon handling integration — 2026-12-29

- Connected each firearm's existing handling profile to temporary weapon-specific ADS FOV through the mobile Scope control.
- Added per-shot camera recoil kick and recovery using each weapon's abstract vertical/horizontal recoil and recovery profile.
- ADS remains temporary and does not overwrite the user's saved base camera zoom; switching weapons while ADS updates to the newly equipped weapon profile.
- Hitscan now checks solid world AABBs as well as terrain line-of-sight, so shots do not pass through registered buildings/walls.
- Added AABB obstruction regression coverage.

**Still pending:** actual moving weapon mesh/hand IK, authored equip/reload/fire clips, physical optic/reticle models, hold-to-fire mode loop, hit-reaction/VFX consumers, weapon loot/pickup/drop/ammo boxes, final licensed weapon meshes/PBR textures and recorded per-weapon audio. No CI workflow runs/status checks were returned for the latest commits; automated verification is not confirmed.


## Consolidated combat resume record — 2026-12-29

Read `docs/COMBAT_MASTER_STATUS_AND_RESUME_PLAN.md` before any further weapon/combat/VFX work. It compares the two separate lines `feature/body-hit-reaction` and `feature/combat-architecture-foundation`, records the verified Phase 1–4 foundations, the newer anatomical hitscan/ADS/recoil integration, the 37-file audio manifest plus 9 missing sounds, and the exact ordered integration plan.

**Do not assume the branches are merged.** Preserve both backups and compare branch heads before selecting an integration branch. The Phase 4 code commit on `feature/body-hit-reaction` has a recorded passing CI run; the latest changes on `feature/combat-architecture-foundation` have no returned CI status and remain unverified. Runtime hit-reaction, blood and impact VFX consumers, directional death, grenade runtime, footsteps, weapon VFX, loot/inventory/ammo, real weapon assets/audio and Preview/Android checks remain pending.
