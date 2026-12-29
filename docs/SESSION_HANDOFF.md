# COX'S LAND — Session Handoff

## Resume point
Continue from branch `feature/body-hit-reaction` in repository `aimantaha101-gif/COXS_LAND_AI_STUDIO`. Latest verified code commit: `4ec12e2c5e2314c67bddda3d54d091498cdc4c3e`. Latest documentation/AGENTS commits may be ahead; inspect current branch HEAD before edits. Pre-phase-4 backup: `backup/pre-hit-reaction-2026-12-29`.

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


## Combat VFX and tomorrow's ordered master queue — 2026-12-29

### Current branch / backup
- Active development branch: `feature/body-hit-reaction`
- Pre-phase-4 backup: `backup/pre-hit-reaction-2026-12-29`
- Phase 4 base: `feature/blood-vfx-foundation`
- Latest known Phase 4 code commit: `4ec12e2c5e2314c67bddda3d54d091498cdc4c3e`
- Check CI run `52401017831` for the preceding rig commit and re-check latest commit after the intensity fix.
- Phase 3 backup: `backup/pre-blood-vfx-2026-12-29`
- Inspect branch HEAD before every edit; do not recreate committed work.

### Already coded foundations — verify, then continue integration
1. Phase 1 combat event contracts/factory and deduplication.
2. Phase 2 surface-specific impact profiles, explosion direction resolver and target blast presentation contract.
3. Phase 3 blood profiles, wound/drip scheduler, surface-aware ground-mark lifecycle.
4. Phase 4 body-part hit reaction profiles, weapon/range scaling, smooth reaction envelope, humanoid head pivot and additive pose API.
5. Weapon catalog, seeded 15–20 firearm match pool, handling/presentation contracts.
6. Existing procedural aircraft builders, match flyover, vehicle interaction foundations, Bangladesh bus operator names, mobile HUD and graphics settings. Verify source before claiming any specific feature is fully integrated.

### Unfinished Combat VFX — strict order
1. **Phase 4 integration:** connect authoritative resolved-hit events to actual player/enemy/bot rig instances; call setStride before additive setHitReaction each frame; clear reactions on expiry/death/respawn; preserve ADS/weapon grip and animation priority; add event-pipeline tests.
2. **Phase 5 directional death:** resolve fall direction from authoritative incoming vector and target orientation; front/back/left/right and headshot-specific profiles.
3. **Phase 6 advanced death animation:** heavy long-range/sniper hit may clutch chest, descend to knees, then fall; close-range SMG/headshot response is faster; held-weapon drop must be tied to inventory state.
4. **Phase 7 grenade/explosion runtime:** connect detonation to targets, cover/line-of-sight and mass-aware bounded physics; front blast pushes backward, side blast pushes away, direct overlap collapse and tasteful soot/charred presentation; pooled flash/fire/dust/debris/smoke.
5. **Phase 8 footsteps:** surface-aware sand, dry soil, wet mud, grass and rock effects, stride-paced and absent while idle/airborne/swimming; quality LOD and pooling.
6. **Phase 9 weapon VFX:** weapon-specific muzzle flash, bullet trail/tracer, shell ejection and impact; match the actual projectile/hitscan architecture.
7. **Phase 10 integration/optimization:** player/enemy/bot parity, event authority/deduplication, mobile FPS/memory/draw-call budgets, tests, Preview/device verification, final docs and backup.
8. Each phase: inspect → plan → implement → test/typecheck/build → commit → update handoff. Do not skip phases or claim runtime integration prematurely.

### After Phase 10 — owner's audio, menu, aircraft and parachute specification

#### A. Audio boot and menu flow
- Start one continuous main-menu background music/ambience track on game entry as soon as browser audio policy permits. If autoplay is blocked, retain a clear user-gesture start/unmute affordance; never falsely claim it is playing.
- Keep the same background bed seamless from game entry through menu and lobby; do not restart or layer duplicate loops during transitions.
- Add original/licensed UI click, selection, confirm, back and tab sounds, with polished familiar mobile battle-royale feedback.
- Preserve separate Music, SFX and Ambience volume/mute settings and persistence.
- Transition cleanly from menu music to match ambience/music without abrupt overlap.
- Aircraft audio: spatial transport-engine rumble, turbine/wind wash, interior/exterior attenuation and stronger wind after ramp exit; seamless loops and correct fade/cleanup.
- Maintain audio asset manifest, licenses/attribution, compression, mobile memory limits and audio focus. Do not copy copyrighted Free Fire/PUBG audio.

