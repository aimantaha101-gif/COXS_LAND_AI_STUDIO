# COX'S LAND — Waterfall, Army Camp, Vegetation and Joystick Deep Rework

**Owner-approved requirements update — 2026-12-29**  
**Target branch:** `feature/world-layout-poi-foundation-2026-12-29`  
**Status:** Detailed implementation brief; not proof that the corrections are implemented.

## Engineering direction

The owner rejects short, superficial code changes that only create simple shapes. Work in fewer, larger, deeply inspected batches. Read the architecture and all dependent files first; design the complete system; implement and integrate it; add regression tests; run typecheck, tests and production build; visually inspect the running scene when possible. Do not call a feature complete because a mesh or code symbol exists.

Do not substitute primitive-only proxies, generic blobs, simple ribbons or flat green carpets for production-quality assets. Primitive geometry may be a construction base only when the final result has correct silhouette, layered detail, materials, lighting, animation, collision and environmental integration.

## 1. Rebuild waterfall and river as one continuous system

The current waterfall is not visually acceptable. Rework the complete structure and water route rather than adding an isolated blue strip or particles.

### Physical layout and continuity
1. Reposition/rework the waterfall so it is visibly anchored to the mountain's real rock shelves and terrain.
2. Water visibly emerges from a believable upper spring/source channel between rocks; never from empty air or a floating emitter.
3. Preserve two separately readable stages: upper fall, intermediate receiving pool/rock terrace, lower fall and lower plunge pool.
4. The lower pool must overflow through a visible channel and merge continuously into the river. The waterfall, pools, river and downstream flow must be one connected route.
5. The river continues toward the existing river/estuary network without gaps, disconnected planes, underground sections or water that disappears into terrain.
6. Eliminate water sinking into ground, clipping through rocks, floating sheets, z-fighting, exposed gaps and water intersecting the mountain incorrectly.
7. Add localized irregular foam, turbulence, bubbles, spray, droplets, ripples and eddies at actual impacts and constrictions—not decorative polka dots.
8. Flow direction, surface normals, foam, collision/height sampling and waterfall audio zones must agree with the same world-space path.

### Geometry, materials and motion
- Sculpt source shelves, stepped rock lips, recessed channels, intermediate basin, plunge pool and downstream banks.
- Use multiple water layers only where physically justified: translucent falling sheets, textured flow surface, broken edges, foam and bounded spray.
- Falling water needs non-uniform thickness, broken edges, vertical streaks, highlights, transparency/refraction cues and gravity-driven animation.
- Pools need depth variation, shallow underwater rock visibility, ripples and directional outflow.
- River wraps around boulders; flow speed and foam increase at narrow sections and impacts.
- Wet rocks have darker, roughness-adjusted localized surfaces; avoid a uniform plastic coating.
- Use deterministic variation, shared geometry/materials, bounded particles and mobile-conscious draw calls.

### Acceptance checks
- Inspect far, medium and close camera views; both drops must remain distinguishable from a distance.
- Verify continuous water from source to river; no water may vanish into terrain.
- Add tests for source/pool/river connection, water height vs terrain, channel continuity and important sample points.
- Capture actual in-game screenshots/video before claiming visual success.

## 2. Move Army Camp farther from waterfall/river

Move the Army Camp farther away so it no longer crowds or competes with the waterfall and river scenic corridor.

Before choosing final coordinates, audit POI anchors, camp transforms, plateau, roads, collision boxes, terrain height, forest density, waterfall view corridor, spawn routes and nearby landmarks. Move the anchor and every dependent building, prop, collision, road, interaction, audio and minimap marker together. Preserve a level walkable compound, military access road, perimeter, guard posts and vehicle access. Keep safe separation from riverbanks, waterfall basin, bridge and steep slopes. Do not block the waterfall view or introduce terrain/collision overlaps. Update POI, footprint and road-clearance tests.

Final coordinates must come from a complete map-layout audit, not a guessed isolated coordinate.

## 3. Rebuild vegetation visual quality

