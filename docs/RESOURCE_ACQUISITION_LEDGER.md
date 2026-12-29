# COX'S LAND — Developer Resource Acquisition Ledger

This is the running, dated count of external game-development resources researched and saved for the project. It deliberately separates a source reference from an asset binary and from a feature actually integrated into the game.

## Current totals

**Last updated:** 2026-12-29

| Metric | Total |
| --- | ---: |
| Distinct source/library entries catalogued | 45 |
| New source entries added in the audio/VFX/animation expansion | 14 |
| Previously catalogued source entries carried forward before the two 2026-12-29 expansions | 10 |
| Code/tool source groups in the catalogue | 12 |
| Asset/model/texture/animation/audio source groups | 33 |
| New third-party binary assets downloaded into this repository in this expansion | 0 |
| New third-party assets integrated into the live game in this expansion | 0 |
| New documentation files created in this expansion | 1 |
| Existing documentation files updated in this expansion | 3 |
| Backup branches created for this work | 1 |

**Counting rule:** A source/library entry is one distinct provider or project family in the developer catalogue. A code/tool source group may contain more than one repository (for example Basis Universal and KTX Software). This is a research/reference count, not a count of downloaded files, models, textures, sound clips, or completed integrations.

## Source entries carried forward (10)

1. Poly Haven — CC0 PBR textures, HDRIs and models.
2. ambientCG — CC0 PBR materials.
3. yomotsu/vegetation — MIT procedural vegetation/LOD code candidate.
4. HackettYam/threejs-terrain-generator — MIT terrain/biome code reference.
5. Three.js official documentation and examples — MIT project dependency/reference.
6. Sonniss GDC Game Audio Bundle 2026 — commercial-use sound library under its bundle licence.
7. Freesound — per-sound CC0/CC-BY/CC-BY-NC licensing; only individually cleared clips.
8. Khronos glTF Sample Assets — per-model licences; validation/reference.
9. Unity HDRP Terrain Sample Project — Unity Asset Store terms; study/reference.
10. Unity URP Terrain Sample Project — Unity Asset Store terms; study/reference.

## New entries added on 2026-12-29 (16)

| # | Resource | Type | Licence / condition | COX'S LAND use |
| ---: | --- | --- | --- | --- |
| 11 | Kenney asset library | Models, props, UI, audio | Many individual packs CC0; check each pack. All-in-1 bundle is paid, not free. | UI and selected props/prototypes |
| 12 | Quaternius | 3D models, nature, characters, animations | Per pack: CC0 or QAL v1.0; QAL forbids standalone asset redistribution. | Selective props and animation prototypes |
| 13 | CGBookcase | PBR textures | Creator states CC0; verify individual item | Secondary PBR materials |
| 14 | Sketchfab downloadable models | 3D models/scans | Per model; verify licence/attribution/NC/ND | Rocks, trees, buildings, vehicles, animals |
| 15 | Adobe Mixamo | Humanoid rigs/animations | Adobe states royalty-free commercial game use, subject to terms | Humanoid animation prototyping |
| 16 | Rapier | Physics engine | Apache-2.0 | Evaluate physics integration only if justified |
| 17 | three-mesh-bvh | Three.js mesh-query acceleration | MIT | Raycast and spatial-query optimization |
| 18 | meshoptimizer | Geometry optimization | MIT | Offline mesh/LOD optimization |
| 19 | glTF Transform | GLB processing/optimization | MIT | Offline asset pipeline |
| 20 | Howler.js | Web audio playback | MIT | Evaluate only if existing audio layer lacks a needed feature |
| 21 | Basis Universal / KTX Software | GPU texture compression | Apache-2.0 core with third-party notices/components to inspect | KTX2/Basis mobile texture pipeline |

| 22 | Blendkit | PBR materials and 3D models | Royalty Free or CC0 per item; royalty-free forbids standalone resale | Selected material/model export |
| 23 | ZapSplat | Sound effects/music | Free Basic commercial use requires attribution; MP3/download limits | Secondary sound source |
| 24 | Yuka | JavaScript game AI | MIT | Wildlife/NPC steering and perception experiments |
| 25 | cannon-es | JavaScript 3D physics | MIT | Alternative physics benchmark |
| 26 | three-pathfinding | Three.js navmesh pathfinding | MIT | NPC/wildlife navigation on baked navmeshes |

