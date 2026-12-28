/** Horse population, appearance variants, bonding and riding contracts for COX'S LAND.
 * Model/rig/coat descriptions are asset specifications; this file does not contain a finished 3D horse mesh.
 */
export type HorseCoat = 'bay' | 'dark-bay' | 'chestnut' | 'black' | 'grey' | 'dapple-grey' | 'palomino' | 'buckskin' | 'roan' | 'piebald' | 'skewbald' | 'cream';
export type HorseTemperament = 'calm' | 'curious' | 'spirited' | 'skittish';
export type HorseAppearance = {
  coat: HorseCoat;
  bodyScale: number;
  legLengthScale: number;
  maneLengthScale: number;
  tailLengthScale: number;
  markingSeed: number;
  temperament: HorseTemperament;
};
export type HorseBondState = 'wild' | 'noticed-player' | 'approaching' | 'trusting' | 'bonded' | 'ride-ready';
export type HorseBondProgress = {
  state: HorseBondState;
  trust: number;
  lastPositiveInteractionAt: number;
  startledUntil: number;
};
export const HORSES_PER_MATCH = { min: 10, max: 15 } as const;
export const HORSE_COATS: readonly HorseCoat[] = ['bay','dark-bay','chestnut','black','grey','dapple-grey','palomino','buckskin','roan','piebald','skewbald','cream'];
export const HORSE_ART_DIRECTION = {
  anatomy: ['clear scapula and shoulder mass','arched neck with nuchal crest and believable throatlatch','barrel/ribcage and tucked flank','sloped croup and muscular hindquarters','four anatomically distinct legs with joints and tendons','individual hoof wall, coronet, frog underside and fetlock hair','muzzle nostrils, lips, jaw, cheek and expressive eye socket'],
  coat: ['layered groomed fur clumps following anatomical growth direction','fine short coat breakup visible at close range, not noisy spikes','separate mane, forelock and tail strand cards/curves with tapered ends','anisotropic coat sheen and soft color variation','natural coat color plus individual white socks, blaze, star and dapples'],
  rig: ['root, pelvis, lumbar/thoracic spine, withers, neck chain and head','scapula, upper foreleg, knee, cannon, fetlock and hoof per foreleg','hip, stifle, hock, cannon, fetlock and hoof per hindleg','independent ears, eyes, eyelids, jaw, nostrils, mane and tail chains'],
  animation: ['four-beat walk with sequential hoof contacts','two-beat diagonal trot with suspension phase','canter and four-beat gallop with clear suspension and hindquarter push','head/neck counter-motion, ear tracking, blink, breathing and tail swish','hoof IK, ground adaptation, turn banking and smooth acceleration'],
  mobileOptimization: ['hero horse mesh and coat strands near player','medium LOD with groom clumps baked to cards at mid distance','far LOD silhouette with shared coat atlas','GPU instancing only for compatible repeated parts; per-horse coat/marking variation in instance data','distance-based mane/tail strand reduction and bounded skeletal update rate'],
  assetPolicy: 'Original or properly licensed horse assets only; no ripped game models. Record source, creator, license and attribution.',
} as const;

function hashSeed(seed: string | number): number {
  let hash = 2166136261;
  const value = String(seed);
  for (let i = 0; i < value.length; i++) { hash ^= value.charCodeAt(i); hash = Math.imul(hash,16777619); }
  return hash >>> 0;
}
function randomFrom(seed: number): () => number {
  let state = seed || 0x6d2b79f5;
  return () => { state = Math.imul(state ^ (state >>> 15), state | 1); state ^= state + Math.imul(state ^ (state >>> 7), state | 61); return ((state ^ (state >>> 14)) >>> 0) / 4294967296; };
}
export function createMatchHorsePopulation(seed: string | number): HorseAppearance[] {
  const random = randomFrom(hashSeed(seed));
  const count = HORSES_PER_MATCH.min + Math.floor(random() * (HORSES_PER_MATCH.max - HORSES_PER_MATCH.min + 1));
  const temperaments: HorseTemperament[] = ['calm','curious','spirited','skittish'];
  return Array.from({length:count},(_,index)=>({
    coat: HORSE_COATS[Math.floor(random()*HORSE_COATS.length)],
    bodyScale: 0.91 + random()*0.2,
    legLengthScale: 0.94 + random()*0.12,
    maneLengthScale: 0.8 + random()*0.55,
    tailLengthScale: 0.85 + random()*0.45,
    markingSeed: Math.floor(random()*0x7fffffff) ^ index,
    temperament: temperaments[Math.floor(random()*temperaments.length)],
  }));
}
export function createWildHorseBond(): HorseBondProgress {
  return {state:'wild',trust:0,lastPositiveInteractionAt:0,startledUntil:0};
}
/** Bonding progression is deliberately server/gameplay-authoritative when multiplayer exists. */
export function applyPositiveHorseInteraction(progress: HorseBondProgress, trustGain: number, now: number): HorseBondProgress {
  if (!Number.isFinite(trustGain) || trustGain <= 0 || !Number.isFinite(now)) return progress;
  const trust = Math.min(100, progress.trust + Math.min(12,trustGain));
  const state: HorseBondState = trust >= 85 ? 'ride-ready' : trust >= 60 ? 'bonded' : trust >= 30 ? 'trusting' : trust >= 10 ? 'approaching' : 'noticed-player';
  return {...progress,trust,state,lastPositiveInteractionAt:now};
}
export function startleHorse(progress: HorseBondProgress, until: number): HorseBondProgress {
  if (progress.state === 'wild' || progress.state === 'noticed-player') return {...progress,startledUntil:Math.max(progress.startledUntil,until)};
  return {...progress,startledUntil:Math.max(progress.startledUntil,until)};
}
export function canMountHorse(progress: HorseBondProgress, now: number): boolean {
  return progress.state === 'ride-ready' && progress.trust >= 85 && now >= progress.startledUntil;
}
