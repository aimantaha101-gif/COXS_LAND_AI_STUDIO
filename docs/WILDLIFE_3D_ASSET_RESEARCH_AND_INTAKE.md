# COX'S LAND — Wildlife 3D Asset Research & Intake Library

Research snapshot: 2026-12-29. Target engine: Godot 4 / GLB first. Target devices include low-memory Android phones.

## Purpose and rules

This is a curated shortlist, not a claim that assets are already downloaded, imported, rigged, or playable. The exact Mint Red Crab and Spotted Hyena pages were inspected in this research pass; Mint advertises a separate free animated hyena GLB with 11 motion clips. The matching TypeScript registry is `src/systems/gameplay/wildlifeAssetCatalog.ts`.

Before shipping any asset:
1. Open the exact individual model/download page and verify the license applies to that exact file.
2. Save the license text, author, source URL, download date, file hash, and attribution text (if required) in the asset's own metadata record.
3. Download to a staging folder; inspect mesh, UVs, textures, material count, scale, orientation, skeleton, animation clips, and dependencies in Blender/Godot.
4. Run a security/format sanity check; never execute bundled scripts or installers from an asset archive.
5. Optimize mesh/texture/LOD and test on target Android hardware.
6. Keep original source files and a clear license record. Do not redistribute source packs if the source license forbids it.

Priority is CC0, then permissive commercial-use licenses, then CC BY with attribution. Do not use editorial-only assets or unclear/restricted licenses. A free download is not automatically a free commercial game license.

## Strong first candidates