## Earlier work recorded before this expansion

The earlier 2026-12-29 work created or updated:
- `docs/THIRD_PARTY_ASSET_AND_CODE_REGISTER.md`
- `ASSET_LICENSES.md`
- `public/assets/materials/README.md`

That first pass created the source register and materials import instructions. This expansion updates the source register, adds this ledger, and updates the root licence summary.

## Current binary/integration status

- No new Poly Haven, ambientCG, CGBookcase, Quaternius, Kenney, Sketchfab or Sonniss binary asset was downloaded into the game repository by this expansion.
- No new third-party code library was added as a runtime dependency.
- No third-party code was copied into the game source in this expansion.
- This is intentional: asset pack licences, file contents, visual fit, file size, rigging, map sets, mobile GPU compatibility and existing-system overlap must be checked before import.
- Existing 37 WAV files remain present; their original archive licence provenance is not yet cleared in the root asset register.

## Next acquisition queue

1. Resolve exact Poly Haven and ambientCG item IDs and download small test PBR sets (sand, grass, soil, forest floor, wet mud, rock, snow).
2. Download one or two CGBookcase alternatives only for missing material categories.
3. Select a small number of realistic models from Sketchfab/Quaternius only after licence, topology, UV, PBR and rig inspection.
4. Obtain Sonniss GDC bundle and select only useful game-ready clips; preserve its current licence version and filenames.
5. Evaluate Rapier, BVH, glTF Transform, meshoptimizer and KTX2 against current systems before adding packages.
7. Evaluate Yuka and three-pathfinding separately for wildlife/NPC navigation; compare cannon-es against Rapier and current physics before selecting one.
6. Record every downloaded file with creator, exact page URL, licence, version/date, file hash, size, and runtime use.

## Future update rule

Whenever a new source is found, append it once and update the counts. When an actual file is downloaded, record it in the imported asset inventory and licence manifest. When the runtime begins using it and tests pass, change its status to integrated. Keep the three counts separate.


## New source entries added on 2026-12-29 — audio/VFX/animation expansion (14)

| # | Resource | Type | Licence / condition | COX'S LAND use |
| ---: | --- | --- | --- | --- |
| 27 | SFXFree / sfxfree.com | Large sound-effects library | Provider describes CC0; verify exact asset and current terms | Wildlife, vehicles, footsteps, UI, ambience |
| 28 | Pixabay | SFX, music, video, images, 3D | Pixabay Content License; commercial use/modification, no standalone redistribution | Environment and wildlife audio; selected media |
| 29 | Mixkit Sound Effects | Game SFX | Mixkit Sound Effects Free License permits video games; no standalone redistribution | Foley, wildlife, impacts, UI |
| 30 | Meta Open Sound | Instruments and game/VR SFX | Instruments CC0; Oculus Audio Pack CC BY 4.0; folder-specific notices | UI/game feedback, prototypes |
| 31 | FilmCow | Creator sound library | Creator states commercial use; verify current official download terms per clip | Foley, comedy/character SFX |
| 32 | DailySounds | Game SFX | Creator states commercial game use; verify current first-party licence | UI, impacts, ambience |
| 33 | Free SFX Library | Aggregated GitHub audio collection | Per-file CC0/public domain/Unlicense; retain upstream provenance | SFX discovery and curated imports |
| 34 | YouTube Audio Library | Music/SFX for videos | YouTube video use guidance; not a general game licence | Promotional videos only unless separately cleared |
| 35 | Rokoko mocap | Humanoid motion capture | Published packs allow commercial projects; verify download-specific terms | Humanoid animation retargeting |
| 36 | BabylonJS Assets | Models, particles, textures, sounds | Repository root CC BY 4.0 unless folder says otherwise; docs describe CC0 for many assets | Particle, sound and model references |
| 37 | itch.io VFX/animation discovery | Animated/VFX asset packs | Per item; CC0 filter is discovery only | Weather, combat, impact and UI effects |
| 38 | Mint CC0 models | 3D models | Catalogue states CC0 1.0; verify individual listing | Trees, props, fish, terrain objects |
| 39 | SceneCrate | Photogrammetry GLB scans | Selected models CC0 1.0; verify each model | Mossy rocks, ferns, plants, animals |
| 40 | GameDev Market | Mixed creator assets | Per listing; marketplace has free and paid assets | Audio, animation, VFX, UI, props |

