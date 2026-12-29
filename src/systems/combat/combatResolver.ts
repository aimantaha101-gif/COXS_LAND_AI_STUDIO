import type { CombatBodyPart, CombatVector3 } from '../../core/combatContracts.ts';
import type { WeaponDef } from '../gameplay/weaponCatalog.ts';
import { computeFalloffDamage } from '../gameplay/weaponCatalog.ts';

export type CombatHitTarget = { id: string; position: CombatVector3; yaw?: number; radiusScale?: number };
export type CombatOccluder = { id?: string; tag?: string; minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
export type ResolvedOccluder = { id: string; tag: string; hitPoint: CombatVector3; normal: CombatVector3; distanceMeters: number; materialFamily: 'metal' | 'wood' | 'concrete' | 'unknown' };
export type ResolvedHitscan = { target: CombatHitTarget; bodyPart: CombatBodyPart; hitPoint: CombatVector3; distanceMeters: number };

const HIT_ZONES: readonly { bodyPart: CombatBodyPart; x: number; y: number; z: number; radius: number }[] = [
  { bodyPart: 'head', x: 0, y: 1.61, z: 0, radius: 0.17 },
  { bodyPart: 'neck', x: 0, y: 1.43, z: 0, radius: 0.13 },
  { bodyPart: 'chest', x: 0, y: 1.16, z: 0, radius: 0.29 },
  { bodyPart: 'abdomen', x: 0, y: 0.88, z: 0, radius: 0.24 },
  { bodyPart: 'pelvis', x: 0, y: 0.61, z: 0, radius: 0.25 },
  { bodyPart: 'leftUpperArm', x: -0.31, y: 1.22, z: 0, radius: 0.115 },
  { bodyPart: 'rightUpperArm', x: 0.31, y: 1.22, z: 0, radius: 0.115 },
  { bodyPart: 'leftLowerArm', x: -0.39, y: 0.96, z: -0.01, radius: 0.105 },
  { bodyPart: 'rightLowerArm', x: 0.39, y: 0.96, z: -0.01, radius: 0.105 },
  { bodyPart: 'leftHand', x: -0.42, y: 0.72, z: -0.035, radius: 0.09 },
  { bodyPart: 'rightHand', x: 0.42, y: 0.72, z: -0.035, radius: 0.09 },
  { bodyPart: 'leftThigh', x: -0.14, y: 0.36, z: 0, radius: 0.17 },
  { bodyPart: 'rightThigh', x: 0.14, y: 0.36, z: 0, radius: 0.17 },
  { bodyPart: 'leftCalf', x: -0.14, y: 0.13, z: 0, radius: 0.13 },
  { bodyPart: 'rightCalf', x: 0.14, y: 0.13, z: 0, radius: 0.13 },
  { bodyPart: 'leftFoot', x: -0.14, y: 0.055, z: -0.12, radius: 0.12 },
  { bodyPart: 'rightFoot', x: 0.14, y: 0.055, z: -0.12, radius: 0.12 },
];

function raySphereDistance(origin: CombatVector3, direction: CombatVector3, center: CombatVector3, radius: number): number | null {
  const ox = origin.x - center.x, oy = origin.y - center.y, oz = origin.z - center.z;
  const b = ox * direction.x + oy * direction.y + oz * direction.z;
  const c = ox * ox + oy * oy + oz * oz - radius * radius;
  const discriminant = b * b - c;
  if (discriminant < 0) return null;
  const root = Math.sqrt(discriminant);
  const near = -b - root, far = -b + root;
  return near >= 0 ? near : far >= 0 ? far : null;
}

/** Checks whether any registered solid world AABB intersects the open shot segment. */
export function isHitscanObstructed(origin: CombatVector3, hitPoint: CombatVector3, boxes: readonly CombatOccluder[]): boolean {
  const dx = hitPoint.x - origin.x, dy = hitPoint.y - origin.y, dz = hitPoint.z - origin.z;
  for (const box of boxes) {
    let enter = 0, exit = 1, intersects = true;
    const axes: Array<[number, number, number, number]> = [
      [origin.x, dx, box.minX, box.maxX],
      [origin.y, dy, box.minY, box.maxY],
      [origin.z, dz, box.minZ, box.maxZ],
    ];
    for (const [start, delta, min, max] of axes) {
      if (Math.abs(delta) < 1e-9) {
        if (start < min || start > max) { intersects = false; break; }
        continue;
      }
      let a = (min - start) / delta, b = (max - start) / delta;
      if (a > b) [a, b] = [b, a];
      enter = Math.max(enter, a);
      exit = Math.min(exit, b);
      if (enter > exit) { intersects = false; break; }
    }
    if (intersects && exit > 0.015 && enter < 0.985) return true;
  }
  return false;
}

/** Resolves the nearest registered solid structure intersected by a shot. */
export function resolveHitscanOccluder(origin: CombatVector3, direction: CombatVector3, maxRangeMeters: number, boxes: readonly CombatOccluder[]): ResolvedOccluder | null {
  const length = Math.hypot(direction.x, direction.y, direction.z);
  if (![origin.x, origin.y, origin.z, direction.x, direction.y, direction.z, maxRangeMeters].every(Number.isFinite) || length < 1e-8 || maxRangeMeters <= 0) return null;
  const ray = { x: direction.x / length, y: direction.y / length, z: direction.z / length };
  let best: ResolvedOccluder | null = null;
  for (const box of boxes) {
    let enter = 0, exit = maxRangeMeters;
    let normal: CombatVector3 = { x: 0, y: 0, z: 0 };
    let intersects = true;
    const axes: Array<[number, number, number, number, CombatVector3, CombatVector3]> = [
      [origin.x, ray.x, box.minX, box.maxX, { x: -1, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }],
      [origin.y, ray.y, box.minY, box.maxY, { x: 0, y: -1, z: 0 }, { x: 0, y: 1, z: 0 }],
      [origin.z, ray.z, box.minZ, box.maxZ, { x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 1 }],
    ];
    for (const [start, dir, min, max, minNormal, maxNormal] of axes) {
      if (Math.abs(dir) < 1e-9) {
        if (start < min || start > max) { intersects = false; break; }
        continue;
      }
      let near = (min - start) / dir, far = (max - start) / dir;
      let nearNormal = minNormal;
      if (near > far) { [near, far] = [far, near]; nearNormal = maxNormal; }
      if (near > enter) { enter = near; normal = nearNormal; }
      exit = Math.min(exit, far);
      if (enter > exit) { intersects = false; break; }
    }
    if (!intersects || enter < 0.015 || enter > maxRangeMeters || (best && enter >= best.distanceMeters)) continue;
    const tag = box.tag ?? 'unknown';
    const materialFamily = tag === 'armyGate' || tag === 'vehicle' || tag === 'bridgeRail'
      ? 'metal'
      : tag === 'isletHut' || tag === 'prop'
        ? 'wood'
        : tag === 'armyWall' || tag === 'armyBuilding' || tag === 'townBuilding'
          ? 'concrete'
          : 'unknown';
    best = {
      id: box.id ?? 'world-solid',
      tag,
      distanceMeters: enter,
      hitPoint: { x: origin.x + ray.x * enter, y: origin.y + ray.y * enter, z: origin.z + ray.z * enter },
      normal,
      materialFamily,
    };
  }
  return best;
}

/** Resolves the nearest body-zone intersection along a normalized 3D hitscan ray. */
export function resolveHitscanTarget(origin: CombatVector3, direction: CombatVector3, maxRangeMeters: number, targets: readonly CombatHitTarget[]): ResolvedHitscan | null {
  const values = [origin.x, origin.y, origin.z, direction.x, direction.y, direction.z, maxRangeMeters];
  if (!values.every(Number.isFinite) || maxRangeMeters <= 0) return null;
  const length = Math.hypot(direction.x, direction.y, direction.z);
  if (length < 1e-8) return null;
  const ray = { x: direction.x / length, y: direction.y / length, z: direction.z / length };
  let best: ResolvedHitscan | null = null;
  for (const target of targets) {
    const scale = target.radiusScale ?? 1;
    if (!Number.isFinite(scale) || scale <= 0) continue;
    for (const zone of HIT_ZONES) {
      const yaw = target.yaw ?? 0;
      const offsetX = zone.x * Math.cos(yaw) + zone.z * Math.sin(yaw);
      const offsetZ = -zone.x * Math.sin(yaw) + zone.z * Math.cos(yaw);
      const distance = raySphereDistance(
        origin, ray,
        { x: target.position.x + offsetX, y: target.position.y + zone.y, z: target.position.z + offsetZ },
        zone.radius * scale,
      );
      if (distance === null || distance > maxRangeMeters || (best && distance >= best.distanceMeters)) continue;
      best = {
        target, bodyPart: zone.bodyPart, distanceMeters: distance,
        hitPoint: { x: origin.x + ray.x * distance, y: origin.y + ray.y * distance, z: origin.z + ray.z * distance },
      };
    }
  }
  return best;
}

/** Game-only body-zone multipliers layered on the existing weapon range falloff. */
export function calculateCombatHitDamage(weapon: WeaponDef, distanceMeters: number, bodyPart: CombatBodyPart): number {
  const base = computeFalloffDamage(weapon, distanceMeters);
  if (base <= 0) return 0;
  const multiplier: Record<CombatBodyPart, number> = {
    head: 1.65, neck: 1.35, chest: 1, abdomen: 0.92, pelvis: 0.88,
    leftUpperArm: 0.68, leftLowerArm: 0.62, leftHand: 0.55,
    rightUpperArm: 0.68, rightLowerArm: 0.62, rightHand: 0.55,
    leftThigh: 0.76, leftCalf: 0.7, leftFoot: 0.58,
    rightThigh: 0.76, rightCalf: 0.7, rightFoot: 0.58,
    unknown: 0.8,
  };
  return Math.max(1, Math.round(base * multiplier[bodyPart]));
}
