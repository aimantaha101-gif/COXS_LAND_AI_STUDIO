// Package 03 + Environment Correction v0.6.0:
// Deterministic Cox's Bazar-inspired tropical island world with:
// - Clean central freshwater river (no mounds/spikes in or near channel)
// - Preserved walkable bridge with smooth approach ramps
// - Walkable rolling hills (problematic spikes smoothed out)
// - Wide flat Army Camp foundation (58m plateau radius — zero floating corners)
// - Full 54-entry Bangladesh ground vegetation catalog + 10 local tree archetypes
// - Single-source-of-truth solid structures & AABB collision boxes
// Pure TypeScript only: no React, DOM, or Three.js.
import type {
  ChunkCoord,
  ChunkListener,
  ChunkProvider,
  EntityId,
  GameSystem,
  Vec3,
  WorldQuery,
} from '../../core/contracts.ts';
import { createRandom, hashSeed } from '../../core/random.ts';
import { grassEcologyProfileAt, shouldPlaceGrassAt, type GrassEcologyBiome } from './grassEcology.ts';
import {
  getVegetationByBiome,
  type TreeArchetypeId,
  type VegetationBiome,
  type VegetationForm,
} from './bangladeshGroundVegetation.ts';
import {
  buildWorldStructures,
  type CollisionBox,
  type WorldStructures,
} from './worldStructures.ts';

export type WorldObstacle = { x: number; z: number; radius: number };

export const SEA_LEVEL = 0;
export const EXPANDED_ISLAND_RADIUS = 520;
export const OCEAN_SWIM_BOUND = 900;

export const RIVER_LEVEL = 0.65;

export const BRIDGE_DEF = {
  centerX: 0,
  centerZ: 88,
  lengthX: 36, // spans east-west across the central north-south river
  widthZ: 7.5,
  deckY: 3.15,
} as const;

export const OFFSHORE_ISLET = {
  x: 620,
  z: 330,
  // Preserved offshore island; the dedicated bridge/island correction is scheduled for a later pass.
  radius: 90,
} as const;

export const SMALL_OFFSHORE_ISLET = {
  x: -680,
  z: 330,
  radius: 22,
} as const;

// Wide 58m flat plateau comfortably encloses the 72m x 68m Army Camp compound (corner dist 49.5m).
export const ARMY_CAMP_POI = {
  x: 56,
  z: -120,
  plateauRadius: 58,
  elevation: 14.0,
} as const;

export type FishingZoneType = 'nearShore' | 'reef' | 'deepSea' | 'islet';

export type SurfaceType =
  | 'deepWater'
  | 'shallowWater'
  | 'river'
  | 'beach'
  | 'road'
  | 'campPad'
  | 'grass'
  | 'forest'
  | 'hill'
  | 'rock';

export type PropPlacement = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  leanX: number;
  leanZ: number;
  tint: number;
};

export type VegetationPlacement = PropPlacement & {
  speciesId: number;
  biome: VegetationBiome;
  form: VegetationForm;
  height: number;
  width: number;
  colorHex: number;
  ecologyBiome: GrassEcologyBiome;
  flowerAccent: boolean;
  seedHeadAccent: boolean;
};

export type TreePlacement = PropPlacement & {
  archetype: TreeArchetypeId;
};

export type IslandProps = {
  palms: PropPlacement[];
  casuarinas: PropPlacement[];
  broadleaf: PropPlacement[];
  banyans: PropPlacement[];
  bamboo: PropPlacement[];
  keya: PropPlacement[];
  trees: PropPlacement[]; // combined legacy reference for tests/counts
  rocks: PropPlacement[];
  beachRocks: PropPlacement[];
  bushes: PropPlacement[];
  grass: PropPlacement[]; // combined legacy reference for tests/counts
  vegetation: VegetationPlacement[];
  reeds: PropPlacement[];
  riverStones: PropPlacement[];
};

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash2D(ix: number, iz: number, seed: number): number {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, z: number, seed: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 1013) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function makeProp(
  x: number,
  y: number,
  z: number,
  rand: () => number,
  minScale: number,
  maxScale: number,
  maxLean = 0,
): PropPlacement {
  return {
    x,
    y,
    z,
    yaw: rand() * Math.PI * 2,
    scale: minScale + rand() * (maxScale - minScale),
    leanX: (rand() - 0.5) * 2 * maxLean,
    leanZ: (rand() - 0.5) * 2 * maxLean,
    tint: rand(),
  };
}

/**
 * Deterministic forest-density field for the two northern mountain systems.
 * Values are 0..1 and deliberately leave exposed rocky summits and natural clearings.
 */
export function mountainForestDensityAt(x: number, z: number): number {
  // Broad, overlapping mountain envelopes create a gradual forest edge rather than a hard boundary.
  const sitakundaDist = Math.hypot((x - 108) / 178, (z + 205) / 142);
  const northwestDist = Math.hypot((x + 110) / 150, (z + 200) / 124);
  const sitakunda = 1 - smoothstep(0.48, 1.34, sitakundaDist);
  const northwest = 1 - smoothstep(0.46, 1.3, northwestDist);
  const connectingValley =
    (1 - smoothstep(12, 112, Math.abs(x + 1))) *
    (1 - smoothstep(76, 236, Math.abs(z + 202))) * 0.82;
  const base = clamp(Math.max(sitakunda, northwest, connectingValley), 0, 1);
  // Low-frequency modulation makes irregular clearings and dense pockets without a tiled look.
  const patchNoise = 0.94 + fbm(x * 0.012, z * 0.012, 1847, 3) * 0.18;
  const microVariation = 0.96 + fbm(x * 0.038, z * 0.038, 1913, 2) * 0.08;
  // Dense double-canopy target: overlapping crowns in the mountain valley, while retaining
  // irregular gaps for traversal, visibility and natural forest-floor light.
  let density = clamp(base * patchNoise * microVariation * 1.18, 0, 1);

  // Keep the upper river / waterfall approach lightly wooded and open enough to reveal the cascade.
  const upperRiverX = riverCenterX(z);
  if (z < -165) {
    const waterfallViewCorridor = 1 - smoothstep(20, 58, Math.abs(x - upperRiverX));
    density *= 1 - waterfallViewCorridor * 0.48;
  }

  // Keep the compound readable while making its outer perimeter feel embedded in jungle.
  // A sparse interior clearance transitions into a natural, irregularly planted forest-edge belt.
  const campDistance = Math.hypot(x - ARMY_CAMP_POI.x, z - ARMY_CAMP_POI.z);
  const campClearance = smoothstep(ARMY_CAMP_POI.plateauRadius * 0.48, ARMY_CAMP_POI.plateauRadius + 6, campDistance);
  const campEdgeBand = Math.exp(-Math.pow((campDistance - (ARMY_CAMP_POI.plateauRadius + 14)) / 26, 2)) * 0.46;
  density = Math.max(density * (0.12 + campClearance * 0.88), campEdgeBand);

  return clamp(density, 0, 1);
}

