# COX'S LAND — Session Handoff

## Resume point
Continue from branch `feature/detailed-humanoid-hands-feet` in repository `aimantaha101-gif/COXS_LAND_AI_STUDIO`.

## Current task completed in source
Mobile landscape gameplay HUD redesign:
- upper-left minimap;
- top-center FPS / alive / teams / match timer strip;
- upper-right quick music and SFX toggles plus Settings entry;
- centered reticle;
- bottom-center HP and EP bars;
- repositioned joystick, run, fire, jump and use controls;
- added scope, zoom, crouch and prone controls to the customizable layout editor;
- scope/zoom update the existing camera zoom;
- camera default shoulder offset changed to 0.38m;
- AGENTS.md documents the project-wide HUD layout requirements.

## Honest implementation boundary
Crouch/prone are visual UI toggles only and do not yet alter player stance, collision or animation. Ping, kills and animal-hunt totals are unavailable and intentionally display `--`. The reticle is visual only; a weapon-specific ADS/ballistics implementation remains future work. Scope is currently camera zoom, not a weapon optic.

## Required next actions
1. Open Google AI Studio Preview in landscape mode on a phone-sized viewport.
2. Inspect topbar, minimap, quick audio/settings, reticle, HP/EP bars and every touch control for overlap and safe-area clipping.
3. Test drag-to-customize and save/reload of the expanded control layout.
4. Check scope/zoom camera behavior and audio toggles.
5. Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run verify` in the project environment; inspect the queued GitHub Actions run for the latest commit.
6. Next development phase: implement actual crouch/prone stance in player movement, character rig animation, collision/weapon behavior and tests before calling those controls functional.

## Persistent standard
Read `AGENTS.md` before every coding task. Preserve the GLOBAL ULTRA-DETAIL STANDARD across the entire game, maintain mobile performance, inspect before replacing existing systems, and never claim unverified tests or visuals.


## Next session — ordered resume list (2026-12-29 additions)

### A. Already coded and pushed — do not recreate
1. Landscape mobile HUD: top match strip, minimap upper-left, quick audio/settings upper-right, center reticle, HP/EP bottom, survival indicators.
2. Customizable movement/action controls including scope, zoom, crouch and prone positions.
3. LOW / MEDIUM / HIGH / ULTRA graphics profiles; LOW has a 30 FPS target and reduced render quality settings.
4. Dedicated GRAPHICS / FPS Settings tab; tapping the live FPS HUD item opens that tab.
5. Graphics preset persistence and restoration at game startup.
6. FPS overlay ON/OFF control inside GRAPHICS / FPS.
7. LOW render-resolution cap bypasses the prior minimum-HD upscaling rule.
8. AGENTS.md includes persistent graphics/HUD standards; DEVELOPMENT_STATUS records this state.

### B. First actions tomorrow — verify before adding more code
1. Check latest GitHub Actions result and fix any typecheck/test/build failures before further feature work.
2. Open Google AI Studio Preview in landscape; open Settings and confirm GRAPHICS / FPS tab appears.
3. Confirm LOW, MEDIUM, HIGH and ULTRA selection immediately changes the renderer profile and remains selected after refresh/restart.
4. Confirm FPS readout opens GRAPHICS / FPS; test FPS overlay OFF/ON and verify FPS can still be changed via Settings gear.
5. Compare LOW vs MEDIUM render resolution, draw distance, shadows, vegetation/water detail and animal load; record measured FPS rather than assuming target FPS.
6. Test HUD positions, all button touch targets, minimap/topbar/settings overlap, phone safe areas, joystick/run/fire/jump, scope/zoom, audio toggles, HP/EP display.
7. Drag each customizable control, save, reload and verify its placement persists.
8. Re-test camera orbit upward and downward on touch; fix only after observing current Preview behavior.

### C. Then continue missing functionality in order
9. Replace text Fire/Jump controls with readable touch icons, without reducing hit-target size.
10. Implement real crouch/prone player stance, collision capsule/height, locomotion animation and weapon handling; current controls are only UI toggles.
11. Implement weapon-specific ADS/optical scope, reticle behavior and sensitivity only after checking weapon/camera contracts; current scope is generic camera zoom and reticle is visual.
12. Connect real kill and hunted-animal counters only after locating authoritative gameplay events/data; do not show fabricated counters.
13. Add real ping only when multiplayer transport/server RTT data exists; do not fake network latency.
14. Generate/source properly licensed audio files and integrate in phases; ASSET_MANIFEST was previously empty and recorded sound assets still require integration.
15. Run typecheck, tests, production build, CI, Android multitouch/device performance benchmark and APK build; mark each complete only after evidence.

### Honest limits
- No browser/Preview or physical-device visual verification has been done for the new HUD/graphics panel.
- LOW/MEDIUM/HIGH/ULTRA FPS figures are target frame rates, not guaranteed measured performance.
- Crouch/prone are not yet connected to player movement or animation.
- Scope is camera zoom, not weapon-specific ADS; reticle is visual only.
- Ping, kills and hunt counters remain unavailable until genuine data is connected.

Resume from the current branch head, inspect these files before changing them, and never duplicate already-pushed implementation.


### CI issue found and correction
- Earlier CI reached typecheck successfully but failed one new unit test: LOW render output width was still being forced to at least 1920px.
- Corrected `src/engine/render/displayResolution.ts` so LOW bypasses both the 1920 long-edge ratio floor and unconditional 1920 width floor; medium/high/ultra keep the prior HD policy.
- Latest fix commit: `7d5397e000f3baa9b97fdb660f605d0d7642d5dc`.
- Latest CI run was queued; first action tomorrow is inspect that run and fix any remaining failure.


### Latest validation update
- CI on `7d5397e000f3baa9b97fdb660f605d0d7642d5dc` completed successfully: Type-check, Unit tests, Production build all passed.
- The subsequent device-memory default commit `907a2d7cbabfa82642bfdb2eee006936228197d3` was queued for CI; check this newer run before continuing.
- Fresh install default quality: LOW for reported device memory <=3 GB, MEDIUM for unknown/standard, HIGH for >=6 GB. A saved user-selected preset overrides the device default.


## Next development package — Wildlife & Animal AI (2026-12-29)
- Master requirements and copy-ready Google AI Studio/Gemini implementation prompt saved in `docs/WILDLIFE_ANIMAL_AI_MASTER_PLAN.md`.
- **Not implemented yet:** this is a prepared specification/handoff only. Do not tell the user wildlife code is already in the game.
- Requested approximate populations: deer 50; monkeys 15; elephants 6 adult + 4 calves + 2–3 medium; foxes 15; hyenas 10; bears 4–5; tiger 1 + tigress 1; parrots 15; shalik/myna 15; crows 10; kites 10; “Elai moyna” 5.
- Habitat: bears and monkeys in high mountain woodland/rocky slopes; localized snow/ice on the upper mountain; tiger/tigress in dense forest; remaining species distributed by suitable habitats.
- Signature mechanic: enemy/player corpse left unburied emits a scent signal; hyenas detect, investigate, scavenge and can attack the player with readable warning/counterplay. A completed burial suppresses or greatly reduces normal hyena attraction. Integrate with the real death pipeline and implement real bury interaction.
- Next session: read the master plan, inspect actual source and current branch before coding; preserve existing systems; implement data-driven habitats/species AI, animations/audio hooks, corpse/burial integration, LOD/activation budgets and tests. Keep full GLOBAL ULTRA-DETAIL STANDARD in AGENTS.md.
- Additional species (wild boar, monitor lizard, snakes, frogs, crabs, coastal fish) are optional only after requested roster and core performance are handled.
- Resume when user says “এখন থেকে শুরু করব” or asks for the animal prompt. Do not duplicate the existing HUD/graphics work.


## Next development packages — Weapons + Wildlife source audit (2026-12-29)

### Weapon Arsenal & Match Loadout
- Complete specification and copy-ready Google AI Studio/Gemini prompt: `docs/WEAPON_ARSENAL_MASTER_PLAN.md`.
- User requirement: 30 distinct weapon types total, including Desert Eagle; each match selects 15–20 different weapon types, always more than 10 unique types. High-detail models, materials, animations, handling, ADS, recoil feedback, VFX, audio and mobile optimization.
- Current source audit: `src/systems/gameplay/weaponCatalog.ts` has 24 fictional archetypes; `GameplayManager` already supports basic cycling, fire cooldown, magazine consumption and reload. The inspected fire method consumes ammo and emits feedback; a complete bullet/hit/damage resolution path was not verified. Player renderer currently creates a generic rifle rig; weapon-specific model and ADS integration are not complete.
- This package is NOT implemented yet. Do not report the 30-weapon roster, match randomization, weapon-specific models, or complete combat as already done.

### Wildlife source audit correction
- The wildlife package requirements remain in `docs/WILDLIFE_ANIMAL_AI_MASTER_PLAN.md`; full requested animal roster/AI is still pending.
- Existing `src/engine/render/wildlifeAndWreck.ts` creates 18 generic procedural coastal birds plus a scenic wreck. These are not the requested species-specific bird population or full wildlife ecosystem.
- Existing `src/systems/gameplay/survivalTools.ts` already contains remains records, timed shovel burial, and a night hyena state loop (prowling/investigating/scavenging/fleeing). `GameplayManager` seeds two hidden hyena state records. However, hyenas currently flee from a nearby living player; no requested corpse-triggered player attack loop is verified. Existing logic must be extended, not duplicated.
- The requested species roster, habitat-specific animal AI, detailed species models/animations, full population spawning, and hyena attack mechanic are not complete.

### Next session execution order
1. Resume from current branch HEAD; inspect latest CI and source status.
2. Implement the 30-weapon catalog and seeded 15–20 per-match pool; verify >10 distinct weapons.
3. Extend existing weapon fire/reload/collision/damage/player-rig/audio/ADS systems rather than replacing them.
4. Implement Wildlife by extending existing `wildlifeAndWreck.ts` and `survivalTools.ts` integration points; do not create duplicate hyena/remains/burial systems.
5. Integrate the exact animal roster/habitats and the hyena attack-on-player mechanic after corpse detection/scavenging.
6. Add tests, run typecheck/unit tests/build, inspect CI, then perform Preview and mobile checks separately.
7. Update asset manifests and project docs. Preserve GLOBAL ULTRA-DETAIL STANDARD in `AGENTS.md`.

User resume phrase: “এখন থেকে শুরু করব”. On resume, read this handoff and both master plans first. Be explicit about what is already scaffolded versus still pending. Do not claim code implementation from documentation-only commits.


## Weapon foundation implementation update (2026-12-29)
A first real code milestone has been committed; this is more than a prompt/specification:
- 35 firearm IDs are now explicitly defined for match pools; 4 legacy melee/crossbow catalog entries remain outside the firearm pool.
- Existing weapon catalog display identities were updated to named firearms; 15 new firearm definitions were added.
- `matchWeaponPool.ts` implements deterministic seed-based selection of 15–20 weapons and enforces all six weapon classes.
- `GameplayManager` now owns a match-specific pool and selects starter pistol/rifle from it. `isWeaponAvailableInMatch()` is available for loot-spawn gating.
- `weaponPresentation.ts` provides individual high-detail art specs for all 35 firearms; `weapon-arsenal.test.ts` covers catalog, coverage and deterministic selection.
- `WEAPON_ASSET_MANIFEST.md` tracks all final assets.

Next: check CI for the latest commit; fix any failures. Then connect loot spawners to `isWeaponAvailableInMatch()`; complete authoritative hit/damage resolution; add real weapon-specific ADS/animations/audio/VFX and final licensed GLB/GLTF models/PBR textures; run Preview and mobile checks. Current visual specs are not 3D assets. No Preview/mobile verification has been done.


### Additional weapon handling milestone
- `src/systems/gameplay/weaponHandlingProfiles.ts` defines unique per-weapon fire mode, ADS target, abstract recoil/recovery, hip/ADS spread, equip timing, animation event IDs and sound event IDs for all 35 firearm types.
- Animation clips and actual sound recordings remain pending; event IDs are integration contracts only.


### Verification update (2026-12-29)
- GitHub Actions run #200 for source/test commit `fdc37fc379eeca75b2aa85864e36110b6e230245` completed successfully: Type-check, Unit tests, and Production build all passed.
- Later commits after that are documentation-only updates. Their own CI runs were still in progress at the last check.
- No Google AI Studio Preview or physical mobile visual/functional verification has been performed.


## Wildlife animation + horse expansion — 2026-12-29

New code foundations committed:
- `src/systems/gameplay/animalAnimationProfiles.ts`: 16 species-specific rig/gait profiles for the full requested wildlife roster plus horses. Covers skeleton joints, walk/run/trot/gallop/hop/perch/glide/fly/climb cycles, limb phase offsets, body/spine/head/tail motion, neck/head/eye gaze, blink and fur/feather detail notes.
- `src/systems/gameplay/horseProfiles.ts`: deterministic 10–15 horses per match; 12 coat color families; per-horse size/leg/mane/tail/marking/temperament variation; horse anatomy/coat/rig/animation/mobile LOD art direction; bonding progression and ride-ready gate.
- `tests/animal-animation-horses.test.ts`: regression tests for species coverage, horse gait distinctions, seeded population bounds, trust/mount gating and detail requirements.
- Existing wildlife roster and hyena corpse/burial mechanic remain in `docs/WILDLIFE_ANIMAL_AI_MASTER_PLAN.md`.

**Important:** The new files are specifications and gameplay data foundations, not a live animal runtime. No Three.js wildlife entity/rig/mesh/animation clips, horse 3D asset, hoof IK, mounting/rider control, bird flight implementation or animal AI is yet integrated or visually tested. Next step is source audit of the actual scene/world loop, then implement a shared runtime animator and horse hero entity. Keep all previously saved species counts/habitats and hyena corpse/burial rules.


### CI verification — animal/horse data foundation
GitHub Actions run #209 for code/test commit `ccafe0f0a66b582d043ea7cb237ab9501d236c73` completed successfully: Type-check, Unit tests and Production build passed. This verifies the TypeScript data/profile/test package only; it does not verify in-game animal meshes, skeletal animation, AI, horse riding or mobile visuals.


## Combat Architecture Phase 2 — resume point (2026-12-29)

- Working branch: `feature/combat-architecture-foundation`.
- New resolver: `src/systems/combat/combatResolver.ts`. It ray-tests separate anatomical body zones and selects the nearest valid hit within weapon range.
- `src/app.ts` now resolves local shots against live Army Camp guard body zones using camera yaw/pitch and `world.hasLineOfSight`. Damage uses existing weapon falloff plus abstract body-zone multipliers.
- Guard hits emit validated `combat:hit-resolved` and `combat:vfx-impact` events; lethal hits emit `combat:death-started`. Guard fire against the local player emits hit/death events too.
- Tests added: `tests/combat-resolver.test.ts`.
- Phase detail: `docs/COMBAT_ARCHITECTURE_PHASE_2.md`.

### First action on resume
Check GitHub Actions for the latest push. Workflow lookup returned no runs, so do not assume typecheck/tests/build passed. Run all project checks in the real project environment before adding more code.

### Remaining work (do not claim complete)
1. Event consumers for impact VFX and character hit-reaction animation.
2. Death state, directional fall/knockback, ragdoll and actual weapon-drop behavior.
3. Collision/hit-target registry for players, bots and animals; team/friendly-fire rules.
4. Weapon loot spawn, pickup, swap, drop and ammo collection connected to the seeded match pool.
5. Weapon-specific ADS/recoil recovery/fire-mode/handling integration.
6. Final licensed/original weapon meshes, PBR textures, animation clips, audio files and mobile LODs.
7. Preview and physical Android verification.


## Weapon handling + obstruction update (2026-12-29)

- `src/app.ts` now applies weapon-specific ADS FOV from `weaponHandlingProfiles.ts` when Scope is pressed. Scope no longer writes a fixed 1.28 zoom into saved camera settings.
- Per-shot camera kick and exponential recovery use the active weapon's recoil profile. Weapon switching while ADS refreshes the ADS target.
- `src/systems/combat/combatResolver.ts` now includes solid-world AABB obstruction testing; the app combines it with terrain line-of-sight so shots cannot pass through registered structures.
- Regression tests include AABB obstruction.

### Verification warning
GitHub Actions workflow-run lookup and commit status returned empty results for the latest commits. No CI pass is established. Run typecheck, unit tests and production build in the actual project environment before further integration.

### Still outstanding
Weapon mesh swapping and hand IK; authored animation clips; true optic/reticle visuals; continuous hold-to-fire for automatic/burst modes; weapon pickup/drop/ammo loot; hit-reaction/VFX/death consumers; licensed/original weapon models and PBR textures; real audio assets; player/animal target collision and multiplayer authority.


## Consolidated combat resume record — 2026-12-29

Read `docs/COMBAT_MASTER_STATUS_AND_RESUME_PLAN.md` before any further weapon/combat/VFX work. It compares the two separate lines `feature/body-hit-reaction` and `feature/combat-architecture-foundation`, records the verified Phase 1–4 foundations, the newer anatomical hitscan/ADS/recoil integration, the 37-file audio manifest plus 9 missing sounds, and the exact ordered integration plan.

**Do not assume the branches are merged.** Preserve both backups and compare branch heads before selecting an integration branch. The Phase 4 code commit on `feature/body-hit-reaction` has a recorded passing CI run; the latest changes on `feature/combat-architecture-foundation` have no returned CI status and remain unverified. Runtime hit-reaction, blood and impact VFX consumers, directional death, grenade runtime, footsteps, weapon VFX, loot/inventory/ammo, real weapon assets/audio and Preview/Android checks remain pending.
