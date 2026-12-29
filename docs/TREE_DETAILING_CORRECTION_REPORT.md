# Tree Detailing Correction Report — 2026-12-29

## Scope
Correct the newest tree models that appeared as smooth, rice-grain-like or blob-like silhouettes. Preserve the approved detailed coconut palm, Jhau/Casuarina and fruit-tree work.

## Implemented
- Added `src/engine/render/treeDetailModels.ts`.
- Banyan: detailed trunk, buttress roots, selected aerial roots, nine primary limbs, twigs and clustered elliptic leaves with vertex-color variation.
- Bamboo: nine culms per clump, curved/leaning stalks, visible node rings, upper branchlets and narrow leaf sprays.
- Replaced the old Banyan smooth multi-lobe canopy and Bamboo generic canopy puffs in `src/engine/render/islandScene.ts`.
- Added `getTreePopulationBreakdown()` so the world can report the exact generated population across six tree groups without double-counting the legacy combined `trees` array.
- Added automated geometry and population tests in `tests/tree-detailing.test.ts`.
- Updated `AGENTS.md`, `docs/DEVELOPMENT_STATUS.md` and `docs/SESSION_HANDOFF.md` to preserve the GLOBAL ULTRA-DETAIL STANDARD and tree-specific quality requirements.

## Population accounting
For seed `coxs-land`, the deterministic population observed in CI is **1,063 tree placements/clumps**: 95 coconut palms, 87 Jhau/Casuarina, 733 broadleaf trees, 20 Banyan trees, 84 Bamboo clumps and 44 Keya/Pandanus. The broadleaf five-species cycle distributes them as 147 Mango, 147 Jackfruit, 147 Rain Tree, 146 Koroi and 146 Arjun. The 84 bamboo clumps contain 9 designed culms each (756 culms at full population). The total counts bamboo clumps as one tree-group placement each, not as 756 separate tree objects. The legacy `trees` array is excluded because it overlaps the named groups.

## Validation
- Type-check passed on the first CI run before the mobile-density tuning commit.
- Final CI passed on commit `76d54e4aff082ed856dba39d21b949fa4a232c63`: dependency installation, type-check, all 165 unit tests and production build succeeded. The test output confirmed the exact population counts listed above.
- Preview close/medium/far visual inspection: not performed.
- Android FPS/memory/thermal checks: not performed.
- Therefore the source implementation is complete for this focused pass, but visual quality and device performance remain unverified.

## Git safety
- Branch: `feature/tree-detailing-correction-2026-12-29`
- Base: `feature/environment-first-22-2026-12-29`
- Draft PR: https://github.com/aimantaha101-gif/COXS_LAND_AI_STUDIO/pull/2
- Not merged; Main untouched.
