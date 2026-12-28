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
