# COX'S LAND — Consolidated Combat, Weapons & Audio Resume Plan

Last audited: 2026-12-29 (UTC)
Purpose: one truthful source of record for the work already present across the combat branches, the remaining integration gaps, and the ordered prompts to give the next coding tool. This document consolidates status only; it does **not** merge the branches or claim that branch-local code is already integrated.

## 1. Branch map — do not mix up the two work lines

### A. `feature/body-hit-reaction`
This is the broader Combat VFX / body reaction foundation line.
- Backup: `backup/pre-hit-reaction-2026-12-29`
- Phase 4 code commit: `4ec12e2c5e2314c67bddda3d54d091498cdc4c3e`
- Recorded CI run `52401050953` for that code commit passed Type Check, Unit Tests and Production Build.
- The branch contains Phase 1 event contracts, Phase 2 impact/explosion data and resolver foundations, Phase 3 blood/wound/ground-mark systems, and Phase 4 body-part hit-reaction profiles plus procedural humanoid additive pose support.
- It does **not** yet connect authoritative hit events to the live player/enemy/bot render rigs. The Phase 4 runtime integration is still pending.

### B. `feature/combat-architecture-foundation`
This is the separate newer weapon/hitscan/ADS implementation line.
- Backup: `backup/pre-combat-architecture-2026-12-29`
- Latest audited commit: `d0b611ca9df90b8d7ba38ccd49cf31220dbd1039`
- Added a 3D anatomical hitscan resolver, body-zone damage multipliers, terrain and registered solid-world AABB obstruction checks, and hit/impact/death event emission for the existing Army Camp guard combat path.
- Connected weapon handling profiles to temporary weapon-specific ADS FOV and per-shot camera recoil/recovery.
- The latest audited commit has no GitHub Actions workflow run or commit status returned. Typecheck, tests and production build are **unverified** for this branch's later changes.

**Important branch rule:** These are separate lines of work. Do not assume Phase 4 hit-reaction/blood/VFX files are already present on the combat-architecture branch, or that the newer hitscan/ADS code is already present on body-hit-reaction. Before coding, compare both branch heads and make an explicit integration branch/merge plan. Do not overwrite either line or blindly cherry-pick conflicting `src/app.ts` / humanoid renderer edits.

## 2. Confirmed existing code — Phase 1 to Phase 4

### Phase 1 — shared combat event contracts
On `feature/body-hit-reaction`:
- `src/core/combatContracts.ts`: versioned typed hit, death, explosion and impact event shapes; body part, hit side, range band, authority and motion-state enums.
- `src/systems/combat/combatEventFactory.ts`: validates event fields/vectors, normalizes direction, classifies hit side and range, and provides bounded event deduplication.
- `tests/combat-architecture.test.ts`: event shape, direction/range classification, invalid state and dedupe tests.
- This is a contract layer, not itself a projectile, damage, renderer or multiplayer implementation.

### Phase 2 — surface impact and explosion foundations
On `feature/body-hit-reaction`:
- `src/systems/combat/impactVfxProfiles.ts`: material-aware impact profiles for flesh/cloth/metal/wood/stone/sand/soil/water/vegetation/glass/concrete and bounded standard impact/explosion particle budgets.
- `src/systems/combat/explosionImpactResolver.ts`: blast distance/severity, directional knockback hint, reaction and body-presentation contract.
- `tests/impact-vfx.test.ts`: surface profile, budgets, front/side blast direction, direct overlap and invalid-input tests.
- These are data/resolution foundations. Do not claim the live renderer is displaying these VFX or that grenades damage live targets.

### Phase 3 — restrained blood/wound foundation
On `feature/body-hit-reaction`:
- `src/systems/combat/bloodVfxProfiles.ts`: body-zone and applied-damage-dependent visual profiles.
- `src/systems/combat/bloodWoundScheduler.ts`: deterministic wound/drip scheduling, target-following local hit offset, expiry, duplicate suppression and active-wound caps.
- `src/systems/combat/bloodGroundMarks.ts`: surface-aware bounded ground-mark ledger and fade/expiry policy; water, vegetation and unsuitable surfaces reject marks.
- `tests/blood-vfx.test.ts`: damage gating, dedupe, target following, expiry, per-target/global caps and surface policy.
- Visual-only; must never change authoritative health or damage. Actual renderer particle/decal integration remains pending.

### Phase 4 — body-part hit reaction foundation
On `feature/body-hit-reaction`:
- `src/systems/combat/hitReactionProfiles.ts`: distinct head/neck, chest, abdomen, arm/hand, leg/foot, pelvis and generic reactions; scales by weapon class, range and damage; smooth attack/recovery envelope; zero-damage hits produce no reaction.
- `src/engine/render/humanoidMesh.ts`: independent head/neck pivot, articulated limbs/fingers and additive `setHitReaction` pose API alongside `setStride`.
- `tests/hit-reaction.test.ts`: body-zone distinction, sniper vs close-SMG scaling, zero-damage suppression and envelope tests.
- This is **not yet runtime integrated**. Live rigs do not yet consume the authoritative resolved-hit stream.

