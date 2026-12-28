# Combat Architecture — Phase 1 Foundation

Status: **code foundation only; not connected to live damage, rendering, VFX, animation, or networking yet.**

## Goals
Create a shared, engine-agnostic and serializable vocabulary for combat outcomes so later phases can implement hit reactions, directional falls, blood/impact VFX, explosions, weapon drops and multiplayer replication without inventing incompatible event shapes.

## Files
- `src/core/combatContracts.ts`: versioned hit/death/explosion/surface-impact payloads and controlled enums.
- `src/systems/combat/combatEventFactory.ts`: validation, direction normalization, hit-side classification, range-band classification, bounded duplicate-event suppression.
- `tests/combat-architecture.test.ts`: deterministic unit coverage.
- `src/core/contracts.ts`: adds typed combat event names to the central event map.

## Coordinate contract
- `incomingDirection` is the normalized world-space direction in which the projectile/attack travels, from source toward target.
- `targetForward` is the normalized world-space forward direction of the target.
- `hitSide` is classified from the source direction (the inverse of incoming direction) relative to targetForward.
- The future fall system must use the resolved impulse/physics result, not assume every hit always produces an identical fall. The incoming direction is a directional hint, not a complete ragdoll solution.

## Data integrity
- Events carry schemaVersion, eventId, sequence, matchId, timestamp and authority.
- Damage and health values are observations supplied by the authoritative damage resolver. The factory does not calculate weapon damage, hitboxes, ballistics, or health.
- Lethal events require authoritative zero remaining health.
- Vectors and numeric fields are validated; direction vectors are normalized.
- Deduplication is bounded by both time retention and maximum entry count. It is a local delivery guard, not a replacement for server-side idempotency.

## Deliberately not implemented in Phase 1
- No damage resolver integration or new damage behavior.
- No projectile simulation, raycast/hitbox implementation, armor or penetration rules.
- No blood particles, decals, explosion particles, sound, camera shake or physical impulse.
- No death state, ragdoll, animation clips, weapon drop or revive/respawn behavior.
- No multiplayer transport or server authority. Authority is represented in the contract only.
- No Google AI Studio Preview or physical-device verification.

## Next phases
1. Connect actual damage resolution to validated combat events without changing existing health semantics.
2. Add body hit-zone resolution and weapon/range-aware reaction selection.
3. Add directional death and animation state transitions.
4. Add renderer-side VFX consumers with pooling, LOD, lifetime budgets and deterministic cleanup.
