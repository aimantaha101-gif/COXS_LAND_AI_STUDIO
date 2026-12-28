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