The owner reports that many trees/plants still look too simple/cartoon-like and lack detail. Increasing counts alone is not a fix. Inspect supplied screenshots and actual scene output when available; compare older and newer tree builders; identify better existing silhouettes and preserve/upgrade them instead of replacing everything with generic models.

### Tree anatomy
- Species-specific trunk taper, bark detail, root flare, exposed roots, branch hierarchy and branch-thickness falloff.
- Natural asymmetry and irregular crown silhouettes; no repeated spheres/cones, flower-like radial dots or lollipop shapes.
- Individually readable leaves at close range: varied length/width, curvature, folds, orientation, edge shape, overlap, natural color variation and visible midrib/veins where appropriate.
- Branches visibly support foliage; no floating leaf clusters disconnected from trunks.
- Distinguish coconut palm, Jhau/Casuarina, mango, jackfruit, banyan, bamboo, keya and other biome species by silhouette and leaf morphology.
- Correct fruit size and attachment for fruit-bearing species.

### Forest composition
- Increase density in the mountain valley and both slopes while preserving clearings, playable paths and waterfall sightline.
- Use canopy, mid-storey saplings, shrubs, ferns, vines, reeds, grasses and ground litter.
- Grass has individually visible blades and clumps with varied height, lean and density—not a flat carpet.
- Bushes have distinct silhouettes and fine leaves, not generic ellipsoid blobs.
- Ground layer includes leaf litter, roots, small rocks, moss and soil patches.
- Use biome-specific distributions at beach, Jhau belt, mountain, riverbank, village, roadside and temple meadow.
- Keep the immediate temple compound readable; the surrounding meadow may have flowers, grass, birds and monkeys as already requested.
- Wind affects branch and leaf tiers with different amplitudes/phases, not rigid whole-tree wobble.

### Performance and validation
- Use instancing, shared geometry/materials, LOD, culling, chunking and bounded wind updates.
- High-end profiles retain close-up leaf detail; low-memory phones use simplified LODs without losing the correct silhouette.
- Inspect close, medium and distant views. Add tests for finite geometry bounds, species differentiation and placement rules. Automated geometry tests do not replace visual inspection.

## 4. Joystick / auto-run and Settings

Required manual-takeover rule:
- When auto-run is active, any deliberate joystick movement immediately cancels auto-run and gives movement control to the joystick.
- Releasing the joystick must not restart auto-run.
- Auto-run starts again only after an explicit run/auto-run action.
- Joystick movement must not leave the character in forced running mode.

The current `src/ui/autoRunController.ts` already has a manual joystick takeover path. Do not rewrite it blindly. Audit its call path in `src/app.ts`, input sampling, mobile joystick dead-zone, run button and Settings persistence. Verify that UI and runtime use the controller consistently.

Add a real Settings section for movement controls, with persisted options where supported:
- Auto-run enabled/disabled.
- Joystick takeover on deliberate joystick input (default ON).
- Configurable takeover/dead-zone sensitivity with safe min/max bounds.
- Run activation style only if supported by current input architecture.
- Joystick size/opacity/position only if existing Settings/UI architecture supports it without breaking touch layout.

Settings must persist across restarts, load safe defaults, update the live controller immediately and remain compatible with existing saved settings. Add tests for defaults, migration/validation, persistence, takeover, release behaviour and explicit reactivation. Never add inert toggles.

## 5. Implementation discipline

Before coding: read `AGENTS.md`, this brief, environment master plan, map blueprint, relevant source modules and tests; inspect real scene output/screenshots and reference photos; map all dependent systems; write a technical design with files, contracts, risks and acceptance tests.

Implementation must be integrated, preserve settings/save compatibility and public interfaces, document deliberate LOD simplifications, update docs/tests in the same batch, and run typecheck, all unit tests, production build and manifest verification where available. Report exact changed files, commit, checks, limitations and whether in-game visuals were inspected.

Do not merge to main without explicit approval. Do not claim waterfall, Army Camp relocation, vegetation or Settings work complete until their acceptance criteria pass.
