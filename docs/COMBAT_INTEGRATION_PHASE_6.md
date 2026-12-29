# COX'S LAND — Combat Integration Phase 6

Updated: 2026-12-29

## Implemented

- Added `src/engine/render/combatParticles.ts`: one shared `THREE.InstancedMesh` pool capped at 240 particles for mobile-friendly impact and blood presentation.
- Material-aware solid-structure raycast now identifies the nearest registered wall/gate/building/vehicle/bridge/prop AABB, surface normal and a conservative material family. A shot stopped by a registered structure emits a surface impact event; a guard behind that obstruction is not damaged.
- Surface impact events are consumed by the renderer and use existing surface profiles for metal, wood, stone, sand, soil, water, vegetation, glass, concrete, cloth and unknown families.
- Positive-damage hit events start the existing `BloodWoundScheduler`; initial restrained blood particles are spawned, target-local wound offsets follow the target, and scheduled gravity-driven drips are emitted.
- Blood droplets that contact terrain can create marks through `BloodGroundMarkLedger`. Ground marks are instanced and bounded to 96; water and vegetation surfaces are rejected by the existing ledger policy.
- Death events now have a procedural directional fall consumer on the humanoid rig. Player death locks movement input and applies the death pose; Army Camp guards remain visible while their fall pose plays, then are hidden. Death overrides hit flinch.
- Player and guard hit reactions continue to use Phase 4 profiles and are cleared when death takes priority.

## Boundaries / not complete

- Particle effects are a lightweight procedural presentation pass, not final authored VFX, decals or physically simulated blood.
- Structure surface mapping is conservative and tag-based; terrain ray impact (for shots stopped by hills/terrain), detailed per-mesh material IDs, glass-specific shard physics and water splash interaction still need deeper collision integration.
- Blood ground marks currently use terrain surface classification only; building floors/interior material-specific decals are not yet connected.
- Directional death is procedural pose animation, not a full ragdoll or authored clip. Weapon-drop event intent exists, but inventory drop/spawn/pickup is not implemented.
- Player death presentation is connected, but revive/respawn and post-death input/game-state lockout are not complete.
- CI workflow and tests are committed, but GitHub Actions lookup still returns no workflow runs/status checks. Typecheck, unit tests and production build remain unverified. No Preview or Android device verification.

## Next

1. Implement death-state authority, player down/respawn, guard death cleanup and actual weapon drop when inventory exists.
2. Integrate all target types (players, bots, animals) into the shared hit-target registry and team/friendly-fire rules.
3. Add grenade lifecycle, blast occlusion, authoritative damage, mass-aware clamped knockback and pooled explosion VFX.
4. Add terrain raycast impact points and surface material resolution, plus vehicle window/body and destructible prop impacts.
5. Complete weapon loot spawn, pickup/swap/drop/ammo and continuous semi/burst/auto fire modes.
6. Add final weapon meshes, optic/reticle, reload/equip/fire animations and shell/tracer VFX.
7. Obtain and integrate supplied audio files; verify all audio registry mappings.
8. Obtain a real CI run, then Preview and Android validation.
