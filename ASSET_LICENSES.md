# Asset licenses

This file distinguishes assets actually present in the repository from candidates that have only been researched.

## Imported or integrated assets

| Asset ID | File / location | Source | License | Status |
| --- | --- | --- | --- | --- |
| — | — | — | — | No third-party 3D models or PBR textures have been imported and licence-cleared yet. |

## Existing audio files requiring provenance review

| Asset group | File / location | Source information | License | Status |
| --- | --- | --- | --- | --- |
| Imported audio batch (37 WAVs) | `public/audio/imported/part-1` through `part-4` | Inventory and hashes: `public/audio/IMPORTED_AUDIO_INVENTORY.json`; purpose notes: `docs/IMPORTED_AUDIO_PURPOSE_GUIDE.md` | Exact original archive licence not recorded here | Files exist; do not treat as commercial-use cleared until the source licence is verified. |

## Researched candidates — not yet imported

See `docs/THIRD_PARTY_ASSET_AND_CODE_REGISTER.md` for source URLs, licence notes, limitations and acquisition order.

| Candidate | Source | Licence | Status |
| --- | --- | --- | --- |
| PBR textures, HDRIs, 3D models | Poly Haven | CC0 | Researched; no binary imported in this change |
| PBR textures, HDRIs, 3D assets | ambientCG | CC0 | Researched; no binary imported in this change |
| Procedural vegetation code | yomotsu/vegetation | MIT | Audited as a candidate; not integrated (stylized output) |
| Procedural terrain code | HackettYam/threejs-terrain-generator | MIT | Reference only; not integrated |
| Game sound effects | Sonniss GDC 2026 | Sonniss GDC Bundle License | Researched; archive not downloaded/imported |
| Individual sound effects | Freesound | Per-item CC0 / CC-BY / CC-BY-NC | Only individually verified CC0 or properly attributed CC-BY candidates may be used |
| glTF sample models | Khronos glTF Sample Assets | Per-model licence | Testing/reference only until individual licence is checked |

**Rule:** A researched candidate is not an imported asset. Do not change this table to “integrated” until the actual file exists, its licence and provenance are recorded, and it passes project validation.


## Additional researched candidates (not imported)

The 2026-12-29 expansion added 11 source entries to `docs/THIRD_PARTY_ASSET_AND_CODE_REGISTER.md`: Kenney, Quaternius, CGBookcase, Sketchfab, Adobe Mixamo, Rapier, three-mesh-bvh, meshoptimizer, glTF Transform, Howler.js, and Basis Universal/KTX Software.

These are reference candidates only. No binary asset or runtime dependency from these sources was added in that expansion. Apply each pack's exact licence and technical checks before importing. In particular:
- Kenney's All-in-1 mega-bundle is paid; do not label it free. Check each individual pack's licence.
- Quaternius packs can be CC0 or QAL; inspect the included licence. QAL prohibits standalone redistribution of the asset itself.
- Sketchfab models have per-model licences.
- Mixamo rights are governed by Adobe's current terms.
- Basis Universal/KTX Software includes third-party components with separate notices/licences.
- OpenGameArt remains a per-item watch-list and is not counted among the 21 catalogued source entries.

See `docs/RESOURCE_ACQUISITION_LEDGER.md` for the cumulative count and actual download/integration totals.


## Five additional researched candidates (2026-12-29)

- Blendkit — Royalty Free or CC0 per asset; see exact item licence.
- ZapSplat — Basic commercial use requires attribution; see account tier and exact item terms.
- Yuka — MIT game-AI library; not integrated.
- cannon-es — MIT physics engine; alternative candidate, not integrated.
- three-pathfinding — MIT Three.js navmesh toolkit; not integrated.

These entries are recorded as research references only. No package or binary was imported. Current cumulative source catalogue: 26 entries; 16 added on 2026-12-29. See `docs/RESOURCE_ACQUISITION_LEDGER.md`.


## Additional audio, VFX and animation candidates — researched 2026-12-29

All entries below are references only; no new binaries were downloaded or integrated in this update.

| Candidate | Source | Licence / restrictions | Status |
| --- | --- | --- | --- |
| SFX library | SFXFree | Provider describes CC0; verify exact asset page/current terms | Research only |
| Sound effects and media | Pixabay | Pixabay Content License; commercial use and modification, no standalone redistribution | Research only |
| Game sound effects | Mixkit | Sound Effects Free License permits games; free stock music licence excludes games | Research only |
| Instruments and game/VR SFX | Meta Open Sound | Instrument folders CC0; Oculus Audio Pack CC BY 4.0 | Research only |
| Creator sound library | FilmCow | Creator states commercial use; verify official current terms per clip | Research only |
| Game sound effects | DailySounds | Creator states commercial game use; confirm first-party licence before import | Research only |
| Curated SFX archive | Free SFX Library | Per-file CC0/public domain/Unlicense; preserve upstream provenance | Research only |
| Promotional-video audio | YouTube Audio Library | YouTube video use guidance only; no general game licence | Video workflow only |
| Motion capture | Rokoko | Published collections allow commercial projects; verify downloaded pack terms | Research only |
| Models/particles/sounds | BabylonJS Assets | Root CC BY 4.0 unless folder says otherwise; verify each folder | Research only |
| Animated VFX | itch.io | Per item; CC0 tag is not a blanket guarantee | Research only |
| 3D models | Mint | Catalogue states CC0 1.0; verify item page | Research only |
| 3D scans | SceneCrate | Selected assets CC0 1.0; verify item page | Research only |
| Mixed game assets | GameDev Market | Per listing; free and paid items coexist | Research only |

**Social media rule:** YouTube, Facebook, Instagram, TikTok and other social posts are not licences. Never download/rip and reuse a creator's content in the shipped game unless the exact original asset page grants game/commercial rights or the creator gives written permission.

See `docs/SOUND_VFX_ANIMATION_SOURCE_CATALOG.md` and `docs/RESOURCE_ACQUISITION_LEDGER.md` for full source notes and cumulative accounting.


## Second audio/animation/VFX sweep — candidates not imported

| Candidate | Source | Licence / restrictions | Status |
| --- | --- | --- | --- |
| Sound design packs | 99Sounds | Publisher states royalty-free commercial use; verify each pack/readme | Research only |
| Game animation/mocap | KinemIQ | 35 clips CC0; larger library includes CC BY 4.0 and CC BY 3.0 clips | Research only |
| Motion capture data | CMU Graphics Lab | Commercial products allowed under stated terms; no direct resale of data | Research only |
| Particle/VFX textures | Brackeys VFX Bundle | Listing states CC0; check included original creator notices | Research only |
| Three.js water rendering demo | ThreeJS Water | Licence not confirmed; do not copy or ship until verified | Reference only |

