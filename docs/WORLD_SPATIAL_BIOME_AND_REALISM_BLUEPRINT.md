# COX'S LAND — Spatial Biome, Wildlife, Traffic, Weather & Realism Blueprint

Status: source-controlled spatial design contract; separates implemented world data from proposed placements.
Branch: `feature/survival-item-systems-2026-12-29`
Coordinate system: metres; X negative = west, X positive = east; Z negative = north/inland, Z positive = south/coast/offshore; Y = elevation.

> This document is not permission to draw unimplemented places on the live map. A proposed zone becomes live only after terrain, collision, navigation, gameplay and map data have been implemented and tested.

## 1. Authoritative geography — implemented

| Area | Current coordinates / extent | Current status |
|---|---|---|
| Main island | Nominal radius 500 m; irregular land mask from terrain height function | Procedural terrain implemented; coastline is not a surveyed polygon |
| Bay of Bengal | Terrain below sea level; shallow shelf between roughly 0 and -2.4 m; deeper water below -2.4 m | Ocean shader and water query implemented |
| Central river | Z -178 to 385 m, curved centreline `riverCenterX(z)`; widens into estuary after Z 190 m | River carve, water and river ribbon implemented |
| Central river bridge | (0, 88), deck 36 x 7.5 m, deck Y 3.15 m | Implemented |
| Army Camp | Centre (56, -120), 72 x 68 m compound; 58 m plateau radius; elevation 14 m | Implemented |
| Dolphin Mor | Centre (-112, 135), ring 6.4–14.5 m radius | Implemented |
| Town/coastal strip | Approx X -225 to -70, Z 42 to 176 | Partially implemented |
| Offshore road bridge | Centre (0, 545), 110 x 12 m, deck Y 5.2 m | Deck and landing tie-ins implemented; visual and traversal QA still required |
| Large offshore island | Centre (0, 728), nominal radius 150 m | Procedural island, huts and jetty implemented |
| Small offshore islet | Centre (-650, 400), radius 25 m | Procedural landform implemented |
| Northern / north-eastern massif | Broad envelope centred near (108, -205) | Integrated mountain terrain implemented |
| North-western ridge | Broad envelope centred near (-110, -200) | Integrated mountain terrain implemented |

The terrain function is authoritative for land/water. Do not replace its coastline with a decorative ellipse. The map must sample the same terrain function or consume a cached height/surface raster generated from it.

## 2. Sea, beach, river and underwater zoning

### Main island shoreline
- Land and sea must follow the irregular terrain land mask, not a circular map icon.
- Dry sand: gently sloping ground above the current tide/waterline; show fine grain, footprints, scattered shells/pebbles and natural colour bands.
- Wet intertidal sand: narrow variable-width strip at the actual wave edge; darker, smoother, reflective but not mirror-like.
- Shallow water: nearshore shelf from the waterline down to approximately -2.4 m; translucent turquoise/green-blue with visible seabed where depth permits.
- Reef / transition water: approximately -1.8 to -4.5 m depth, subject to the existing fishing-zone query; add restrained submerged rock/coral silhouettes only where supported.
- Deep sea: below approximately -4.5 m for the deep-sea fishing zone; darker blue, lower seabed visibility and longer wave scale.
- Never place trees, land wildlife, road vehicles, buildings or grass on water. Boats must be aligned to water and float from sampled wave height, not a fixed fake ground plane.

### Central river and estuary
- Freshwater river occupies the existing curved channel from the northern source corridor to the southern estuary.
- Reeds/sedges only on shallow banks; river stones below the waterline should be partly submerged.
- Keep bridge decks and their approach ramps clear of reeds, trees and rocks.
- Estuary mouth should transition from freshwater channel to brackish coastal water without a hard rectangular boundary.
- Add small sand/mud bars only as terrain-supported features; never place arbitrary blue ribbons on top of dry land.

### Offshore islands
- Large island at (0,728): sandy rim, rocky intertidal fringe, tropical interior, three existing hut placements and northwest jetty. Keep a large natural area free of buildings.
- Small islet at (-650,400): rocky-green centre and narrow beach rim; no town, airport or large buildings.
- The sea bridge must meet the mainland and large-island shore at terrain height. Both road and pedestrian access must be continuous.

## 3. District and human activity layout

