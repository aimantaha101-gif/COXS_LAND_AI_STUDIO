# COX'S LAND — Realism and Production Audit

## Current implementation inspected
- Stack: React 19, TypeScript 6, Three.js 0.180, Vite 7, Capacitor 9.
- The world has a procedural 380 m radius island, ocean, river/estuary, bridge, vegetation, beach rocks, roads, Dolphin Mor and Army Camp.
- Player movement includes walk/run/jump/fall/land/swim, collision and camera-relative mobile input.
- Local player health is now tracked in the HUD; Army Camp guard fire reduces health, and hunger/thirst depletion causes gradual health loss. A complete downed/respawn flow is still required.
- FPS/performance overlay can now be hidden from the new Display settings tab; saved settings migrate safely to the new schema.
- Mobile controls expose joystick, auto-run, jump, use and fire; controls can be dragged/resized.
- Audio manager, category controls and event registry exist. The registry marks supplied audio files missing until each file is verified in its expected path.
- Team/bot logic and weapon catalog exist, but project status says several bot/vehicle/weapon visuals and real multiplayer are not wired.
- Existing character mesh was a low-detail procedural primitive rig. It has now been replaced on this feature branch with articulated procedural limb, hand/finger, nail, foot and toe geometry and gait pose. It remains a proxy model, not a sculpted photorealistic soldier asset.

## New work on this branch
- Articulated procedural character mesh preserving the existing renderer API.
- Network diagnostics primitives for real RTT, jitter and packet loss.
- Snapshot interpolation and client input prediction/acknowledgement primitives for a future authoritative transport.
- Fail-closed voice privacy policy for mic OFF, individual mute/block/report and mutual enemy voice consent.
- Current-world minimap/full-map schematic overlay and world-to-map projection.
- Map expansion blueprint and multiplayer/voice architecture documentation.

## Not complete / must not be represented as complete
- No online authoritative server, matchmaking, WebSocket sync, WebRTC signaling, STUN/TURN or live voice transmission.
- Network diagnostics are not connected to a real server endpoint.
- Voice privacy policy is not connected to microphone capture, WebRTC or a live player roster.
- The map overlay is schematic; the planned 250% expansion, extra reserve and separate large island are not built.
- No full-body high-poly sculpt, UV textures, weighted skeletal GLB, animation clips, finger/toe skinning, weapon hand IK or foot IK.
- No final first-person weapon models, weapon reload/aim animation suite, projectile VFX/hit validation across online players or full vehicle physics.
- Android APK has not been built in this environment. Physical Android visual, touch, audio, thermal and sustained FPS testing remains outstanding.

## Visual realism work still required
1. Replace the procedural proxy with a licensed/original high-quality humanoid GLB: PBR skin/cloth/metal, UVs, hand/finger bones, boots/gloves and LODs.
2. Add animation clips and blending for idle, walk, jog, sprint, jump, fall, land, crouch, prone, crawl, swim, climb, aim, fire, recoil, reload, weapon swap, melee, hit, death and revive.
3. Add hand IK for weapon grips, foot IK for uneven terrain, root-motion policy and collision-aware pose constraints.
4. Add complete weapon/vehicle/AI visuals and physically plausible lighting, materials, shadows and post-processing tuned for mobile.
5. Run visual review on target Android hardware at medium/high/ultra profiles and profile frame time, GPU memory, draw calls and thermal throttling.

## Battle Royale scope
See BATTLE_ROYALE_PRODUCTION_ROADMAP.md for the verified current 5-team/10-slot local simulation baseline and the additional matchmaking, drop, shrinking safe zone, loot, squad, combat, spectating and server-authoritative systems required for a true online Battle Royale.

## Quality gate
A feature is only done after source integration, typecheck, automated tests, production build and relevant visual/device test. A code module or design document alone is not proof of an end-to-end feature.
