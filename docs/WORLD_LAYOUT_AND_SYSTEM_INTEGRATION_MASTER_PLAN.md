# COX'S LAND — World Layout & Gameplay Systems Integration Master Plan

Status: implementation baseline and coordinate audit, 2026-12-29
Branch: `feature/survival-item-systems-2026-12-29`

This document is a source-controlled implementation contract. It separates **existing code-backed placements** from **approved direction that still needs world geometry**. Never draw a planned landmark on the live map as if it exists.

## 1. Coordinate convention

- All gameplay world positions use metres in X/Z; Y is elevation.
- X negative = west/left on the world plan; X positive = east/right.
- Z negative = north/inland; Z positive = south/coast/offshore.
- Map projection must use one shared world-to-map transform and one automatically calculated viewport covering every implemented landmass and structure.
- The 3D world remains authoritative. UI map artwork must never define or move gameplay geometry.

## 2. Current code-backed macro layout

| Feature | Current anchor / dimensions | Status |
|---|---:|---|
| Main mainland | nominal radius 500 m | Implemented procedural terrain |
| Central river | curved channel, Z -175 to 385 m | Implemented terrain carve and water query |
| Central River Bridge | centre X 0, Z 88; deck span 36 m; width 7.5 m; deck Y 3.15 m | Implemented |
| Army Camp | X 56, Z -120; 58 m plateau radius; 72 x 68 m compound | Implemented |
| Dolphin Mor | centre X -112, Z 135; inner radius 6.4 m; outer radius 14.5 m | Implemented |
| Kolatoli / Sugandha / Laboni | west/south-west coastal strip, approx X -210 to -100, Z 54 to 186 | Implemented as partial districts |
| Offshore road bridge | centre X 0, Z 545; 110 m long; 12 m wide; deck Y 5.2 m | Implemented bridge deck and rails |
| Large offshore island | centre X 0, Z 728; radius 150 m | Implemented procedural landform |
| Small offshore islet | centre X -650, Z 400; radius 25 m | Implemented procedural landform |
| Saint-Martin-inspired huts / jetty | clustered around large offshore island anchor | Implemented structures |
| Airport / runway / terminal | no confirmed anchor or runway definition in current world structures | Not implemented; do not invent a live POI |
| Railway station / track | no confirmed world structure anchor in inspected definitions | Planned concept; not live map geometry |
| Sitakundo / Khagrachari ranges | target concept documented, but no confirmed complete coordinate/geometry contract in current map data | Planned / verify before map claims |

## 3. District and building layout already present in code

### Dolphin Mor hub
- Roundabout centre: (-112, 135), ring between 6.4 m and 14.5 m.
- Sea Pearl Inn: (-136, 112), 18 x 12 m, four floors.
- Dolphin Cafe: (-92, 114), 12 x 10 m, two floors.
- Tourist Police Box: (-93, 126), 4.8 x 4.8 m.
- Keep the roundabout central island clear; no building, parked bus or loot pile may block its ring or exits.
- Future additions should form a compact mixed-use junction, not a giant terminal or dense wall of buildings.

### Kolatoli district
- Kolatoli Grand: (-152, 156), 20 x 13 m, five floors.
- Bay Bistro: (-128, 162), 13 x 9.5 m, two floors.
- Keep the main coastal street frontage continuous, with sidewalks, visible shop/hotel entrances, streetlights and a pedestrian route toward the beach.

### Sugandha district
- Sugandha Breeze: (-182, 108), 17 x 11.5 m, four floors.
- Sugandha Market: (-158, 112), 11 x 9 m, one floor.
- The market should remain a small roadside/local market cluster. Do not add a separate bus terminal.

### Laboni district
- Laboni Shore Suites: (-196, 64), 18 x 12 m, three floors.
- Laboni Tea House: (-164, 58), 11 x 8.5 m, one floor.
- Keep the beach furniture and shoreline access unobstructed.

### Army Camp
- Centre: (56, -120); 72 x 68 m fenced compound with a 10 m south gate.
- Existing facilities include barracks, command building, armory, food/supply depot, medical room, fuel depot, generator and watchtowers.
- Preserve internal circulation, guard patrol areas, gate apron, vehicle bay and the road connection to the central bridge.
- Medical facility must be clearly distinguishable from armory/fuel hazards.

### Large offshore island
- Centre: (0, 728), radius 150 m.
- Existing three hut placements are offset around the centre; a wooden jetty projects from the northwest shore.
- Road bridge must visually and physically meet both mainland and island shore approaches. Do not leave a floating deck, a road ending in water, or a sudden height discontinuity.
- The island should retain a natural sandy rim and tropical interior; do not cover the whole island with buildings.

### Small offshore islet
- Centre: (-650, 400), radius 25 m.
- It is a separate tiny rocky/green landform. It is not the large island and must remain separately visible at full-map scale.

## 4. Road hierarchy and required connectivity

Roads are not independent decorative strokes. Each road must share its centreline, width, surface, collision/navigation and map representation.