#### B. Main Menu / Lobby flow
- Build a polished mobile battle-royale menu inspired by familiar interaction conventions, not copied protected artwork/branding.
- Flow: launch → menu UI with persistent background sound → tap controls with audible click → match/loading → lobby → aircraft deployment.
- Buttons, selection, loading and back navigation must work, not be decorative.
- Preserve landscape safe areas, readable typography, touch targets and current HUD/control layout.

#### C. Match aircraft, jump and parachute
- Audit existing aircraft flyover and aircraft builder first. Upgrade match transport geometry: believable fuselage, cockpit/nose, wings, tail, engines, landing gear and rear ramp, realistic proportions and mobile LOD.
- Exact side livery text: **TESLA AIR BANGLADESH**, legible on both sides and properly integrated with fuselage materials.
- Rear cargo ramp visibly opens mechanically. Camera begins at a cinematic distant view, approaches smoothly, then frames the open ramp and player jump.
- Jump from rear ramp with stable exit orientation, freefall pose, camera transition, wind and aircraft-relative velocity; no standing-player teleport.
- Show live altitude in feet from actual world altitude/terrain reference with consistent conversion.
- Repeated readable warnings at configured safe deployment altitude; clear mobile parachute-deploy control with available/pressed/deployed states.
- **No automatic parachute deployment if the player does not press deploy.** Continue warnings; if ground is reached without deployment, hard landing and 75% of maximum health as impact damage, subject to authoritative damage rules. Do not silently auto-open.
- Manual deployment: realistic canopy inflation, suspension lines, harness attachment, drag/terminal-speed reduction and steerable descent with gentle forward drift and limited horizontal travel.
- Canopy: Bangladesh flag-inspired green canopy with accurate red disc, clean seams/panels and visible suspension lines; readable in third-person and at distance.
- Landing: feet-first contact, leg compression/recovery, collision-safe movement handoff; prevent ground clipping/sliding.
- Use authoritative deterministic simulation if multiplayer exists; do not fabricate network replication.
- Do not place airport terminal/runway without a confirmed map anchor. Match transport plane is separate from airport passenger aircraft.

### Tomorrow morning verification checklist
1. Read this handoff and DEVELOPMENT_STATUS; inspect current branch HEAD.
2. Check latest CI; fix failures before new feature work.
3. Separate committed code from runtime integration and untested visuals; do not duplicate.
4. Continue Phase 4 integration, then phases 5, 6, 7, 8, 9, 10 in exact order.
5. Only after Phase 10, begin audio/menu/aircraft/parachute sections A–C.
6. Create and verify backups at substantial milestones; update both handoff files and AGENTS.md.
7. Do not claim Preview/mobile testing unless actually performed.

### Persistent global standard
Preserve the GLOBAL ULTRA-DETAIL STANDARD in AGENTS.md. Entire game must remain highly detailed, realistic, functional, visually polished and mobile-optimized. Append this requirement at the bottom of every future development prompt.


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


