import type { CombatBodyPart, CombatVector3 } from '../../core/combatContracts.ts';
import type { WeaponDef } from '../gameplay/weaponCatalog.ts';
import { computeFalloffDamage } from '../gameplay/weaponCatalog.ts';

export type CombatHitTarget = {
  id: string;
  position: CombatVector3; // feet/base position
  radiusScale?: number;
};

export type CombatOccluder = {
  minX: number; maxX: number;
  minY: number; maxY: number;
  minZ: number; maxZ: number;
};

export type ResolvedHitscan = {
  target: CombatHitTarget;
  bodyPart: CombatBodyPart;
  hitPoint: CombatVector3;
  distanceMeters: number;
};

type HitZone = { bodyPart: CombatBodyPart; centerY: number; radius: number };

const HIT_ZONES: readonly HitZone[] = [
  { bodyPart: 'head', centerY: 1.61, radius: 0.17 },
  { bodyPart: 'neck', centerY: 1.43, radius: 0.13 },
  { bodyPart: 'chest', centerY: 1.16, radius: 0.29 },
  { bodyPart: 'abdomen', centerY: 0.88, radius: 0.24 },
  { bodyPart: 'pelvis', centerY: 0.61, radius: 0.25 },
  { bodyPart: 'leftThigh', centerY: 0.36, radius: 0.17 },
  { bodyPart: 'rightThigh', centerY: 0.36, radius: 0.17 },
  { bodyPart: 'leftCalf', centerY: 0.13, radius: 0.13 },
  { bodyPart: 'rightCalf', centerY: 0.13, radius: 0.13 },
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

/** True when a solid world AABB intersects the open segment before the intended hit point. */
export function isHitscanObstructed(
  origin: CombatVector3,
  hitPoint: CombatVector3,
  occluders: readonly CombatOccluder[],
): boolean {
  const dx = hitPoint.x - origin.x, dy = hitPoint.y - origin.y, dz = hitPoint.z - origin.z;
  for (const box of occluders) {
    let enter = 0;
    let exit = 1;
    const axes: Array<[number, number, number, number]> = [
      [origin.x, dx, box.minX, box.maxX],
      [origin.y, dy, box.minY, box.maxY],
      [origin.z, dz, box.minZ, box.maxZ],
    ];
    let intersects = true;
    for (const [start, delta, min, max] of axes) {
      if (Math.abs(delta) < 1e-9) {
        if (start < min || start > max) { intersects = false; break; }
        continue;
      }
      let a = (min - start) / delta;
      let b = (max - start) / delta;
      if (a > b) [a, b] = [b, a];
      enter = Math.max(enter, a);
      exit = Math.min(exit, b);
      if (enter > exit) { intersects = false; break; }
    }
    // Ignore contact at the muzzle or exactly at the target surface.
    if (intersects && exit > 0.015 && enter < 0.985) return true;
  }
  return false;
}

/** Resolve the nearest anatomically zoned target along a normalized hitscan ray. */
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
      const distance = raySphereDistance(origin, ray, { x: target.position.x, y: target.position.y + zone.centerY, z: target.position.z }, zone.radius * scale);
      if (distance === null || distance > maxRangeMeters || (best && distance >= best.distanceMeters)) continue;
      best = {
        target, bodyPart: zone.bodyPart, distanceMeters: distance,
        hitPoint: { x: origin.x + ray.x * distance, y: origin.y + ray.y * distance, z: origin.z + ray.z * distance },
      };
    }
  }
  return best;
}

/** Abstract game-only hit-zone multipliers; these are not real-world ballistic values. */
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
