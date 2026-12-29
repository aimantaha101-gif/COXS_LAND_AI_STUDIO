# COX'S LAND — Combat Architecture Phase 2

Updated: 2026-12-29

## Implemented in source

- Added `src/systems/combat/combatResolver.ts` with a 3D ray/sphere hitscan resolver across anatomically separated head, neck, chest, abdomen, pelvis, thigh and calf zones.
- Hitscan chooses the nearest intersected body zone, respects weapon range and reports world-space hit point and distance.
- Added abstract game-balance hit-zone multipliers and applies the existing weapon range-falloff calculation.
- Integrated the resolver into the live local Army Camp guard fire path in `src/app.ts`; it now uses camera yaw and pitch, weapon range, nearest-target selection and the world's line-of-sight query instead of the previous broad forward cone.
- Resolved guard hits emit validated `combat:hit-resolved` and `combat:vfx-impact` events. Lethal guard hits also emit `combat:death-started`.
- Army guard hits against the local player now emit validated hit events, and lethal damage emits a death-started event.
- Added `tests/combat-resolver.test.ts` for nearest-target selection, range/direction rejection and distinct hit-zone damage behavior.

## Verification boundary

- Code was pushed to `feature/combat-architecture-foundation`.
- GitHub Actions workflow lookup for the latest commit returned no workflow runs. Typecheck, unit tests and production build are therefore **not verified** in this session.
- No Google AI Studio Preview or physical Android device test has been performed.
- Combat events currently have no renderer consumer: impact VFX, hit reaction animation, directional death animation/ragdoll and weapon-drop execution are not yet implemented.
- This remains local-only combat; no authoritative multiplayer/server replication exists.
- Hitscan target collision currently covers the existing Army Camp guard runtime only. Player-vs-player and animal hit targets are not yet integrated.
- Final 3D weapon models, PBR texture assets, weapon-specific animations, audio recordings, loot spawn/pickup/drop and attachment systems remain pending.

## Next ordered work

1. Establish a reliable CI run and fix any typecheck/test/build failures.
2. Add hit-event consumers for character hit reactions, damage feedback and pooled surface-aware VFX.
3. Implement death state, directional fall/knockback and real weapon-drop behavior.
4. Add target registries for player/bot/animal entities with explicit collision shapes and team/friendly-fire rules.
5. Connect weapon loot spawning, pickup, swap, drop and ammo collection to the seeded 35-firearm match pool.
6. Implement weapon-specific ADS, recoil recovery, firing modes and handling transitions.
7. Integrate licensed/original weapon meshes, PBR materials, animation clips, VFX and recorded sound assets.
8. Run tests/CI, then Preview and mobile-device checks separately.

Preserve the GLOBAL ULTRA-DETAIL STANDARD in `AGENTS.md` across all future development. Do not claim visual, device or CI verification without evidence.