## 3. Confirmed weapon foundations

The source/handoff records a 35-firearm roster (four legacy melee/crossbow utility entries remain outside the firearm match pool):
- `src/systems/gameplay/weaponCatalog.ts`: firearm definitions and weapon stats.
- `src/systems/gameplay/matchWeaponPool.ts`: deterministic seeded selection of 15–20 distinct firearms per match with all six weapon classes covered.
- `src/systems/gameplay/gameplayManager.ts`: match-specific pool, starter pistol/rifle selection and `isWeaponAvailableInMatch()` for future loot gating.
- `src/systems/gameplay/weaponPresentation.ts`: individual high-detail design specifications for all 35 weapons; these are not final 3D meshes.
- `src/systems/gameplay/weaponHandlingProfiles.ts`: per-weapon fire mode, ADS target, abstract recoil/recovery, spread, equip timing and animation/audio event IDs.
- `tests/weapon-arsenal.test.ts`: roster, coverage, deterministic selection and handling profile tests.
- `docs/WEAPON_ASSET_MANIFEST.md`: final model/material/animation/audio checklist.

On `feature/combat-architecture-foundation`, newer code adds:
- `src/systems/combat/combatResolver.ts`: 3D ray/sphere hitscan over head/neck/chest/abdomen/pelvis/thigh/calf zones, nearest target selection, range checks, body-zone game damage multipliers and solid AABB occlusion helper.
- `src/app.ts`: uses camera yaw/pitch and terrain/solid-world occlusion for the existing Army Camp guard shot path; emits validated hit/impact/death events for guard and local-player hits.
- Weapon-specific temporary ADS FOV and camera recoil kick/recovery are wired to the existing Scope control and weapon handling profiles.

**Still not complete:** automatic/burst hold-to-fire loop, full player/bot/animal hit-target registry, multiplayer/server authority, weapon loot spawning, pickup/swap/drop, ammo pickups, actual weapon mesh swapping/hand IK, authored equip/fire/reload/ADS clips, optic/reticle assets, final GLB/GLTF models, PBR textures, per-weapon recorded audio and fully consumed VFX/hit/death events.

## 4. Audio asset status

`docs/AUDIO_ASSET_MANIFEST.md` lists 37 expected sound files across `Part_1.zip`–`Part_4.zip`. The archive bytes have not been downloaded/extracted into the project and the 37 listed files are awaiting files; the manifest is a plan, not proof that WAV assets exist in the repo.

Nine specifically missing sounds must not be substituted:
- 7 water sounds: ocean waves, beach waves, slow/fast swim, underwater, entering water, exiting water.
- `Combat/punch_impact_01.wav`.
- `Explosions/grenade_throw_01.wav`.

The manifest also lists 13 registry events without supplied audio files: road/rock/water footsteps; jungle ambience, birds/insects, day/night, rain/storm, campfire; menu/match/victory/defeat music; and loot interaction. Previous Google Drive attempt did not expose the four ZIPs to the coding agent. ZIP extraction, registry integration, playback hooks, audio QC and build verification remain pending. Do not remove synth fallbacks or claim audio integration until real files are present and tested.

## 5. Integrated truth table

| System | What exists | What remains |
|---|---|---|
| Combat event schema | Typed hit/death/explosion/impact contracts, validation, dedupe | Live event consumers and multiplayer transport |
| Hitscan | New anatomical resolver on combat-architecture branch; currently wired to Army Camp guards | Player/bot/animal target registry; integration with hit-reaction branch |
| Damage | Existing weapon falloff plus body-zone multipliers on guard path | Complete authoritative target/armor/team/friendly-fire rules |
| Hit reactions | Body-part profiles and procedural additive pose API | Per-frame event-to-rig integration, expiry/death/respawn cleanup |
| Blood | Wound profiles, scheduler, surface policy and mark ledger | Renderer particles/decals and real hit-event connection |
| Impact VFX | Material profiles and budgets | Renderer consumer, pooling/LOD, surface collision integration |
| Explosions | Direction/severity resolver and VFX profiles | Grenade lifecycle, cover/LOS target damage, mass-aware bounded physics and live effects |
| Death | Death event contract and event emission for guard/player combat paths | Directional animation/ragdoll, state transition, revive/respawn and actual inventory weapon drop |
| Weapons | 35-firearm roster, seeded 15–20 match pool, handling/presentation contracts | Loot, pickup, swap, drop, ammo, continuous fire modes, real models/clips/audio/VFX |
| Audio | Registry/manifest and 37-file expected inventory | Obtain/extract ZIPs, 9 missing sounds, 13 unfilled events, integrate and test |
| QA | Phase 4 code commit CI pass recorded; weapon foundation CI run #200 and animal data CI run #209 recorded passed | Latest combat-architecture changes have no returned CI status; run checks on integrated branch; Preview and Android visual tests |

