# COX'S LAND — Combat Integration Phase 5

Updated: 2026-12-29

## Working branch

`feature/combat-integration-2026-12-29`

Created from the latest `feature/body-hit-reaction` branch head, preserving its newer project work, the 35-firearm pool, aircraft/vehicle/world updates, combat event contracts, impact/blood foundations and articulated humanoid rigs. The separate `feature/combat-architecture-foundation` was inspected and its useful hitscan/ADS changes were ported selectively. Neither source branch nor either backup was modified by this integration work.

Do not resume the earlier experimental `feature/combat-integration-mainline-2026-12-29` branch: it was created from stale `main` and is not the current integration line.

## Implemented in this phase

1. Added `src/systems/combat/combatResolver.ts`:
   - 3D ray/sphere hit resolution across all 17 defined anatomical zones: head, neck, chest, abdomen, pelvis, both upper/lower arms, both hands, both thighs, both calves and both feet.
   - Local hit-zone offsets rotate with target yaw.
   - Nearest-target selection, finite-input guards and weapon-range limits.
   - Existing weapon range-falloff plus distinct game-balance body-zone damage multipliers.
   - Solid world AABB segment obstruction checks.
2. Updated the live local Army Camp guard hit path in `src/app.ts`:
   - Uses camera yaw and pitch rather than the old broad forward cone.
   - Resolves nearest living guard and exact body zone.
   - Combines terrain/world line-of-sight with solid-structure AABB obstruction.
   - Applies damage and emits validated `combat:hit-resolved`, `combat:vfx-impact` and lethal `combat:death-started` events.
   - Preserves the existing vehicle-glass damage path.
3. Connected incoming Army Camp guard hits on the local player to actual health damage and emits validated hit/death events with observed health before/after.
4. Completed Phase 4 runtime hit-reaction integration:
   - App consumes successfully applied positive-damage hit events.
   - Local player rig and Army Camp guard rigs receive body-part-specific hit-reaction profiles.
   - Reaction envelope advances with frame time and expires; dead guards clear the reaction.
   - Locomotion pose is applied before additive reaction pose.
5. Connected weapon handling profiles to:
   - Temporary weapon-specific ADS FOV via Scope control.
   - Per-shot vertical/horizontal camera recoil and exponential recovery.
   - Weapon switching while ADS refreshes the active weapon profile.
   - Saved base camera zoom is no longer overwritten by pressing Scope.
6. Added `tests/combat-resolver.test.ts` for nearest anatomical hits, range/direction rejection, left/right arm zones, AABB obstruction and body-zone damage falloff.
7. Added `.github/workflows/combat-integration-ci.yml` to run Node 22 dependency install, typecheck, unit tests and production build.

## Verification status

- Source changes and tests are committed to the working branch.
- GitHub workflow lookup and commit-status lookup returned no runs/checks for the new workflow commits. Therefore typecheck, unit tests and production build are **not verified**.
- No Google AI Studio Preview or physical Android test was performed.
- The hit event consumer currently drives player and Army Camp guard hit reactions. Other enemy/bot/animal rigs are not yet connected.
- Death events are emitted but no directional death animation/ragdoll or inventory weapon-drop consumer is implemented yet.
- Impact and blood profiles/schedulers exist, but their live particle/decal renderer integration is still pending.
- Weapon-specific ADS/recoil are connected, but continuous automatic/burst fire-mode handling, actual optic meshes/reticles and authored weapon animations are pending.

## Next work

1. Connect material-aware bullet impact VFX to real collision surfaces (terrain, structures, vehicles, water, vegetation) using pooled/instanced particles and quality budgets.
2. Connect restrained blood wound scheduler, gravity-driven droplets and permitted surface-aware ground marks to validated positive-damage events; keep visual-only.
3. Implement directional death animation and cleanup; death must override flinch and clear wounds safely.
4. Connect all relevant player/bot/animal target registries and collision zones, with team/friendly-fire rules.
5. Implement grenade lifecycle and authoritative blast damage/cover/LOS/knockback plus explosion VFX.
6. Complete weapon loot spawn, pickup, swap, drop and ammunition collection, connected to the 15–20 deterministic per-match firearm pool.
7. Complete semi/burst/automatic hold-to-fire and reload/equip state integration.
8. Add weapon-specific muzzle flash, tracer, casing ejection, optic/reticle and authored clips.
9. Obtain and integrate the 37 listed audio files, retaining the 9 missing sounds as missing until supplied.
10. Run CI successfully, then test Preview and a physical Android device.

Keep the existing 35-firearm pool; do not regress to the stale main-branch 24-entry catalog. Do not merge to main without owner approval.