/**
 * Deterministic macro grass-patch mask. Exactly 43% target coverage over eligible
 * 8m ground cells; roads, structures, water and exposed rock are excluded
 * by the placement pass. Eligible coastal sand may use the beach vegetation catalog. Fine blade density is handled by the renderer's instanced clumps.
 */
export function grassCoverageAt(x: number, z: number): number {
  const cellX = Math.floor(x / 8);
  const cellZ = Math.floor(z / 8);
  const hash = Math.sin(cellX * 127.1 + cellZ * 311.7 + 419.3) * 43758.5453123;
  const value = hash - Math.floor(hash);
  return value < 0.43 ? 1 : 0;
}

/** Preserved deterministic central jungle river centerline X for any world Z. */
export function riverCenterX(z: number): number {
  return Math.sin(z * 0.014) * 26 + Math.cos(z * 0.008) * 10;
}

/** Fixed, deterministic alpine stream route from the lower waterfall pool into the main river. */
const WATERFALL_STREAM_PATH = [
  { x: 357, z: -203 },
  { x: 410, z: -170 },
  { x: 430, z: -100 },
  { x: 430, z: -60 },
  { x: 350, z: -20 },
  { x: 250, z: -20 },
  { x: 150, z: -20 },
  { x: 60, z: -30 },
  { x: -20, z: -60 },
  { x: -40, z: -90 },
  { x: riverCenterX(-140), z: -140 },
] as const;

const WATERFALL_STREAM_SEGMENT_LENGTHS = WATERFALL_STREAM_PATH.slice(0, -1).map((point, index) => {
  const next = WATERFALL_STREAM_PATH[index + 1];
  return Math.hypot(next.x - point.x, next.z - point.z);
});
const WATERFALL_STREAM_TOTAL_LENGTH = WATERFALL_STREAM_SEGMENT_LENGTHS.reduce((sum, length) => sum + length, 0);

function nearestWaterfallStreamPoint(x: number, z: number): { distance: number; progress: number } {
  // Fast reject for the vast majority of terrain samples outside the narrow alpine creek corridor.
  if (x < -45 || x > 440 || z < -211 || z > -16) return { distance: Infinity, progress: 0 };
  let bestDistance = Infinity;
  let bestProgress = 0;
  let traversed = 0;
  for (let i = 0; i < WATERFALL_STREAM_SEGMENT_LENGTHS.length; i++) {
    const a = WATERFALL_STREAM_PATH[i];
    const b = WATERFALL_STREAM_PATH[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const length = WATERFALL_STREAM_SEGMENT_LENGTHS[i];
    const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (length * length), 0, 1);
    const px = a.x + dx * t;
    const pz = a.z + dz * t;
    const distance = Math.hypot(x - px, z - pz);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestProgress = (traversed + length * t) / WATERFALL_STREAM_TOTAL_LENGTH;
    }
    traversed += length;
  }
  return { distance: bestDistance, progress: bestProgress };
}


function pointSegmentDistanceSquared(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq > 1e-8 ? clamp(((px - ax) * dx + (pz - az) * dz) / lengthSq, 0, 1) : 0;
  const qx = ax + dx * t;
  const qz = az + dz * t;
  const ox = px - qx;
  const oz = pz - qz;
  return ox * ox + oz * oz;
}

export class IslandWorld implements GameSystem, WorldQuery, ChunkProvider {
  readonly id = 'world.island';
  readonly seed: string;
  readonly seedNum: number;
  readonly radius: number;
  readonly oceanBound: number;
  readonly chunkSize: number;
  readonly spawnPoint: Vec3;
  readonly spawnYaw: number;
  readonly structures: WorldStructures;
  readonly props: IslandProps;
  readonly obstacles: WorldObstacle[];
  private readonly waterfallStreamStartY: number;
  private readonly grassAccessPaths: Array<{ ax: number; az: number; bx: number; bz: number; halfWidth: number }> = [];

  private openGates = new Set<string>();
  private listeners = new Set<ChunkListener>();
  private loadedChunks = new Set<string>();
  private lastChunkKey = '';
  private getPlayerPos: (() => Vec3 | null) | null = null;

