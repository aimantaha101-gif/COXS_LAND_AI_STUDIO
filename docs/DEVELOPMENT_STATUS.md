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


## Combat VFX Phase 4 — Body-Part Hit Reaction foundation (2026-12-29)

Branch: `feature/body-hit-reaction`
Backup: `backup/pre-hit-reaction-2026-12-29`

Added:
- `src/systems/combat/hitReactionProfiles.ts`: head/neck, chest, abdomen, arm/hand, leg/foot, pelvis and generic profiles; range/weapon intensity scaling; smooth attack/recovery; zero-damage suppression.
- `tests/hit-reaction.test.ts`: body-zone, sniper-vs-close-SMG, zero-damage and envelope tests.
- `src/engine/render/humanoidMesh.ts`: independent head/neck pivot and additive pose API for head, arms, legs and torso.

Important: profile and rig-pose foundation only. The live authoritative hit event producer is not yet connected to actual player/enemy/bot rig instances. Authored animation clips and in-game visual validation remain pending. Do not call Phase 4 fully runtime-integrated.

Latest known code commit: `4ec12e2c5e2314c67bddda3d54d091498cdc4c3e`.
CI run `52401050953` for code commit `4ec12e2c5e2314c67bddda3d54d091498cdc4c3e` passed Type Check, Unit Tests and Production Build. Later documentation commits have separate Actions runs and must be checked independently.

Next: complete Phase 4 runtime integration, then phases 5–10 in order. Only after Phase 10, implement the saved audio/menu/TESLA AIR BANGLADESH aircraft/rear-ramp/jump/altitude/manual Bangladesh-flag parachute/no-auto-deploy hard-landing specification in SESSION_HANDOFF.md.


## Consolidated combat resume record — 2026-12-29

Read `docs/COMBAT_MASTER_STATUS_AND_RESUME_PLAN.md` before any further weapon/combat/VFX work. It compares the two separate lines `feature/body-hit-reaction` and `feature/combat-architecture-foundation`, records the verified Phase 1–4 foundations, the newer anatomical hitscan/ADS/recoil integration, the 37-file audio manifest plus 9 missing sounds, and the exact ordered integration plan.

**Do not assume the branches are merged.** Preserve both backups and compare branch heads before selecting an integration branch. The Phase 4 code commit on `feature/body-hit-reaction` has a recorded passing CI run; the latest changes on `feature/combat-architecture-foundation` have no returned CI status and remain unverified. Runtime hit-reaction, blood and impact VFX consumers, directional death, grenade runtime, footsteps, weapon VFX, loot/inventory/ammo, real weapon assets/audio and Preview/Android checks remain pending.


## Main integration progress — Phase 5 (2026-12-29)

The active integration branch is now `feature/combat-integration-2026-12-29`, created from the latest `feature/body-hit-reaction` head so the newer project work and 35-firearm pool are preserved. Useful hitscan/ADS changes were ported selectively from `feature/combat-architecture-foundation`; the source branches and backups remain separate.

Implemented:
- 17 anatomical hitscan zones with target-yaw rotation, nearest-target selection, range checks, weapon falloff and body-zone damage multipliers.
- Solid world AABB obstruction + terrain line-of-sight in the live Army Camp guard shot path.
- Validated hit, impact and lethal death events for shots against guards; validated player hit/death events for Army Camp guard attacks.
- Phase 4 hit-reaction runtime connection to local player and Army Camp guard rigs, with per-frame envelope and expiry.
- Weapon-profile ADS FOV and camera recoil/recovery connected to Scope and weapon switching.
- Resolver regression tests and a Node 22 GitHub Actions workflow.

Full details: `docs/COMBAT_INTEGRATION_PHASE_5.md`.

**Verification warning:** GitHub workflow-run and commit-status lookups returned no runs/checks for the new CI workflow commits. Typecheck, tests and production build remain unverified. No Preview/Android testing was performed. Impact/blood renderer consumers, directional death/ragdoll, grenade runtime, all-target registry, weapon loot/ammo, continuous fire modes, real weapon assets/audio remain pending.

