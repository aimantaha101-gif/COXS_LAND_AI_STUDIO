# COX'S LAND — Developer Resource Acquisition Ledger

This is the running, dated count of external game-development resources researched and saved for the project. It deliberately separates a source reference from an asset binary and from a feature actually integrated into the game.

## Current totals

**Last updated:** 2026-12-29

| Metric | Total |
| --- | ---: |
| Distinct source/library entries catalogued | 26 |
| New source entries added on 2026-12-29 in this expansion | 16 |
| Previously catalogued source entries carried forward | 10 |
| Code/tool source groups in the catalogue | 12 |
| Asset/model/texture/animation/audio source groups | 14 |
| New third-party binary assets downloaded into this repository in this expansion | 0 |
| New third-party assets integrated into the live game in this expansion | 0 |
| New documentation files created in this expansion | 1 |
| Existing documentation files updated in this expansion | 2 |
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