  constructor(seed = 'coxs-land', radius = EXPANDED_ISLAND_RADIUS, chunkSize = 64) {
    this.seed = seed;
    this.seedNum = hashSeed(seed);
    this.radius = radius;
    this.oceanBound = OCEAN_SWIM_BOUND;
    this.chunkSize = chunkSize;
    // Sample the uncut stream head once; all subsequent terrain samples reuse this grade anchor.
    this.waterfallStreamStartY = this.baseTerrainHeightAt(357, -203) + 0.25;

    const spawn = this.computeSafeSpawn();
    this.spawnPoint = spawn.position;
    this.spawnYaw = spawn.yaw;

    this.structures = buildWorldStructures(
      { x: ARMY_CAMP_POI.x, z: ARMY_CAMP_POI.z, elevation: ARMY_CAMP_POI.elevation },
      { x: OFFSHORE_ISLET.x, z: OFFSHORE_ISLET.z },
      (x, z) => this.terrainHeightAt(x, z),
      {
        centerX: riverCenterX(BRIDGE_DEF.centerZ),
        centerZ: BRIDGE_DEF.centerZ,
        lengthX: BRIDGE_DEF.lengthX,
        widthZ: BRIDGE_DEF.widthZ,
        deckY: BRIDGE_DEF.deckY,
      },
    );
    // Precompute clear pedestrian access corridors from every enterable building door
    // to its nearest paved-road segment. This keeps grass out of real access routes
    // without repeatedly searching the road network for every grass placement candidate.
    for (const building of this.structures.buildings) {
      if (!building.enterable || building.doorSide === 'none') continue;
      const halfW = building.width * 0.5;
      const halfD = building.depth * 0.5;
      const normal = building.doorSide === 'north' ? { x: 0, z: -1 }
        : building.doorSide === 'south' ? { x: 0, z: 1 }
        : building.doorSide === 'east' ? { x: 1, z: 0 }
        : { x: -1, z: 0 };
      const doorReach = building.doorSide === 'east' || building.doorSide === 'west' ? halfW : halfD;
      const ax = building.cx + normal.x * (doorReach + 0.7);
      const az = building.cz + normal.z * (doorReach + 0.7);
      let bestDistanceSq = Infinity;
      let bestPoint: { x: number; z: number } | null = null;
      for (const road of this.structures.pavedRoads) {
        for (let i = 0; i < road.points.length - 1; i++) {
          const a = road.points[i];
          const b = road.points[i + 1];
          const d2 = pointSegmentDistanceSquared(ax, az, a.x, a.z, b.x, b.z);
          if (d2 >= bestDistanceSq) continue;
          const dx = b.x - a.x;
          const dz = b.z - a.z;
          const lenSq = dx * dx + dz * dz;
          const t = lenSq > 1e-8 ? clamp(((ax - a.x) * dx + (az - a.z) * dz) / lenSq, 0, 1) : 0;
          bestDistanceSq = d2;
          bestPoint = { x: a.x + dx * t, z: a.z + dz * t };
        }
      }
      // Do not invent long access paths for isolated offshore huts or remote structures.
      if (!bestPoint || bestDistanceSq > 55 * 55) continue;
      this.grassAccessPaths.push({
        ax, az, bx: bestPoint.x, bz: bestPoint.z,
        halfWidth: Math.max(1.45, (building.doorWidth ?? 2.4) * 0.62),
      });
    }

    // Solid AABB barrier matches the waterfall spring boulder lip and is exposed through
    // getActiveCollisionBoxes() for player/world obstruction and compatible enemy navigation.
    const springBarrierY = this.terrainHeightAt(252, -205);
    this.structures.collisionBoxes.push({
      id: 'waterfall-spring-boulder-barrier',
      minX: 249.7,
      maxX: 254.8,
      minZ: -212.0,
      maxZ: -198.0,
      minY: springBarrierY - 1.0,
      maxY: springBarrierY + 3.2,
      tag: 'prop',
    });

    const generated = this.generatePropsAndObstacles();
    this.props = generated.props;
    this.obstacles = generated.obstacles;
    // Army Camp main entrance gate starts open so the player can enter naturally after fighting guards.
    this.openGates.add(this.structures.armyGate.id);
  }

  setPlayerPositionReader(reader: () => Vec3 | null): void {
    this.getPlayerPos = reader;
  }

  setGateOpen(gateId: string, open: boolean): void {
    if (open) this.openGates.add(gateId);
    else this.openGates.delete(gateId);
  }

  isGateOpen(gateId: string): boolean {
    return this.openGates.has(gateId);
  }

  getActiveCollisionBoxes(): CollisionBox[] {
    if (this.openGates.size === 0) return this.structures.collisionBoxes;
    return this.structures.collisionBoxes.filter((b) => !b.gateId || !this.openGates.has(b.gateId));
  }

  /** True when (x, z) lies on the walkable bridge deck above the central river. */
  isOnBridge(x: number, z: number): boolean {
    const cx = riverCenterX(BRIDGE_DEF.centerZ);
    return (
      Math.abs(x - cx) <= BRIDGE_DEF.lengthX * 0.5 &&
      Math.abs(z - BRIDGE_DEF.centerZ) <= BRIDGE_DEF.widthZ * 0.5
    );
  }

  /** True inside the carved central freshwater river channel & sea estuary (excluding bridge deck). */
  isRiverWater(x: number, z: number): boolean {
    if (this.isOnBridge(x, z)) return false;
    if (this.isWaterfallStream(x, z)) return true;
    if (z < -175 || z > 385) return false;
    const dist = Math.abs(x - riverCenterX(z));
    const estuaryFlare = z > 190 ? smoothstep(190, 340, z) * 20.5 : 0;
    const halfWidth = 9.2 + Math.sin(z * 0.04) * 1.1 + estuaryFlare;
    if (dist > halfWidth) return false;
    return this.terrainHeightAt(x, z) < (z > 240 ? Math.max(SEA_LEVEL, RIVER_LEVEL * (1 - smoothstep(235, 310, z))) : RIVER_LEVEL);
  }

  /** True along main coastal asphalt loop, Cox's Bazar town avenue, Dolphin Mor roundabout, or camp road. */
  isRoad(x: number, z: number): boolean {
    // Dolphin Mor circular roundabout ring.
    const dmDist = Math.hypot(x - (-112), z - 135);
    if (dmDist >= 6.4 && dmDist <= 14.5) return true;
    // East-west jungle road passing cleanly across the bridge.
    if (Math.abs(z - BRIDGE_DEF.centerZ) < 3.8 && Math.abs(x) < this.radius * 0.72) return true;
    // North-south Army Camp access road connecting cleanly to the open southern gate.
    const distCampX = Math.abs(x - (ARMY_CAMP_POI.x + Math.sin((z + 30) * 0.025) * 4.0));
    if (distCampX < 4.5 && z >= ARMY_CAMP_POI.z + 32 && z <= BRIDGE_DEF.centerZ) return true;
    // Kolatoli Beach Road running through Dolphin Mor & Sugandha Point.
    if (Math.abs(z - 135) < 4.8 && x >= -210 && x <= -68) return true;
    // Marine Drive coastal strip running past Laboni/Sugandha/Dolphin Mor.
    if (Math.abs(x - (-190 + (z - 54) * 0.72)) < 4.5 && z >= 52 && z <= 174) return true;
    // Coastal loop band.
    const d = Math.hypot(x * 0.94, z * 0.88) / this.radius;
    return d >= 0.71 && d <= 0.745;
  }

  /**
   * True when grass must be excluded from a road, bridge, building footprint,
   * or a clear pedestrian corridor connecting an enterable door to the nearest road.
   */
  isGrassExcludedAt(x: number, z: number): boolean {
    if (this.isRoad(x, z) || this.isOnBridge(x, z) || this.isRiverWater(x, z) || this.isWaterfallStream(x, z) || this.isInsideStructureFootprint(x, z)) return true;

    // Follow the actual paved-road polylines and leave a small clean shoulder
    // beyond the road edge so blades never visibly poke through asphalt/curbs.
    for (const road of this.structures.pavedRoads) {
      const halfClearWidth = road.width * 0.5 + (road.hasSidewalks ? 1.0 : 0.85);
      const halfSq = halfClearWidth * halfClearWidth;
      for (let i = 0; i < road.points.length - 1; i++) {
        const a = road.points[i];
        const b = road.points[i + 1];
        if (pointSegmentDistanceSquared(x, z, a.x, a.z, b.x, b.z) <= halfSq) return true;
      }
    }

    // Door-to-road paths remain free of grass after leaving the building's own footprint.
    for (const path of this.grassAccessPaths) {
      const minX = Math.min(path.ax, path.bx) - path.halfWidth;
      const maxX = Math.max(path.ax, path.bx) + path.halfWidth;
      const minZ = Math.min(path.az, path.bz) - path.halfWidth;
      const maxZ = Math.max(path.az, path.bz) + path.halfWidth;
      if (x < minX || x > maxX || z < minZ || z > maxZ) continue;
      if (pointSegmentDistanceSquared(x, z, path.ax, path.az, path.bx, path.bz) <= path.halfWidth * path.halfWidth) return true;
    }
    return false;
  }

