/**
 * Species-specific wildlife combat balance contracts.
 * Hit counts are reference rifle hits on a clean body hit, not universal damage
 * values; final damage must still be calculated by the weapon ballistics system.
 */
export type CombatAnimalSpecies =
  | 'hyena' | 'elephant-adult' | 'elephant-medium' | 'elephant-calf'
  | 'deer' | 'horse' | 'parrot' | 'shalik' | 'crow' | 'kite' | 'elai-moyna'
  | 'monkey' | 'fox' | 'bear' | 'tiger' | 'tigress';

export type AnimalCombatProfile = {
  species: CombatAnimalSpecies;
  /** Approximate clean hits from a reference assault rifle. */
  referenceRifleHits: readonly [min: number, max: number];
  /** 0 = easy to hit, 1 = exceptionally evasive. */
  hitDifficulty: number;
  /** 0 = passive, 1 = attacks readily when threatened. */
  aggression: number;
  abilities: readonly string[];
  notes: readonly string[];
};

export const ANIMAL_COMBAT_PROFILES: readonly AnimalCombatProfile[] = [
  { species: 'hyena', referenceRifleHits: [18, 24], hitDifficulty: 0.72, aggression: 0.98,
    abilities: ['corpse-scent-tracking','pack-coordination','warning-growl','relentless-chase','flanking','scavenge-unburied-remains'],
    notes: ['Only investigate player/enemy remains after a real elimination event when remains are left unburied.','Burying remains suppresses normal scent attraction.','After reaching and scavenging remains, hyenas may become aggressive if the player approaches, attacks, or blocks their escape; telegraph before attacking.','Highest wildlife durability; use pack pressure with bounded damage and attack cooldowns, never unavoidable swarm damage.'] },
  { species: 'elephant-adult', referenceRifleHits: [3, 4], hitDifficulty: 0.28, aggression: 0.35,
    abilities: ['herd-protection','trunk-warning','ear-threat-display','defensive-charge','calf-shielding'],
    notes: ['Low hit durability by the requested balance, but very dangerous if provoked.','Give a clear warning display and charge wind-up so players can evade.','Adults position between threats and calves.'] },
  { species: 'elephant-medium', referenceRifleHits: [3, 4], hitDifficulty: 0.34, aggression: 0.3,
    abilities: ['herd-following','alarm-call','defensive-retreat'],
    notes: ['Stay close to adult herd members; do not wander alone by default.'] },
  { species: 'elephant-calf', referenceRifleHits: [2, 3], hitDifficulty: 0.2, aggression: 0.08,
    abilities: ['adult-following','panic-call','hide-behind-adult','short-sprint'],
    notes: ['Keep near adults; avoid making calves aggressive attackers.'] },
  { species: 'deer', referenceRifleHits: [1, 2], hitDifficulty: 0.94, aggression: 0.02,
    abilities: ['herd-alert','zigzag-flee','burst-sprint','direction-change','cover-seeking'],
    notes: ['Very low durability once hit, but exceptionally difficult to hit due to speed, acceleration and irregular evasive turns.'] },
  { species: 'horse', referenceRifleHits: [10, 14], hitDifficulty: 0.88, aggression: 0.12,
    abilities: ['startle-response','herd-flight','high-speed-sprint','erratic-evasion','bonding-after-calming'],
    notes: ['Hard to hit and hard to kill. A startled horse cannot be mounted until calm and bonded.'] },
  { species: 'parrot', referenceRifleHits: [4, 6], hitDifficulty: 0.96, aggression: 0.03,
    abilities: ['flock-burst-takeoff','rapid-turning','canopy-cover','perch-and-hide'],
    notes: ['Small aerial target; avoid implausible tank-like health. Difficulty comes mainly from flight and small hitbox.'] },
  { species: 'shalik', referenceRifleHits: [3, 5], hitDifficulty: 0.91, aggression: 0.02,
    abilities: ['ground-pecking','short-hop-flight','flock-scatter','branch-cover'], notes: ['Scatter quickly when a nearby shot or player movement is detected.'] },
  { species: 'crow', referenceRifleHits: [4, 6], hitDifficulty: 0.93, aggression: 0.05,
    abilities: ['alarm-caw','flock-warning','rapid-takeoff','circling-observation'], notes: ['One crow detecting danger should warn nearby flock members.'] },
  { species: 'kite', referenceRifleHits: [5, 7], hitDifficulty: 0.98, aggression: 0.01,
    abilities: ['thermal-soaring','dive-and-climb','wide-circling','altitude-evasion'], notes: ['Usually remains high above the player; do not hover at easy shooting height.'] },
  { species: 'elai-moyna', referenceRifleHits: [3, 5], hitDifficulty: 0.9, aggression: 0.02,
    abilities: ['flock-scatter','perch-and-hide','short-flight'], notes: ['Confirm the intended real-world species identity before final production model/audio selection.'] },
  { species: 'monkey', referenceRifleHits: [3, 5], hitDifficulty: 0.82, aggression: 0.18,
    abilities: ['tree-climbing','branch-leaping','alarm-call','group-retreat','object-curiosity'], notes: ['Prefer escaping vertically into canopy; avoid ground-level straight-line fleeing.'] },
  { species: 'fox', referenceRifleHits: [2, 3], hitDifficulty: 0.68, aggression: 0.12,
    abilities: ['sniff-forage','burrow-hide','quick-dash','cautious-retreat'], notes: ['Usually flees; may defend itself only when cornered.'] },
  { species: 'bear', referenceRifleHits: [10, 14], hitDifficulty: 0.45, aggression: 0.42,
    abilities: ['forage','warning-posture','defensive-charge','snow-footing','territory-avoidance'], notes: ['Generally avoids conflict; becomes dangerous if cornered or repeatedly provoked.'] },
  { species: 'tiger', referenceRifleHits: [10, 14], hitDifficulty: 0.76, aggression: 0.68,
    abilities: ['stealth-stalk','cover-ambush','warning-snarl','short-explosive-pounce','territorial-retreat'], notes: ['Rare encounter; telegraph attacks and allow escape/counterplay.'] },
  { species: 'tigress', referenceRifleHits: [10, 14], hitDifficulty: 0.76, aggression: 0.68,
    abilities: ['stealth-stalk','cover-ambush','warning-snarl','short-explosive-pounce','territorial-retreat'], notes: ['Use independent territory and behavior state; do not force constant proximity to tiger.'] },
] as const;

export function getAnimalCombatProfile(species: CombatAnimalSpecies): AnimalCombatProfile | undefined {
  return ANIMAL_COMBAT_PROFILES.find((profile) => profile.species === species);
}

export function validateAnimalCombatProfiles(): string[] {
  const required: CombatAnimalSpecies[] = [
    'hyena','elephant-adult','elephant-medium','elephant-calf','deer','horse',
    'parrot','shalik','crow','kite','elai-moyna','monkey','fox','bear','tiger','tigress',
  ];
  const available = new Set(ANIMAL_COMBAT_PROFILES.map((profile) => profile.species));
  return required.filter((species) => !available.has(species));
}
