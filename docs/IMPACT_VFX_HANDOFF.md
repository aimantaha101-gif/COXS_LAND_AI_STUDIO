# COX'S LAND — Combat VFX Handoff (Phase 3)

Updated: 2026-12-29

## Branches and checkpoint
- Active branch: feature/blood-vfx-foundation
- Pre-phase-3 backup: backup/pre-blood-vfx-2026-12-29
- Base commit: 48b1b7fe2a77ce712566051b95f30de0b6271842
- Prior phase-2 branch remains: feature/impact-vfx-foundation

## Phase 3 files
- src/systems/combat/bloodVfxProfiles.ts — body-zone visual profiles and restrained damage tiers.
- src/systems/combat/bloodWoundScheduler.ts — deterministic hit dedupe, moving-target wound anchors, drip scheduling and bounded cleanup.
- src/systems/combat/bloodGroundMarks.ts — material-aware mark eligibility, bounded storage and fade lifecycle.
- tests/blood-vfx.test.ts — regression tests.
- docs/BLOOD_VFX_PHASE_3.md — visual art direction, integration findings and budgets.
- AGENTS.md — global combat VFX quality and safety requirements appended.

## Verification and inherited fixes
- CI run 52400692778 for commit 6bcf89be57d4cb8a27a55ebb055808a1eaffb917 passed Type-check, Unit Tests and Production Build.
- Fixed inherited TypeScript erasable-syntax errors in combatEventFactory.ts (constructor parameter properties) discovered by CI.
- Fixed inherited negative-zero direction output in explosionImpactResolver.ts so direct-overlap vector assertions are deterministic.
- The passing CI verifies code checks only; it does not verify in-game VFX or mobile rendering.

## Honest status
This is a code foundation and scheduling layer, not yet visible in the live renderer. No blood particles, body decals, wound meshes, hit event producer, ground decal renderer, audio or mobile visual test has been integrated. Do not say blood effects are live in gameplay.

## Next exact steps
1. Verify CI/typecheck/tests/build for latest phase-3 commit.
2. Add resolved hit event emission from the real damage path; do not invent hit points.
3. Add rig/GLB bone-local wound anchors and per-zone material/decal support.
4. Implement pooled Three.js burst/drip particles and surface-aligned ground decals in renderer.
5. Connect target position updates, death/respawn cleanup, cover/surface rules and quality scaling.
6. Run Preview and representative mobile tests; record FPS, draw calls, memory and visual review.
7. Then continue to Phase 4 body-part hit reaction animations.

## Global Ultra-Detail Standard
Preserve and update the repository GLOBAL ULTRA-DETAIL STANDARD in AGENTS.md for the entire game in every future coding session. Maintain extremely detailed, realistic, functional production-minded quality with mobile performance optimization; do not remove or weaken this standard.
