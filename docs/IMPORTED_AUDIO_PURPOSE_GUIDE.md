# COX'S LAND — Imported Audio Purpose & Integration Guide

**Branch:** `feature/survival-item-systems-2026-12-29`  
**Source:** `aimantaha101-gif/COXS_LAND` / `main`  
**Imported archives:** Part 1–4  
**Inventory:** `public/audio/IMPORTED_AUDIO_INVENTORY.json`  
**Imported files:** 37 WAV files

## Verification status — read before integrating

- GitHub Actions successfully checked out the public source repository, extracted all four ZIP archives, generated the inventory, and committed the imported files.
- The inventory confirms 37 files, their exact paths, byte sizes, SHA-256 hashes and `.wav` extensions.
- The purpose descriptions below are cross-checked against the supplied filenames, archive folders and the project's existing `docs/AUDIO_ASSET_MANIFEST.md`.
- **Acoustic audition is not yet certified.** Do not claim a clip has been listened to or acoustically verified solely from its filename. Before final production use, preview each WAV and check that its audible content matches the description, has no corruption/clipping, and has suitable start/end points.
- Do not rename, overwrite, delete, or substitute source files during initial integration. Keep the original imported copies intact.
- Do not assume every WAV is a seamless loop. Footstep/action sounds are normally triggered as one-shots at animation events; engine and water ambience may loop only after a loop-point check.

## 1. Player movement and posture — 20 files

| Imported file | Intended use in COX'S LAND | Playback guidance |
|---|---|---|
| `part-3/Movement/walking_normal_01.wav` | Player's normal walking footsteps on ordinary ground when no specific surface sample is selected. | Trigger in step cadence; variation A. |
| `part-4/Movement/walking_normal_02.wav` | Alternative normal walking footstep sample. | Randomly alternate with normal 01; avoid playing both together. |
| `part-2/Movement/walking_grass_01.wav` | Walking over grass/field/grassland. | Surface-aware footstep event; walking only. |
| `part-4/Movement/walking_dry_sand_01.wav` | Walking over dry, loose beach/desert sand. | Use for dry-sand surface, not wet shoreline. |
| `part-4/Movement/walking_wet_sand_01.wav` | Walking over damp/wet compact beach sand. | Use for wet-sand surface, not swimming or waves. |
| `part-2/Movement/walking_mud_01.wav` | Walking through muddy/soft ground. | Use for mud surface. |
| `part-4/Movement/walking_gravel_01.wav` | Walking on gravel or small loose stones. | Use for gravel surface. |
| `part-3/Movement/running_normal_01.wav` | Player running on ordinary ground. | Faster step cadence than walking; variation A. |
| `part-1/Movement/running_normal_02.wav` | Alternative normal running footstep sample. | Randomly alternate with running 01; avoid simultaneous playback. |
| `part-3/Movement/running_grass_01.wav` | Running over grass. | Grass surface while running; do not use as grass-walking audio. |
| `part-1/Movement/crouch_walking_01.wav` | Quiet crouch-walking movement. | Trigger at slow crouch-step cadence; variation A. |
| `part-1/Movement/crouch_walking_02.wav` | Alternative crouch-walking sample. | Alternate with crouch 01; keep quieter than normal footsteps only if mixing confirms it. |
| `part-3/Movement/prone_crawling_01.wav` | Player crawling while prone. | Trigger during prone crawl animation; variation A. |
| `part-1/Movement/prone_crawling_02.wav` | Alternative prone-crawling sample. | Alternate with prone crawl 01. |
| `part-1/Movement/prone_body_movement_01.wav` | Small body/gear movement while the player remains prone, such as shifting position. | One-shot on a prone reposition event; not a crawling loop. |
| `part-3/Movement/sitting_movement_01.wav` | Cloth/body movement while sitting or adjusting a seated pose. | One-shot on the relevant seated movement; not a general footstep. |
| `part-2/Movement/lying_down_01.wav` | Player lowering/settling into a lying or prone position. | One-shot when entering the lying/prone pose. |
| `part-2/Movement/standing_up_01.wav` | Player rising from a lying/prone position to standing. | One-shot on stand-up animation. |
| `part-4/Movement/jump_takeoff_01.wav` | Initial push-off when the player jumps. | One-shot at jump takeoff, not throughout the airborne phase. |
| `part-2/Movement/landing_01.wav` | Player's feet/body landing after a jump or fall. | One-shot at confirmed ground contact; intensity may depend on fall height if the clip supports it. |

