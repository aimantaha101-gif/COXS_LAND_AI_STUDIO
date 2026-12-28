# COX'S LAND — Master Realism Implementation Status

## Mandatory display requirement
- Presented render target: at least 1920 pixels on the long edge (1080p-class output).
- Higher-density devices may render above this target, subject to the device profile.
- This does not guarantee native 1080p shading on every phone. GPU capability, frame time and thermals require real-device validation.
- Minimum-HD pixel ratio can increase GPU load substantially on low-end devices; do not claim stable performance without device tests.

## Implemented in this batch
- `src/engine/render/displayResolution.ts`: minimum 1920-pixel long-edge render sizing policy.
- Renderer resize uses that policy.
- `src/engine/render/detailDensity.ts`: seeded micro-detail scatter, overlap rejection, density presets and 12,000-point safety cap. Instancing-ready utility, not yet connected to all biomes.

## Still requiring dedicated implementation/assets
- Connect scatter to streamed terrain chunks and InstancedMesh batches for sand, soil, rock, road, forest and beach.
- PBR micro-normal/roughness maps, footprints, debris, decals and weathering assets.
- Full interior navigation, stairs, roof access, window vault and loot placement.
- Production rigged character, animation graph, hand/weapon IK and foot IK.
- Complete weapon models, attachments, recoil, ballistics, penetration and inventory.
- Authoritative multiplayer server, matchmaking, server-side hit validation and anti-cheat.
- Vehicle driving, seats, suspension, damage and enter/exit.
- Full BR loop: drop/parachute, loot, safe zone, knock/revive, spectate and match results.
- Authentic licensed WAV library; procedural ambience remains placeholder audio.
- Spatial audio emitters with occlusion/reverb for all POIs.
- NPC life simulation, wildlife habitat/behavior and destructible props.
- Automated device matrix, long-session memory, battery/thermal and Android APK validation.

## Completion rule
A feature is not complete merely because a type, catalog entry, mesh or placeholder exists. It requires integration, automated tests where practical, and in-game verification on target devices.
