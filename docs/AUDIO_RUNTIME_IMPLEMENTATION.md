# COX'S LAND — Runtime Audio Implementation

## Current implementation
- The existing AudioManager supports separate Music, SFX and Ambience buses, user volume controls, cooldowns, local WAV decoding, distance attenuation, stereo panning and loop cleanup.
- The original 37-item recorded WAV manifest remains **0/37 files present**. The additional 35-file combat/medical pack is listed in `AUDIO_ASSET_MANIFEST.md` and remains awaiting generation/file delivery; see `COMBAT_AUDIO_PRODUCTION_SPEC.md`. Do not mark an asset as loaded until its real file is in `public/audio/` and has been decoded successfully.
- Procedural Web Audio ambience now supplies lightweight temporary layers for ocean wash, coastal wind, rain, foliage rustle, jungle texture and a nearby waterfall zone. These are original synthesized textures, not field recordings.
- Intermittent synthesized bird chirps are scheduled while the player is near the current bird flight corridor.
- Procedural weapon fire uses a broadband crack and low-frequency thump. Reload and empty-magazine cues are temporary mechanical placeholders.
- Combat/medical event registry expanded to 86 keys; `combatAudioProfiles.ts` maps all 35 firearms to class-appropriate fire/reload styles and defines 2s normal-med / 3s Super-Medi sound timelines. These are routing specifications, not final WAVs or fully connected gameplay triggers.
- Surface-aware footsteps already select grass, dry/wet sand, mud, gravel, road, rock and water registry events. Their current fallbacks are simple tones and must be replaced by the supplied recordings.

## Spatial mix
- Ocean wash is faded in only near ocean water or beach.
- Coastal wind follows the weather wind-strength value.
- Rain follows the weather rain-intensity value.
- Leaf and jungle layers are intentionally quieter on open beach.
- Bird-call level is attenuated by distance from the current flock corridor.
- Waterfall ambience currently uses the upper river approach as a provisional zone. Confirm the final waterfall world coordinates before treating this as final spatial placement.

## Required recorded assets before a realistic audio release
Place verified, properly licensed recordings in the exact paths from `AUDIO_ASSET_MANIFEST.md`. Highest priority:
1. Ocean waves / beach surf / shoreline foam.
2. Waterfall / stream / water over rocks.
3. Coastal wind / tree leaves / rain / thunder.
4. Bird calls / forest ambience / insects.
5. Footsteps for all listed surfaces and player movement states.
6. Distinct firearm recordings, reloads, empty clicks, impact and explosion sounds.
7. Vehicle engines, train and bus ambience, doors, horns and movement.
8. Contextual indoor room tone and market ambience.

## Important production rule
Synthesized gunfire, footsteps, bird chirps and natural ambience are placeholders to prove event routing and spatial mixing. They are not equivalent to authentic recordings. Keep them quiet and replace them with high-quality recordings when available. Never use one unrelated sound as a substitute for another action.

## Mobile performance and lifecycle
- Reuse one generated noise buffer for procedural ambience.
- Keep the number of simultaneous ambience layers small.
- Stop/disconnect all procedural loops on AudioManager.dispose().
- AudioContext must be unlocked from a real user gesture on mobile browsers.
- Recheck low/medium/high quality profiles on physical Android devices, especially speaker clipping, battery use and audio latency.