### Implemented town
- Dolphin Mor (-112,135): roundabout and tourist/police landmark. Keep the central ring and all exits unobstructed.
- Kolatoli: western coastal frontage, including the existing hotel/restaurant footprints; active pedestrian and vehicle frontage.
- Sugandha: existing small market near (-158,112), plus the existing road-side mixed-use cluster. This is the current local market, not a new giant terminal.
- Laboni: southern beach-side hotel/tea-house area; preserve beach access.
- Residential expansion: proposed compact low-rise neighbourhood on the inland/east side of the coastal strip, away from the beach frontage and Army Camp. Exact plot coordinates must be surveyed against terrain and current building exclusion rectangles before implementation.
- High-population activity should concentrate around Dolphin Mor, the existing coastal road, market and hotel frontage. Do not distribute crowds uniformly across forests, beaches, mountain peaks or the Army Camp.

### Army Camp — implemented
- Centre (56,-120); retain current 72 x 68 m footprint and 58 m terrain plateau.
- Preserve controlled south gate, guard posts, barracks, command building, armory, medical room, supply depot, fuel depot, generator and vehicle bay.
- Keep the approach road, gate apron and patrol routes clear.
- Do not spawn civilians, cattle, goats or deer inside the compound or its safety perimeter.

### Airport — planned, not implemented
- Current code has no authoritative airport/runway/terminal anchor. Do not show an airport POI on the live map yet.
- Planning candidate: investigate the east / south-east inland plain, roughly X +220 to +390 and Z -100 to +170. This is a *survey envelope*, not an approved runway location.
- Before fixing the final coordinate, sample terrain height and slope on a grid; select a broad, low-slope site that does not cut through the existing mountain massif, Army Camp, river, town or main bridge.
- Airport package must include runway with markings and threshold lights, taxiway, apron, terminal, control tower, hangar, service road, perimeter fence, navigation lights, ground-service vehicles and collision/navigation.
- Aircraft must rest on landing gear at correct wheel-contact height, cast ground contact shadows and never hover above apron/runway. Take-off/landing animation must use runway alignment, acceleration, rotation and descent/flare; no sudden vertical spawn.
- The existing civilian flyover is ambient traffic only, not evidence that an airport exists.

### Railway — planned, not implemented
- No confirmed railway track/station anchor exists in current world data.
- Reserve a corridor only after the terrain and airport survey. A railway must have continuous track geometry, sleepers, ballast, bridges/tunnels where necessary, station platform and safe crossings.
- Do not draw a station icon or rail line on the live map before its physical world system exists.

## 4. Roads and traffic rules

### Main road hierarchy
1. Primary coastal/town road links Kolatoli, Dolphin Mor, Sugandha and Laboni.
2. Central bridge connects the town approach to inland routes.
3. Inland road branches to the Army Camp south gate.
4. Offshore road bridge connects the mainland to the large offshore island.
5. Smaller access roads serve buildings and settlements; footpaths serve beaches, temples, forest and waterfall.

Every road must share one centreline/width definition for renderer, collision, navigation, vehicle placement and map. No disconnected road-only SVGs.

### Bus rule — owner requirement
- Bangladesh intercity buses may appear only on the primary coastal/main road corridor.
- Static coaches must use marked parallel lay-bys beside the main road; they must not sit sideways across the through-lane, on beaches, in forests, in the Army Camp, on mountain paths or on the offshore islet.
- Moving buses must follow the main-road navigation path and obey road width, turn radius, lane direction and traffic spacing.
- The four current coach definitions are assigned to four paved lay-bys at Z 145, aligned along X. Verify each vehicle collider matches its rotated body footprint.
- No separate bus terminal should be invented unless explicitly approved.

### Other vehicles
- Cars, jeeps and CNG: paved town streets, settlement access and suitable inland roads only.
- Military tank/utility vehicles: Army Camp and approved tactical road network only.
- Boats: river/sea only, with water-height buoyancy.
- Do not spawn ordinary cars or buses in grassland, forest, mountain slopes or water.
- Vehicle spawning must reject building footprints, pedestrian areas, bridge rails, water and other vehicle colliders.

## 5. Vegetation and ground surface distribution

### Current code-backed population targets
- Coconut palms: up to 95.
- Coastal Jhau/Casuarina: up to 68.
- Broadleaf mango/jackfruit/rain tree/koroi/arjun: target 1,440.
- Banyan: target 22.
- Bamboo clumps: target 120.
- Keya/Pandanus: target 44.
- Shrubs: target 2,100.
- Ground vegetation: target 21,600 placements.
- These are global generation targets, not per-square-metre density guarantees. Preserve seeded deterministic generation and exclusion zones.