## 2026-12-29 — Approved helmet and medical balance + five equipment tasks
### Owner decisions now canonical
- Helmet max tier is Level 3. No Level 4 or higher-numbered helmet. Keep the approved game-lobby Level 3 helmet design with its crown camera/sensor module.
- Syringe Injection alone restores +25 HP points.
- Glass Antidote Bottle alone restores +40 EP.
- Super Medi consumes one Syringe + one Antidote Bottle and fully restores HP=100 and EP=100, including EP 1 -> 100.
- Medical items do not revive at HP 0; teammate revive remains separate.
### Changes pushed to feature/combat-integration-2026-12-29
- src/systems/gameplay/medicalItems.ts: updated pure rules to 25 HP / 40 EP / full HP+EP Super Medi.
- src/systems/gameplay/gameplayManager.ts: updated runtime constants and Super Medi to set both vitals to 100.
- tests/gameplay-ep.test.ts: updated syringe and Super Medi assertions and added EP=1 full restoration regression.
- src/engine/render/equipmentProps.ts: clamps helmet tier to 1..3 and adds the approved L3 crown sensor.
- src/engine/render/medicalProps.ts: adds a visible fine needle and hub to the syringe prop.
- Persistent instructions AGENTS.md updated with approved progression, medical balance and the five equipment workstreams.
### Five remaining equipment workstreams (do not mark complete from visuals alone)
1. Deployable Shield: throw/deploy only within 10m, ground collision/anchor, fall on failed anchor, 50 durability, front-arc bullet blocking, impact marks/audio, HUD.
2. Vest L1-L3: pickup/equip inventory, damage reduction, durability and breakage, HUD.
3. Helmet L1-L3: pickup/equip inventory, headshot-only protection, durability and breakage, HUD; max L3 only.
4. Knife: hand socket attachment, draw/use/holster animation, hit/damage/cooldown, equip/inventory.
5. Fictional Bomb: throwable lifecycle, trajectory/fuse, blast/obstruction/damage/knockback, VFX/audio, inventory. Keep the prop fictional and do not add real-world construction detail.
### Verification / resume order
- Latest medical/equipment commits did not return a workflow run from GitHub Actions at the time of this handoff; run typecheck, unit tests, production build and verify before claiming success.
- Next implementation must inspect the actual input, renderer, character rig, combat resolver, damage path and inventory contracts before connecting shield/armor/knife/bomb. Avoid isolated mock systems that are not wired to the real game.
- Then connect one feature end-to-end at a time, add regression tests, verify in Preview, and benchmark on Android.
- Preserve AGENTS.md GLOBAL ULTRA-DETAIL STANDARD and all backup branches; do not merge to main without explicit owner approval.


## 2026-12-29 — Combat / weapon / medical audio specification
- Read `docs/COMBAT_AUDIO_PRODUCTION_SPEC.md` for the canonical audio direction.
- `src/data/audioRegistry.ts`: 86 event keys (all new files still missing/unverified).
- `src/data/combatAudioProfiles.ts`: class-specific audio profiles for 35 firearms, reload styles and 2.0s normal Syringe / 3.0s Super Medi timelines.
- `tests/audio.test.ts`: expanded profile/timeline checks.
- Original audio generation was attempted as 16 separate WAV clips, but connected fal account returned 403 `balance_exhausted` for every request. No jobs accepted and no audio delivered. Do not retry until the user says the account has been funded; then check readiness once and resume the prepared prompts without changing the plan.
- Remaining: integrate shield/bomb events when gameplay is implemented; wire armor/helmet impact results from the future damage resolver; add action-cancel handling; delay medical inventory/vital commit until the 2s/3s use animation completes; generate/import and verify the 35 new WAVs; then audition in Preview and on Android.
- Preserve GLOBAL ULTRA-DETAIL STANDARD in `AGENTS.md`; no fake "complete" status.

- Runtime integration added after the initial audio spec: actual weapon profile fire routing, reload acceptance-gated cue timelines, shell casing ejection/landing, local guard flesh hit and obstruction material impacts, and 2s/3s medical cue scheduling. The audio assets are still not delivered, so playback of these new events remains silent until verified WAVs are added. Shield/bomb gameplay triggers and true animation-timed medical commit/cancellation remain pending.

- Current source status: 86 registry events and 72 planned audio files; 0 generated combat/medical WAVs have been delivered. The 16-clip Fal batch failed with 403 balance_exhausted before job acceptance.