Do not resume `feature/combat-integration-mainline-2026-12-29`: that was an experimental branch from stale `main`. Continue only on `feature/combat-integration-2026-12-29` after checking its latest HEAD and CI.


## Main integration progress — Phase 6 (2026-12-29)

The active branch remains `feature/combat-integration-2026-12-29`.

Added after Phase 5:
- Pooled instanced impact/blood particle renderer (`src/engine/render/combatParticles.ts`), capped at 240 particles.
- Nearest registered structure AABB raycast with normal and conservative material-family mapping; blocked shots now emit material-aware impact events instead of silently disappearing.
- Renderer consumes surface impact events using existing impact profiles.
- Positive-damage hits now start the blood wound scheduler; target-following wounds emit gravity-driven drips and can create bounded surface-aware ground marks (maximum 96; water/vegetation rejected by ledger policy).
- Procedural directional death pose now consumes death events for local player and Army Camp guards; death overrides hit flinch, player input is cleared, and guards remain visible through their fall before being hidden.
- Details: `docs/COMBAT_INTEGRATION_PHASE_6.md`.

Still pending: full player down/respawn authority and lockout, real inventory weapon drop, other player/bot/animal hit targets and team rules, grenade lifecycle/blast damage/knockback/explosion VFX, terrain raycast impacts and detailed mesh material mapping, full loot/pickup/swap/ammo, continuous fire modes, final weapon assets/animations, remaining real audio files, CI and Preview/Android verification.

**Verification remains unconfirmed:** workflow-run and commit-status queries return empty results for the added Node 22 CI workflow. Do not claim tests/build passed.


## Weapons, ammunition, gear and shield audit — 2026-12-29

A full source audit was recorded in `docs/WEAPON_AMMO_GEAR_SHIELD_AUDIT.md`. The current 35-firearm catalog, seeded 15–20 match pool, basic magazine/reload/cooldown, handling profiles and guard hitscan are present. The complete weapon/inventory/equipment system is not complete.

Missing: three-family inventory-backed ammo and weapon mapping; real ammo pickups/boxes; loot/pickup/drop/swap; continuous semi/burst/auto fire-mode runtime; final distinct weapon models/PBR/animations/per-weapon sounds; full target registry; backpack/vest/helmet tier catalogs and authoritative capacity/protection/durability; equipment HUD.

Design to preserve:
- Exactly three primary ammo families: Pistol Ammo, Short-Range Ammo (SMG + shotgun as the agreed three-family abstraction), Long-Range Ammo (rifle/DMR/sniper/support).
- Every character starts with a Level 1 backpack; Level 2/3 increase capacity.
- Vest Level 1/2/3 and Helmet Level 1/2/3 provide authoritative, durability-based protection.
- No Gloo Wall. Add a round held shield with front-facing coverage and 50 durability against base 100 HP; show a compact shield bar; blocked hits play steel impact audio and create localized damage marks. Keep the shield physically limited, not a full-body invisible barrier.
- New-account asset production should save versioned original/licensed weapon, ammo, gear, shield, animation, sound and icon files before integration.

No new weapon/ammo/equipment gameplay code was implemented during this audit. It is a verified gap list and production plan only. See the audit document for detailed acceptance criteria and asset checklist.


## 2026-12-29 — Procedural shield detailing and equipment prop foundation

- Expanded `src/engine/render/deployableShield.ts` with restrained structural details: perimeter rivets, top/bottom reinforcement tabs, and subtle face ribs. Existing Bengali white-ink folk-art / vermilion centre treatment is retained.
- Added `src/engine/render/equipmentProps.ts` with visual-only procedural constructors: `createVestVisual({ tier: 1|2|3 })`, `createHelmetVisual({ tier: 1|2|3 })`, `createKnifeVisual()`, `createFictionalBombVisual()`, and `createArmorTierSet()`.
- Vest and helmet tiers are visual variants only. Armor protection, durability, backpack capacity, inventory, pickup/drop, knife combat, throwable trajectory, explosion, and shield throw/anchor/durability/blocking/HUD remain separate gameplay tasks and are NOT implemented by these render functions.
- Knife and fictional throwable are visual-only game props; the throwable is intentionally non-realistic and has no fuse, wiring, chemistry, assembly, or activation mechanism.
- No renderer/character attachment integration was made. No GLB assets were produced. No TypeScript build, unit tests, Preview, or Android verification has been run for these changes.
- Preserve the existing active branch and all backup branches; do not merge to main without explicit approval.


