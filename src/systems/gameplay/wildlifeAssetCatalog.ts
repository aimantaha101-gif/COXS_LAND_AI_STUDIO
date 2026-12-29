/**
 * Curated external 3D wildlife asset candidates for COX'S LAND.
 *
 * These are research records only: no remote model is downloaded or imported
 * by this file. Each candidate must be downloaded, its per-file license checked,
 * optimized, previewed, and approved before being added to the shipped game.
 */
export type WildlifeAssetGroup = 'mammal' | 'bird' | 'marine' | 'shoreline' | 'invertebrate';
export type WildlifeAssetLicense = 'CC0' | 'CC-BY-4.0' | 'commercial-use-no-attribution' | 'verify-per-item';
export type WildlifeAssetStatus = 'candidate-not-downloaded' | 'needs-exact-species' | 'procedural-variant-needed';

export type WildlifeAssetCandidate = {
  id: string;
  species: string;
  group: WildlifeAssetGroup;
  sourceName: string;
  sourceUrl: string;
  formats: readonly string[];
  license: WildlifeAssetLicense;
  status: WildlifeAssetStatus;
  notes: string;
};

export const WILDLIFE_ASSET_CANDIDATES: readonly WildlifeAssetCandidate[] = [
  { id: 'horse-vinish', species: 'horse', group: 'mammal', sourceName: 'Vinish.Dev Animals', sourceUrl: 'https://vinish.dev/free-3d-models/animals', formats: ['GLB','glTF','OBJ','STL'], license: 'CC-BY-4.0', status: 'candidate-not-downloaded', notes: 'Idle, Walk, Run clips; approx 7.3k triangles; attribution required.' },
  { id: 'deer-vinish', species: 'deer', group: 'mammal', sourceName: 'Vinish.Dev Animals', sourceUrl: 'https://vinish.dev/free-3d-models/animals', formats: ['GLB','glTF','OBJ','STL'], license: 'CC-BY-4.0', status: 'candidate-not-downloaded', notes: 'Stag model with Idle, Walk, Run; approx 6.9k triangles; attribution required.' },
  { id: 'elephant-asian-mint', species: 'asian-elephant', group: 'mammal', sourceName: 'Mint Jungle/Rainforest Animals', sourceUrl: 'https://mint.gg/free-3d-models/collection/jungle-and-rainforest-animals', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Asian Elephant listed; inspect mesh, scale, rig and animation before selection.' },
  { id: 'monkey-mint', species: 'monkey', group: 'mammal', sourceName: 'Mint Jungle/Rainforest Animals', sourceUrl: 'https://mint.gg/free-3d-models/collection/jungle-and-rainforest-animals', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Monkey and Capuchin listed; climbing rig/branch IK likely needs custom work.' },
  { id: 'hyena-spotted-mint', species: 'spotted-hyena', group: 'mammal', sourceName: 'Mint Bears/Foxes/Predators', sourceUrl: 'https://mint.gg/free-3d-models/spotted-hyena', formats: ['GLB','FBX'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Exact spotted hyena: static GLB is 19,198 triangles/2.4 MB; a separate free animated GLB is advertised with 24-bone rig and 11 clips (Idle, LookAround, Walk, Trot, Run, Eat, Attack, Hit, Call, Jump, Die). Download/inspect before use.' },
  { id: 'hyena-striped-mint', species: 'striped-hyena', group: 'mammal', sourceName: 'Mint Bears/Foxes/Predators', sourceUrl: 'https://mint.gg/free-3d-models/collection/bears-wolves-foxes', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Striped Hyena listed as alternate candidate.' },
  { id: 'fox-mint', species: 'red-fox', group: 'mammal', sourceName: 'Mint Bears/Foxes/Predators', sourceUrl: 'https://mint.gg/free-3d-models/collection/bears-wolves-foxes', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Red Fox listed; inspect rig and materials.' },
  { id: 'bear-mint', species: 'bear', group: 'mammal', sourceName: 'Mint Bears/Foxes/Predators', sourceUrl: 'https://mint.gg/free-3d-models/collection/bears-wolves-foxes', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Several bear species listed; choose a tropical-appropriate species/appearance.' },
  { id: 'tiger-mint', species: 'bengal-tiger', group: 'mammal', sourceName: 'Mint Jungle/Rainforest Animals', sourceUrl: 'https://mint.gg/free-3d-models/collection/jungle-and-rainforest-animals', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Bengal Tiger listed; inspect whether a separate tigress variant is needed.' },
  { id: 'crow-mint', species: 'crow', group: 'bird', sourceName: 'Mint Songbird/Garden Birds', sourceUrl: 'https://mint.gg/free-3d-models/collection/garden-birds', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Crow and Raven listed; verify flight rig and animation clips.' },
  { id: 'parrot-mint', species: 'parrot', group: 'bird', sourceName: 'Mint Parrots', sourceUrl: 'https://mint.gg/free-3d-models/collection/parrots', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'African Grey, macaw and other parrots listed; select tropical species.' },
  { id: 'kite-mint', species: 'kite-or-raptor', group: 'bird', sourceName: 'Mint Birds/Raptors', sourceUrl: 'https://mint.gg/free-3d-models/collection/birds-eagles-and-owls', formats: ['GLB'], license: 'CC0', status: 'needs-exact-species', notes: 'Raptor models exist, but exact local kite species must be matched before use.' },
  { id: 'myna-missing', species: 'shalik-and-elai-moyna', group: 'bird', sourceName: 'Further species search required', sourceUrl: 'https://mint.gg/free-3d-models/collection/garden-birds', formats: ['GLB'], license: 'verify-per-item', status: 'needs-exact-species', notes: 'No verified exact Shalik/common myna or hill myna candidate in the sources checked so far.' },
  { id: 'reef-fish-underwater-pack', species: 'tropical-reef-fish', group: 'marine', sourceName: 'Low Poly Underwater Pack', sourceUrl: 'https://reodesuxz.itch.io/low-poly-underwater-pack', formats: ['GLB','FBX','OBJ','BLEND'], license: 'commercial-use-no-attribution', status: 'candidate-not-downloaded', notes: '30-model pack includes clownfish, pufferfish and other sea creatures; free commercial use, no redistribution/resale.' },
  { id: 'fish-vuina', species: 'clownfish', group: 'marine', sourceName: 'Vuena Ocean Sea Life Free Sample', sourceUrl: 'https://vuena.itch.io/ocean-sea-life-free-sample', formats: ['GLB','FBX'], license: 'CC0', status: 'candidate-not-downloaded', notes: '13 animation clips; sample license covers only the three sample animals.' },
  { id: 'turtle-vuina', species: 'sea-turtle', group: 'marine', sourceName: 'Vuena Ocean Sea Life Free Sample', sourceUrl: 'https://vuena.itch.io/ocean-sea-life-free-sample', formats: ['GLB','FBX'], license: 'CC0', status: 'candidate-not-downloaded', notes: '13 animation clips; confirm swim cycle and surface/breath behavior.' },
  { id: 'crab-vuina', species: 'shore-crab', group: 'shoreline', sourceName: 'Vuena Ocean Sea Life Free Sample', sourceUrl: 'https://vuena.itch.io/ocean-sea-life-free-sample', formats: ['GLB','FBX'], license: 'CC0', status: 'candidate-not-downloaded', notes: '12 animation clips; recolor/texture variant may be needed for vivid red beach crab.' },
  { id: 'red-crab-mint', species: 'red-shore-crab', group: 'shoreline', sourceName: 'Mint Crab Models', sourceUrl: 'https://mint.gg/free-3d-models/red-crab', formats: ['GLB','FBX','OBJ'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Exact realistic Red Crab: 18,912 triangles, 1.7 MB, 3 embedded textures; static/no rig. Optional low-poly versions at 800 or 1,998 triangles. Strong candidate for scarlet-red crab colonies on pale rocky beaches; needs custom limb rig/walk animation and target-scale adjustment.' },
  { id: 'coconut-crab-mint', species: 'coconut-crab', group: 'shoreline', sourceName: 'Mint Crab Models', sourceUrl: 'https://mint.gg/free-3d-crab-models', formats: ['GLB'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Coconut Crab listed; use only if it fits the intended island ecology.' },
  { id: 'snail-grab3d', species: 'snail', group: 'invertebrate', sourceName: 'Grab3D Cute Snail', sourceUrl: 'https://grab3d.com/models/animals/cute-snail/', formats: ['GLB','FBX','BLEND','USDZ','OBJ'], license: 'CC0', status: 'candidate-not-downloaded', notes: 'Static stylized snail, approx 11.4k triangles; needs crawl/feelers animation and realistic material adaptation.' },
  { id: 'shells-underwater-pack', species: 'shells-and-clams', group: 'invertebrate', sourceName: 'Low Poly Underwater Pack', sourceUrl: 'https://reodesuxz.itch.io/low-poly-underwater-pack', formats: ['GLB','FBX','OBJ','BLEND'], license: 'commercial-use-no-attribution', status: 'candidate-not-downloaded', notes: 'Shell props included; living snail/mollusc behavior is not included.' },
] as const;

export function getWildlifeAssetCandidates(species: string): readonly WildlifeAssetCandidate[] {
  return WILDLIFE_ASSET_CANDIDATES.filter((candidate) => candidate.species === species);
}

export function getUnresolvedWildlifeAssetSpecies(): readonly string[] {
  return [...new Set(WILDLIFE_ASSET_CANDIDATES
    .filter((candidate) => candidate.status === 'needs-exact-species')
    .map((candidate) => candidate.species))];
}
