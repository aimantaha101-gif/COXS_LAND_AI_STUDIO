# COX'S LAND — Map Expansion Blueprint

## Verified current world
- The current world generator uses a 380 m island radius (EXPANDED_ISLAND_RADIUS) and a 540 m ocean swim boundary.
- The current offshore islet is centred at world coordinate (340, 270) with a 56 m radius.
- The world already includes a central river, walkable bridge, beach, terrain, vegetation, road network, Army Camp and a Dolphin Mor landmark.
- The new MapOverlay is a schematic minimap/full-map overlay only. It is not a finished geographic map or the requested expansion.

## Owner's requested target
- Existing map = 100%.
- Add another 150% of the current map, for a target described as 250% total.
- Keep another 30–40% expansion capacity for additional large and small points of interest.
- Add a separate, sizeable island some distance from the main playable city/island, described as about 40%.
- Design the complete map before terrain implementation: macro layout, coastlines, road hierarchy, districts, rivers, bridges, landmarks, elevation, traversal, safe zones, loot/encounter areas and offshore routes.

## Scale arithmetic — lock before changing world constants
The phrase “another 150%” is interpreted as adding 1.5× the current footprint, so the first target is 2.5× current area if “size” means playable surface area. If the user means linear width/length, 2.5× linear scale creates 6.25× area. Do not silently choose between these.

The additional 30–40% reserve and the separate island's 40% also need a shared reference (current map, 250% target, or total planned land area). Keep these as design variables until the owner confirms the basis.

## Required design deliverables before terrain coding
1. Dimensioned top-down master map with coordinate grid and scale legend.
2. District plan with unique names, gameplay purpose, density and elevation.
3. Road/bridge/boat route graph and travel-time estimates.
4. Shoreline and water-depth plan, including safe swimming/boat corridors.
5. Biome and vegetation distribution plan.
6. Landmark/POI schedule with loot tiers, AI density and spawn restrictions.
7. Streaming/chunk plan with mobile memory and draw-call budgets.
8. Minimap/full-map legend and player/team marker rules.
9. Collision/navigation plan so terrain, buildings, roads and water agree.
10. Before/after acceptance checklist and deterministic world-generation tests.

## Implementation constraints
- Preserve existing named landmarks and Cox's Bazar/Dolphin Mor coastal identity unless the owner explicitly changes them.
- Do not merely scale the old terrain mesh. Rebuild terrain sampling, chunk bounds, prop placement, collision, water, road graph, spawn points, camera bounds, minimap projection and tests as one coordinated world update.
- Use level-of-detail, instancing and chunk streaming. Avoid loading the entire expanded world at full detail on a 3 GB Android device.
- Do not claim the new island or 250% expansion exists until generated and visually tested.