## 2026-12-29 — Medical loot: syringe, antidote bottle, Super Medi

- Added `src/engine/render/medicalProps.ts`: detailed separate syringe injection visual (transparent barrel, visible fluid, plunger, finger wings, graduations, grip ribs, blunt protective cap) and glass antidote bottle visual (visible medicine, stopper, neck ring, label), plus paired loot preview group.
- Added `src/systems/gameplay/medicalItems.ts`: pure validated medical-item rules and standalone helper for syringe HP, antidote EP, and combined Super Medi. Values: syringe +20 HP; antidote +40 EP; Super Medi consumes one of each and restores +60 HP/+60 EP. Clamped to 100. Does not consume items when target vitals are full. Downed players require a separate teammate revive interaction.
- Updated `GameplayManager`: separate starter counts (one syringe and one antidote), `useSyringeInjection()`, `useAntidoteBottle()`, `useSuperMedi()`; legacy `useEPInjection()` remains as an alias to antidote for compatibility.
- Updated app HUD to show separate SYRINGE +HP, ANTIDOTE +EP and SUPER MEDI actions; updated `tests/gameplay-ep.test.ts` with new medical item expectations and cases.
- This is initial local gameplay wiring, not yet loot-spawn/pickup/drop integration, multiplayer-authoritative networking, medical use animations, hand attachment, audio/VFX, or a full teammate revive system. Visual props are procedural Three.js meshes, not final GLB assets.
- Typecheck, automated tests, build, Preview and Android verification have not been run in this session; do not mark verified until those checks are completed.
- Preserve the Global Ultra-Detail Standard in persistent project instructions (AGENTS.md); continue mobile performance constraints and do not merge to main without explicit approval.


## Equipment and medical clarification — 2026-12-29
### Owner-approved decisions and source updates
- Helmet progression is hard-capped at Level 3. The approved Level 3 lobby design is the canonical top-tier design and includes a compact crown camera/sensor detail; no Level 4+ helmet is allowed.
- createHelmetVisual() now clamps runtime tier input to L1/L2/L3 and adds the signature crown sensor to L3 only.
- Syringe visual now includes a recognizable fine metal needle and molded hub alongside the transparent barrel, fluid, plunger and graduations.
- Medical balance is updated: standalone Syringe = +25 HP points; standalone glass Antidote Bottle = +40 EP; combined Super Medi consumes one of each and sets HP and EP to 100. EP at 1 therefore becomes 100.
- medicalItems.ts, GameplayManager, and tests/gameplay-ep.test.ts were updated to match these values, including an EP=1 full-restoration regression test.
- Downed-player revive remains separate; medical consumables do not revive at HP 0.
### Five equipment workstreams — honest status
1. Deployable Shield: detailed procedural visual exists. Gameplay still requires a <=10m throw/deploy path, terrain collision and stable ground anchoring, failed-placement behavior, 50 durability, front-facing hit blocking, damage marks/steel audio and HUD durability bar.
2. Vest L1-L3: procedural tier visuals exist. Authoritative armor inventory, damage reduction, durability depletion/breakage, pickup/equip and HUD remain unimplemented.
3. Helmet L1-L3: procedural tier visuals exist; L3 canonical crown-sensor design and max-tier clamp are now encoded. Authoritative headshot protection, durability, pickup/equip and HUD remain unimplemented.
4. Knife: procedural visual exists. Hand attachment, draw/holster/use animation, hit detection, damage/cooldown and inventory/equip behavior remain unimplemented.
5. Fictional Bomb: safe fictional visual exists. Throw input, trajectory/physics, fuse timer, blast radius, obstruction, damage/knockback, VFX/audio and inventory lifecycle remain unimplemented.
### Verification
- The medical gameplay balance and tests have been edited, but no GitHub Actions run was returned for the latest push commit. Do not claim CI, typecheck, tests or build passed until run evidence is available.
- No Google AI Studio Preview or physical Android verification has been performed for the new helmet/syringe visuals.
- The five equipment workstreams above are not complete gameplay features yet. Preserve the existing active branch and backups; do not merge to main without explicit approval.