**Cumulative catalogue after first sweep:** 40 distinct provider/project entries (10 original + 16 previous expansion + 14 audio/VFX/animation expansion). The prior 16-entry expansion count remains unchanged. This is a source catalogue count, not a downloaded-file count.

## Audio/VFX/animation expansion — import status

- New source entries registered: 14.
- New binary files downloaded in this expansion: 0.
- New runtime assets integrated in this expansion: 0.
- New runtime dependencies added in this expansion: 0.
- YouTube/Instagram/Facebook/social content: discovery only; no ripping or assumed reuse rights.
- SoundReality YouTube channel points to Pixabay; count Pixabay once and follow the exact Pixabay asset licence.
- Mixkit free SFX may be used in games under its SFX licence; Mixkit free stock music is explicitly not permitted in video games.
- YouTube Audio Library is listed for promotional video workflows only, not in-game audio absent a separate game licence.

## New documentation for this expansion

- `docs/SOUND_VFX_ANIMATION_SOURCE_CATALOG.md` — detailed audio-first source list, VFX/animation targets, social-media copyright rules and import priorities.
- Existing `docs/THIRD_PARTY_ASSET_AND_CODE_REGISTER.md`, `docs/RESOURCE_ACQUISITION_LEDGER.md` and `ASSET_LICENSES.md` updated.
- Backup branch created before the documentation writes: `backup/pre-audio-vfx-animation-expansion-2026-12-29`.


## Corrected cumulative totals after audio/VFX/animation expansion

The cumulative source count after the first audio/VFX/animation sweep was **40**: 10 initial entries + 16 previous expansion entries + 14 entries added in that sweep. A second sweep added 5 more entries, bringing the current total to **45**. The source catalogue now includes 12 code/tool groups and 33 asset/provider groups. The first audio/VFX/animation sweep added entries 27–40; the second sweep added entries 41–45.

For this latest expansion specifically:
- New source entries: 14.
- New detailed source-catalog document: 1.
- Existing documents updated: 3 (source register, this ledger, root asset licence summary).
- Backup branch created before changes: 1.
- Third-party binary assets downloaded: 0.
- Third-party runtime assets integrated: 0.
- Third-party code dependencies added: 0.
- Automated CI: not yet verified for the latest documentation commits.


## Second audio/animation/VFX sweep — five additional entries (2026-12-29)

| # | Resource | Type | Licence / condition | COX'S LAND use |
| ---: | --- | --- | --- | --- |
| 41 | 99Sounds | Sound libraries | Publisher states royalty-free commercial/non-commercial; check each pack terms | Cinematic SFX, field recordings, rain/ambience |
| 42 | KinemIQ | Humanoid animation/mocap | 35 clips CC0; larger library mixes CC0, CC BY 4.0 and CC BY 3.0 | GLB/FBX humanoid locomotion/combat |
| 43 | CMU Graphics Lab Mocap Database | Motion capture dataset | Commercial products allowed under stated terms; do not resell data directly; verify recording notes | Animation reference and motion source |
| 44 | Brackeys VFX Bundle | Particle textures, flipbooks, sprite sheets | Listing says CC0; inspect included original creator notices | Combat, dust, smoke, fire and impact effects |
| 45 | ThreeJS Water | Three.js water demo/code | Licence not confirmed in this review; reference only, no copying | Water shader/simulation research |

**Updated cumulative source catalogue: 45 entries** (10 initial + 16 previous + 14 first audio/VFX expansion + 5 second sweep). These five additions are source references only; they do not change binary-download or runtime-integration counts.


## Final accounting after the second sweep

- Cumulative source/provider/project entries: **45**.
- Initial catalogue: 10.
- Previous expansion: 16.
- First audio/VFX/animation sweep: 14.
- Second sound/mocap/VFX sweep: 5.
- Code/tool groups: 12.
- Asset/model/texture/animation/audio source groups: 33.
- New binaries downloaded in both sweeps: 0.
- New assets integrated into runtime in both sweeps: 0.
- New runtime code dependencies added: 0.
- The latest sweep updated four documentation files; no game source code or runtime asset files were modified.
