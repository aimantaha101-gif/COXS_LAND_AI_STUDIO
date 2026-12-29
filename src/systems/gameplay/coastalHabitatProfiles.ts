/**
 * COX'S LAND coastal habitat and wildlife spawn profiles.
 * Data contracts only: renderer/AI integration must consume these profiles before
 * creatures are considered visibly implemented in the live game.
 */
export type BeachHabitat = 'rocky-white' | 'open-white-sand' | 'jungle-fringe' | 'urban-waterfront';
export type CoastalCreature = 'red-crab' | 'sea-turtle' | 'marine-fish' | 'shore-snail';
export type MarineZone = 'tidal-rocks' | 'shallow-coast' | 'reef' | 'deep-sea' | 'jungle-shore';

export type CoastalSpawnProfile = {
  species: CoastalCreature;
  habitatWeights: Readonly<Record<BeachHabitat, number>>;
  zones: readonly MarineZone[];
  groupSize: readonly [number, number];
  abilities: readonly string[];
  visual: {
    primaryColor: string;
    contrastTarget?: string;
    silhouetteNotes: string;
  };
  behavior: readonly string[];
};

export const COASTAL_SPAWN_PROFILES: readonly CoastalSpawnProfile[] = [
  {
    species: 'red-crab',
    habitatWeights: { 'rocky-white': 1, 'open-white-sand': 0.12, 'jungle-fringe': 0.42, 'urban-waterfront': 0 },
    zones: ['tidal-rocks', 'jungle-shore'],
    groupSize: [8, 24],
    abilities: ['rock-crevice-hide', 'sideways-scuttle', 'wave-retreat', 'sunlight-forage', 'group-scatter'],
    visual: {
      primaryColor: '#F20D16',
      contrastTarget: '#F4EBDD',
      silhouetteNotes: 'Vivid saturated scarlet-red shell and legs; readable from a distance against pale white sand; avoid orange/brown mud tint.',
    },
    behavior: [
      'Spawn in visible clusters around beach rocks, tide pools and the dry-to-wet sand boundary.',
      'Scatter sideways toward rock gaps when a player approaches, then cautiously re-emerge.',
      'Retreat from incoming waves and return after the water recedes.',
      'Use varied sizes, poses and spacing; do not form a uniform grid or identical repeated rows.',
    ],
  },
  {
    species: 'sea-turtle',
    habitatWeights: { 'rocky-white': 0.3, 'open-white-sand': 0.72, 'jungle-fringe': 0.82, 'urban-waterfront': 0.02 },
    zones: ['shallow-coast', 'reef', 'jungle-shore'],
    groupSize: [1, 3],
    abilities: ['swim-paddle', 'surface-breathe', 'shore-nesting', 'nest-cover', 'hatchling-to-sea'],
    visual: {
      primaryColor: '#477B58',
      contrastTarget: '#D8CBAA',
      silhouetteNotes: 'Distinct domed shell, patterned scutes, flippers and natural olive-green/brown variation.',
    },
    behavior: [
      'Swim slowly through shallow coastal water and reef edges; surface periodically to breathe.',
      'Use quiet sandy nesting coves, preferably away from busy urban waterfronts.',
      'Nesting and hatchling events are rare ambient events, not constant spectacle.',
      'Avoid spawning on steep cliffs, roads, buildings or dry inland terrain.',
    ],
  },
  {
    species: 'marine-fish',
    habitatWeights: { 'rocky-white': 0.68, 'open-white-sand': 0.58, 'jungle-fringe': 0.78, 'urban-waterfront': 0.08 },
    zones: ['shallow-coast', 'reef', 'deep-sea'],
    groupSize: [5, 18],
    abilities: ['schooling-turn', 'predator-scatter', 'reef-shelter', 'depth-selection', 'surface-ripple'],
    visual: {
      primaryColor: '#4B9DB8',
      silhouetteNotes: 'Several tropical marine silhouettes and restrained natural colour variation; visible underwater without glowing unnaturally.',
    },
    behavior: [
      'Create moving schools with coordinated turns and loose spacing.',
      'Small reef fish stay near coral/rock shelter; larger fish patrol deeper water.',
      'Scatter briefly when a predator, loud disturbance or nearby player enters.',
      'Respect water depth and never swim above the water surface or through land.',
    ],
  },
  {
    species: 'shore-snail',
    habitatWeights: { 'rocky-white': 0.92, 'open-white-sand': 0.18, 'jungle-fringe': 0.52, 'urban-waterfront': 0 },
    zones: ['tidal-rocks', 'jungle-shore'],
    groupSize: [3, 12],
    abilities: ['rock-cling', 'slow-creep', 'shell-retract', 'damp-shelter'],
    visual: {
      primaryColor: '#B9A17A',
      silhouetteNotes: 'Small individually varied shells with readable spiral/rib detail, clustered in damp rock crevices and tide pools.',
    },
    behavior: [
      'Appear on wet rocks, shaded crevices and tide-pool edges, not across the entire dry beach.',
      'Move very slowly and retract into the shell when disturbed.',
      'Use low-cost clustered placement and shared materials for mobile performance.',
    ],
  },
] as const;

export function getCoastalSpawnWeight(species: CoastalCreature, habitat: BeachHabitat): number {
  const profile = COASTAL_SPAWN_PROFILES.find((item) => item.species === species);
  return profile?.habitatWeights[habitat] ?? 0;
}

export function validateCoastalSpawnProfiles(): string[] {
  const required: CoastalCreature[] = ['red-crab', 'sea-turtle', 'marine-fish', 'shore-snail'];
  const available = new Set(COASTAL_SPAWN_PROFILES.map((profile) => profile.species));
  return required.filter((species) => !available.has(species));
}
