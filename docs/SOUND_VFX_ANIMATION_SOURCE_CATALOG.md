# COX'S LAND — Sound, VFX & Animation Source Catalog

**Review date:** 2026-12-29  
**Purpose:** Audio-first research catalogue for game-development assets, animation, motion capture, particles and effects.  
**Status:** Sources are saved as references only. This file does not claim that any binary has been downloaded or integrated.

## 1. Sound sources — priority shortlist

| Priority | Source | Main useful categories | Licence gate |
| --- | --- | --- | --- |
| 1 | [Sonniss GDC](https://gdc.sonniss.com/) | Professional Foley, environments, weapons, vehicles, ambience | Follow current bundle licence; no raw-pack redistribution |
| 2 | [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound) | 289 game/VR SFX; instrument samples | Instruments CC0; Oculus Audio Pack CC BY 4.0; preserve notices |
| 3 | [Mixkit SFX](https://mixkit.co/free-sound-effects/) | Wildlife, ambience, impacts, UI, foley | Free SFX licence explicitly allows video games; no standalone redistribution |
| 4 | [Pixabay](https://pixabay.com/sound-effects/) | Birds, rain, wind, ocean, footsteps, vehicles | Pixabay Content License; commercial use allowed, no standalone redistribution |
| 5 | [SFXFree](https://sfxfree.com/) | Animals, footsteps, UI, ambience, vehicles | Provider states CC0; verify each asset and current terms |
| 6 | [Free SFX Library](https://github.com/Robj1925/free-sfx-library) | Curated SFX across 13 upstream sources | Each file has its own CC0/public-domain/Unlicense provenance |
| 7 | [DailySounds](https://dailysounds.org/) | UI clicks, coins, jumps, hits, whooshes, explosions | Confirm first-party licence and exact file before import |
| 8 | [FilmCow](https://filmcow.com/) | Creator Foley and character/comedy sounds | Creator states commercial use; confirm official download terms |
| 9 | [Freesound](https://freesound.org/) | Highly specific field recordings | Prefer CC0; CC-BY with full attribution; reject NC |
| 10 | [ZapSplat](https://www.zapsplat.com/) | Foley, cloth, doors, tools, vehicles, wildlife | Basic commercial use requires attribution; preserve credits |
| 11 | [Sonniss GDC](https://gdc.sonniss.com/) | Large professional sound bundles | Do not commit whole archive; select clips only |

### Exact sound search checklist

- **World ambience:** coastal wind, monsoon rain (light/medium/heavy), thunder at varied distances, insects, cicadas, frogs, birds by species, jungle bed, night ambience.
- **Water:** small/large ocean waves, shore wash, foam, river current, waterfall, water entry/exit, swimming, underwater muffling, wet surfaces.
- **Movement:** dry soil, wet soil/mud, sand, gravel, grass, leaves, wood, concrete and metal footsteps; cloth, backpack, equipment handling; crouch, jump, land, slide.
- **Wildlife:** horse breathing/neigh/snort/hoofbeats; deer/boar movement; bird flaps/calls/perching; fish splash; dog/cat and farm animals where appropriate.
- **Vehicles:** engine start/idle/rev/load, gear shift, tyre-on-asphalt/gravel/mud/sand, suspension, brakes, horns, doors, aircraft/rotor/propeller.
- **Combat:** handling, magazine, reload, dry fire, shot tails, distant shots, bullet pass-by, ricochet, impact by material, casing drop, armour/health response. Do not extract sounds from commercial games.
- **UI:** tap, select, inventory, pickup, equip, craft, heal, warning, objective, map, error and success cues.

## 2. Animation and motion capture

- [Rokoko 263 free mocap assets](https://www.rokoko.com/resources/download-263-rokoko-motion-capture-assets) — creator says commercial game use is permitted; FBX with common skeleton variants.
- [Rokoko 12 sports animations](https://www.rokoko.com/resources/rokoko-mocap-12-free-sports-animations) — full-body captures including finger movement.
- [Mixamo](https://www.mixamo.com/) — humanoid rigging and animation; follow Adobe terms.
- [Quaternius](https://quaternius.com/) — selected character/environment packs; per-pack CC0 or QAL terms.
- Animal animation must be species-specific. Do not use humanoid mocap as a substitute for horse gait, bird flight, deer/boar locomotion or fish swimming.

**Retarget QA:** skeleton hierarchy, bind pose, scale, root motion, foot sliding, foot/hand IK, finger deformation, clip transitions, frame rate, compression, file size and mobile memory.

## 3. VFX, particles and animated effect sources

- [itch.io free animated VFX](https://itch.io/game-assets/free/tag-animated/tag-vfx) — discovery only; inspect every creator licence.
- [itch.io free CC0 VFX](https://itch.io/game-assets/free/tag-cc0/tag-vfx) — useful first filter, but still inspect the actual pack and provenance.
- [BabylonJS Assets](https://github.com/BabylonJS/Assets) — models, particles, sounds, textures and skyboxes. Root repo says CC BY 4.0 unless a folder overrides it; verify exact folder.
- [Three.js official examples](https://threejs.org/examples/) — code techniques and shader patterns; do not transplant entire example scenes.
- [Poly Haven](https://polyhaven.com/) and [ambientCG](https://ambientcg.com/) — material/texture maps for ground, props and environment.

**Effects to source or adapt:** rain impacts, splash droplets, puddle rings, runoff, mud spray, water foam, waterfall mist, ocean spray, dust, sand, grass displacement, leaf motion, muzzle flashes, smoke, impact decals, debris, lightning and restrained screen feedback.

## 4. 3D scans and props

- [SceneCrate](https://scenecrate.com/) — selected CC0 photogrammetry GLBs, including mossy rocks and ferns; verify each item. Prefer lightweight GLB.
- [Mint CC0 3D models](https://mint.gg/free-cc0-3d-models) — catalogue claims CC0 1.0; verify selected listing.
- [Sketchfab downloadable models](https://sketchfab.com/features/free-3d-models) — per-model licence; prefer CC0 or properly attributed CC-BY.
- [Quaternius](https://quaternius.com/) — selected models, often stylized; test against realistic art direction.
- [GameDev Market](https://www.gamedevmarket.net/) — mixed free/paid listings; inspect exact item licence and source-file restrictions.

## 5. YouTube, Facebook, Instagram and other social sources

Social platforms are useful for discovery, not automatic asset licensing:
- YouTube creators may link an original asset page (Pixabay, their own store, GitHub, Gumroad, itch.io). Follow that link and use the licence on the actual asset page.
- YouTube Audio Library is described by Google as safe for YouTube videos; do not assume it grants in-game distribution rights.
- Facebook/Instagram Reels, TikTok and Shorts are not free asset repositories. A public post, "no copyright" title or creator tag does not grant game/commercial reuse.
- Save creator identity, original download URL, exact licence and written permission if relevant.
- Never rip audio/video from social media, films or commercial games. Do not bypass access restrictions.

## 6. Import record required for every chosen asset

Record:
1. Asset title and category.
2. Creator/author and original item URL.
3. Exact licence name/version and a saved copy or dated snapshot.
4. Download date, original filename, format, size and SHA-256.
5. Attribution text, if required.
6. Audio: sample rate, bit depth, channels, duration, loudness/peak and loop points.
7. Animation: rig/skeleton, frame rate, clip duration, root motion and retarget notes.
8. VFX: texture dimensions, alpha mode, shader cost, overdraw and particle count.
9. Model: triangle count, UVs, materials, texture memory, LODs and collision.
10. Runtime manifest entry, validation result and Android device/performance observations.

## 7. Daily accounting rules

Keep separate counts for:
- researched source entries;
- individual asset candidates approved after licence review;
- binary files downloaded and hashed;
- assets imported into the repository;
- assets integrated into runtime and passing validation.

Never count a link or source catalogue as a downloaded asset. Never count a downloaded file as integrated until the game actually loads and uses it. The cumulative provider/project source catalogue is tracked in `docs/RESOURCE_ACQUISITION_LEDGER.md`.


## 8. Second sweep: extra sound, mocap and VFX options

- [99Sounds](https://99sounds.org/) — royalty-free commercial sound packs; check the exact release licence.
- [KinemIQ 35 CC0 animations](https://github.com/Kinemiq/free-game-animations) — GLB/FBX, 30 FPS humanoid clips; suitable for testing Three.js animation loading.
- [KinemIQ 460 animation catalogue](https://kinemiq.app/free-game-animations/) — mixed licence: 175 CC0, 170 CC BY 4.0, 115 CC BY 3.0. Keep clip-level credits.
- [CMU Graphics Lab Mocap Database](https://mocap.cs.cmu.edu/) — free motion data; commercial product use is stated to be allowed, but direct resale of the motion data is prohibited. Follow FAQ/recording terms.
- [Brackeys VFX Bundle](https://getassetpack.com/asset/brackeys-vfx-bundle) — particle textures/flipbooks/sprite sheets; listing labels it CC0. Verify original creator notices and check whether its pixel style fits.
- [ThreeJS Water](https://github.com/jeantimex/threejs-water) — water rendering research (refraction, reflection, caustics, displacement). Licence not verified; reference only, no copying until cleared.

