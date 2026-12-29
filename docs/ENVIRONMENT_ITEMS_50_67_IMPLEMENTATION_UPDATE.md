# COX'S LAND — Environment correction 50–67 implementation update

**Branch:** `feature/survival-item-systems-2026-12-29`
**Scope:** owner checklist items 50–67.

## Implemented in this commit

- Added a bounded rain-ground impact system with 72 reusable transient impact slots.
- Each impact uses five tiny spray particles and a seven-segment broken/irregular micro-ripple; no opaque circular splash discs or permanent polka-dot marks.
- Impact spawn is tied to the existing match-weather rain intensity and player position, uses terrain height and surface filtering, and is frame-delta based.
- Added a regression test for the bounded geometry and runtime update path.
- Reduced the small-temple meadow flowers to a more natural plant scale and smaller flower heads.

## Existing work verified in source/tests (not newly created here)

- Grass is already built from individually curved/tapered 3D blades in six distinct ground-plant forms; placement uses the 21,600 ground-cover target and seeded species/height/width variation.
- The small-temple meadow already has three native flower variants and a clear access ring; this commit refines their scale.
- Rain already has 1,000 point droplets and 1,000 perspective streaks, with wind drift and match-weather intensity. The new impact system fills the missing ground-impact layer.
- The small distant islet remains separate at 25 m radius.
- The large offshore island is already 150 m radius, with the existing 110 m paved sea-bridge definition, deck height, shore tie-ins, railings, collision and world surface/height integration. Existing world tests verify the 90 m target sea gap and bridge walkability/collision. The central river bridge remains separate.

## Verification boundary

The source and regression test are committed in this change. CI must confirm typecheck, unit tests, production build and manifest verification. A real preview and Android visual/performance inspection are still required; this document does not claim visual sign-off.