1. **Primary coastal / town route:** connect the Kolatoli approach, Dolphin Mor roundabout, Sugandha and Laboni frontage. Maintain clear junction geometry and avoid building footprints.
2. **Dolphin Mor roundabout:** all incoming/outgoing roads must meet the ring tangentially or through clean junction transitions. No abrupt dead-end road segments.
3. **Central bridge approach:** the coastal/town road must connect to the west approach of the Central River Bridge. The bridge deck must connect to both approach roads without a visible gap or step.
4. **East-side inland route:** continue from the east end of the Central River Bridge toward the Army Camp access road. Preserve the currently defined eastern bridge road and south-gate access.
5. **Army Camp access:** maintain a continuous, drivable road ending at the controlled south gate apron. Do not route the road through the camp walls or building footprints.
6. **Offshore main road:** the mainland approach must join the Offshore Road Bridge at its west landing; the east landing must join the large offshore island's road/path network. The bridge must not terminate in open sea.
7. Road surfaces need asphalt variation, shoulders, drainage, lane/edge markings where appropriate, junction paint, sidewalks in town, and sensible streetlights. Rain wetness/puddles must follow the shared weather state.
8. All road definitions must be the single source for renderer geometry, collision, map drawing and navigation. Do not keep a second hand-authored map-only road layout.

## 5. Map UI contract

- Minimap and expanded map use the same canonical data and projection.
- Draw actual implemented landforms, coastlines, river channel, bridges, road centre-lines/widths, building footprints, town districts, camp boundary, large island and small islet.
- Player marker uses live world X/Z; add facing direction only when the actual player yaw is available.
- Automatically derive map bounds from all implemented world extents, including the negative-X small islet and the large offshore island/bridge at positive Z.
- Do not clip the islet, bridge approaches, coastlines or structures.
- POIs are generated from world structure definitions, not copied into a second hand-maintained list.
- Distinguish implemented POIs from planned concepts. Never label an airport, railway station, mountain structure or landmark as live until its world anchor and geometry exist.
- Keep the minimap compact and readable on mobile. Expanded map should support readable district/POI labels and touch-friendly zoom/pan without covering or breaking game controls.
- Avoid expensive per-frame terrain sampling. Build/cache map geometry once per world seed; update only player marker and other genuinely dynamic markers.

## 6. Combat, bullets and medical feedback integration

These systems must remain connected to authoritative gameplay events. Visual-only effects must not apply damage or change inventory/health.

### Gunfire and bullets
- Weapon firing uses the existing weapon catalog, handling profiles and ballistics. Keep fire rate, recoil, spread, range and ammunition authoritative.
- A shot should produce a muzzle flash at the weapon muzzle, a short-lived tracer only where appropriate, and a casing ejection only for weapons that eject casings.
- Muzzle flash must follow weapon orientation and be brief; no persistent glowing sphere.
- Tracer must follow the resolved shot direction and stop at the actual hit/occluder point. Do not draw a tracer through walls.
- Hit feedback must use the resolved body zone/material and hit event; distinguish flesh, wood, concrete, metal, glass and ground impacts.
- Impacts should be short-lived, bounded and pooled; avoid unlimited particle creation, oversized decals or permanent marks.
- Suppress duplicate VFX when the same combat event is retried or delivered more than once.

### Medical items
- Syringe, medkit, super-medi and antidote effects must only play after the corresponding gameplay action succeeds.
- Health/EP/infection/poison changes remain in gameplay systems; renderer/audio only show feedback from the successful action.
- Use distinct but restrained cues: injection hand/arm action, brief medical UI confirmation, subtle healing particles or pulse, and correct item sound.
- No healing animation, glow, sound or UI success message when the item is unavailable, blocked or has no effect.
- Do not conflate medkit, syringe, super-medi and antidote semantics.

### Combat VFX acceptance
- Check muzzle flash, tracer direction, casing, body impacts, world impacts, blood VFX, explosion VFX and medical feedback.
- Ensure effects do not obscure aiming, cause large mobile frame drops, or spawn unbounded objects.
- Add deterministic unit tests for event-to-effect selection and bounded pool behaviour where missing.
- Code-level tests do not prove visual quality; report visual/device checks separately.

## 7. Safe implementation sequence

Phase A — spatial data and map foundation:
- Audit and consolidate world anchors, road polylines, building footprints, bridges and island extents.
- Fix map bounds and projection.
- Replace schematic hand-drawn map geometry with data derived from the world source.
- Keep the minimap and full map on one renderer/data model.
- Add tests for all extents, bridge links, building/POI projection and player marker.

Phase B — road and district correctness:
- Repair road continuity and landing connections using existing world coordinates.
- Validate roads against building/camp exclusion rectangles and bridge deck footprints.
- Add road junction/marking and collision tests.
- Do not move existing approved landmarks without documenting why and checking gameplay dependencies.

Phase C — combat and medical feedback:
- Audit existing weapon, projectile/hitscan, impact, blood, explosion and medical action flows.
- Fix missing or incorrect event-to-VFX/audio connections; do not rewrite already-working systems.
- Add regression tests and bounded-pool/performance safeguards.

Phase D — new landmarks:
- Only after the owner supplies/approves anchors and geometry, add airport/runway/terminal, railway station/track and any missing mountain landmarks.
- Each landmark must add terrain/geometry, collision, navigation, map POI, loot/interactions, lighting/audio and tests as applicable.

## 8. Required engineering and save discipline

- Read and preserve `AGENTS.md` GLOBAL ULTRA-DETAIL STANDARD.
- Keep seeded world generation deterministic.
- Avoid duplicating world data between rendering, collision, navigation and UI.
- Run `npm run typecheck`, `npm test`, `npm run build` and `npm run verify` when an executable environment is available.
- Do not claim a check passed if it was not run.
- Do not claim visual or Android-device verification without actual rendered/device evidence.
- After each completed implementation phase: commit and push to the current working branch, verify the remote branch head, and report exact commit SHA, changed files, checks and remaining blockers.
- Never force-push, reset history, delete branches or overwrite unrelated work.
