# COX'S LAND — Master Map Expansion Blueprint (Owner-approved direction)

## Naming and presentation rules
- Do not display the direct city name "Cox's Bazar City" anywhere on the playable map or district labels.
- Keep the game title COX'S LAND. The two signature beach districts are **Kolatoli** and **Sugandha** only.
- Do not add a separate bus terminal. Intercity buses may appear naturally on paved roads and roadside pull-offs.

## Approved macro layout
- Main playable island is approximately **1,000m coast-to-coast** (500m nominal radius), with terrain, roads, POIs, coastline and playable bounds treated as one coherent world.
- A separate Saint Martin-inspired island sits approximately **500m beyond the main island's eastern coast**. It is a distinct destination with its own beach, vegetation, huts, shoreline and boat landing.
- A dedicated scenic road bridge spans the sea crossing; speedboats and fishing boats remain visible around and beneath the bridge. Keep open water channels clear for future boat navigation.
- Preserve the small secondary rocky islet as a separate natural landmark; it is not a substitute for the Saint Martin island.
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


## December 29 world-layout implementation note

- The world-layout feature branch defines a 1,000m nominal main-island diameter and relocates the Saint Martin-inspired island to the eastern offshore crossing.
- The connector bridge is a separate structure from the existing short river bridge. Its long deck, repeated piers, edge rails, low-profile warm lights and surrounding boat props are authored independently.
- Terrain and ocean render surfaces are expanded to cover the full crossing and both islands while keeping the terrain vertex grid fixed for mobile budget control.
- The bridge boats in this first pass are visual anchored props, not yet player-drivable or animated boats. Boat driving, mooring interaction, wake simulation and collision/navigation remain separate gameplay tasks.
- The location list (Dolphin Mor, Kolatoli, Sugandha, school, airport, hospital, railway station, Army Camp, Sitakundo, the second mountain and boat harbour) remains a set of separately authored POIs. Each requires its own reference-based layout and acceptance tests; a name or anchor alone does not mean the location is complete.
