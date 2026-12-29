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
