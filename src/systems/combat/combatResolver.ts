import type { CombatBodyPart, CombatVector3 } from '../../core/combatContracts.ts';
import type { WeaponDef } from '../gameplay/weaponCatalog.ts';
import { computeFalloffDamage } from '../gameplay/weaponCatalog.ts';

export type CombatHitTarget = { id: string; position: CombatVector3; radiusScale?: number };
export type CombatOccluder = { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
export type ResolvedHitscan = { target: CombatHitTarget; bodyPart: CombatBodyPart; hitPoint: CombatVector3; distanceMeters: number };
const ZONES: readonly { bodyPart: CombatBodyPart; y: number; radius: number }[] = [
  { bodyPart: 'head', y: 1.61, radius: 0.17 }, { bodyPart: 'neck', y: 1.43, radius: 0.13 },
  { bodyPart: 'chest', y: 1.16, radius: 0.29 }, { bodyPart: 'abdomen', y: 0.88, radius: 0.24 },
  { bodyPart: 'pelvis', y: 0.61, radius: 0.25 }, { bodyPart: 'leftThigh', y: 0.36, radius: 0.17 },
  { bodyPart: 'rightThigh', y: 0.36, radius: 0.17 }, { bodyPart: 'leftCalf', y: 0.13, radius: 0.13 },
  { bodyPart: 'rightCalf', y: 0.13, radius: 0.13 },
];
function raySphere(origin: CombatVector3, dir: CombatVector3, center: CombatVector3, radius: number): number | null {
  const ox = origin.x - center.x, oy = origin.y - center.y, oz = origin.z - center.z;
  const b = ox * dir.x + oy * dir.y + oz * dir.z;
  const c = ox * ox + oy * oy + oz * oz - radius * radius;
  const d = b * b - c;
  if (d < 0) return null;
  const root = Math.sqrt(d), near = -b - root, far = -b + root;
  return near >= 0 ? near : far >= 0 ? far : null;
}
export function isHitscanObstructed(origin: CombatVector3, hitPoint: CombatVector3, boxes: readonly CombatOccluder[]): boolean {
  const delta = { x: hitPoint.x-origin.x, y: hitPoint.y-origin.y, z: hitPoint.z-origin.z };
  for (const box of boxes) {
    let enter = 0, exit = 1, hit = true;
    for (const [start, d, min, max] of [
      [origin.x, delta.x, box.minX, box.maxX], [origin.y, delta.y, box.minY, box.maxY], [origin.z, delta.z, box.minZ, box.maxZ],
    ] as const) {
      if (Math.abs(d) < 1e-9) { if (start < min || start > max) { hit = false; break; } continue; }
      let a = (min-start)/d, b = (max-start)/d;
      if (a>b) [a,b]=[b,a];
      enter=Math.max(enter,a); exit=Math.min(exit,b);
      if (enter>exit) { hit=false; break; }
    }
    if (hit && exit > 0.015 && enter < 0.985) return true;
  }
  return false;
}
export function resolveHitscanTarget(origin: CombatVector3, direction: CombatVector3, maxRange: number, targets: readonly CombatHitTarget[]): ResolvedHitscan | null {
  if (![origin.x,origin.y,origin.z,direction.x,direction.y,direction.z,maxRange].every(Number.isFinite) || maxRange<=0) return null;
  const length=Math.hypot(direction.x,direction.y,direction.z);
  if(length<1e-8) return null;
  const dir={x:direction.x/length,y:direction.y/length,z:direction.z/length};
  let best: ResolvedHitscan|null=null;
  for(const target of targets){
    const scale=target.radiusScale??1;
    if(!Number.isFinite(scale)||scale<=0) continue;
    for(const zone of ZONES){
      const distance=raySphere(origin,dir,{x:target.position.x,y:target.position.y+zone.y,z:target.position.z},zone.radius*scale);
      if(distance===null||distance>maxRange||(best&&distance>=best.distanceMeters)) continue;
      best={target,bodyPart:zone.bodyPart,distanceMeters:distance,hitPoint:{x:origin.x+dir.x*distance,y:origin.y+dir.y*distance,z:origin.z+dir.z*distance}};
    }
  }
  return best;
}
export function calculateCombatHitDamage(weapon: WeaponDef, distance: number, bodyPart: CombatBodyPart): number {
  const base=computeFalloffDamage(weapon,distance);
  if(base<=0) return 0;
  const multipliers: Record<CombatBodyPart,number> = {
    head:1.65,neck:1.35,chest:1,abdomen:0.92,pelvis:0.88,
    leftUpperArm:0.68,leftLowerArm:0.62,leftHand:0.55,rightUpperArm:0.68,rightLowerArm:0.62,rightHand:0.55,
    leftThigh:0.76,leftCalf:0.7,leftFoot:0.58,rightThigh:0.76,rightCalf:0.7,rightFoot:0.58,unknown:0.8,
  };
  return Math.max(1,Math.round(base*multipliers[bodyPart]));
}
