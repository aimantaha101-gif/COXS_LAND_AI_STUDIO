/**
 * External wildlife audio and animation research registry.
 * Research candidates only: downloads/imports/in-game playback are not complete.
 */
export type WildlifeAudioLicense = 'CC0' | 'Pixabay Content License' | 'royalty-free-commercial-verify-pack' | 'mixed-CC-licenses-check-each-file';
export type WildlifeAudioCandidate = {
  id: string;
  category: 'animal-call' | 'footstep' | 'movement' | 'impact' | 'environment';
  speciesOrScene: string;
  source: string;
  url: string;
  license: WildlifeAudioLicense;
  notes: string;
};
export const WILDLIFE_AUDIO_CANDIDATES: readonly WildlifeAudioCandidate[] = [
  { id: 'freesound-animal-pack', category: 'animal-call', speciesOrScene: 'mixed wildlife, mammals, birds, reptiles, aquatic animals, insects', source: 'Freesound Designer Choice UCS Animal Pack', url: 'https://freesound.org/people/designerschoice/packs/43408/', license: 'royalty-free-commercial-verify-pack', notes: 'Curated collection says royalty-free for personal and commercial projects; check pack page and individual source/license metadata before bundling.' },
  { id: 'wildcalls-cc0', category: 'animal-call', speciesOrScene: 'wild birds and animals', source: 'WildCalls CC0 sound collection', url: 'https://github.com/baziez/free-effects/tree/main/WildCalls', license: 'CC0', notes: 'MP3/WAV bird and wild-animal recordings; repository states CC0. Verify each file and retain provenance.' },
  { id: 'pixabay-jungle-ambience', category: 'environment', speciesOrScene: 'tropical birds and insects', source: 'Pixabay Jungle Tropical Birds and Insects', url: 'https://pixabay.com/sound-effects/nature-029192-jungle-tropical-birds-and-insects-67665/', license: 'Pixabay Content License', notes: 'Free MP3 ambience; use as distant jungle bed, not as individual species vocalization.' },
  { id: 'bigsoundbank-sea-waves-terns', category: 'environment', speciesOrScene: 'sea waves and seabirds', source: 'BigSoundBank Sea Waves with Tern Calls', url: 'https://bigsoundbank.com/mer-vagues-moyennes-et-mouettes-s0267.html', license: 'CC0', notes: 'CC0 shoreline ambience; good for beach/wave layer, not a substitute for local bird species calls.' },
  { id: 'sfxmint-animal-calls', category: 'animal-call', speciesOrScene: 'wolf, lion, horse, owl, songbird, frog and other listed calls', source: 'SFXMint Animal Calls', url: 'https://sfxmint.com/sets/animal-calls', license: 'CC0', notes: '64 WAV/MP3/OGG cues and sounds.json event map; only use species/actions actually listed. Does not cover every COXS LAND species.' },
  { id: 'ahtu20-animal-creatures', category: 'animal-call', speciesOrScene: 'wildlife, birds, critters, sea life', source: 'AHTu20 Free Animals & Creatures 40 SFX', url: 'https://ahtu20.itch.io/free-animals-creatures-40-sfx', license: 'royalty-free-commercial-verify-pack', notes: '40 cues including forest-bird ambience, wildlife, critters, sea life and attack/hurt/death sounds; verify license on download page.' },
  { id: 'hyena-laugh-cc0', category: 'animal-call', speciesOrScene: 'spotted hyena laugh', source: 'Freesound HyenaLaugh1', url: 'https://freesound.org/people/sounagix/sounds/680844/', license: 'CC0', notes: 'Short 2.39-second hyena laugh; useful as one call variation, but not a complete hyena vocal set.' },\n  { id: 'deer-call-cc0', category: 'animal-call', speciesOrScene: 'deer call', source: 'Freesound Deer Call_1_s', url: 'https://freesound.org/people/ferventtorpor/sounds/696774/', license: 'CC0', notes: 'Very short 0.207-second game-call sample; verify timbre and whether suitable as natural deer vocalization.' },\n  { id: 'elephant-trumpet-cc0', category: 'animal-call', speciesOrScene: 'elephant trumpet and growl', source: 'Freesound Elephant Trumpets Growls', url: 'https://freesound.org/people/D.jones/sounds/527845/', license: 'CC0', notes: '2-second elephant trumpet/growl recording; good candidate for elephant call event.' },\n  { id: 'crab-legs-cc0', category: 'footstep', speciesOrScene: 'crab legs scuttling on hard surface', source: 'SoundSpool / Freesound Crab Legs', url: 'https://soundspool.com/sounds/crab-legs', license: 'CC0', notes: '11-second close recording of crustacean-leg sounds made with nails; useful as stylized crab movement foley, not a field recording.' },\n  { id: 'enchantedzoo-cc0-sound-index', category: 'animal-call', speciesOrScene: 'bear, elephant, horse, primates, birds and other animals', source: 'Enchanted Zoo CC0 animal sound credits index', url: 'https://enchantedzoo.com/credits.html', license: 'CC0', notes: 'Useful provenance/index for named Freesound CC0 recordings; follow each linked original file and verify exact sound.' },
] as const;

