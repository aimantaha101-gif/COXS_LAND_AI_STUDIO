# Phase 2 — Bullet Impact & Explosion Impact VFX Foundation

Status: impact profiles and deterministic explosion-target response logic committed; renderer integration and live visuals are pending.

## Bullet impacts
Surface-specific profiles distinguish flesh, cloth, metal, wood, stone, sand, soil, water, vegetation, glass and concrete. Profiles describe effect family, particle budget, lifetime, decals and brief light flash.

## Explosion response direction
The target is pushed radially away from the blast:
- Blast in front => target moves backward.
- Blast on left => target moves right.
- Blast on right => target moves left.
- Blast behind => target moves forward.
- Direct overlap has no unique radial vector; use the opposite of target-forward as a deterministic fallback.

Distance tiers are authored game tuning, not real-world blast physics:
- Direct: within 0.75 game metres; direct-collapse, forced prone, charred presentation.
- Critical: within 22% of blast radius; violent knockback, soot-marked presentation.
- Strong: within 55% of blast radius; knockdown, dust-covered presentation.
- Outer: remaining in-radius targets; stagger.
- Outside radius is rejected.

impulseScale is abstract. Future physics integration must map it to mass-aware velocity/impulse and clamp launch speed.

## Charred appearance
bodyPresentation is presentation-only. It does not apply damage, kill a target, or create graphic injury. Health/lethal state must come from the authoritative damage system. Renderer guidance: soot/ash overlays, darkened cloth/armor, singe marks and low-intensity ember residue; avoid graphic gore. Survivors should receive temporary soot marks that fade. Direct lethal blast may retain charred appearance.

## Mobile performance
Use pooled particles, per-effect/global budgets, distance and quality LOD, short-lived flashes, capped decals and low-cost layered smoke cards.

## Not yet done
No live scene renderer, grenade detonation event integration, collision/cover occlusion, health/damage, physics/ragdoll, animation, scorch material overlay, audio, camera shake or Preview/device testing.