## 6. Required next execution order — do not skip

1. **Branch and CI audit:** inspect current HEADs of `feature/body-hit-reaction`, `feature/combat-architecture-foundation` and their backups; compare changed files and CI. Preserve both lines. Select a clean integration branch explicitly.
2. **Integrate the hitscan event producer:** bring the combat resolver/occlusion/weapon ADS-recoil changes into the integration line without overwriting Phase 1–4 contracts or rig changes. Resolve schema/type differences and run typecheck/tests/build.
3. **Complete Phase 4 runtime hit reactions:** route only successfully applied, positive-damage hit events to actual local player, enemy and bot rigs. Call `setStride` before additive `setHitReaction` every frame; preserve ADS/weapon grip; clear reactions on expiry/death/respawn; death has higher animation priority. Add event-pipeline tests.
4. **Connect Phase 3 blood runtime:** subscribe to validated applied-hit events, maintain target world positions/local hit offsets, spawn pooled bounded particles, update/fade wound drips and ground marks only on approved surfaces, clear on death/despawn/respawn. Keep it visual-only and restrained.
5. **Connect Phase 2 impact VFX:** consume surface impact events, map real collision material to profiles, render pooled surface-specific impacts and bounded flashes/debris; verify mobile budgets.
6. **Phase 5 directional death:** use authoritative incoming direction plus target orientation to select front/back/left/right/headshot fall behavior; ensure death supersedes flinch and clears active wounds safely.
7. **Phase 6 advanced death + weapon drop:** add contextual heavy/sniper and close-range death profiles; connect weapon drop only to actual inventory state and pickup/loot system.
8. **Phase 7 grenade/explosion runtime:** connect grenade throw, fuse/detonation, blast radius, cover/LOS, target damage, mass-aware clamped knockback, body presentation and pooled flash/dust/debris/smoke. No decorative-only fake damage.
9. **Phase 8 footsteps:** surface-aware sand/dry soil/wet mud/grass/rock steps tied to actual stride, absent while idle/airborne/swimming; use existing audio registry/manifest and pooling.
10. **Phase 9 weapon VFX:** per-weapon muzzle flash, tracer/bullet trail, shell ejection and surface impact; match the actual hitscan/projectile design and weapon profiles.
11. **Weapon loot/inventory completion:** connect the 15–20 seeded match pool to world spawners; implement pickup/equip/swap/drop/ammo; implement fire-mode handling, reload and ADS transitions without duplicate systems.
12. **Audio asset integration:** obtain the four ZIPs through a supported file path, extract and validate the 37 expected files, keep the 9 missing files explicitly missing, fill registry mappings and run audio QC.
13. **QA and release evidence:** run typecheck, unit tests, production build and CI; then separately run Google AI Studio Preview and physical Android checks for touch, visuals, FPS/memory and audio. Record exact outcomes in status/handoff docs.

After these combat steps, continue the separate saved menu/aircraft/parachute specification in `docs/SESSION_HANDOFF.md`; do not let it interrupt the combat integration sequence unless the owner changes priorities.

## 7. Copy-ready instruction for the next coding tool

Read `AGENTS.md`, `docs/SESSION_HANDOFF.md`, `docs/DEVELOPMENT_STATUS.md`, this file, `docs/COMBAT_ARCHITECTURE_PHASE_1.md`, `docs/WEAPON_ARSENAL_MASTER_PLAN.md`, `docs/WEAPON_ASSET_MANIFEST.md` and `docs/AUDIO_ASSET_MANIFEST.md`. Inspect both `feature/body-hit-reaction` and `feature/combat-architecture-foundation` heads and their backups before editing. These are separate branches; do not assume their code is merged. Produce a file-by-file integration plan first, then create/use an explicit integration branch without modifying either backup.

Implement the numbered execution order in Section 6. Extend existing event contracts, weapon catalog, match pool, hit resolver, blood scheduler, impact profiles, humanoid rig and audio engine; do not create duplicate systems. Preserve the 35-firearm roster and seeded 15–20 match pool. Do not treat visual specs as final 3D models or audio event IDs as actual sound files. Keep all effects restrained, pooled, surface-aware and mobile-budgeted. Run typecheck, tests and production build after each coherent milestone; inspect CI. Do not claim Preview or Android testing unless performed. Update this status and session handoff after each milestone.

At the very bottom of every future COX'S LAND development prompt, preserve and save the project's GLOBAL ULTRA-DETAIL STANDARD in persistent project instructions (including `AGENTS.md`): the entire game must remain highly detailed, realistic, functional, polished and optimized for low/mid-range Android devices. This standard applies to every system, not just the current task.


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
