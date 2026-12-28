import { WEAPON_CATALOG, type WeaponDef, type WeaponClass } from './weaponCatalog.ts';

/** Exactly 35 firearm IDs. Legacy melee tools and the crossbow remain in the
 * wider catalog for compatibility, but are intentionally excluded from BR gun pools. */
export const FIREARM_WEAPON_IDS = [
  'wpn-p1','wpn-p2','wpn-p3','wpn-p4','wpn-p5','wpn-p7',
  'wpn-r1','wpn-r2','wpn-r3','wpn-r4','wpn-r5','wpn-r6','wpn-r7','wpn-r8','wpn-r9',
  'wpn-s1','wpn-s2','wpn-s3','wpn-s4','wpn-s5','wpn-s6',
  'wpn-sg1','wpn-sg2','wpn-sg3','wpn-sg4','wpn-sg5',
  'wpn-c4','wpn-c5','wpn-c6','wpn-c7','wpn-c8','wpn-c9',
  'wpn-sp2','wpn-sp3','wpn-sp4',
] as const;

export const FIREARM_WEAPON_CATALOG: readonly WeaponDef[] = FIREARM_WEAPON_IDS.map((id) => {
  const def = WEAPON_CATALOG.find((entry) => entry.id === id);
  if (!def) throw new Error(`Firearm catalog is missing required weapon: ${id}`);
  return def;
});

export type MatchWeaponPoolOptions = {
  minWeapons?: number;
  maxWeapons?: number;
};

function seedToUint(seed: string | number): number {
  const text = String(seed);
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRandom(seed: string | number): () => number {
  let state = seedToUint(seed) || 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}

function seededShuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Selects a deterministic 15–20 firearm subset with representation from all six classes. */
export function selectMatchWeaponPool(
  seed: string | number,
  options: MatchWeaponPoolOptions = {},
): WeaponDef[] {
  const min = options.minWeapons ?? 15;
  const max = options.maxWeapons ?? 20;
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 11 || max > FIREARM_WEAPON_CATALOG.length || min > max) {
    throw new RangeError('Weapon pool bounds must be integers, min >= 11, min <= max and max <= firearm catalog size.');
  }

  const random = createSeededRandom(seed);
  const targetCount = min + Math.floor(random() * (max - min + 1));
  const requiredClasses: WeaponClass[] = ['pistol', 'rifle', 'sniper', 'shotgun', 'closeRange', 'support'];
  const selected = new Map<string, WeaponDef>();

  for (const weaponClass of requiredClasses) {
    const candidates = seededShuffle(
      FIREARM_WEAPON_CATALOG.filter((weapon) => weapon.weaponClass === weaponClass),
      random,
    );
    const candidate = candidates[0];
    if (candidate) selected.set(candidate.id, candidate);
  }

  const remaining = seededShuffle(
    FIREARM_WEAPON_CATALOG.filter((weapon) => !selected.has(weapon.id)),
    random,
  );
  for (const weapon of remaining) {
    if (selected.size >= targetCount) break;
    selected.set(weapon.id, weapon);
  }

  return seededShuffle([...selected.values()], random);
}

export function getMatchWeaponPoolIds(seed: string | number, options?: MatchWeaponPoolOptions): string[] {
  return selectMatchWeaponPool(seed, options).map((weapon) => weapon.id);
}
