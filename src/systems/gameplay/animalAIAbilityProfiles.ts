/**
 * COX'S LAND wildlife AI/ability design contracts.
 *
 * This is a data-only design layer. It does NOT itself spawn bots, run navigation,
 * load GLBs, play audio, or execute combat. Runtime systems must consume these
 * profiles and bind each ability to verified model clips and licensed audio.
 */
export type WildlifeSpecies =
  | 'deer' | 'monkey' | 'elephant-adult' | 'elephant-medium' | 'elephant-calf'
  | 'fox' | 'hyena' | 'bear' | 'tiger' | 'tigress' | 'horse'
  | 'parrot' | 'shalik' | 'crow' | 'kite' | 'elai-moyna'
  | 'reef-fish' | 'sea-turtle' | 'red-crab' | 'snail';

export type WildlifeAIState =
  | 'idle' | 'wander' | 'graze' | 'forage' | 'drink' | 'perch' | 'hop'
  | 'patrol' | 'stalk' | 'alert' | 'flee' | 'hide' | 'climb' | 'hang'
  | 'swim' | 'school' | 'crawl' | 'burrow' | 'investigate' | 'chase' | 'follow' | 'glide' | 'thermal-glide' | 'scuttle'
  | 'attack' | 'defend' | 'call-for-help' | 'return-to-habitat' | 'rest';

export type WildlifeAbility =
  | 'keen-hearing' | 'keen-smell' | 'group-alert' | 'herd-flee'
  | 'branch-climb' | 'branch-grip' | 'tail-balance' | 'banana-forage'
  | 'trunk-grab' | 'trunk-spray' | 'herd-protect' | 'heavy-charge'
  | 'pack-hunt' | 'corpse-investigation' | 'stealth-stalk' | 'ambush'
  | 'powerful-pounce' | 'high-durability' | 'territorial-defence'
  | 'mountable' | 'bonding' | 'wing-flight' | 'thermal-glide' | 'keen-vision'
  | 'ground-peck' | 'flock-alert' | 'schooling' | 'predator-evasion'
  | 'shoreline-crawl' | 'sideways-scuttle' | 'burrow-hide' | 'slow-crawl';

export type WildlifeAudioEvent =
  | 'ambient' | 'idle' | 'alert' | 'call' | 'warning' | 'attack'
  | 'hurt' | 'death' | 'footstep' | 'wing-flap' | 'water-movement'
  | 'feeding' | 'trunk' | 'hoofstep' | 'scuttle';

export type WildlifeAIProfile = {
  species: WildlifeSpecies;
  habitatTags: readonly string[];
  preferredStates: readonly WildlifeAIState[];
  abilities: readonly WildlifeAbility[];
  audioEvents: readonly WildlifeAudioEvent[];
  /** Relative durability scale; runtime must still apply difficulty and hit zones. */
  durability: number;
  /** Relative threat level for AI tuning, not a damage value. */
  threat: number;
  /** Group cohesion: 0 = solitary, 1 = strongly group-oriented. */
  groupCohesion: number;
  /** Maximum hearing/awareness radius in world metres before modifiers. */
  awarenessRadiusM: number;
  /** Never spawn within this distance of a town centre unless a scripted event overrides it. */
  townExclusionRadiusM: number;
  notes: readonly string[];
};

const profile = (
  species: WildlifeSpecies,
  habitatTags: string[],
  preferredStates: WildlifeAIState[],
  abilities: WildlifeAbility[],
  audioEvents: WildlifeAudioEvent[],
  durability: number,
  threat: number,
  groupCohesion: number,
  awarenessRadiusM: number,
  townExclusionRadiusM: number,
  notes: string[],
): WildlifeAIProfile => ({
  species, habitatTags, preferredStates, abilities, audioEvents, durability, threat,
  groupCohesion, awarenessRadiusM, townExclusionRadiusM, notes,
});

