# COX'S LAND — Phase 4: Body-Part Hit Reaction

## Implemented foundation
- `src/systems/combat/hitReactionProfiles.ts`: deterministic body-zone profiles, range/weapon response scaling, left/right directional variation, smooth attack/recovery envelope.
- `tests/hit-reaction.test.ts`: body-zone differentiation, sniper-vs-close-SMG intensity, zero-damage suppression and envelope tests.
- `src/engine/render/humanoidMesh.ts`: rig-level additive reaction pose API for torso/head/arms/legs, layered after stride and cleared after recovery.

## Behavior design
- Head/neck: short head snap; headshots are not forced into a long chest-clutch.
- Chest: upper-body recoil with both arms moving toward the torso.
- Abdomen: forward fold and protective arm movement.
- Arms/hands: side-aware flinch.
- Legs/feet: side-aware knee buckle.
- Pelvis: brief center-of-mass stagger.
- Long-range/sniper and high-impact hits can be more pronounced; close-range SMG response is quicker and less drawn out.
- All reactions are cosmetic presentation only. Health/damage/death remain owned by authoritative gameplay.

## Current limitations
- The procedural rig is still a proxy. This adds a usable pose API but no authored motion-capture/GLB animation clips.
- The live hit event producer and renderer event subscription are not yet connected. No claim that players/bots visibly react in live Preview.
- Phase 5 directional death resolution and animation selection remain separate next work.

## Quality and safety
- No graphic gore. Do not invent hit locations; use resolved authoritative hit events only.
- Blend with locomotion, ADS, weapon grip and future ragdoll/death state. Do not overwrite a higher-priority death animation.
- Pool/reuse animation state and preserve mobile frame budgets.
