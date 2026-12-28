# COX'S LAND — Impact VFX Phase 2 Handoff

Updated: 2026-12-29

Latest commit: 65ce1009c825d65a96805209c1fabc26946e0bc4

## Branches
- Working branch: feature/impact-vfx-foundation
- Pre-phase-2 backup: backup/pre-impact-vfx-2026-12-29
- Base: feature/combat-architecture-foundation

## Phase 2 foundations
- src/core/combatContracts.ts: impact surface, bullet profile, explosion target result, severity, reaction and appearance contracts.
- src/systems/combat/impactVfxProfiles.ts: material-specific bullet impact profiles and bounded particle layer profiles.
- src/systems/combat/explosionImpactResolver.ts: radial knockback direction, severity/reaction, abstract impulse scale and soot/charred presentation request.
- tests/impact-vfx.test.ts: surface profile, particle budget, front/side/direct blast direction, charred presentation and validation tests.
- docs/IMPACT_VFX_PHASE_2.md: art direction, blast rules, budgets and limitations.

## User blast rules
- Blast in front pushes player backward.
- Blast to either side pushes player away from blast to the opposite side.
- Direct body overlap requests full collapse/prone and charred appearance.
- Direct overlap uses reverse target-forward because radial direction is undefined at zero distance.

## Honest status
GitHub Actions lookup for latest commit returned no runs/statuses; typecheck, tests and build are not verified. Profiles and deterministic calculations only. Not connected to live grenade detonation, scene particles, body material overlays, damage, cover/occlusion, physics/ragdoll, animation, audio or runtime. No Preview/device test or CI success is claimed until verified.

## Next
1. Run typecheck, unit tests and production build.
2. Integrate profile consumers into islandScene renderer using pools and quality LOD.
3. Connect grenade detonation and per-target resolver after authoritative damage.
4. Add cover/occlusion and collision-aware impulse clamps.
5. Add character soot overlay lifecycle, then visual Preview/mobile tests.
