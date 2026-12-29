# COX'S LAND — Ocean & Coastal Water Visual Engineering Audit
**Date:** 2026-12-29  
**Branch:** `feature/world-layout-poi-foundation-2026-12-29`  
**Status:** Source-level audit. This is not a claim of new water implementation or visual validation.

## What already exists in source

### `src/engine/render/waterSurface.ts`
- A custom GPU `ShaderMaterial` ocean plane, 2800m wide with 160 segments per axis.
- Four directional Gerstner wave components: long swell, medium coastal wave, wind-driven wave and short cross-chop.
- Wave amplitude damping in shallow areas using sampled seabed depth.
- Animated multi-scale procedural ripple perturbation.
- Depth-based water palette: shallow turquoise, mid-depth teal, ocean blue and deep blue.
- Fresnel-like sky reflection, sun specular highlights, distant fog/horizon blending.
- Moving swash edge, breaking surf bands, rock-contact turbulence and crest foam.
- Alpha is reduced in shallow water to allow underlying terrain to show through the transparent water surface.
- Day/night color updates use the match lighting snapshot.

### `src/engine/render/shorelineInteraction.ts`
- A 256×256 RGBA height/slope/intertidal data texture covering 1040m.
- Shared swash equations used by water and wet-sand material, helping synchronize water run-up and beach wetness.
- Height and slope are quantized into 8-bit channels. At this resolution the nominal texel spacing is about 4.08m, which is too coarse to resolve small submerged sand ripples, narrow shelves and detailed shallow bathymetry.
- Outside the baked shoreline region, the shader falls back to a constant bed depth, so the texture cannot describe detailed underwater seabed over the full 2800m ocean plane.

### `src/engine/render/materialLibrary.ts`
- Beach sand and coastal rock have procedural albedo, normal and roughness maps.
- Wet sand responds to the same shoreline swash; rock can darken and become smoother near water.
- The terrain mesh currently uses the beach sand texture set across the entire terrain. This issue is documented in the separate terrain/soil audit.
- Water alpha can reveal the terrain beneath, but the water shader does not currently implement a full scene-color refraction path or physically traced underwater light transport.

## What has NOT been newly implemented or verified
- The latest user's new coastal-water reference has not been located in the current accessible files. No claim is made that its exact turquoise hue, visible underwater sand or wave appearance has been reconstructed.
- No new shader changes, seabed geometry, refraction pass, caustics, underwater sand material, shore foam mesh or water LOD have been committed as part of this audit.
- No current browser/Android screenshot has been captured to prove visual quality.
- Existing water source code being advanced does not prove the output matches the owner's reference.

## Required target appearance

### A. Transparent turquoise shallows with visible seabed
- Create a continuous bathymetry model around beaches and rocky coves with enough local resolution to show sand bars, submerged shelves, channels and shallow depressions.
- Use physically motivated depth absorption/scattering: shallow clear aqua/turquoise over pale sand; progressively more teal/blue with depth; deep offshore blue.
- Preserve seabed visibility only where water depth, turbidity, sun angle and view angle make it plausible. Do not make all water transparent or show the seabed through deep ocean.
- Improve clarity with a controlled scene-color refraction/distortion path if the selected renderer supports it; avoid unstable screen-space effects on low-end devices.
- Add underwater caustic light patterns on the seabed as a quality-tier feature, with bounded animation and no excessive flicker.
- Use submerged sand/rock materials distinct from dry terrain and beach topsoil.
- Ensure the shoreline bed map covers all relevant coastal play areas or use tiled/chunked local bathymetry with seamless transitions.

### B. More attractive distant sea and wave silhouettes
- The current 2800m water plane has 160 segments per axis (about 17.5m vertex spacing). This may be adequate for broad waves but cannot geometrically represent fine distant crest silhouettes. Add camera-distance-aware wave representation: near-field geometric waves, mid-field shader normals/foam, and far-field low-frequency swell bands/horizon blending.
- Preserve coherent wind and wave direction; avoid several unrelated wave systems crossing unnaturally.
- Use swell spectrum/Beaufort-like wind response and fetch/coast exposure to vary amplitude and wavelength by region.
- Add controlled crest highlights and sparse whitecaps offshore. Avoid uniform polka-dot foam, excessive white noise or repeating bands.
- Use multiple wave scales with non-repeating phase/space modulation and consistent normals.
- Keep the horizon blue and atmospheric without a hard plane edge.

### C. Shoreline interaction
- Make breaking waves advance and retreat over the actual beach slope.
- Add irregular foam tongues, lace-like retreat foam, small transient bubbles and localized turbulence around rocks.
- Keep swash, water transparency, wet sand and foam synchronized to one shared wavefront.
- Avoid a static white outline, circular plastic discs or uniform repeated foam.
- Validate water-to-land contact for beaches, river mouths, coves, bridge supports, rocks and steep banks.

### D. River, waterfall and ocean estuary continuity
- Treat freshwater river and waterfall as a different flow system from ocean waves, but ensure seamless visual and height transition at the estuary.
- Keep river current directional, with bends, rock splitting, wakes, eddies and foam only where hydraulically plausible.
- Waterfall pools, stream and river must not visually float, clip through terrain or create discontinuous water levels.
- Do not apply ocean Gerstner swells indiscriminately to narrow freshwater channels.

## Technical plan
1. Preserve the current shader as baseline and capture baseline screenshots/performance before changing it.
2. Audit renderer capabilities, Three.js version, WebGL target, transparency sorting, depth textures, render targets and mobile GPU limits.
3. Upgrade bathymetry from a single 256²/1040m map to a tiled or clipmap-like shoreline representation, with high-resolution near-player data and coarse far-field data. Keep deterministic generation and explicit memory budgets.
4. Add underwater seabed visibility with depth-dependent absorption, controlled refraction, normal distortion and optional caustics. If reliable refraction is too expensive on supported mobile devices, use a simpler physically coherent approximation rather than pretending full refraction exists.
5. Add near/mid/far wave tiers. Do not multiply the entire ocean mesh density blindly.
6. Rework foam and surf using irregular world-space masks, wave crest energy and local coast slope.
7. Add distinct water profiles for ocean, estuary, river, waterfall pools and rain puddles. Share common lighting/foam utilities only where physically appropriate.
8. Add tests for depth-color monotonicity, bathymetry bounds, deterministic wave parameters, shoreline coverage, no NaN shader inputs, disposal and quality-tier budgets.
9. Validate visually from beach level and elevated viewpoints at close/mid/far distances, daylight/sunset/night, calm/windy/rain, clear shallows and deep water.
10. Profile GPU time, fill rate, texture memory, draw calls and shader compile time on representative 3–5GB Android devices.

## Reference and evidence gate
- The new water reference image must be re-uploaded if it is not present in accessible conversation files. Match its actual water hue, visibility depth, seabed texture and distant wave character rather than guessing.
- Visual acceptance requires side-by-side screenshots at matching viewpoints and lighting. Unit tests and production build are not proof of visual correctness.
- No external AI video editor is required to implement a Three.js ocean shader. If by “NVIDIA” the owner means NVIDIA rendering research/technologies, use relevant public technical ideas as references where they fit WebGL/mobile constraints; do not assume proprietary NVIDIA-only APIs are available in this browser-based game.