export const WILDLIFE_AI_PROFILES: readonly WildlifeAIProfile[] = [
  profile('deer',['forest','jungle-edge','forest-beach','grassland'],['graze','wander','drink','alert','flee','return-to-habitat'],['keen-hearing','keen-smell','group-alert','herd-flee'],['ambient','idle','alert','call','footstep','feeding'],1.0,0.15,0.82,42,180,['Spawn across most natural non-urban terrain; very rare near towns and almost never inside urban areas.','Freeze and raise head before fleeing; herd members flee with staggered timing, not in lockstep.']),
  profile('monkey',['dense-forest','mountain-forest','tree-rich-hills'],['climb','hang','forage','wander','alert','defend','return-to-habitat'],['branch-climb','branch-grip','tail-balance','banana-forage','keen-hearing'],['ambient','idle','alert','call','attack','hurt','footstep','feeding'],0.9,0.45,0.62,34,120,['Use branch contact targets and hand/foot IK; transition naturally between canopy and ground.','Approach and interact with bananas; threatened individuals may shout, flee or defend.']),
  profile('elephant-adult',['forest','deep-jungle','forest-clearing','waterhole'],['wander','forage','drink','alert','defend','chase','return-to-habitat'],['trunk-grab','trunk-spray','herd-protect','heavy-charge','keen-smell'],['ambient','idle','call','warning','attack','hurt','death','footstep','trunk','feeding'],8.5,0.9,0.92,58,220,['Forest habitat only; adults protect calves and may charge if threatened.','Large mass and slow acceleration; trunk and ears animate independently.']),
  profile('elephant-medium',['forest','deep-jungle','forest-clearing'],['wander','forage','drink','alert','flee','defend'],['trunk-grab','trunk-spray','herd-protect','keen-smell'],['ambient','idle','call','warning','footstep','trunk','feeding'],5.8,0.65,0.9,48,220,['Stay near adult herd; avoid separating calves from adults.']),
  profile('elephant-calf',['forest','deep-jungle','forest-clearing'],['follow','alert','flee','forage','rest'],['herd-protect','keen-hearing'],['idle','call','hurt','footstep','trunk'],2.8,0.25,0.98,30,220,['Prioritise staying close to adults; adults react when calf is threatened.']),
  profile('fox',['forest','jungle-edge','rocky-hills'],['wander','forage','investigate','alert','flee','hide'],['keen-hearing','keen-smell'],['ambient','idle','alert','call','footstep','feeding'],1.1,0.25,0.12,32,100,['Solitary cautious animal; investigate food scents then retreat when outmatched.']),
  profile('hyena',['deep-dense-jungle','forest-interior','remote-clearing'],['patrol','investigate','chase','attack','call-for-help','return-to-habitat'],['pack-hunt','keen-smell','corpse-investigation','high-durability'],['ambient','idle','alert','call','warning','attack','hurt','death','footstep','feeding'],5.5,0.95,0.88,62,260,['Pack investigates unburied animal corpses left by the player; use scent investigation before chase.','Very tough opponent; pack members coordinate but do not all attack on the same frame.']),
  profile('bear',['deep-forest','mountain-forest','remote-waterway'],['forage','wander','investigate','alert','defend','chase'],['keen-smell','high-durability','territorial-defence'],['ambient','idle','alert','warning','attack','hurt','death','footstep','feeding'],6.5,0.82,0.12,52,220,['Avoid urban areas; can investigate food and defend territory.']),
  profile('tiger',['deep-jungle','dense-forest','remote-riverbank'],['patrol','stalk','hide','investigate','chase','attack','return-to-habitat'],['stealth-stalk','ambush','powerful-pounce','high-durability','keen-hearing','keen-smell'],['ambient','idle','alert','call','warning','attack','hurt','death','footstep'],10,1.0,0.05,64,320,['Extremely rare apex predator; use cover, scent/wind and line-of-sight checks.','Exceptionally difficult to hunt or kill; high durability, hit reactions and dangerous counterattacks.']),
  profile('tigress',['deep-jungle','dense-forest','remote-riverbank'],['patrol','stalk','hide','investigate','chase','attack','return-to-habitat'],['stealth-stalk','ambush','powerful-pounce','high-durability','keen-hearing','keen-smell','territorial-defence'],['ambient','idle','alert','call','warning','attack','hurt','death','footstep'],10,1.0,0.08,64,320,['Separate female model/rig or verified female variant; do not fake by recolouring the male model.','Same apex-tier challenge and durability as tiger; defensive behaviour may intensify near cubs if cubs are later added.']),
  profile('horse',['grassland','forest-clearing','rural-edge'],['wander','graze','alert','flee','rest'],['keen-hearing','group-alert','mountable','bonding'],['ambient','idle','alert','call','footstep','hoofstep','feeding'],2.4,0.3,0.7,36,90,['Wild herd behaviour first; mounting requires separate player interaction and rider socket.']),
  profile('parrot',['forest-canopy','coastal-trees'],['perch','hop','forage','alert','flee','return-to-habitat'],['wing-flight','flock-alert'],['ambient','idle','call','alert','wing-flap','feeding'],0.35,0.05,0.58,24,40,['Perch, hop, take off, fly and land; avoid endless circular flight.']),
  profile('shalik',['village-edge-trees','grassland','forest-edge'],['perch','hop','forage','alert','flee'],['wing-flight','ground-peck','flock-alert'],['ambient','idle','call','alert','wing-flap','feeding'],0.25,0.03,0.45,18,25,['Ground pecking and short hops; keep flocks small on mobile.']),
  profile('crow',['forest-edge','coast','town-edge'],['perch','hop','forage','investigate','alert','flee'],['wing-flight','ground-peck','flock-alert'],['ambient','idle','call','alert','wing-flap','feeding'],0.3,0.04,0.4,24,0,['Can scavenge safely at a distance; avoid spawning deep inside buildings.']),
  profile('kite',['coast','forest-canopy','open-sky','cliff'],['thermal-glide','patrol','investigate','flee'],['wing-flight','thermal-glide','keen-vision'],['ambient','call','alert','wing-flap'],0.4,0.08,0.08,55,0,['Glide most of the time; flap in bursts and bank while circling thermals.']),
  profile('elai-moyna',['forest-edge','coastal-trees','village-edge-trees'],['perch','hop','forage','alert','flee'],['wing-flight','ground-peck','flock-alert'],['ambient','idle','call','alert','wing-flap','feeding'],0.25,0.03,0.5,18,25,['Exact species/model identity must be verified before production use.']),
  profile('reef-fish',['reef','shallow-water','open-water'],['school','swim','flee','return-to-habitat'],['schooling','predator-evasion'],['ambient','water-movement','feeding'],0.2,0.01,0.92,12,0,['Use underwater steering and schooling offsets; do not use terrestrial pathfinding.']),
  profile('sea-turtle',['reef','shallow-water','open-water','sandy-beach'],['swim','crawl','rest','flee','return-to-habitat'],['predator-evasion'],['ambient','water-movement','alert'],1.8,0.08,0.08,18,0,['Swim with flipper strokes; beach crawl only in shoreline zones.']),
  profile('red-crab',['white-sand-beach','rocky-beach','tide-pools'],['crawl','scuttle','hide','burrow','forage'],['sideways-scuttle','burrow-hide'],['ambient','scuttle','alert','feeding'],0.35,0.01,0.5,8,0,['Spawn vivid red colonies on pale rocky/white-sand beaches; low-cost animation and grouped rendering.']),
  profile('snail',['damp-rocks','forest-floor','shoreline-wet-rock'],['crawl','hide','rest'],['slow-crawl'],['ambient','feeding'],0.1,0,0.02,2,0,['Very slow movement; antennae/eye stalks animate independently.']),
];

/** Returns missing profile species so build-time tests can enforce coverage. */
export function validateWildlifeAIProfileCoverage(): WildlifeSpecies[] {
  const required: WildlifeSpecies[] = [
    'deer','monkey','elephant-adult','elephant-medium','elephant-calf','fox','hyena','bear',
    'tiger','tigress','horse','parrot','shalik','crow','kite','elai-moyna',
    'reef-fish','sea-turtle','red-crab','snail',
  ];
  const available = new Set(WILDLIFE_AI_PROFILES.map((item) => item.species));
  return required.filter((species) => !available.has(species));
}