## Owner environment visual correction handoff — 2026-12-29
- Detailed owner-approved correction specification: `docs/ENVIRONMENT_VISUAL_CORRECTION_MASTER_PLAN.md`.
- This is a **prepared coding handoff/specification only**. The visual corrections themselves have not yet been implemented or verified in the running Preview.
- Source audit: current world uses 380m main-island radius, 90m offshore island (~5.6% area), a tiny islet and an existing jetty; broadleaf cap 720, bushes 1,500 and ground vegetation 10,800. Current fruit-tree leaves are radial curved blades and can read flower-like. Ocean shader is not a two-stage mountain waterfall implementation.
- Next coding session must implement in the order listed in the master plan: world/mountain/temple/island bridge; snowmelt two-stage waterfall and river continuity; snow/ice; species-correct vegetation and dead coconut fronds; valley/meadow grass and forest-floor litter; rain/wet materials; birds/wildlife habitat; headphone positional audio.
- Owner's critical layout: large snowy mountain + large temple on waterfall side; smaller green mountain + small temple, flowers and birds on opposite side; waterfall has two clear falls and merges into river; large island is clearly visible and bridge-connected; tree and sparse valley/meadow ground-cover density target roughly doubles.
- Preserve the small distant islet. Do not create duplicate overlapping islands if the current 90m offshore landform is the intended large island; enlarge/reposition it and add the proper bridge.
- Keep all work on `feature/survival-item-systems-2026-12-29`; do not merge to main or combat branches without explicit approval.
- Completion still requires typecheck, tests, build, CI, Google AI Studio Preview inspection and target Android/headphone testing. Do not report visual completion from code/docs alone.


## 2026-12-29 — First 22 environment corrections implementation handoff
- Work is isolated on `feature/environment-first-22-2026-12-29`, based on `feature/survival-item-systems-2026-12-29`. Do not merge.
- Read `docs/ENVIRONMENT_FIRST_22_IMPLEMENTATION_REPORT.md` for exact implemented scope, changed files, CI evidence and limitations.
- Current code includes 520m main-island radius, larger terrain plane, relocated offshore islets, two distinct mountain masses, a broad large-mountain plateau, a smaller green summit bench, lower separating valley, two procedural temples, snow patches, spring rocks, visible cliff backdrop, two distinct waterfall sheets, intermediate/plunge pools and a surface-water runout ribbon.
- Latest GitHub Actions run `52477468636` passed dependency installation, Type-check, all 162 unit tests (0 failures) and Production Build. An earlier run found two stale coordinate assumptions; both were corrected before the successful run.
- Latest corrected Type-check, 162 unit tests and Production Build are verified by run `52477468636`. Do not claim live visual or Android verification.
- A deterministic terrain-carved waterfall creek routed around the mountain flank has since been added, along with tests for creek descent, river joining, two waterfall sheets, pools, temple floor/plinth contact and veranda column/foot alignment. No live Google AI Studio Preview or Android visual/performance validation has occurred. Temple collision/navigation remain outstanding. The stream channel has since been carved into terrain and given a matching water ribbon; its visual continuity still needs Preview inspection.
- Draft review PR: https://github.com/aimantaha101-gif/COXS_LAND_AI_STUDIO/pull/1. It is not merged.
- Preserve the GLOBAL ULTRA-DETAIL STANDARD in `AGENTS.md` for all future work.

## 2026-12-29 — Waterfall source, mountain jungle, shrubs, temple flowers and joystick correction

Active branch: `feature/environment-first-22-2026-12-29`. The changes below are committed on this branch; do not merge to main or unrelated feature branches.

Implemented:
- `src/engine/render/mountainLandmarks.ts`: added a layered irregular boulder overhang across the waterfall spring mouth so the cascade visually originates from beneath the rocks; added a separately named small-temple flower meadow with 156 individually instanced flower stems, leaves, petals and centres across multiple petal colours.
- `src/systems/world/islandWorld.ts`: increased ground vegetation target from 10,800 to 21,600 placements; biased placement probability toward both mountain faces and the connecting valley; doubled shrub target from 1,500 to 3,000; added five collision circles across the waterfall spring mouth.
- `src/engine/render/realisticVegetation.ts`: rebuilt four shrub variants with visible woody stems, layered broad and narrow leaves, secondary foliage and more organic silhouette variation.
- `src/engine/render/islandScene.ts`: expanded shrub instance colour palette with natural olive, yellow-green and muted foliage variations.
- `src/ui/autoRunController.ts` and `src/ui/App.tsx`: RUN now toggles sprint speed only; it no longer creates automatic forward movement. Direction remains joystick/keyboard-driven, and releasing the joystick sends zero movement.
- Added regression coverage in `tests/auto-run.test.ts`, `tests/player.test.ts` and `tests/world.test.ts` for manual sprint semantics, player yaw following joystick direction, increased vegetation counts, spring-mouth blockers and the flower meadow.

