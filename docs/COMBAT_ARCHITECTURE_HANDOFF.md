# COX'S LAND — Combat Architecture Handoff

Updated: 2026-12-29

## Branches and backup
- Working branch: `feature/combat-architecture-foundation`
- Pre-work backup branch: `backup/pre-combat-architecture-2026-12-29`
- Base branch: `feature/detailed-humanoid-hands-feet`
- Latest known work commit: `2ff8fdff9e636cefe64f114222941d6cb1ee6631`
- The backup branch was created before any Combat Architecture files were written.

## Phase 1 code foundation added
- `src/core/combatContracts.ts`: versioned serializable combat hit/death/explosion/surface-impact contracts.
- `src/core/contracts.ts`: typed event channels for hit-resolved, death-started, explosion and VFX-impact.
- `src/systems/combat/combatEventFactory.ts`: hit event validation, runtime enum validation, vector normalization, hit-side and distance-band classification, bounded event deduplication.
- `tests/combat-architecture.test.ts`: deterministic tests for direction classification, distance bands, payload validation, and deduplication.
- `docs/COMBAT_ARCHITECTURE_PHASE_1.md`: architecture contract and implementation boundaries.

## Honest status
This is **architecture and data-validation groundwork only**. It is not yet connected to GameplayManager.damagePlayer, actual projectile/hitbox resolution, Player/Bot health, renderer VFX, character animation, weapon dropping, explosions, or network transport. No Preview/device verification has been performed. GitHub Actions workflow lookup for the latest code commit returned no run; typecheck, tests and build are therefore not confirmed.

## Resume order
1. Verify the current branch HEAD and inspect the committed combat files before editing.
2. Run typecheck, unit tests, production build and manifest verification in the actual project environment; fix all failures before integrating.
3. Extend the authoritative damage path to create and emit validated hit events while preserving existing health semantics.
4. Add explicit hit-zone resolution and authoritative source/target transform data.
5. Connect hit events to player and bot reaction-state selection.
6. Add death transition and directional impulse contracts, then implement animation/ragdoll integration.
7. Only after the event pipeline is stable, start the separate VFX renderer/pooling work.

## Persistent quality rule
Read `AGENTS.md` before every development task. Preserve the GLOBAL ULTRA-DETAIL STANDARD across the whole game, including combat, VFX, animation, networking and mobile performance. Never report unrun checks or unverified visuals as passed.