**Important movement rules**
- Resolve the actual ground material before selecting a footstep: grass, dry sand, wet sand, mud, gravel, or generic ground.
- Do not play walking and running samples at the same time. Stop the previous locomotion sound when gait changes or the player stops.
- Use animation foot-contact markers or a reliable step timer. Do not play a full footstep recording every frame.
- Crouch and prone audio must remain distinct from normal walking/running.
- The imported list has no dedicated road, rock, wood, or shallow-water footsteps. Do not substitute gravel/grass/sand for those surfaces.

## 2. Water and flowing-water ambience — 4 files

| Imported file | Intended use | Playback guidance |
|---|---|---|
| `part-3/Water/river_flow_calm_01.wav` | Gentle, calm river flow ambience near a quiet river. | Spatial ambience; loop only after checking loop seam. |
| `part-4/Water/river_current_strong_01.wav` | Louder/faster river current in a strong-flow section. | Spatial ambience; reserve for strong-current zones. |
| `part-2/Water/stream_flow_small_01.wav` | Small stream or narrow creek flowing nearby. | Spatial ambience; loop only after checking loop seam. |
| `part-4/Water/water_flow_over_stones_01.wav` | Water passing over rocks/stones, such as a shallow rocky stream or cascade. | Place near rocky water features; do not use as ocean surf. |

**Not included:** ocean waves, small beach waves, swimming (slow/fast/underwater), entering water, and exiting water. These are separate missing assets. River-flow files must not be used as substitutes for swimming or beach-wave sounds.

## 3. Combat and weapon handling — 7 files

| Imported file | Intended use | Playback guidance |
|---|---|---|
| `part-1/Combat/rifle_single_shot_01.wav` | One individual rifle shot. | Positional one-shot at the firing weapon; pair with weapon-specific fire event. |
| `part-1/Combat/rifle_burst_fire_01.wav` | A short burst of rifle fire. | Use only for a burst-fire action; do not use for a single shot. |
| `part-4/Combat/pistol_gunfire_01.wav` | Pistol firing. | Positional one-shot at weapon; pistol event only. |
| `part-3/Combat/shotgun_gunfire_01.wav` | Shotgun firing. | Positional one-shot; shotgun event only. |
| `part-4/Combat/weapon_reload_01.wav` | General weapon reload sound. | Trigger during reload; if reload is multi-stage, this single clip is not a substitute for separately timed stage Foley. |
| `part-3/Combat/weapon_empty_click_01.wav` | Empty trigger / dry-fire click when the weapon has no ammunition. | Play only when firing is attempted with zero ammo; never on a normal shot. |
| `part-2/Combat/knife_swing_01.wav` | Knife moving/swinging through air. | One-shot on melee swing; it represents a swing, not a confirmed hit. |

**Not included:** punch impact, bullet impact by material, armor/helmet hit, casing eject/landing, SMG/DMR/sniper/LMG/crossbow families, and detailed reload-stage sounds. Do not reuse the knife swing as a punch hit or a gunshot as an impact.

## 4. Explosion — 1 file

| Imported file | Intended use | Playback guidance |
|---|---|---|
| `part-2/Explosions/outdoor_explosion_01.wav` | General outdoor explosion ambience/effect. | Positional one-shot at explosion location; distance attenuation and occlusion should be applied. |

This is not automatically a grenade throw, fuse, bomb-arming, or impact sound. Those require their own assets and event timing.

## 5. Vehicles — 5 files

| Imported file | Intended use | Playback guidance |
|---|---|---|
| `part-1/Vehicles/jeep_engine_01.wav` | Jeep engine sound. | Associate with jeep vehicle type. Determine by audition whether it is a start, idle, rev, or moving-engine recording before assigning sub-states. |
| `part-2/Vehicles/private_car_engine_01.wav` | Private passenger car engine. | Associate with private car; verify start/idle/rev/movement character by audition. |
| `part-2/Vehicles/heavy_truck_engine_01.wav` | Heavy truck engine. | Associate with heavy truck; verify which engine state the recording represents. |
| `part-3/Vehicles/motorcycle_engine_01.wav` | Motorcycle engine. | Associate with motorcycle; verify engine state and whether seamless looping is possible. |
| `part-1/Vehicles/bicycle_movement_01.wav` | Bicycle movement/rolling or pedalling sound. | Associate with bicycle; do not treat as a motor engine. Verify whether it contains continuous movement or a short one-shot. |

**Vehicle limitation:** the imported set does not separately identify ignition/start, idle, acceleration, braking, gear changes, tire-on-road, horn, collision, or engine shutdown recordings. Do not invent those states by relabelling a generic engine file. First audition each engine WAV, then map only the states it actually contains.

