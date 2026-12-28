# Project status — 2026-12-28

**Feature branch:** feature/detailed-humanoid-hands-feet

## New branch work
- Replaced the original low-detail procedural humanoid with an articulated procedural proxy: shoulders, elbows, wrists, palms, finger phalanges, nails, hip/knee/ankle pivots, feet and toes. Existing renderer-facing HumanoidRig API is preserved.
- Added a live-position minimap and full-map schematic overlay for the currently implemented world.
- Added world-to-map coordinate helpers and POI definitions for the Army Camp, river bridge and offshore islet.
- Added local player health, guard damage, starvation/dehydration damage and an HP HUD readout.
- Added a Display settings tab with a persistent optional FPS/performance overlay toggle.
- Added client-side network diagnostics primitives for measured RTT, jitter and packet loss.
- Added snapshot interpolation/extrapolation and a bounded client input prediction queue for future server replication.
- Added fail-closed voice privacy policy: mic status, individual mute/block/report, and mutual opt-in for enemy voice.
- Added map expansion, multiplayer/voice and visual-realism audit documentation.
- Added unit tests for network diagnostics, voice policy and map projection.
- Added a CI workflow for typecheck, tests and production build. The first run exposed an npm cache/lockfile configuration issue; after removing that cache setting, repeated GitHub Actions runs passed typecheck, unit tests and production build, including the new health, settings, voice and map tests.

## Not complete
- The humanoid remains a procedural proxy; no high-poly sculpted/UV-mapped/weighted GLB, animation clips, weapon hand IK or foot IK.
- Online authoritative multiplayer server, matchmaking, realtime transport, WebRTC signaling, STUN/TURN and live voice transmission do not exist yet.
- Network diagnostics are not connected to a real backend health endpoint.
- Voice policy is not connected to microphone capture, WebRTC or an online roster.
- Map overlay is schematic only. The requested 250% map target, additional 30–40% reserve and separate 40% island are not built; percentage basis must be confirmed before changing world scale.
- Existing world visuals, controls, audio and mobile performance still need visual/device verification.
- Android APK has not been built in this environment.

## Verification state
Do not mark the new changes production-ready until the current GitHub Actions run completes. Physical Android rendering, multi-touch, audio, thermal and sustained FPS tests remain outstanding.