Verification status:
- Code changes are committed and pushed to this branch through GitHub file commits.
- The latest commits still require a fresh GitHub Actions result. Do not claim typecheck, unit tests or production build passed until the corresponding run is inspected.
- No live Google AI Studio Preview or physical Android visual/multitouch test has been performed yet. In particular, visually inspect the boulder/water emergence, enemy collision/pathing at the spring, shrub realism, temple flowers, mountain density and joystick turning on device.
- If the exact 21,600 vegetation target or 3,000 shrub target is not met by the world generator under tests, adjust deterministic candidate budgets rather than weakening the assertions.
- The visual boulder barrier and world obstacle circles are implemented; confirm enemy-specific pathing/collision in the running game before claiming the enemy exclusion requirement fully verified.

### Follow-up correction pass — waterfall source, vegetation and manual sprint
- Added a 15-boulder irregular spring overhang at the upper waterfall source; water sheets are positioned behind the lip so the source reads as emerging beneath rocks.
- Added five spring-mouth obstacle circles and a solid AABB collision proxy `waterfall-spring-boulder-barrier` to `getActiveCollisionBoxes()`. This prevents traversal through the source opening for systems that consume the shared world collision boxes. Enemy-specific runtime pathing still needs in-game confirmation.
- Ground vegetation target increased from 10,800 to 21,600 placements, with a stronger deterministic acceptance bias toward both mountain faces and the connecting valley. Shrub population target increased from 1,500 to 3,000.
- Four shrub variants now use woody branch structures, mixed broad/narrow leaf geometry and additional natural foliage colours.
- Added a 156-flower instanced meadow around the smaller green-mountain temple.
- RUN now toggles sprint speed only; it does not move the player by itself. Joystick/keyboard direction controls movement, and releasing the joystick sends zero movement. Regression tests cover sprint semantics and player yaw response.
- Latest known code/doc commit at the time of this note: `7d5a5ee54896d9ada99d99103e1f36c5c6ff6944`.
- GitHub Actions run/status lookups for that latest commit returned no workflow runs or status checks. Typecheck, unit tests and production build are therefore unverified for this follow-up pass. No Preview or Android device verification has been performed.


## 2026-12-29 — Whole-island grass coverage pass

Implemented on `feature/environment-first-22-2026-12-29`:
- Added deterministic `grassCoverageAt(x,z)` 8m macro patch mask with 43% threshold. A 120m-grid style deterministic unit test samples the island footprint and expects 40–46%; local deterministic calculation of the exact test grid yields approximately 42.52%.
- Increased ground vegetation target from 21,600 to 48,000 placements and candidate budget to 600,000; removed the very sparse low-forest rejection and raised the minimum mountain coverage acceptance to 42%, while retaining stronger density in mountain interiors.
- Terrain albedo for ordinary grassland, hills and forest floor changed from green-painted tones to natural coast soil, mineral soil and dark humus. Green should now come from actual vegetation geometry.
- Grass wind amplitude/speed tuned for more visible natural sway. Added GPU player-proximity bending to the grass shader; roots stay pinned while nearby upper blades bend away from the player's position. This is a visual proximity response, not a persistent flattened trail.
- Added tests for macro mask coverage and minimum generated vegetation population.

Important verification boundary:
- The 42.52% deterministic result validates the macro patch mask only, not the actual rendered blade footprint. The 40–45% visible coverage goal is NOT yet visually verified.
- Typecheck, unit tests, shader compilation and production build remain unverified because no GitHub Actions run/status is available for the latest commit.
- Preview and Android checks are required for actual grass density, exposed soil between blades, player foot displacement, wind response, and FPS/RAM at LOW/MEDIUM/HIGH/ULTRA. Do not mark this feature complete until those checks pass.