export type WildlifeAnimationCandidate = {
  id: string;
  species: string;
  source: string;
  url: string;
  formats: readonly string[];
  license: 'CC0' | 'CC-BY-4.0' | 'verify-per-item';
  clips: readonly string[];
  notes: string;
};
export const WILDLIFE_ANIMATION_CANDIDATES: readonly WildlifeAnimationCandidate[] = [
  { id: 'vuena-hyena', species: 'spotted-hyena', source: 'Mint Spotted Hyena Animated GLB', url: 'https://mint.gg/free-3d-models/spotted-hyena', formats: ['GLB'], license: 'CC0', clips: ['Idle','LookAround','Walk','Trot','Run','Eat','Attack','Hit','Call','Jump','Die'], notes: 'Advertised 24-bone rig and 11 clips; verify downloaded archive and retarget compatibility.' },
  { id: 'vinish-horse-deer', species: 'horse-and-deer', source: 'Vinish.Dev Animals', url: 'https://vinish.dev/free-3d-models/animals', formats: ['GLB','glTF','OBJ','STL'], license: 'CC-BY-4.0', clips: ['Idle','Walk','Run'], notes: 'Separate horse/deer assets; attribution required; inspect whether trot/gallop can be derived or custom-authored.' },
  { id: 'vuena-sea-life', species: 'fish-sea-turtle-crab', source: 'Vuena Ocean Sea Life Free Sample', url: 'https://vuena.itch.io/ocean-sea-life-free-sample', formats: ['GLB','FBX'], license: 'CC0', clips: ['Fish: 13 clips','Sea turtle: 13 clips','Crab: 12 clips'], notes: 'Sample only; inspect exact clip names and movement quality before use.' },
  { id: 'vuena-fox-owl', species: 'fox-and-owl', source: 'Vuena Free Rigged Low Poly Pets', url: 'https://vuena.itch.io/blocky-pets-free', formats: ['GLB','FBX'], license: 'CC0', clips: ['Idle','Idle Alt','Walk','Run/Fly','Jump','Eat','Sit','Sleep','Attack','Call','Hit','Death','Assist'], notes: 'Free sample contains cat, fox, owl; farm bonus has pig/sheep/cow. Includes mobile LOD; can study shared rig conventions, not substitute for species-accurate assets.' },
  { id: 'gobkit-animal-packs', species: 'elephant-monkey-tiger-parrotfish-goldfish-shark-owl-and-others', source: 'Gobkit free animal packs', url: 'https://gobkit.itch.io/', formats: ['GLB'], license: 'CC0', clips: ['Idle','Attack','Dead','Walk'], notes: 'Multiple packs include Asian Elephant, Chimpanzee, Tiger, Parrotfish, Goldfish, Shark, Owl, Seal, Whale and others. One baked animation track may contain sequential clips; slice using README frame ranges.' },
  { id: 'kinemiq-general', species: 'generic-humanoid-and-creature-motion-reference', source: 'KinemIQ Free Game Animations', url: 'https://kinemiq.itch.io/free-game-animations', formats: ['FBX','GLB','BVH'], license: 'CC0', clips: ['Idle','Walk','Run','Sprint','Jump','Climb','Hit','Death','Get Up','Sit'], notes: '35 CC0 humanoid clips in free pack; not animal-specific. Use only where skeleton/retargeting is appropriate, or as motion reference.' },
] as const;
