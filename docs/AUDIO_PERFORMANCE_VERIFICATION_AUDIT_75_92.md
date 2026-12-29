# Audio, Performance and Verification Audit — Checklist 75–92

**Date:** 2026-12-29  
**Branch:** `feature/grass-rain-offshore-corrections-2026-12-29`  
**Audited head:** `d66a1519668098a429b9427ade5f21a28f621a82`

## Evidence checked

- Inspected `src/app.ts`, `src/engine/audio.ts`, `src/data/audioAssetMap.ts`, `src/data/audioRegistry.ts`, `src/engine/performancePolicy.ts`, renderer and detail-density modules, vehicle interaction, audio tests and the imported WAV inventory.
- GitHub Actions run `52484375511` for the audited head completed successfully. Its verify job passed dependency installation, Type-check, Unit tests and Production build. This is code/CI evidence only.

## Audio findings — 75–79

- The repository contains 37 imported WAV files under `public/audio/imported/`, including rifle single/burst fire, pistol, shotgun, outdoor explosion, jeep, private-car, truck and motorcycle engine recordings. The inventory records file sizes and SHA-256 hashes.
- The active `LOCAL_AUDIO_ASSETS` map still marks the 72 planned canonical files as `awaiting_file`; `getPresentAudioUrl()` returns only entries marked `present`. The imported files therefore are not automatically wired to gameplay by the current app audio URL resolver.
- `src/engine/audio.ts` provides distance attenuation, stereo panning via `StereoPannerNode`, looping audio and source cleanup. This is **stereo panning, not HRTF or binaural rendering**. No HRTF/binaural claim is permitted.
- `src/app.ts` currently updates river/environment loops, but the audited runtime has no vehicle-engine loop update call for the vehicle types. Vehicle interaction state exists separately. Vehicle engine sound following a moving vehicle is therefore not verified/implemented in this runtime path.
- Mono downmix behavior and output quality have not been tested. Wired 3.5mm, USB-C, Bluetooth and phone-speaker tests have not been performed.
- The inventory identifies these WAVs as imported from the project repository and provides SHA-256 hashes. File presence and mapping do not by themselves prove licensing provenance or audible semantic quality; listen-check and license confirmation remain required.

## Performance findings — 80–85

- Deterministic seeded micro-detail placement exists in `src/engine/render/detailDensity.ts`; GPU instancing is the documented intended path.
- A performance-tier decision policy exists in `src/engine/performancePolicy.ts`, but the existence of the policy alone does not prove all render systems apply it consistently.
- Renderer and quality profiles exist, and render scaling is device/quality aware in parts of the code. However, sustained low-end Android performance, actual frame-time stability, memory and thermal behavior have not been measured.
- A complete audit of every LOD, distance-culling, frustum-culling and chunk-streaming path is still required. Do not mark 83–84 complete from the presence of helper modules alone.

## World and visual verification — 86–92

- Existing automated tests cover selected terrain/water and recent bridge/island changes, but they do not establish full terrain-water continuity or real player traversal/collision.
- Bridge, temple supports, tree leaf geometry, fruit placement, grass, leaf litter and weather need explicit visual/geometry regression checks.
- Google AI Studio Preview inspection has not been performed in this audit. Android target-device testing has not been performed.
- No visual-quality claim may be based solely on source code or passing tests.

## Implementation order

1. Listen-check imported audio provenance and exact sound semantics; confirm license and keep only verified WAVs in the asset map.
2. Add runtime tests for source-to-event mapping, moving vehicle engine loop start/update/stop, distance attenuation and left/right/center positioning.
3. Implement and test mono-safe mix behavior without claiming HRTF/binaural; preserve stereo panning only where supported.
4. Audit every performance policy consumer and every instancing/LOD/distance/frustum/chunk path; add deterministic regression tests and quality-tier coverage.
5. Add world continuity/geometry tests for terrain-water, bridge, temple supports, leaf geometry and fruit attachment.
6. Run typecheck, tests, production build and CI on the resulting head.
7. Inspect the real Google AI Studio Preview and record screenshots/observations; then measure Android FPS, frame time, memory, thermal state and audio output across available output types.
8. Keep unperformed physical-device and visual checks explicitly marked pending.

## Status

**Audit completed; implementation of items 75–92 remains in progress.** CI passed for audited head `d66a151`. No HRTF/binaural, mono compatibility, physical audio-device, Google AI Studio Preview or Android-device test is claimed. Keep the branch isolated and do not merge to Main without owner approval.

## Persistent quality requirement

Preserve the full GLOBAL ULTRA-DETAIL STANDARD in `AGENTS.md`. Maintain deterministic placement, instancing and mobile-first quality scaling while increasing detail.