### Biome placement
- Beach/dune: scattered palms, low keya, dune runners and coastal grass; leave visible sand between clumps.
- Coastal Jhau belt: concentrated in the existing south-west coast strip around X -195 to -55, Z 164 to 208, but never block beach access or roads.
- Town: sparse street trees and planted verge only; keep sidewalks, building fronts and road signs readable.
- Riverbanks: reeds, sedges, moisture-tolerant shrubs and selected broadleaf trees; leave a clear water corridor and bridge sightlines.
- Inland grassland: mixed low grass, taller grass patches and exposed soil; irregular gaps must reveal the underlying soil.
- Mountain forest: dense layered native canopy, bamboo, shrubs, ferns, vines, leaf litter and exposed roots; preserve glades, trails, waterfall view corridors and rock outcrops.
- Rocky summit: sparse alpine/coastal hill plants and exposed stone; do not cover the summit with tropical broadleaf trees.
- Offshore island: tropical palms, low coastal plants and selected broadleaf trees; keep huts and jetty clear.

### Grass realism acceptance
- Never use a single continuous green carpet or a flat green ground decal as the grass solution.
- Ground must show a mixture of dark damp soil, dry earth, leaf litter, small stones, roots, sparse short grass and distinct tall clumps.
- Individual blades must have tapered tips, curved profiles, thickness/fold or crossed orientations, root-to-tip colour variation and irregular height/width.
- Use 3D tuft silhouettes, not repeated flat triangles. Current grass geometry was increased to 22-blade tuft, 18-blade understory clump and 15-blade tall-grass forms; wind amplitude was increased and slowed for more readable, natural movement.
- Use clustered spatial density: dense tufts in irregular patches, scattered individual plants at patch edges, and exposed soil pockets between them. Keep roads, buildings, camp, beaches and paths clean.
- Wind should move upper blades more than roots; use desynchronised phase and low-frequency gusts. Avoid all grass swaying in perfect unison.
- Wetness should darken soil and foliage and slightly increase sheen; it must not turn the whole terrain into glossy plastic.
- Terrain mesh currently uses 384 subdivisions over 2,048 m (about 5.3 m between vertices). Close-up soil detail therefore needs tiling PBR/shader detail or local instanced ground props; vertex colour alone cannot create convincing small soil grains.

## 6. Wildlife and animal habitat zoning

### Existing
- Bird population: 55 birds — 15 parrots, 15 shalik, 10 crows, 10 kites and 5 elai-moyna. Their habitat and flight/perch behaviour is implemented in the wildlife renderer.
- A highland bear den prop exists around (172,-270), but do not report a fully functioning bear AI/animal population unless a living bear actor, animation, navigation and gameplay behaviours are present.

### Proposed mammal zones — not yet implemented
These are habitat planning envelopes; final placements must be sampled against terrain, food, water, slope, roads and player traversal.

| Animal | Proposed habitat envelope | Placement / behaviour rule |
|---|---|---|
| Deer | Northern/north-eastern forest edge, approx X +35 to +230, Z -330 to -125 | Small groups in clearings and forest margins; retreat into forest; avoid dense village, airport, camp and main road |
| Cattle | Open inland grassland, approx X +100 to +300, Z +20 to +210, only where slope is low and grass cover exists | Herds of 3–8; grazing, idle, drinking at safe banks; no spawn on roads, beaches or mountain rock |
| Goats | Western rocky foothills, approx X -300 to -100, Z -260 to -70 | Groups of 2–6; climb only walkable rock/grass slopes; no impossible vertical wall climbing |
| Horses | Open inland meadow and designated stable/roadside paddock, away from dense jungle and busy town | 10–15 per match only after stable, feeding, locomotion, hoof contact, riding and AI budgets are implemented |
| Bears | Existing highland den area near (172,-270) | Solitary, low-density forest animal; habitat den alone is not a living animal implementation |
| Monkeys | Dense north/north-west forest canopy | Small troops; canopy movement only if branch navigation and fall-safe animation are implemented |
| Foxes / jackals | Forest edge and quiet grassland transition | Mostly dusk/night; avoid human-populated centre |
| Hyenas | Remote scrub/rock transition only if this species remains in the approved design | No arbitrary spawn near town; scavenging must use actual corpse/scent gameplay events |

Animal systems must use species-specific body proportions, gait cycles, acceleration, turning, weight shift, spine/neck flex, head tracking, gaze, blinking, ear motion, breathing and tail motion. Hooves/paws must contact terrain; no floating, skating or sliding. Use deterministic habitat spawn zones and population caps, not random island-wide placement.

## 7. Mountain, snow and weather zoning

