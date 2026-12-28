# COX'S LAND — Master Map Expansion Blueprint (Owner-approved direction)

## Naming and presentation rules
- Do not display the direct city name "Cox's Bazar City" anywhere on the playable map or district labels.
- Keep the game title COX'S LAND. The two signature beach districts are **Kolatoli** and **Sugandha** only.
- Do not add a separate bus terminal. Intercity buses may appear naturally on paved roads and roadside pull-offs.

## Approved macro layout
- Main playable mainland plus two offshore islands: one large island with a target land-area ratio of about 5–7% of the mainland, and one very small islet.
- Preserve the airport and railway-station concepts as distinct transport POIs.
- Two visually distinct mountain regions: **Sitakundo** (distant, snow-dusted high massif) and **Khagrachari** (separate green rugged range).
- A military camp is placed near the Sitakundo mountain/waterfall region, offset from the waterfall itself.
- The waterfall source must be visibly formed by rock shelves and boulders; no unsupported water stream appearing from a bare cliff.
- The aircraft wreck belongs on a broad scenic beach just beyond a mountain descent, partly embedded in sand, with the mountain flank visible beside it. It is a photo landmark, not a city-centre prop.
- A small market district belongs among the roads/buildings; avoid a huge terminal-like bus depot.
- Add believable birds and wildlife silhouettes with animation and distance/quality controls.

## Scenic aircraft-wreck acceptance criteria
- Place a large, walkable beach clearing at the foot of the mountain approach.
- The wreck must sit half-buried in sand, with broken fuselage, damaged wing/tail, weathering and surrounding scattered debris.
- Keep a safe photo approach path and clear camera sightlines; no floating or buried-to-invisibility geometry.
- Beach, mountain, ocean and sky must form one coherent vista.

## Birds and wildlife
- Add multiple bird silhouettes at varied heights and distances, using flock-like paths and smooth wing motion.
- Avoid stationary bird sprites. Birds should bank/turn naturally, vary speed and altitude, and remain visible at normal mobile camera distances.
- Keep bird counts scalable by quality profile; do not spawn expensive individual shadow maps for every bird.

## World interaction requirements
- Enterable buildings require real interior floors, stairs/roof access, windows and a context-sensitive vault action; visual shells alone do not count.
- Train station requires a train with enterable carriages and loot placement; bus assets require detailed interiors and collision.
- All roads must connect smoothly and use paved surfaces with road markings, shoulders and junction geometry.
- The beach/ocean needs smooth liquid waves, natural foam, sunset reflection, atmospheric sky and soft physically plausible shadows.
- Indoor props, market stalls, vegetation, ambient audio and loot must be distributed intentionally, not randomly blocking traversal.

## Engineering and release gates
- Preserve deterministic seeded generation and testable coordinate definitions.
- Add world collision/navigation for every new traversable landmark.
- Stream world chunks and use instancing/LOD for mobile.
- A feature is complete only after typecheck, tests, production build, visual inspection and target-device profiling.
- This blueprint records the approved target; it does not claim all listed POIs and interactions are already implemented.