## Combat and medical audio work — 2026-12-29
- Added `docs/COMBAT_AUDIO_PRODUCTION_SPEC.md` as the detailed source of truth for weapon identity, reload Foley, casing, impact materials, Deployable Shield, bomb and medical sounds.
- Expanded `src/data/audioRegistry.ts` to 86 event keys, including pistol/SMG/rifle/DMR/sniper/shotgun/LMG/crossbow, reload stages, casing, impact surfaces, shield, bomb and medical Foley. All entries honestly remain missing until WAVs are physically verified.
- Added `src/data/combatAudioProfiles.ts`: mappings for all 35 firearms, class-specific reload styles, plus normal 2.0-second prefilled Syringe and 3.0-second Super Medi cue timelines. Shotgun reload styles distinguish tube-fed, detachable-magazine and break-action variants.
- Expanded `tests/audio.test.ts` to validate all 35 firearm profile mappings and medical cue timings.
- Updated audio runtime documentation and persistent `AGENTS.md` instructions.
- **Audio generation blocked:** attempted a 16-clip original WAV batch through the connected fal account; all 16 requests were rejected before acceptance with `balance_exhausted` (403). No credits were consumed, no jobs were created, and no audio files were delivered. Do not retry until the account owner resolves the billing block.
- Remaining integration is limited to shield/bomb gameplay triggers, armor/helmet hit material results, action-cancel handling and delaying medical inventory/vital commit until the 2s/3s animation finishes. Real WAV generation/import, mastering, in-game audition and Android speaker/headphone testing remain incomplete. Do not mark this audio feature complete yet.

- Runtime routing now selects weapon-class fire events for the player's actual equipped weapon, schedules class-specific reload Foley only after reload acceptance, schedules casing ejection/landing for firearms, maps local hits to flesh/material impact events with distance/pan, and schedules 2s Syringe / 3s Super Medi cue sequences. Final WAV files are still missing, so these routes currently have no authentic recordings to play. Shield/bomb trigger integration remains pending because their gameplay systems are not yet implemented.


## Owner environment visual correction status — 2026-12-29
- Added `docs/ENVIRONMENT_VISUAL_CORRECTION_MASTER_PLAN.md` and persisted its key requirements in `AGENTS.md`.
- First implementation pass for owner-requested items 1–22 is now present on the isolated branch `feature/environment-first-22-2026-12-29`: expanded island footprint, two mountain masses, large/small summit benches, separating valley, two procedural temples, summit snow patches and a two-stage waterfall with pools, cliff backdrop and a surface-water runout ribbon.
- Detailed implementation and validation record: `docs/ENVIRONMENT_FIRST_22_IMPLEMENTATION_REPORT.md`.
- Status: **code implementation partial; visual verification and latest full CI verification pending**. Latest GitHub Actions run 52477468636 passed dependency installation, Type-check, all 162 unit tests (0 failures) and Production Build. An earlier run exposed two legacy map-coordinate assumptions; the tests were corrected and the latest run passes. Do not claim the corrections are visually complete.
- Temple collision/navigation, live Preview inspection, Android performance validation and final visual tuning remain outstanding. The waterfall now has a deterministic carved creek routed around the mountain flank; regression tests also check both falls, creek descent, temple slab/plinth alignment and veranda supports. Visual continuity still needs Preview inspection.
- Use the master plan's implementation order and completion gates.

## 2026-12-29 — Waterfall source, shrub, mountain jungle and manual joystick update