- Existing snow/ice is restricted to the highest northern ridge. Snow geometry is sampled from terrain and only placed where terrain height reaches the current high-altitude threshold (around 34 m); selected ice seams are also height-gated.
- Do not spread snow over the tropical beach, town, Army Camp, offshore island or lowland forest.
- Future snowfall should occur only in the high-altitude ridge weather cell. Snow particles should fall with wind drift, accumulate on terrain/roof/tree surfaces only above the snowline, and melt into the existing snowmelt/waterfall system.
- Lower mountain foothills receive rain, mist and cloud shadow, not snow.
- Rain should vary by weather cell and elevation; wind direction and intensity must be shared by grass, trees, water, rain streaks and cloud movement.
- Lightning risk must be localized to storm cells. Unsafe exposed locations should be dangerous; indoor/suitable enclosed shelter is the safe response. A tree is not safe lightning shelter.

## 8. Sun, light and shadow rules

- Match-clock `LightingSnapshot.sunDirection` is the single authoritative sun vector.
- Direct light direction and cast shadow direction must be opposite in the physically correct way: the sun-facing side is bright; shadows extend away from the sun.
- Sun position must use the normalized actual vector. Do not clamp its Y component to an arbitrary minimum, because that makes sunrise/sunset shadows too short and points them incorrectly.
- High noon: short contact shadows near the feet/tree bases/vehicle wheels.
- Sunrise and sunset: long shadows extending opposite the low sun direction, with warm colour and softer atmospheric contrast.
- Midday clear sky: stronger direct light with natural ambient fill; cloudy/rain: reduced direct intensity and broad soft cloud shadows; night: no direct sun.
- Tree, grass, building, aircraft, vehicle and character shadows must share the same sun direction.
- Shadow camera/frustum follows the player and uses quality-scaled resolution; keep only important nearby casters on low-end mobile profiles.
- Character feet and vehicle tyres need grounded contact shadows. Avoid detached shadow blobs, acne, flicker and jagged edges.
- Code-level direction correctness is not proof of visual quality; inspect noon, sunrise, sunset, overcast and rain views on actual rendering hardware.

## 9. Map art direction — remove the cartoon look

Current map is still a schematic vector drawing: its main landmass is an ellipse and offshore landforms are circles. That is not an acceptable final realistic map.

Required map approach:
1. Generate a cached top-down raster from the authoritative terrain height/surface query using a stable world seed.
2. Render true sampled coastline and bathymetry: shallow turquoise shelf, deep blue water, wet sand edge and irregular shoreline.
3. Add multi-scale elevation tint and hillshade from terrain gradients; show ridges, valleys, cliffs and mountain summits.
4. Add restrained contour lines, river width/estuary, waterfalls, beaches, forest canopy texture and rocky areas.
5. Overlay exact roads, bridges, buildings, camp boundary and only implemented POIs.
6. Use readable but subtle cartographic labels, consistent symbol hierarchy, scale bar, north indicator and optional legend.
7. Minimap and expanded map must use the same cached map texture and same projection. Only player marker, heading and dynamic objective markers update per frame.
8. Full map may support pinch zoom/pan; minimap remains compact and uncluttered.
9. Avoid cartoon colours, heavy outlines, circular placeholder islands, flat single-colour land, huge POI icons and random decorative symbols.
10. Keep map texture generation off the per-frame render path and cache by world seed/terrain version.

## 10. Deferred building interiors

Building interior room layouts, furniture, staircases, doors, loot, lighting and enterable floor navigation are explicitly deferred until the external world layout, terrain, traffic, wildlife and map foundation is stable. Do not mix interior redesign into this phase.

## 11. Required implementation order

1. Finish ground/grass realism and verify soil is visibly exposed between clumps.
2. Finish sunlight vector, shadow frustum and contact-shadow correctness; inspect multiple sun angles.
3. Correct bus orientation, lay-by geometry and rotated collision bounds; enforce bus-only-main-road rule.
4. Replace schematic map landform ellipses with cached terrain-derived relief/coastline data.
5. Establish approved airport and railway survey coordinates; implement full geometry only after terrain fit checks.
6. Implement habitat zones and species-specific mammal actors; keep proposed animals off the live map until actors exist.
7. Add localized snow/weather cell behaviour and terrain/roof accumulation after the snowline is validated.
8. Validate all of the above on low/mid/high graphics profiles and real Android hardware.

## 12. Save and quality discipline

- Preserve the full GLOBAL ULTRA-DETAIL STANDARD in `AGENTS.md`; never replace it with a narrower feature-only standard.
- Keep world coordinates, road/structure data and terrain query authoritative and shared.
- Add regression tests for each new placement, zone, road, shadow or rendering contract.
- Run type-check, unit tests and production build after changes.
- Commit and push completed work immediately to this branch, verify remote head, and report what is code-implemented versus proposed or visually unverified.
- Never force-push, rewrite history, remove branches or overwrite unrelated work.