  /** True inside any building footprint or Army Camp compound exclusion zone. */
  isInsideStructureFootprint(x: number, z: number): boolean {
    const rects = this.structures.exclusionRects;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) return true;
    }
    return false;
  }

  /** True within the narrow, terrain-carved alpine stream that joins the central river. */
  isWaterfallStream(x: number, z: number): boolean {
    return nearestWaterfallStreamPoint(x, z).distance <= 4.9;
  }

  /** Terrain height including the carved waterfall runout channel, but excluding bridge deck. */
  terrainHeightAt(x: number, z: number): number {
    const baseHeight = this.baseTerrainHeightAt(x, z);
    const nearest = nearestWaterfallStreamPoint(x, z);
    if (nearest.distance > 8.5) return baseHeight;
    const channelBlend = 1 - smoothstep(2.4, 8.5, nearest.distance);
    const channelFloorY = this.waterfallStreamStartY +
      (RIVER_LEVEL - 0.35 - this.waterfallStreamStartY) * nearest.progress;
    return baseHeight * (1 - channelBlend) + channelFloorY * channelBlend;
  }

  /** Raw terrain before the waterfall runout channel is carved. */
  private baseTerrainHeightAt(x: number, z: number): number {
    // Main island silhouette.
    const wx = x * 0.92;
    const wz = z * 0.86;
    const baseDist = Math.hypot(wx, wz) / this.radius;
    const coastNoise = (fbm(x * 0.0045, z * 0.0045, this.seedNum + 17, 3) - 0.5) * 0.28;
    // Curved Cox's Bazar-inspired Bay of Bengal coastline (asymmetric natural bay, not a straight line).
    const southCurve = z > 40 ? smoothstep(40, 290, z) * 0.055 + Math.sin(x * 0.011) * 0.045 : 0;
    const dist = baseDist + coastNoise + southCurve;

    const landMask = 1 - smoothstep(0.68, 1.01, dist);
    const shelf = 1 - smoothstep(0.88, 1.24, dist);

    // River corridor suppression: keeps river channel & estuary clean while hills rise naturally beyond banks.
    const rDist = z >= -185 && z <= 385 ? Math.abs(x - riverCenterX(z)) : 999;
    const riverHillSuppress = smoothstep(20, 52, rDist);

    const beachLift = landMask * 2.65;
    const roll = fbm(x * 0.0062, z * 0.0062, this.seedNum + 53, 4);
    const inlandMask = smoothstep(0.14, 0.48, 1 - dist);
    // Multi-scale, deterministic natural relief: broad undulations, secondary ridges and
    // fine walkable ground breakup. Keep amplitudes conservative so the terrain remains traversable.
    const reliefBroad = (fbm(x * 0.012, z * 0.012, this.seedNum + 97, 4) - 0.5) * 2.0;
    const reliefMedium = (fbm(x * 0.034, z * 0.034, this.seedNum + 127, 3) - 0.5) * 1.05;
    const reliefFine = (fbm(x * 0.072, z * 0.072, this.seedNum + 163, 2) - 0.5) * 0.42;
    const detail = (reliefBroad + reliefMedium + reliefFine) * inlandMask * riverHillSuppress;
    const hills = inlandMask * Math.pow(roll, 1.32) * 15.5 * riverHillSuppress;

    // Gentle walkable western highland hill flanking the jungle valley.
    const ridgeDist = Math.hypot(x + 155, z + 55) / (this.radius * 0.42);
    const ridge =
      (1 - smoothstep(0.08, 1.0, ridgeDist)) *
      (13.5 + fbm(x * 0.012, z * 0.012, this.seedNum + 211, 4) * 12.0) *
      riverHillSuppress;

    // Large Sitakunda-inspired mountain range along the north/northeast massif (integrated into real terrain!).
    const massifDx = (x - 110) / 220;
    const massifDz = (z + 205) / 155;
    const massifDist = Math.hypot(massifDx, massifDz);
    const massifEnv = 1 - smoothstep(0.18, 1.12, massifDist);
    const ridgeNoiseA = 1 - Math.abs(fbm(x * 0.0095, z * 0.0095, this.seedNum + 701, 4) * 2 - 1);
    const ridgeNoiseB = fbm(x * 0.018, z * 0.018, this.seedNum + 809, 3);
    const sitakundaMassif =
      massifEnv * (22.0 + Math.pow(ridgeNoiseA, 1.45) * 31.0 + ridgeNoiseB * 10.0) * smoothstep(26, 62, rDist);

    // Secondary northwest green ridge connected to the Sitakunda massif (zero detached floating cones!).
    const nwDist = Math.hypot((x + 110) / 145, (z + 200) / 112);
    const nwEnv = 1 - smoothstep(0.15, 1.05, nwDist);
    const nwRidgeNoise = 1 - Math.abs(fbm(x * 0.011, z * 0.011, this.seedNum + 911, 3) * 2 - 1);
    const nwMassif = nwEnv * (16.0 + Math.pow(nwRidgeNoise, 1.4) * 22.0) * riverHillSuppress;

    const seabed = -8.8 * (1 - shelf) - 1.9 * (shelf * (1 - landMask));
    let h = seabed + beachLift + hills + ridge + sitakundaMassif + nwMassif + detail;

    // Broad, playable upper plateau on the larger snowy mountain. The soft elliptical
    // shoulder blends into the massif instead of producing a detached flat-topped cone.
    const largePlateauDist = Math.hypot((x - 110) / 180, (z + 205) / 145);
    const largePlateauBlend = 1 - smoothstep(0.72, 1.16, largePlateauDist);
    const largePlateauNoise = (fbm(x * 0.018, z * 0.018, this.seedNum + 1201, 3) - 0.5) * 1.25;
    const largePlateauHeight = 56.0 + largePlateauNoise;
    h = h * (1 - largePlateauBlend) + largePlateauHeight * largePlateauBlend;

    // Lower green mountain: a smaller summit bench for the second temple and meadow.
    const smallPlateauDist = Math.hypot((x + 110) / 52, (z + 200) / 40);
    const smallPlateauBlend = 1 - smoothstep(0.72, 1.18, smallPlateauDist);
    const smallPlateauNoise = (fbm(x * 0.026, z * 0.026, this.seedNum + 1207, 2) - 0.5) * 0.9;
    h = h * (1 - smallPlateauBlend) + (32.0 + smallPlateauNoise) * smallPlateauBlend;

    // A deliberate traversable valley separates the two mountain masses.
    const valleyAlong = 1 - smoothstep(108, 268, Math.abs(z + 205));
    const valleyAcross = 1 - smoothstep(16, 52, Math.abs(x));
    const valleyBlend = valleyAlong * valleyAcross * 0.82;
    h = h * (1 - valleyBlend) + 17.5 * valleyBlend;

    // Gently level the Cox's Bazar coastal district strip so mid-rise hotels, roads & Dolphin Mor sit cleanly.
    if (x >= -225 && x <= -70 && z >= 42 && z <= 176) {
      const tx = Math.min(smoothstep(-225, -198, x), 1 - smoothstep(-92, -70, x));
      const tz = Math.min(smoothstep(42, 68, z), 1 - smoothstep(154, 176, z));
      const townFlatten = tx * tz * 0.78;
      h = h * (1 - townFlatten) + 2.9 * townFlatten;
    }

    // Main offshore island: preserve a gently raised sandy rim and low tropical interior.
    const isoDist = Math.hypot(x - OFFSHORE_ISLET.x, z - OFFSHORE_ISLET.z) / OFFSHORE_ISLET.radius;
    if (isoDist < 1.35) {
      const isoMask = 1 - smoothstep(0.45, 1.05, isoDist);
      const isoBump = fbm(x * 0.018, z * 0.018, this.seedNum + 577, 3) * 4.2;
      const isoH = -6 + isoMask * (8.8 + isoBump);
      if (isoH > h) h = isoH;
    }

    // A separate tiny offshore islet, with a narrow beach rim and a low rocky-green centre.
    const smallDist = Math.hypot(x - SMALL_OFFSHORE_ISLET.x, z - SMALL_OFFSHORE_ISLET.z) / SMALL_OFFSHORE_ISLET.radius;
    if (smallDist < 1.42) {
      const smallMask = 1 - smoothstep(0.52, 1.08, smallDist);
      const smallNoise = fbm(x * 0.045, z * 0.045, this.seedNum + 733, 2) * 1.4;
      const smallHeight = -5.5 + smallMask * (6.8 + smallNoise);
      if (smallHeight > h) h = smallHeight;
    }

    // Cleanly carve central freshwater river ALL THE WAY into the Bay of Bengal with a flaring estuary mouth!
    if (z >= -178 && z <= 385) {
      const estuaryT = smoothstep(190, 345, z);
      const innerHalf = 7.6 + estuaryT * 18.5;
      const outerHalf = 20.8 + estuaryT * 28.0;
      const rBlend = 1 - smoothstep(innerHalf, outerHalf, rDist);
      const riverStart = smoothstep(-178, -140, z);
      const carve = rBlend * riverStart;
      if (carve > 0) {
        const bankT = smoothstep(innerHalf, outerHalf, rDist);
        const rippleBed = (fbm(x * 0.07, z * 0.07, this.seedNum + 419, 2) - 0.5) * 0.35;
        // Bed slopes smoothly from -1.05m inland down to -3.8m where the estuary meets open ocean floor.
        const bedDepth = -1.05 - estuaryT * 2.75 + rippleBed;
        const bankHeight = (1 - estuaryT) * 3.35 + estuaryT * 1.4;
        const target = bedDepth + bankT * bankHeight;
        h = h * (1 - carve) + target * carve;
      }
    }

    // Smooth bridge approach ramps so terrain connects evenly with the east & west bridge ends!
    const bridgeCx = riverCenterX(BRIDGE_DEF.centerZ);
    const dzBridge = Math.abs(z - BRIDGE_DEF.centerZ);
    if (dzBridge < BRIDGE_DEF.widthZ * 1.15) {
      const dxEnd = Math.abs(x - bridgeCx) - BRIDGE_DEF.lengthX * 0.5;
      if (dxEnd >= -1.0 && dxEnd <= 16.0) {
        const rampX = 1 - smoothstep(0, 16, Math.max(0, dxEnd));
        const rampZ = 1 - smoothstep(BRIDGE_DEF.widthZ * 0.5, BRIDGE_DEF.widthZ * 1.15, dzBridge);
        const rampBlend = rampX * rampZ;
        h = h * (1 - rampBlend) + (BRIDGE_DEF.deckY - 0.08) * rampBlend;
      }
    }

    // Wide flat Army Camp foundation plateau (58m radius, gentle skirt to 88m — zero floating corners!).
    const campDist = Math.hypot(x - ARMY_CAMP_POI.x, z - ARMY_CAMP_POI.z);
    if (campDist < ARMY_CAMP_POI.plateauRadius + 30) {
      const t = 1 - smoothstep(ARMY_CAMP_POI.plateauRadius, ARMY_CAMP_POI.plateauRadius + 30, campDist);
      h = h * (1 - t) + ARMY_CAMP_POI.elevation * t;
    }

    return h;
  }

  /** Walkable height including bridge deck so PlayerSystem walks smoothly across the river. */
  heightAt(x: number, z: number): number {
    if (this.isOnBridge(x, z)) {
      return Math.max(BRIDGE_DEF.deckY, this.terrainHeightAt(x, z));
    }
    return this.terrainHeightAt(x, z);
  }

  slopeAt(x: number, z: number): number {
    const e = 1.6;
    const hx = this.terrainHeightAt(x + e, z) - this.terrainHeightAt(x - e, z);
    const hz = this.terrainHeightAt(x, z + e) - this.terrainHeightAt(x, z - e);
    return Math.hypot(hx, hz) / (2 * e);
  }

  surfaceAt(x: number, z: number): SurfaceType {
    if (Math.hypot(x - ARMY_CAMP_POI.x, z - ARMY_CAMP_POI.z) < ARMY_CAMP_POI.plateauRadius - 2) {
      return 'campPad';
    }
    const h = this.terrainHeightAt(x, z);
    if (this.isRiverWater(x, z)) return 'river';
    if (h < -2.4) return 'deepWater';
    if (h < SEA_LEVEL - 0.04) return 'shallowWater';
    if (this.isRoad(x, z)) return 'road';
    const slope = this.slopeAt(x, z);
    if (h < 2.4 && slope < 0.36) return 'beach';
    if (slope > 0.72 || h > 27.5) return 'rock';
    if (mountainForestDensityAt(x, z) > 0.42 && h < 27.5) return 'forest';
    if (h > 11.5) return 'hill';
    const grove = fbm(x * 0.012, z * 0.012, this.seedNum + 313, 2);
    return grove > 0.48 ? 'forest' : 'grass';
  }

  isWater(x: number, z: number): boolean {
    if (this.isOnBridge(x, z)) return false;
    if (this.isRiverWater(x, z)) return true;
    return this.terrainHeightAt(x, z) < SEA_LEVEL - 0.04;
  }

  fishingZoneAt(x: number, z: number): FishingZoneType | null {
    const isoDist = Math.hypot(x - OFFSHORE_ISLET.x, z - OFFSHORE_ISLET.z);
    if (isoDist >= OFFSHORE_ISLET.radius - 6 && isoDist <= OFFSHORE_ISLET.radius + 45) return 'islet';
    const h = this.terrainHeightAt(x, z);
    if (h >= SEA_LEVEL + 0.6) return null;
    if (h < -4.5) return 'deepSea';
    if (h < -1.8) return 'reef';
    return 'nearShore';
  }

  nearby(_position: Vec3, _radius: number): EntityId[] {
    return [];
  }

  hasLineOfSight(from: Vec3, to: Vec3): boolean {
    const steps = 12;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sx = from.x + (to.x - from.x) * t;
      const sy = from.y + (to.y - from.y) * t;
      const sz = from.z + (to.z - from.z) * t;
      if (this.terrainHeightAt(sx, sz) > sy) return false;
    }
    return true;
  }

  subscribe(listener: ChunkListener): () => void {
    this.listeners.add(listener);
    for (const key of this.loadedChunks) {
      const [cx, cz] = key.split(',').map(Number);
      listener.onChunkLoaded({ cx, cz });
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  update(_dtSeconds: number): void {
    const pos = this.getPlayerPos?.();
    if (!pos) return;
    const cx = Math.floor(pos.x / this.chunkSize);
    const cz = Math.floor(pos.z / this.chunkSize);
    const key = `${cx},${cz}`;
    if (key === this.lastChunkKey) return;
    this.lastChunkKey = key;

    const range = 3;
    const next = new Set<string>();
    for (let dz = -range; dz <= range; dz++) {
      for (let dx = -range; dx <= range; dx++) {
        const ck = `${cx + dx},${cz + dz}`;
        next.add(ck);
        if (!this.loadedChunks.has(ck)) {
          const coord: ChunkCoord = { cx: cx + dx, cz: cz + dz };
          for (const l of this.listeners) l.onChunkLoaded(coord);
        }
      }
    }
    for (const old of this.loadedChunks) {
      if (!next.has(old)) {
        const [ux, uz] = old.split(',').map(Number);
        for (const l of this.listeners) l.onChunkUnloaded({ cx: ux, cz: uz });
      }
    }
    this.loadedChunks = next;
  }

  private computeSafeSpawn(): { position: Vec3; yaw: number } {
    // Southern beach overlooking ocean, palms, river bridge & town avenue.
    const x = 42;
    let chosenZ = 240;
    for (let z = this.radius * 1.15; z >= 80; z -= 2) {
      const h = this.terrainHeightAt(x, z);
      const slope = this.slopeAt(x, z);
      if (h >= 0.9 && h <= 2.4 && slope < 0.28 && !this.isRiverWater(x, z)) {
        chosenZ = z;
        break;
      }
    }
    return { position: { x, y: this.terrainHeightAt(x, chosenZ), z: chosenZ }, yaw: 0 };
  }

  private generatePropsAndObstacles(): { props: IslandProps; obstacles: WorldObstacle[] } {
    const rand = createRandom(this.seedNum ^ 0x9e3779b9);
    const palms: PropPlacement[] = [];
    const casuarinas: PropPlacement[] = [];
    const broadleaf: PropPlacement[] = [];
    const banyans: PropPlacement[] = [];
    const bamboo: PropPlacement[] = [];
    const keya: PropPlacement[] = [];
    const trees: PropPlacement[] = [];
    const rocks: PropPlacement[] = [];
    const beachRocks: PropPlacement[] = [];
    const bushes: PropPlacement[] = [];
    const grass: PropPlacement[] = [];
    const vegetation: VegetationPlacement[] = [];
    const reeds: PropPlacement[] = [];
    const riverStones: PropPlacement[] = [];
    const obstacles: WorldObstacle[] = [];

    const beachCatalog = getVegetationByBiome('beach');
    const roadsideCatalog = getVegetationByBiome('roadside');
    const jungleCatalog = getVegetationByBiome('jungle');

    const clearOfZones = (x: number, z: number): boolean => {
      if (Math.hypot(x - this.spawnPoint.x, z - this.spawnPoint.z) < 10) return false;
      if (Math.hypot(x - ARMY_CAMP_POI.x, z - ARMY_CAMP_POI.z) < ARMY_CAMP_POI.plateauRadius + 4) return false;
      if (this.isInsideStructureFootprint(x, z)) return false;
      if (this.isRoad(x, z) || this.isOnBridge(x, z) || this.isRiverWater(x, z)) return false;
      // Keep direct sightline right above/around the bridge approaches open.
      if (Math.abs(z - BRIDGE_DEF.centerZ) < 10 && Math.abs(x - riverCenterX(BRIDGE_DEF.centerZ)) < 26) return false;
      return true;
    };

    const hasSpacing = (x: number, z: number, minDist: number): boolean => {
      const sq = minDist * minDist;
      for (let i = 0; i < obstacles.length; i++) {
        const o = obstacles[i];
        const dx = x - o.x;
        const dz = z - o.z;
        if (dx * dx + dz * dz < sq) return false;
      }
      return true;
    };

    const span = this.radius * 0.96;

    // 1. Coconut palms (main beach + Saint Martin islet).
    for (let i = 0; i < 950 && palms.length < 95; i++) {
      const useIslet = i < 180;
      const x = useIslet
        ? OFFSHORE_ISLET.x + (rand() * 2 - 1) * (OFFSHORE_ISLET.radius * 0.72)
        : (rand() * 2 - 1) * span;
      const z = useIslet
        ? OFFSHORE_ISLET.z + (rand() * 2 - 1) * (OFFSHORE_ISLET.radius * 0.72)
        : (rand() * 2 - 1) * span;
      if (!clearOfZones(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      if (h < 1.0 || h > 5.8 || this.slopeAt(x, z) > 0.35) continue;
      if (!hasSpacing(x, z, 6.8)) continue;
      const prop = makeProp(x, h - 0.16, z, rand, 0.9, 1.38, 0.18);
      palms.push(prop);
      obstacles.push({ x, z, radius: 0.45 * prop.scale });
    }

    // 2. Jhau Bon (Casuarina pine belt along Cox's Bazar shore & riverbanks).
    for (let i = 0; i < 650 && casuarinas.length < 68; i++) {
      const isJhauBon = i < 240;
      const x = isJhauBon ? -195 + rand() * 140 : (rand() * 2 - 1) * span;
      const z = isJhauBon ? 164 + rand() * 44 : (rand() * 2 - 1) * span;
      if (!clearOfZones(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      if (h < 1.4 || h > 8.5 || this.slopeAt(x, z) > 0.38) continue;
      if (!hasSpacing(x, z, 5.4)) continue;
      const prop = makeProp(x, h - 0.16, z, rand, 0.92, 1.42, 0.06);
      casuarinas.push(prop);
      trees.push(prop);
      obstacles.push({ x, z, radius: 0.4 * prop.scale });
    }

    // 3. Keya / Pandanus coastal clusters (beach dunes + Saint Martin islet).
    for (let i = 0; i < 420 && keya.length < 44; i++) {
      const useIslet = i < 120;
      const x = useIslet
        ? OFFSHORE_ISLET.x + (rand() * 2 - 1) * (OFFSHORE_ISLET.radius * 0.78)
        : (rand() * 2 - 1) * span;
      const z = useIslet
        ? OFFSHORE_ISLET.z + (rand() * 2 - 1) * (OFFSHORE_ISLET.radius * 0.78)
        : (rand() * 2 - 1) * span;
      if (!clearOfZones(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      if (h < 1.0 || h > 3.6 || this.slopeAt(x, z) > 0.32) continue;
      if (!hasSpacing(x, z, 4.6)) continue;
      keya.push(makeProp(x, h - 0.08, z, rand, 0.85, 1.35, 0.08));
    }

    // 4. Broadleaf tropical trees (Mango, Jackfruit, Rain Tree, Koroi, Arjun).
    for (let i = 0; i < 16800 && broadleaf.length < 720; i++) {
      const x = (rand() * 2 - 1) * span;
      const z = (rand() * 2 - 1) * span;
      if (!clearOfZones(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      if (h < 2.6 || h > 25.5 || this.slopeAt(x, z) > 0.52) continue;
      const forestDensity = mountainForestDensityAt(x, z);
      if (forestDensity < 0.2 && rand() > 0.12) continue;
      if (!hasSpacing(x, z, forestDensity > 0.72 ? 3.65 : forestDensity > 0.42 ? 4.7 : 6.2)) continue;
      const prop = makeProp(x, h - 0.2, z, rand, 0.82, 1.44, 0.05);
      broadleaf.push(prop);
      trees.push(prop);
      obstacles.push({ x, z, radius: 0.62 * prop.scale });
    }

    // 5. Lush riverbank jungle grove lining BOTH sides of the central river (keeping bridge visible!).
    for (let z = -148; z <= 220; z += 7.5) {
      if (Math.abs(z - BRIDGE_DEF.centerZ) < 15) continue;
      const cx = riverCenterX(z);
      for (const side of [-1, 1]) {
        const bx = cx + side * (16 + rand() * 14);
        const bz = z + (rand() - 0.5) * 6;
        if (!clearOfZones(bx, bz)) continue;
        const bh = this.terrainHeightAt(bx, bz);
        if (bh < 1.2 || bh > 9.0) continue;
        if (!hasSpacing(bx, bz, 4.65)) continue;
        const prop = makeProp(bx, bh - 0.16, bz, rand, 0.88, 1.3, 0.08);
        if (rand() < 0.35) casuarinas.push(prop);
        else if (rand() < 0.55) bamboo.push(prop);
        else broadleaf.push(prop);
        trees.push(prop);
        obstacles.push({ x: bx, z: bz, radius: 0.55 * prop.scale });
      }
    }

    // 6. Iconic Banyan (Bot) trees & Bamboo (Baash) clumps.
    for (let i = 0; i < 420 && banyans.length < 22; i++) {
      const x = (rand() * 2 - 1) * span;
      const z = (rand() * 2 - 1) * span;
      if (!clearOfZones(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      if (h < 3.4 || h > 14.5 || this.slopeAt(x, z) > 0.3) continue;
      if (!hasSpacing(x, z, 18.0)) continue;
      const prop = makeProp(x, h - 0.25, z, rand, 0.92, 1.25, 0.03);
      banyans.push(prop);
      trees.push(prop);
      obstacles.push({ x, z, radius: 1.05 * prop.scale });
    }

    for (let i = 0; i < 1400 && bamboo.length < 84; i++) {
      const x = (rand() * 2 - 1) * span;
      const z = (rand() * 2 - 1) * span;
      if (!clearOfZones(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      if (h < 2.2 || h > 13.0 || this.slopeAt(x, z) > 0.4) continue;
      if (!hasSpacing(x, z, 7.2)) continue;
      const prop = makeProp(x, h - 0.14, z, rand, 0.85, 1.28, 0.05);
      bamboo.push(prop);
      trees.push(prop);
      obstacles.push({ x, z, radius: 0.72 * prop.scale });
    }

    // 7. Rocks & hillside boulders (never inside river channel or building pads).
    for (let i = 0; i < 1500 && rocks.length < 110; i++) {
      const x = (rand() * 2 - 1) * span;
      const z = (rand() * 2 - 1) * span;
      if (!clearOfZones(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      const slope = this.slopeAt(x, z);
      if (!(h >= 9.0 || slope > 0.34)) continue;
      if (!hasSpacing(x, z, 5.8)) continue;
      const prop = makeProp(x, h - 0.28, z, rand, 0.85, 2.35, 0.1);
      rocks.push(prop);
      obstacles.push({ x, z, radius: 1.05 * prop.scale });
    }

    // 7b. Coastal beach rocks & intertidal shoreline boulders (half-buried in sand and water edge).
    for (let i = 0; i < 2400 && beachRocks.length < 130; i++) {
      const angle = rand() * Math.PI * 2;
      const rr = this.radius * (0.76 + rand() * 0.24);
      const x = Math.cos(angle) * rr;
      const z = Math.sin(angle) * rr * 1.08;
      if (Math.hypot(x - this.spawnPoint.x, z - this.spawnPoint.z) < 9.5) continue;
      if (this.isRoad(x, z) || this.isOnBridge(x, z) || this.isInsideStructureFootprint(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      if (h < -0.85 || h > 1.85) continue;
      if (!hasSpacing(x, z, 4.2)) continue;
      const prop = makeProp(x, h - 0.26, z, rand, 0.55, 2.1, 0.12);
      beachRocks.push(prop);
      if (prop.scale > 1.15 && h > -0.15) {
        obstacles.push({ x, z, radius: 0.78 * prop.scale });
      }
    }

    // 8. Shrubs / bushes (dense natural jungle understory & riverbank edges).
    for (let i = 0; i < 52000 && bushes.length < 3000; i++) {
      const x = (rand() * 2 - 1) * span;
      const z = (rand() * 2 - 1) * span;
      if (!clearOfZones(x, z)) continue;
      const h = this.terrainHeightAt(x, z);
      if (h < 1.8 || h > 29.0 || this.slopeAt(x, z) > 0.62) continue;
      const forestDensity = mountainForestDensityAt(x, z);
      if (forestDensity < 0.16 && rand() > 0.16) continue;
      const shrubScale = 0.72 + forestDensity * 0.38;
      bushes.push(makeProp(x, h - 0.1, z, rand, shrubScale, shrubScale + 0.78, 0.08));
    }

    // 9. Eight-habitat grass ecology: irregular macro/meso/micro patches, exposed
    // soil/rock, wetland edges, coastal runners and sparse mountain crack growth.
    const targetVeg = 48000;
    for (let i = 0; i < 720000 && vegetation.length < targetVeg; i++) {
      const x = (rand() * 2 - 1) * span;
      const z = (rand() * 2 - 1) * span;
      if (this.isGrassExcludedAt(x, z)) continue;
      if (Math.hypot(x - ARMY_CAMP_POI.x, z - ARMY_CAMP_POI.z) < ARMY_CAMP_POI.plateauRadius) continue;
      const h = this.terrainHeightAt(x, z);
      const slope = this.slopeAt(x, z);
      if (h < -0.12 || h > 36.0 || slope > 1.55) continue;

      const surface = this.surfaceAt(x, z);
      const forestDensity = mountainForestDensityAt(x, z);
      const mainRiverDistance = Math.abs(x - riverCenterX(z));
      const waterfallDistance = this.isWaterfallStream(x, z) ? 0 : 999;
      const riverDistance = Math.min(mainRiverDistance, waterfallDistance);
      const coastDistance = Math.abs(Math.hypot(x, z) - this.radius * 0.91);
      const profile = grassEcologyProfileAt(x, z, {
        surface: surface === 'beach' || surface === 'forest' || surface === 'grass' || surface === 'hill' || surface === 'rock' ? surface : 'other',
        elevation: h,
        slope,
        forestDensity,
        riverDistance,
        coastDistance,
      });
      if (!shouldPlaceGrassAt(x, z, profile.density, this.seedNum)) continue;

      const catalog = profile.speciesGroup === 'coastal'
        ? beachCatalog
        : profile.speciesGroup === 'forest' || profile.speciesGroup === 'wetland'
          ? jungleCatalog
          : roadsideCatalog;
      const speciesPool = profile.speciesGroup === 'rock'
        ? catalog.filter((entry) => entry.form === 'tuft' || entry.form === 'runner' || entry.form === 'clump')
        : profile.biome === 'tall_flowering'
          ? catalog.filter((entry) => entry.form === 'tallGrass' || entry.form === 'tuft')
          : profile.biome === 'riverbank_wetland'
            ? catalog.filter((entry) => entry.form === 'sedge' || entry.form === 'tallGrass' || entry.form === 'clump')
            : catalog;
      const pool = speciesPool.length > 0 ? speciesPool : catalog;
      const totalWeight = pool.reduce((sum, entry) => sum + entry.densityWeight, 0);
      let speciesRoll = rand() * totalWeight;
      let entry = pool[pool.length - 1];
      for (const candidate of pool) {
        speciesRoll -= candidate.densityWeight;
        if (speciesRoll <= 0) {
          entry = candidate;
          break;
        }
      }

      const rawHeight = entry.minHeight + rand() * (entry.maxHeight - entry.minHeight);
      const height = Math.max(entry.minHeight * 0.62, Math.min(entry.maxHeight * 1.28, rawHeight * profile.heightScale));
      const width = entry.widthScale * (0.78 + rand() * 0.48) * (profile.biome === 'rocky_mountain' ? 0.72 : 1);
      const base = makeProp(x, h - 0.035, z, rand, height, height, 0.09);
      grass.push(base);
      vegetation.push({
        ...base,
        speciesId: entry.id,
        biome: entry.biome,
        form: entry.form,
        height,
        width,
        colorHex: entry.colorHex,
        ecologyBiome: profile.biome,
        flowerAccent: rand() < profile.flowerChance && profile.biome !== 'rocky_mountain',
        seedHeadAccent: (entry.form === 'tallGrass' || entry.form === 'tuft') && rand() < profile.seedHeadChance,
      });
    }

    // Waterfall spring mouth: a short rock-barrier collision line beneath the source lip.
    // It blocks traversal through the narrow spring opening while leaving the downstream cascade clear.
    for (const z of [-210.0, -207.5, -205.0, -202.5, -200.0]) {
      obstacles.push({ x: 252.0, z, radius: 1.55 });
    }

    // 10. Riverbank reeds & submerged riverbed stones resting solidly on terrainHeightAt (all the way to estuary!).
    for (let z = -165; z <= 275; z += 4.2) {
      const cx = riverCenterX(z);
      const estuaryFlare = z > 190 ? smoothstep(190, 340, z) * 18.0 : 0;
      for (const side of [-1, 1]) {
        const rx = cx + side * (9.5 + estuaryFlare + rand() * 4.0);
        const rh = this.terrainHeightAt(rx, z);
        if (rh >= 0.0 && rh <= 2.3 && !this.isOnBridge(rx, z)) {
          reeds.push(makeProp(rx, rh - 0.06, z, rand, 0.85, 1.52, 0.12));
        }
      }
      if (rand() < 0.85) {
        const sx = cx + (rand() - 0.5) * (12 + estuaryFlare * 0.7);
        const sh = this.terrainHeightAt(sx, z);
        if (sh < RIVER_LEVEL - 0.14) {
          riverStones.push(makeProp(sx, sh + 0.02, z, rand, 0.35, 1.05, 0.05));
        }
      }
    }

    return {
      props: {
        palms,
        casuarinas,
        broadleaf,
        banyans,
        bamboo,
        keya,
        trees,
        rocks,
        beachRocks,
        bushes,
        grass,
        vegetation,
        reeds,
        riverStones,
      },
      obstacles,
    };
  }
}