Implemented on `feature/environment-first-22-2026-12-29`:
- Waterfall spring mouth now has a layered 15-boulder overhang; water cascade remains positioned behind the boulder lip to read as emerging from rock gaps.
- Five world obstacle circles form a restricted collision line across the waterfall spring mouth.
- Shrub geometry now includes multiple woody stems, varied broad/narrow curved leaves and secondary foliage; the renderer uses a wider natural multi-tone foliage palette.
- Ground vegetation target doubled from 10,800 to 21,600 placements, with acceptance weighting toward the two mountain slopes and connecting valley; shrub target doubled from 1,500 to 3,000.
- Added an instanced flower meadow around the smaller green-mountain temple: 156 flowers with varied pale, pink, yellow, blue and greenish petal tones.
- RUN now acts as a sprint toggle only. It does not initiate movement without a joystick/keyboard direction; joystick release stops the character. The player system already turns toward movement intent, and a regression test now checks rightward steering yaw.
- Added/updated tests for manual sprint, yaw steering, vegetation population, spring-mouth collision placements and flower-meadow existence.

Pending verification:
- Latest GitHub Actions run for the current HEAD must be checked. Typecheck, tests and production build are not yet marked passed.
- Preview and Android checks remain pending: water visibly emerging from under the boulders, enemy pathing exclusion at the spring, shrub visual realism, flower meadow scale, mountain vegetation density, manual joystick direction/rotation and RUN toggle behavior.
- Do not claim the enemy collision requirement or visual quality is fully verified until runtime pathing and rendered visuals have been inspected.

### Follow-up correction pass — waterfall source, vegetation and manual sprint
- Added a 15-boulder irregular spring overhang at the upper waterfall source; water sheets are positioned behind the lip so the source reads as emerging beneath rocks.
- Added five spring-mouth obstacle circles and a solid AABB collision proxy `waterfall-spring-boulder-barrier` to `getActiveCollisionBoxes()`. This prevents traversal through the source opening for systems that consume the shared world collision boxes. Enemy-specific runtime pathing still needs in-game confirmation.
- Ground vegetation target increased from 10,800 to 21,600 placements, with a stronger deterministic acceptance bias toward both mountain faces and the connecting valley. Shrub population target increased from 1,500 to 3,000.
- Four shrub variants now use woody branch structures, mixed broad/narrow leaf geometry and additional natural foliage colours.
- Added a 156-flower instanced meadow around the smaller green-mountain temple.
- RUN now toggles sprint speed only; it does not move the player by itself. Joystick/keyboard direction controls movement, and releasing the joystick sends zero movement. Regression tests cover sprint semantics and player yaw response.
- Latest known code/doc commit at the time of this note: `7d5a5ee54896d9ada99d99103e1f36c5c6ff6944`.
- GitHub Actions run/status lookups for that latest commit returned no workflow runs or status checks. Typecheck, unit tests and production build are therefore unverified for this follow-up pass. No Preview or Android device verification has been performed.


## 2026-12-29 — Whole-island realistic grass pass

- Added deterministic 43% macro grass patch mask across the island grid; sampled test-grid ratio is approximately 42.52% (mask ratio only, not measured rendered blade footprint).
- Raised ground vegetation placement target to 48,000 with a 600,000 candidate budget and stronger acceptance across eligible grassland and mountain terrain.
- Changed terrain base colours to natural soil/humus tones so vegetation geometry, not green terrain paint, supplies the green appearance.
- Increased GPU grass wind motion and added player-proximity blade bending so nearby grass parts away while roots remain anchored.
- Added deterministic macro-mask and placement-count regression tests.
- Pending: run typecheck/tests/build, inspect actual rendered coverage and foot interaction in Preview, and profile all quality presets on target mobile hardware. The requested 40–45% visible blade coverage is not yet confirmed.


### CI correction — waterfall spring material reference (2026-12-29)
- Latest CI run #810 exposed a TypeScript error in `mountainLandmarks.ts`: `springRockMat` was referenced but only `springRockMats` (the four-material palette) existed.
- Corrected the 15 spring boulders to select their material from the existing palette. No geometry or gameplay behavior was otherwise changed.
- CI must be rerun on the resulting commit; typecheck, unit tests and production build are not yet confirmed. Preview and Android visual/performance checks remain pending.


### Grass coverage correction — remove secondary mountain thinning (2026-12-29)
- Final source review found a second mountain-density rejection after the 43% macro mask. That reduced grass placement below the island-wide target, so it has been removed; the mask is now the single macro coverage gate, while forest density still selects the vegetation biome.
- Updated the source comment to accurately include eligible coastal sand using the beach vegetation catalog.
- The 42.52% sampled figure remains a macro-mask statistic only. Rendered blade-footprint coverage still requires Preview measurement. CI for the latest source commit is pending.


