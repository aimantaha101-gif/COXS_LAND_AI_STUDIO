import type { CombatBodyPart, CombatVector3 } from '../../core/combatContracts.ts';
import type { WeaponDef } from '../gameplay/weaponCatalog.ts';
import { computeFalloffDamage } from '../gameplay/weaponCatalog.ts';

export type CombatHitTarget = {
  id: string;
  position: CombatVector3; // feet/base position
  radiusScale?: number;
};

export type ResolvedHitscan = {
  target: CombatHitTarget;
  bodyPart: CombatBodyPart;
  hitPoint: CombatVector3;
  distanceMeters: number;
};

type HitZone = {
  bodyPart: CombatBodyPart;
  centerY: number;
  radius: number;
};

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

function raySphereDistance(
  origin: CombatVector3,
  direction: CombatVector3,
  center: CombatVector3,
  radius: number,
): number | null {
  const ox = origin.x - center.x;
  const oy = origin.y - center.y;
  const oz = origin.z - center.z;
  const b = ox * direction.x + oy * direction.y + oz * direction.z;
  const c = ox * ox + oy * oy + oz * oz - radius * radius;
  const discriminant = b * b - c;
  if (discriminant < 0) return null;
  const root = Math.sqrt(discriminant);
  const near = -b - root;
  const far = -b + root;
  if (near >= 0) return near;
  if (far >= 0) return far;
  return null;
}

/** Resolve the nearest anatomically zoned target along a normalized hitscan ray. */
export function resolveHitscanTarget(
  origin: CombatVector3,
  direction: CombatVector3,
  maxRangeMeters: number,
  targets: readonly CombatHitTarget[],
): ResolvedHitscan | null {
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
      const distance = raySphereDistance(
        origin,
        ray,
        { x: target.position.x, y: target.position.y + zone.centerY, z: target.position.z },
        zone.radius * scale,
      );
      if (distance === null || distance > maxRangeMeters || (best && distance >= best.distanceMeters)) continue;
      best = {
        target,
        bodyPart: zone.bodyPart,
        distanceMeters: distance,
        hitPoint: {
          x: origin.x + ray.x * distance,
          y: origin.y + ray.y * distance,
          z: origin.z + ray.z * distance,
        },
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
