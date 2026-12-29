# COX'S LAND — Wildlife Asset Download Shortlist
Date: 2026-12-29
Branch: feature/environment-first-22-2026-12-29

## Important status
This is a source and licensing shortlist, not proof that binary assets have been downloaded or imported. No GLB/FBX/WAV/MP3 files are included by this commit. Each file must still be downloaded, inspected (mesh, skeleton, animation clips, texture size, scale, license), optimized, and integrated before being marked installed.

## Priority model candidates

| Priority | Species | Candidate/source | Format / published facts | License | Decision |
|---|---|---|---|---|---|
| P0 | Bengal tiger | https://mint.gg/free-3d-models/collection/jungle-and-rainforest-animals | GLB; about 19.7k triangles; static candidate | CC0 claimed by source | Inspect anatomy/texture; obtain a separate tigress model or verify a genuine female variant. |
| P0 | Asian elephant | https://mint.gg/free-3d-models/collection/jungle-and-rainforest-animals | GLB; about 18.4k triangles; static candidate | CC0 claimed by source | Inspect trunk/ear/tusk anatomy; create adult/medium/calf only from appropriately scaled/rigged assets, not arbitrary scaling alone. |
| P0 | Monkey | https://gobkit.itch.io/gobkit-free-animal-pack-vol-6 | GLB; Proboscis monkey; shared rig, idle/attack/dead/walk clips | CC0 claimed by source | Strong candidate for tree-climbing foundation, but branch traversal and banana interaction need custom AI/animation. |
| P0 | Spotted hyena | https://mint.gg/free-3d-models/spotted-hyena | Static GLB 2.4 MB / 19,198 tris; source also advertises a separate animated GLB with 24 bones and 11 clips | CC0 claimed by source | Prefer animated download; verify actual file and clips. |
| P0 | Deer | https://vinish.dev/free-3d-models/animals | GLB; 6,928 tris; Idle/Walk/Run | CC BY 4.0 | Good low-poly mobile candidate; add required credit. |
| P1 | Horse | https://vinish.dev/free-3d-models/animals | GLB; 7,344 tris; Idle/Walk/Run | CC BY 4.0 | Candidate for riding only after mount/dismount and rider alignment work. |
| P1 | Fox / bear | https://mint.gg/free-3d-models/collection/bears-wolves-and-forest-wildlife | GLB wildlife models; individual specs vary | CC0 claimed by source | Verify exact species and rig; static variants need animation pipeline. |
| P1 | Sea turtle / crab / clownfish | https://vuena.itch.io/ocean-sea-life-free-sample | GLB/FBX; rigged; 13/12/13 clips; mobile LOD meshes advertised | CC0 | Strong marine candidates; visual style is stylized/toy-like, so check consistency with game art. |
| P1 | Tiger / elephant / deer / monkey low-poly prototypes | https://models.codelove.in/models/cube-pets-animal-tiger/ ; https://models.codelove.in/models/cube-pets-animal-elephant/ ; https://models.codelove.in/models/cube-pets-animal-deer/ ; https://models.codelove.in/models/cube-pets-animal-monkey/ | Very low-poly static GLBs; separate pack advertises 10 animations | CC0 claimed by source | Use only as lightweight placeholders/prototypes; likely too stylized/simple for final realistic wildlife. |

## Audio shortlist

| Sound need | Candidate | Format / license | Notes |
|---|---|---|---|
| Tiger growl/roar | https://sfxmint.com/sounds/short-tiger-roar-02 ; https://sfxmint.com/sounds/short-tiger-roar-06 | MP3/WAV; CC0 claimed | AI-generated; use as temporary/game SFX only after listening and checking quality. |
| Elephant calls, monkey chatter, bird calls, bear growl, horse, tiger | https://sfxmint.com/sets/animal-calls | WAV/MP3/OGG; CC0 claimed | Individual cue pages should be checked; source lists 64 sounds in 5 groups. |
| Jungle bird/monkey/insect ambience | https://soundspool.com/sounds/jungle-2 | WAV; CC0 listed on source | 7-second stereo ambience; loop carefully to avoid obvious repetition. |
| More real wildlife recordings | https://github.com/baziez/free-effects/tree/main/WildCalls | MP3/WAV; repository README says CC0 | Inspect each recording and metadata; do not assume every third-party file in unrelated packs is CC0. |

## Implementation gates before any asset is marked installed
1. Download the actual binary file and preserve its original license/README.
2. Verify GLB opens; inspect mesh count, triangle count, materials, texture dimensions, scale, axis/orientation, skeleton and named animation clips.
3. For skinned models, test GLTFLoader + AnimationMixer in the actual Three.js runtime. Do not assume all rigs share bone names.
4. Build per-species animation mapping and crossfades; add locomotion speed synchronization and cleanup.
5. Add habitat-based spawning, navigation, species-specific behavior and threat/interaction states from the existing ability profiles.
6. Add distance-based positional audio, randomized variants and loop-safe ambience.
7. Generate LODs, reduce texture memory, test culling and Android 3–5 GB RAM performance.
8. Only then update the asset catalog status from candidate to downloaded/validated/integrated.

## Project-specific requirements to preserve
- Deer: widespread in natural non-urban terrain, forest/jungle and forest-edge beaches; rare near towns.
- Elephants: forest habitat; adult/medium/calf sizes must be anatomically credible.
- Monkeys: tree-rich forests/mountains; ground and branch movement, banana interaction, defensive response.
- Hyenas: dense jungle; pack behavior and investigation of unburied animal corpses.
- Tiger and tigress: distinct appropriate models/variants, high durability and dangerous counterattacks.
- Red crabs: conspicuous groups on rocky white-sand beaches.
- Marine wildlife: fish, sea turtles, snails and coastal creatures.
- Mobile target: maintain performance on 3–5 GB RAM devices.

## Source verification caveat
The facts and licenses above are based on the linked source pages' published descriptions. They are not independent legal verification. Re-check the license attached to the exact downloaded file before shipping, especially for CC BY assets (credit required). Avoid CC BY-NC assets for a commercial game.
