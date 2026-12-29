# Coastal Beaches, Marine Life & Shore Creatures

## Beach habitat types
- **Rocky white beach:** pale sand, exposed dark/wet rocks, crevices and tide pools. Primary red-crab habitat.
- **Open white-sand beach:** broad clean pale sand; lower crab density, turtle-friendly quiet coves.
- **Jungle-fringe beach:** forest meets sand; crab clusters around rocks, turtle access to quiet shoreline, fish-rich nearshore water.
- **Urban waterfront:** player-built/city shoreline; strongly suppress wild crab/snail/turtle spawns.

## Red crabs
Use saturated scarlet red (#F20D16), not rusty orange. Their shell and legs must contrast clearly against pale sand (#F4EBDD), readable at a distance. Spawn in irregular clusters of 8–24 near rocks, tide pools and the wet/dry boundary. Side-scuttle, hide in rock crevices, scatter from approaching players and retreat from waves.

## Marine fish
Create schools in shallow coast, reef and deep-sea zones. Each school uses coordinated turning, predator scatter, depth selection and reef shelter. Fish remain below the water surface and use natural tropical colours rather than emissive/glowing colours.

## Sea turtles
Use shallow coast and reef swim routes; paddle, surface to breathe, and visit quiet sandy coves for rare nesting events. Hatchlings move toward the sea. Keep nesting away from busy urban waterfronts and unsuitable steep terrain.

## Shore snails
Small shell-bearing creatures cluster on damp rocks, tide pools and shaded crevices. Slow creep, rock-cling and shell-retract behavior. Do not scatter them across dry open sand.

## Integration and performance requirements
These profiles are data contracts, not proof of visible in-game creatures. The runtime spawner must classify beach habitat and water zone, sample deterministic spawn points, respect terrain/water collision, and pass placements to actual 3D renderers and behavior controllers. Use shared geometry/materials, clustered updates, distance-based activation and LOD for 3–5 GB Android devices. Add visual/runtime tests after renderer integration.
