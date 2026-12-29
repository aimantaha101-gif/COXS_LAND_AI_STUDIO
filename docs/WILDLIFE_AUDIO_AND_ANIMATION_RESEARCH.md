# COX'S LAND — Wildlife Audio & Animation Asset Research

Research snapshot: 2026-12-29. This is a candidate-source index, not a statement that files have been downloaded or integrated.

## Sound sources

| Source | What is useful | License / caution |
|---|---|---|
| [Freesound Designer's Choice Animal UCS Pack](https://freesound.org/people/designerschoice/packs/43408/) | Broad animal library: amphibians, aquatic animals, wild cats/dogs, horses, insects, primates, reptiles and wildlife | Pack says royalty-free for personal/commercial work; verify the pack's actual terms and each sound's provenance before shipping |
| [WildCalls CC0](https://github.com/baziez/free-effects/tree/main/WildCalls) | Bird and wild-animal calls, MP3/WAV | Repository says CC0; preserve source/file record |
| [Pixabay tropical jungle ambience](https://pixabay.com/sound-effects/nature-029192-jungle-tropical-birds-and-insects-67665/) | Tropical birds and insects forest ambience | Pixabay Content License; ambience bed, not a species-specific animal vocalization |
| [BigSoundBank sea waves and tern calls](https://bigsoundbank.com/mer-vagues-moyennes-et-mouettes-s0267.html) | Shoreline waves plus seabird calls | CC0 page; useful beach ambience |
| [SFXMint Animal Calls](https://sfxmint.com/sets/animal-calls) | 64 WAV/MP3/OGG cues, JSON event map; listed horse neigh, owl hoot, songbird chirp, frog, wolf, lion etc. | CC0 stated; only covers listed species/actions |
| [AHTu20 Free Animals & Creatures](https://ahtu20.itch.io/free-animals-creatures-40-sfx) | 40 cues: wildlife, birds, critters, sea life, attack/hurt/death and forest-bird ambience | Verify the actual pack license and files before inclusion |
| [Enchanted Zoo sound credits](https://enchantedzoo.com/credits.html) | Index of animal sounds and their Freesound sources, including bear, elephant, horse, primates and birds | Listed items are stated CC0; follow each original recording link and verify it |

Important: Freesound has CC0, CC BY and CC BY-NC sounds. CC BY-NC is not suitable for a commercial game. Never assume an entire search result or pack has one license; verify the exact sound file. See [Freesound license FAQ](https://freesound.org/help/faq/).

## Animation sources

| Source | Species / clips | License / technical note |
|---|---|---|
| [Mint Spotted Hyena Animated GLB](https://mint.gg/free-3d-models/spotted-hyena) | Idle, LookAround, Walk, Trot, Run, Eat, Attack, Hit, Call, Jump, Die | CC0 advertised; 24-bone rig; inspect downloaded archive |
| [Vinish.Dev Animals](https://vinish.dev/free-3d-models/animals) | Horse and deer; Idle, Walk, Run | CC BY 4.0; attribution required |
| [Vuena Ocean Sea Life sample](https://vuena.itch.io/ocean-sea-life-free-sample) | Fish 13 clips, sea turtle 13 clips, crab 12 clips | CC0 sample; only sample assets are covered |
| [Vuena Free Rigged Low Poly Pets](https://vuena.itch.io/blocky-pets-free) | Fox and owl samples; 13 clips each, including idle/walk/run-or-fly/eat/attack/call/hit/death; mobile LOD | CC0; cat/fox/owl sample plus pig/sheep/cow bonus |
| [Gobkit free animal packs](https://gobkit.itch.io/) | Across different packs: Asian elephant, chimpanzee, tiger, parrotfish, goldfish, shark, owl, seal, whale and more; idle/attack/dead/walk | CC0 stated. Some actions are baked sequentially on one track, so read README and slice exact frame ranges |
| [KinemIQ free game animations](https://kinemiq.itch.io/free-game-animations) | 35 CC0 humanoid clips: idle, walk, run, jump, climb, hit, death, etc. | Generic humanoid motion only, not an animal pack; use only if skeleton/retargeting is appropriate |

## COX'S LAND sound event design

Create separate event names, rather than playing a continuous sound on every animal:
- `animal.<species>.idle`
- `animal.<species>.call`
- `animal.<species>.walk`
- `animal.<species>.run`
- `animal.<species>.eat`
- `animal.<species>.hurt`
- `animal.<species>.attack`
- `animal.<species>.death`
- `animal.<species>.swim` (aquatic species)
- `environment.jungle.ambience`, `environment.beach.waves`, `environment.underwater.ambience`

Implementation rules:
1. Randomize pitch and volume slightly, with per-event cooldowns to avoid repetitive identical calls.
2. Use distance attenuation and directional audio; distant calls should be quieter and less detailed.
3. Add 3D positional audio for calls, footsteps, splashes and attacks; ambience beds can be area-based.
4. Footsteps depend on surface: sand, wet sand, rock, grass, mud, shallow water and forest floor.
5. Use species-appropriate calls; do not use wolf/lion sound as a fake hyena/deer/monkey call.
6. If an exact species recording is missing, create a clearly labeled temporary sound design placeholder; do not misrepresent it as a real recording.
7. Use audio compression/streaming appropriately and avoid loading every sound into RAM at once on low-end Android.

## Animation integration rules

- Inspect every GLB/FBX skeleton, clip name, clip duration, root motion and frame rate after download.
- Map source clips to the project's animation state machine; never assume names or skeleton compatibility.
- Create missing actions (trot, gallop, climb, perch, peck, forage, swim, crab scuttle) only when the source pack lacks them.
- Keep source files and original license/attribution in `assets/wildlife/_licenses`.
- Add mobile LODs, low-resolution textures and simplified collision before large-scale spawning.
- Test transitions, foot contact, root motion, scale and looping in-engine.

## Status

The matching source registry is `src/systems/gameplay/wildlifeAudioAnimationCatalog.ts`. All entries remain research candidates until their actual files have been downloaded, checked, imported and tested. No sound or animation has been added to live gameplay by this research document alone.
