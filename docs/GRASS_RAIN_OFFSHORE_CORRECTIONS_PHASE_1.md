# Grass, Rain and Offshore Island Corrections — Phase 1

**Date:** 2026-12-29  
**Branch:** `feature/grass-rain-offshore-corrections-2026-12-29`  
**Base:** `feature/tree-detailing-correction-2026-12-29`  
**Scope:** Owner checklist items 50–67. This report separates code changes from visual/device verification.

## Implemented in this branch

- **50–51 — Grass geometry variation:** the reusable grass tuft builder now creates 21 individually curved/tapered blades with varied height, width, bend, twist and radial placement. Existing deterministic per-placement scale and color variation remains in use.
- **52 — Small temple flowers:** added 18 small meadow flowers around the small green-side temple. Stems, petals and centers use shared instanced geometry; flower size is kept low relative to the temple.
- **58–60 — Wet material response:** reduced rain-driven wet-ground and wet-rock gloss. Wet soil now stays matte-to-satin, puddle roughness is less mirror-like, and rain wetness no longer makes all rocks uniformly smooth.
- **56–57 — Rain impact foundation:** added player-local transient impact rings with deliberately irregular contours and short-lived splash droplets. Existing terrain wetness shader retains localized puddle masks and low-ground response, now with subtle animated micro-ripple modulation.
- **61–67 — Offshore island and bridge foundation:** increased the large offshore island radius from 90m to 138m. Against the 520m main-island radius, its circular footprint ratio is about 7.05%. The separate 22m distant islet remains. Added an oriented bridge deck with transverse boards, rails and support piers, plus a world-space traversability predicate and blended shore approaches. `heightAt` and `isWater` recognize the deck/approaches so the player ground/navigation query can cross it.

## Tests added/updated

- Check offshore island footprint ratio is approximately 7%.
- Check bridge centerline and both approaches are traversable and do not report ocean water.
- Check water beside the bridge remains water.
- Check small temple flower cluster is present and uses instanced plant geometry.

## Still pending / not yet verified

- **53–55:** rain-impact appearance must be inspected in Google AI Studio Preview. The new rings are irregular and transient in code, but no rendered visual review has confirmed the result. Rain streak tuning also still needs close/mid/far review.
- **57:** the current terrain shader provides a procedural low-ground puddle mask and subtle animated surface ripple modulation, not physically deep puddle volumes. Visual inspection is still required to confirm that puddles read naturally and are not too glossy.
- **64–66:** bridge mesh, deck-to-shore alignment, support placement, collision and player navigation must be checked in Preview. The world height/water queries now include the deck and approach ramps, but a physical Android traversal test has not been run.
- **50–52:** blade and flower readability/scale need close, medium and aerial Preview checks. Automated tests do not prove visual quality.
- No Android FPS, memory, thermal, or draw-call measurements have been collected.
- Type-check, unit tests, production build and CI for this branch must be checked after the latest commit; do not infer success from the earlier tree branch.

## Persistent quality requirement

Preserve the full GLOBAL ULTRA-DETAIL STANDARD in `AGENTS.md`. Keep all vegetation, rain and bridge detail deterministic and mobile-budgeted; do not claim visual completion without Preview and Android evidence.