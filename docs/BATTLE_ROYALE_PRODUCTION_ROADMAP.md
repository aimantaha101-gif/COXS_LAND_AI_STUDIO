# COX'S LAND — Realistic Battle Royale Production Roadmap

## Current baseline (verified in source)
- The current project is a local 3D island/team survival vertical slice built with React, TypeScript, Three.js and Capacitor.
- TeamWar currently creates a local 5-team / 10-slot simulation with bot/team logic.
- There is a match clock, victory evaluation, weapon catalog, Army Camp raid, survival tools, island world, player movement and mobile controls.
- This is not yet a PUBG/Free Fire-scale online Battle Royale. There is no authoritative online match server, 50–100 player simulation, matchmaking or full battle-royale loop.

## Battle Royale gameplay systems still required
1. Matchmaking/lobby: region, party, squad size, ready state, player cap and reconnect.
2. Drop phase: pre-match island, transport path, jump/drop controls, parachute deployment and landing.
3. Loot distribution: deterministic spawn tables, rarity tiers, ammo, armor, healing, attachments and supply crates.
4. Safe zone: staged circle shrink, damage outside zone, warning timer, next-zone preview and server-authoritative zone state.
5. Combat: hit validation, projectile/raycast rules, armor/helmet, recoil, spread, bullet travel/drop where appropriate, reload/swap/ADS and melee.
6. Squad: team markers, teammate health/downed state, revive, carry, ping wheel, team voice and squad elimination.
7. Match outcomes: individual/team placement, kill/assist stats, spectating, kill feed and post-match summary.
8. Vehicles: enter/exit, seat assignment, server movement, fuel/damage, collision and sound.
9. Anti-cheat: authoritative movement/combat, rate limits, impossible-action rejection and server logs.
10. Persistence: account progression, cosmetics, match history and safe server-side saves.

## Realism asset pipeline
- Character: high-quality original/licensed GLB, PBR textures, weighted skeleton, facial/gear detail, LODs and mobile texture budgets.
- Animation: idle/walk/run/sprint, crouch/prone/crawl, jump/fall/land, swim/climb, ADS, fire/recoil, reload, weapon swap, melee, hit, downed, revive and death.
- Weapons: first/third-person models, correct grip points, reload magazines/bolts, muzzle flash, shell ejection, recoil, tracer and impact effects.
- Environment: physically based terrain/materials, coherent district architecture, vegetation LODs, dynamic water, sky/weather and believable scale.
- Audio: verified local assets, 3D positional attenuation, surface footsteps, occlusion, weapon distance layers, vehicle loops, ambience and voice chat.
- UI: responsive HUD, minimap/full map, compass, health/armor, ammo, squad, kill feed, network status and customizable touch layout.

## Performance gates
- Profile the actual target Android device before choosing the final visual budget.
- Use instancing, chunk streaming, texture atlases, LODs, baked/static lighting where possible and pooled effects.
- Keep low/medium/high presets honest; do not label a preset “ultra” unless the device sustains the target.
- Test frame-time percentiles, thermal throttling, memory, draw calls, shader compilation and touch latency over a sustained match.

## Release gates
Do not call the game production-ready until server load tests, exploit tests, physical-device visual review, sustained performance, audio/voice privacy checks, save/reconnect tests and end-to-end match tests pass.