## 6. Suggested runtime event mapping

| Game event | Asset(s) |
|---|---|
| `player.walk` on generic ground | `walking_normal_01`, `walking_normal_02` |
| `footstep.grass` while walking | `walking_grass_01` |
| `footstep.drySand` | `walking_dry_sand_01` |
| `footstep.wetSand` | `walking_wet_sand_01` |
| `footstep.mud` | `walking_mud_01` |
| `footstep.gravel` | `walking_gravel_01` |
| `player.run` on generic ground | `running_normal_01`, `running_normal_02` |
| `player.run` on grass | `running_grass_01` |
| `player.crouch` | `crouch_walking_01`, `crouch_walking_02` |
| `player.prone` | `prone_crawling_01`, `prone_crawling_02` |
| `player.bodyMove` while prone/sitting/lying | Use the matching prone, sitting, or lying file only |
| `player.standUp` | `standing_up_01` |
| `player.jump` | `jump_takeoff_01` |
| `player.land` | `landing_01` |
| `water.riverFlow` | `river_flow_calm_01` |
| `water.strongCurrent` | `river_current_strong_01` |
| `water.smallStream` | `stream_flow_small_01` |
| `water.overStones` | `water_flow_over_stones_01` |
| `combat.rifleFire` / `combat.rifleBurst` | Matching rifle single/burst file |
| `combat.pistolFire` / `combat.shotgunFire` | Matching pistol/shotgun file |
| `combat.reload` / `combat.emptyClick` / `combat.knifeSwing` | Matching reload/empty-click/knife-swing file |
| `explosion.default` | `outdoor_explosion_01` |
| `vehicle.jeep` / `vehicle.car` / `vehicle.truck` / `vehicle.motorcycle` / `vehicle.bicycle` | Matching vehicle file, after audition confirms its actual engine/movement state |

This table defines intended semantic mapping, not proof that every event is already wired in gameplay code. Inspect the actual event emitters and test each trigger before marking an integration task complete.

## 7. Import paths and source of truth

All 37 imported files remain under:
- `public/audio/imported/part-1/`
- `public/audio/imported/part-2/`
- `public/audio/imported/part-3/`
- `public/audio/imported/part-4/`

Use `public/audio/IMPORTED_AUDIO_INVENTORY.json` as the authoritative imported-file path/size/SHA-256 list. Use this guide and `docs/AUDIO_ASSET_MANIFEST.md` for intended purpose. If files are later copied into runtime folders such as `public/audio/player/`, `footsteps/`, `water/`, `combat/`, `explosions/`, or `vehicles/`, preserve the imported originals and update the inventory/manifest accordingly.

## 8. Required validation before production approval

For every WAV:
1. Open/play the actual file and confirm that its audible content matches the intended description.
2. Read technical metadata (codec, sample rate, channel count, bit depth if available, and duration).
3. Check for silence, clipping, corruption, unwanted noise, and abrupt cutoffs.
4. For proposed loops, listen across the loop boundary and verify no click/pop or obvious discontinuity.
5. Compare duplicates/variations at matched loudness; keep the best usable variant(s), but do not delete source originals.
6. Record audition status, duration, technical metadata, and final runtime path in a verified audio catalog.
7. Test in-game event timing, volume, spatial position, distance attenuation, and Android performance.

Until these checks are done, label assets **imported — purpose inferred from filename/manifest; audition pending**, not fully audio-verified.

## 9. Missing assets — do not substitute

- Ocean waves and beach waves
- Slow, fast, and underwater swimming
- Entering and exiting water
- Punch impact
- Grenade throw

Other planned but not-yet-supplied content includes material-specific impacts, additional weapon families, reload-stage Foley, shell casing sounds, shield sounds, bomb/fuse cues, medical-use Foley, jungle/wildlife ambience, weather, menu/match music, loot interaction, and UI sounds. These must remain marked missing/planned until real audio files are supplied and verified.

## Instruction to the coding agent

Integrate only the imported audio files whose content has been auditioned and confirmed. Keep the imported source copies intact, update the registry/asset map with exact real paths, wire each sound to its correct gameplay event, add tests for event routing and cleanup, and document any event that is not yet connected. Never use a semantically unrelated sound to fill a missing asset.

Preserve and save the project's GLOBAL ULTRA-DETAIL STANDARD in its persistent project instructions/memory (such as the repository's project instruction or agent guidance file), so future coding sessions retain it. This standard applies to the entire game, not only terrain, and requires extremely detailed, realistic, functional quality with mobile performance optimization.