| Game species / role | Candidate source | Available evidence | License / caveat |
|---|---|---|---|
| Horse | [Vinish.Dev Animals](https://vinish.dev/free-3d-models/animals) | GLB/glTF, Idle/Walk/Run, about 7.3k triangles | CC BY 4.0; attribution required |
| Deer | [Vinish.Dev Animals](https://vinish.dev/free-3d-models/animals) | Stag, Idle/Walk/Run, about 6.9k triangles | CC BY 4.0; attribution required |
| Asian elephant | [Mint Jungle/Rainforest](https://mint.gg/free-3d-models/collection/jungle-and-rainforest-animals) | Asian Elephant listed; GLB | CC0 collection claim; verify exact model page |
| Monkey | [Mint Jungle/Rainforest](https://mint.gg/free-3d-models/collection/jungle-and-rainforest-animals) | Monkey and Capuchin listed; GLB | CC0 collection claim; climbing/branch IK likely custom |
| Spotted hyena | [Exact Mint Hyena model](https://mint.gg/free-3d-models/spotted-hyena) | Static GLB: 19,198 triangles / 2.4 MB; separate free animated GLB advertised with 24-bone rig and 11 clips: Idle, LookAround, Walk, Trot, Run, Eat, Attack, Hit, Call, Jump, Die | CC0 1.0; use the animated file candidate, inspect actual downloaded clips; no claim it is imported yet |\n| Striped hyena | [Mint Predators](https://mint.gg/free-3d-models/collection/bears-wolves-foxes) | Striped Hyena listed as alternate model | CC0 collection claim; exact individual page still to inspect |
| Fox / bear | [Mint Predators](https://mint.gg/free-3d-models/collection/bears-wolves-foxes) | Red Fox and several bear types listed | CC0 collection claim; choose island-appropriate species |
| Bengal tiger | [Mint Jungle/Rainforest](https://mint.gg/free-3d-models/collection/jungle-and-rainforest-animals) | Bengal Tiger listed | CC0 collection claim; tigress may be a material/mesh variant |
| Crow / raven | [Mint Garden Birds](https://mint.gg/free-3d-models/collection/garden-birds) | Crow and Raven listed | CC0 collection claim; verify flying rig/clips |
| Parrot | [Mint Parrots](https://mint.gg/free-3d-models/collection/parrots) | African Grey, macaw and other parrots listed | CC0 collection claim; choose local tropical appearance |
| Kite / raptor | [Mint Birds & Raptors](https://mint.gg/free-3d-models/collection/birds-eagles-and-owls) | Raptor/eagle/falcon models listed | Exact local kite species not yet verified |
| Fish, coral, crab, turtle, shells | [Low Poly Underwater Pack](https://reodesuxz.itch.io/low-poly-underwater-pack) | 30 assets; GLB/FBX/OBJ/Blend; clownfish, pufferfish, jellyfish, crab, turtle, shark, shells, coral | Page says free commercial use/no attribution; no resale or redistribution |
| Animated fish / sea turtle / crab | [Vuena Ocean Sea Life Free Sample](https://vuena.itch.io/ocean-sea-life-free-sample) | GLB/FBX; fish and turtle 13 clips each; crab 12 clips; Godot demo is mentioned for the separate full add-on | Sample files CC0; sample license only covers those 3 animals |
| Bright red shore crab | [Exact Mint Red Crab model](https://mint.gg/free-3d-models/red-crab) | Realistic static GLB: 18,912 triangles, 1.7 MB, 3 embedded textures; optional low-poly versions at 800 or 1,998 triangles | CC0 1.0; no rig or animation, so add limb rig/walk cycle; scale down from delivered dimensions before beach placement |
| Snail | [Grab3D Cute Snail](https://grab3d.com/models/animals/cute-snail/) | GLB/FBX/Blend; approx 11.4k triangles; static pose | CC0 claim; needs crawl/feelers animation and realism pass |
| Marine species expansion | [Mint Marine Animals](https://mint.gg/free-3d-models/collection/marine-and-aquatic-animals) | Large GLB collection; sea turtles, crabs, fish, octopus, seagulls and more | CC0 collection claim; check each model individually |

## Coverage gaps / custom work

- Shalik/common myna and hill myna (elai-moyna): no exact matching source asset verified in this first pass. Search more; if none is suitable, create a new model or adapt a legally usable generic bird mesh.
- Local kite species: a generic raptor is not automatically the right species. Confirm species and silhouette before selecting.
- Bright red crab: use the Red Crab candidate as first choice. If its geometry is good but the red is not vivid enough, create a material variant only after confirming modification rights. Preserve a high-contrast scarlet-red shell/claws against pale sand.
- Snail: candidate is static and stylized; add slow crawl, feeler motion, shell/body contact and damp shoreline material.
- Monkey: a static monkey model is not enough. Build branch grip points, climb/hang/leap/land states, ground locomotion and banana interaction.
- Hyena: build sniff/trail-to-corpse detection, pack coordination, threat display and aggressive chase/attack independently of the model.
- Fish: add underwater schooling, depth bands, obstacle avoidance, flee response, feeding and surface/light response.
- Turtle: add swim, beach crawl, nest/egg behavior only if intended by game design.
- All species: habitat spawn rules, audio, interaction, combat response, LODs, impostors/culling and target-device performance still need implementation.

## Intake folder convention

Once actual downloads are obtained, keep them organized as:

```text
assets/wildlife/
  mammals/{horse,deer,monkey,elephant,hyena,fox,bear,tiger}/
  birds/{crow,parrot,shalik,kite,elai_moyna}/
  marine/{fish,sea_turtle}/
  shoreline/{red_crab,snail,shells}/
  _licenses/
  _source_archives/
```

Each imported asset should include a small `ASSET_SOURCE.md` with:
- exact source page and individual model URL
- creator / publisher
- license name and license URL
- required attribution (if any)
- download date and original filename
- SHA-256 checksum
- modifications made
- rig and animation inventory
- optimization notes and approved game uses

## Import and optimization acceptance checklist

- [ ] Exact file license verified and recorded.
- [ ] GLB import works in the project's Godot/Three.js pipeline.
- [ ] Correct real-world scale, forward axis and ground pivot.
- [ ] Materials/textures load without missing dependencies.
- [ ] Rig and animation clips inspected; no clip is assumed from a preview image.
- [ ] Static mesh fallback exists if animation import fails.
- [ ] LOD0/LOD1/LOD2 and shadow policy prepared.
- [ ] Collision uses simplified shapes, not detailed render mesh.
- [ ] No excessive material slots or 4K textures on small wildlife.
- [ ] At least one target Android performance test completed.
- [ ] Asset source and license record committed alongside the asset.

## Research sources opened for this snapshot

- Mint animal, mammal, jungle, predator, marine, bird and crab collections.
- Vinish.Dev animal and sea-life libraries.
- itch.io Low Poly Underwater Pack and Vuena Ocean Sea Life Free Sample.
- Grab3D snail model page.
- Sketchfab license guidance: editorial licenses can prohibit commercial/promotional use; inspect the actual license of every chosen model.

This document is an intake shortlist. It does not assert that any remote model file has been downloaded, bundled into the repository, or wired into gameplay.
