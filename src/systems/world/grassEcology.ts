/**
 * Deterministic ecological grass distribution for COX'S LAND.
 * Pure TypeScript: no renderer, Three.js, DOM, or random global state.
 *
 * Density is a probability field, not a hard tile mask. Three spatial scales create
 * irregular patches, small gaps and exposed soil while keeping results seed-stable.
 */
export type GrassEcologyBiome =
  | 'dense_tropical'
  | 'sparse_open'
  | 'tall_flowering'
  | 'coastal_mountain'
  | 'rocky_mountain'
  | 'jungle_floor'
  | 'riverbank_wetland'
  | 'sandy_coast';

export type GrassEcologyInput = {
  surface: 'beach' | 'forest' | 'grass' | 'hill' | 'rock' | 'other';
  elevation: number;
  slope: number;
  forestDensity: number;
  riverDistance: number;
  coastDistance: number;
};

export type GrassEcologyProfile = {
  biome: GrassEcologyBiome;
  /** Probability that a candidate tuft occupies this point. */
  density: number;
  /** Multiplier for catalog height, kept within a natural species range. */
  heightScale: number;
  /** Probability of a small wildflower accent on an eligible tuft. */
  flowerChance: number;
  /** Probability of a species-appropriate seed head. */
  seedHeadChance: number;
  /** Exposed mineral soil/rock visibility target, 0..1. */
  exposedGround: number;
  /** Placement preference used to choose the matching local species catalog. */
  speciesGroup: 'coastal' | 'wetland' | 'forest' | 'open' | 'rock';
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash2D(x: number, z: number, seed: number): number {
  let h = (Math.floor(x) * 374761393 + Math.floor(z) * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);
  const top = a + (b - a) * ux;
  const bottom = c + (d - c) * ux;
  return top + (bottom - top) * uz;
}

function ecologicalNoise(x: number, z: number): number {
  const macro = valueNoise(x * 0.0105, z * 0.0105, 811,);
  const meso = valueNoise(x * 0.038, z * 0.038, 1723);
  const micro = valueNoise(x * 0.115, z * 0.115, 2909);
  return clamp(macro * 0.52 + meso * 0.32 + micro * 0.16, 0, 1);
}

/**
 * Resolve the eight requested grass habitats into a continuous, deterministic patch field.
 * Steep cliffs remain mostly bare; occasional crack pockets can still support tiny tufts.
 */
export function grassEcologyProfileAt(x: number, z: number, input: GrassEcologyInput): GrassEcologyProfile {
  const { surface, elevation, slope, forestDensity, riverDistance, coastDistance } = input;
  const patch = ecologicalNoise(x, z);
  const detail = valueNoise(x * 0.31, z * 0.31, 4211);
  const river = 1 - smoothstep(5, 42, riverDistance);
  const coast = 1 - smoothstep(8, 74, coastDistance);
  const steepness = smoothstep(0.28, 1.18, slope);
  const forest = clamp(forestDensity, 0, 1);
  const highland = smoothstep(7.5, 25, elevation);

  let biome: GrassEcologyBiome;
  let speciesGroup: GrassEcologyProfile['speciesGroup'];
  let baseDensity: number;
  let heightScale: number;
  let flowerChance: number;
  let seedHeadChance: number;
  let exposedGround: number;

  if (surface === 'beach' || (coast > 0.64 && elevation < 3.4)) {
    biome = 'sandy_coast';
    speciesGroup = 'coastal';
    baseDensity = 0.12 + coast * 0.10;
    heightScale = 0.62 + detail * 0.30;
    flowerChance = 0.012;
    seedHeadChance = 0.035 + detail * 0.025;
    exposedGround = 0.78;
  } else if (river > 0.52 && elevation < 5.5) {
    biome = 'riverbank_wetland';
    speciesGroup = 'wetland';
    baseDensity = 0.56 + river * 0.18;
    heightScale = 0.88 + detail * 0.38;
    flowerChance = 0.018 + detail * 0.018;
    seedHeadChance = 0.11 + detail * 0.07;
    exposedGround = 0.24;
  } else if (surface === 'rock' || (steepness > 0.76 && elevation > 10)) {
    biome = 'rocky_mountain';
    speciesGroup = 'rock';
    // Mostly bare rock; only irregular crack/soil pockets pass the placement probability.
    const crackPocket = smoothstep(0.76, 0.96, patch) * smoothstep(0.72, 0.98, detail);
    baseDensity = 0.008 + crackPocket * 0.095;
    heightScale = 0.38 + detail * 0.38;
    flowerChance = 0.004;
    seedHeadChance = 0.018 + crackPocket * 0.035;
    exposedGround = 0.94;
  } else if (forest > 0.36 || surface === 'forest') {
    biome = 'jungle_floor';
    speciesGroup = 'forest';
    baseDensity = 0.35 + forest * 0.28;
    heightScale = 0.62 + detail * 0.34;
    flowerChance = 0.008 + detail * 0.012;
    seedHeadChance = 0.035 + detail * 0.035;
    exposedGround = 0.38;
  } else if (highland > 0.18 || surface === 'hill') {
    biome = 'coastal_mountain';
    speciesGroup = 'open';
    baseDensity = 0.30 + (1 - steepness) * 0.25;
    heightScale = 0.72 + detail * 0.48;
    flowerChance = 0.014 + detail * 0.022;
    seedHeadChance = 0.075 + detail * 0.085;
    exposedGround = 0.42 + steepness * 0.35;
  } else if (patch > 0.72 && detail > 0.56) {
    biome = 'tall_flowering';
    speciesGroup = 'open';
    baseDensity = 0.52 + detail * 0.14;
    heightScale = 1.12 + detail * 0.34;
    flowerChance = 0.035 + detail * 0.045;
    seedHeadChance = 0.18 + detail * 0.16;
    exposedGround = 0.20;
  } else if (forest < 0.14 && patch < 0.38) {
    biome = 'sparse_open';
    speciesGroup = 'open';
    baseDensity = 0.10 + patch * 0.20;
    heightScale = 0.72 + detail * 0.42;
    flowerChance = 0.008 + detail * 0.012;
    seedHeadChance = 0.035 + detail * 0.045;
    exposedGround = 0.72;
  } else {
    biome = 'dense_tropical';
    speciesGroup = 'open';
    baseDensity = 0.56 + patch * 0.16;
    heightScale = 0.82 + detail * 0.48;
    flowerChance = 0.018 + detail * 0.025;
    seedHeadChance = 0.09 + detail * 0.10;
    exposedGround = 0.28;
  }

  // Smooth exposure penalty avoids a hard slope threshold and leaves sparse crack growth.
  const slopeFactor = 1 - steepness * (biome === 'rocky_mountain' ? 0.48 : 0.62);
  const patchFactor = 0.38 + patch * 1.02;
  const microGap = detail < 0.12 ? 0.42 : 1;
  const density = clamp(baseDensity * slopeFactor * patchFactor * microGap, 0, 0.86);

  return {
    biome,
    density,
    heightScale: clamp(heightScale, 0.42, 1.48),
    flowerChance: clamp(flowerChance, 0, 0.09),
    seedHeadChance: clamp(seedHeadChance, 0, 0.36),
    exposedGround: clamp(exposedGround + steepness * 0.12, 0, 1),
    speciesGroup,
  };
}

/** Stable candidate decision independent of iteration order and runtime RNG state. */
export function shouldPlaceGrassAt(x: number, z: number, density: number, seed = 0): boolean {
  return hash2D(Math.round(x * 8), Math.round(z * 8), seed + 977) < clamp(density, 0, 1);
}