### CI unit-test correction — RUN semantics (2026-12-29)
- Latest CI reached Type-check successfully but Unit tests failed because `tests/expansion.test.ts` still imported the removed `AUTO_RUN_CANCEL_THRESHOLD` export and asserted the old auto-forward behavior.
- Updated that stale test to match the implemented contract: RUN is a sprint modifier only; direction must come from joystick/keyboard; releasing direction stops movement; keyboard/Shift sprint remains supported.
- Removed the obsolete constant import. New CI run is required to confirm the corrected suite and production build.


## Shrub / Bush realism correction — 2026-12-29
Implemented in source on `feature/environment-first-22-2026-12-29`:
- Replaced the previous flat-blade shrub foliage with pointed, cupped individual leaf geometry, subtle central midrib shading and visible woody branching.
- Added four distinct silhouettes: layered broadleaf, low-spreading coastal, compact palm/pandanus-like strap-leaf and irregular jungle understory.
- Replaced overly bright instance tints with a restrained natural green/olive palette.
- Preserved existing biome placement filters, 3,000 shrub cap, instancing and placement-scale variation.
- Added `tests/shrub-geometry.test.ts` for finite geometry, color attributes, plausible bounds and distinct variants.
- Detailed acceptance criteria and Gemini follow-up prompt: `docs/SHRUB_REALISM_MASTER_SPEC.md`.

Verification:
- Source and regression tests are committed to the working branch.
- CI must be checked for type-check, unit-test and production-build results.
- No live Preview or Android visual inspection has been performed; actual visual realism and device performance remain PENDING.

### 2026-12-29 — Road-aware micro grass and entrance clearance
- Added a unified grass exclusion query covering existing road, bridge, river and building masks, actual paved-road polylines with a clean shoulder margin, and precomputed pedestrian corridors from enterable building doors to the nearest paved road within 55m.
- Updated grass placement to use the unified exclusion query, preventing blades from spawning on road surfaces or across generated door-to-road access corridors.
- Improved individual curved blade segmentation and edge curvature. The tuft geometry now contains 18 irregularly spaced blades; the layered jungle clump contains 16 staggered blades.
- Added regression tests for road/bridge/door-path exclusion and grass geometry detail.
- Permanent handoff/specification: `docs/REALISTIC_GRASS_AND_ROAD_INTEGRATION_MASTER.md`.
- Status: source implementation and tests authored; automated CI and actual rendered/device verification must be checked for the latest commit. Visible blade-footprint coverage, prone-camera appearance and Android performance remain unverified until Preview/device inspection.


## Ultra-detail grass ecosystem — implementation update (2026-12-29)

Implemented on `feature/environment-first-22-2026-12-29`:
- Added a pure deterministic eight-habitat ecological density field with macro/meso/micro patch noise and coordinate-stable placement.
- Added habitat-aware response to terrain surface, elevation, slope, forest density, river distance and coastal distance.
- Added sparse exposed-rock crack growth, wetland/coastal species preferences, tall-grass selection and naturally varied height scaling.
- Integrated sparse flower and seed-head flags into grass placements; created shared botanical accent geometries and instanced them in the existing vegetation renderer.
- Added fine longitudinal blade ribbing and restrained edge waviness to the existing curved blade geometry.
- Grass placement now includes low coastal ground and rare rock-pocket growth while excluding paved roads, bridge, structures, door-access corridors, river water and waterfall stream.
- Added deterministic ecological and accent geometry regression tests.
- Added `docs/GRASS_ECOSYSTEM_ULTRA_DETAIL_MASTER.md` and persistent requirements in `AGENTS.md`.

Not yet verified:
- GitHub Actions for the latest commit must be checked.
- No actual browser/Preview visual inspection, Android device test, FPS measurement or RAM benchmark has been performed.
- Code-level geometry tests do not prove that micro-grooves, flowers or seed heads read correctly at gameplay camera distances.
- Density and species composition still require visual tuning after inspecting close, mid-range, aerial and mountain-cliff views.