## Shrub realism correction — 2026-12-29
- Updated `src/engine/render/realisticVegetation.ts` with four distinct natural shrub forms: rounded broadleaf, low-spreading coastal, compact palm/pandanus-like strap-leaf and irregular jungle understory.
- Replaced the previous narrow flat-blade leaf substitutes with pointed, cupped individual leaf geometry, subtle central midrib shading and visible woody branching.
- Updated `src/engine/render/islandScene.ts` to use a restrained natural green/olive instance tint palette for all shrub instances.
- Added `tests/shrub-geometry.test.ts` to check finite geometry, foliage color attributes, plausible bounds and distinct variant signatures.
- Full requirements and the Gemini follow-up instruction are in `docs/SHRUB_REALISM_MASTER_SPEC.md`.
- Existing biome placement filters, 3,000-instance ceiling and per-instance scale variation are preserved.
- **Verification boundary:** code and regression tests have been committed; do not call visual realism verified until Preview close/medium/gameplay-distance inspection is completed. Check CI on the latest commit.

## 2026-12-29 — Road-aware micro grass implementation
- Added `IslandWorld.isGrassExcludedAt(x, z)` and routed grass placement through it.
- Grass exclusion now covers existing road/bridge/water/building masks, paved-road polyline widths plus a clean shoulder margin, and precomputed corridors from enterable building doors to the nearest paved road (when within 55m).
- Improved individual grass blade geometry with a more segmented curved profile and edge curl. Roadside tuft geometry now has 18 irregularly spaced blades; jungle clump geometry has 16 staggered blades.
- Added regression tests for main road, bridge, a building door-to-road corridor, nearby eligible ground, and micro-tuft geometry detail.
- Permanent specification: `docs/REALISTIC_GRASS_AND_ROAD_INTEGRATION_MASTER.md`.
- Pending verification: run typecheck/tests/build/manifest verification; inspect actual road edges, building paths, close/prone camera grass and wind in Preview; profile 3–5 GB Android devices. Macro mask ratio is not a measurement of visible rendered blade coverage.
- Continue from the latest branch HEAD; do not reset or overwrite newer commits. Save, commit and push all follow-up changes to the approved feature branch; never push to main without permission.


## Grass ecosystem implementation — 2026-12-29

Working branch: `feature/environment-first-22-2026-12-29`. Continue from the current branch HEAD; do not switch to the stale branch mentioned in the older handoff section.

Implemented and pushed in this phase:
- New `src/systems/world/grassEcology.ts`: deterministic eight-habitat ecology field (dense tropical, sparse open, tall/flowering, coastal mountain, rocky mountain, jungle floor, riverbank/wetland, sandy coast), using multi-scale patch noise and slope/elevation/forest/river/coast inputs.
- `islandWorld.ts`: integrated ecology-based probability, weighted habitat species selection, variable heights, sparse flower/seed-head flags, low coastal growth and rare rock crack pockets; preserved existing road/bridge/building/door access exclusions and added waterfall-stream exclusion.
- `realisticVegetation.ts`: subtle blade ribbing/edge waviness and shared flower/seed-head geometry.
- `islandScene.ts`: separate InstancedMesh accent rendering, included in existing quality-profile scaling.
- `tests/world.test.ts`: deterministic profile, habitat, sparse accent, exclusion and accent-geometry regression tests.
- Master spec: `docs/GRASS_ECOSYSTEM_ULTRA_DETAIL_MASTER.md`; persistent rules appended to `AGENTS.md`.

Next actions:
1. Check latest GitHub Actions run and fix any typecheck/test/build errors.
2. Run manifest verification if CI does not include it.
3. Inspect actual close, mid-range, aerial and mountain-cliff views; tune density and flower/seed-head scale only from observed results.
4. Benchmark memory and FPS on representative 3–5 GB Android devices; do not claim performance targets without measurements.

Honest boundary: no in-game visual/device inspection or FPS/RAM benchmark has yet been performed for this grass phase.
