import type { CombatBodyPart, CombatHitEvent, CombatHitSide, CombatRangeBand, CombatWeaponClass } from '../../core/combatContracts.ts';

export type HitReactionKind = 'head-snap' | 'chest-recoil' | 'abdomen-fold' | 'arm-flinch' | 'leg-buckle' | 'pelvis-stagger' | 'generic-flinch';
export type HitReactionProfile = {
  kind: HitReactionKind;
  bodyPart: CombatBodyPart;
  hitSide: CombatHitSide;
  durationSeconds: number;
  intensity: number;
  torsoPitch: number;
  torsoRoll: number;
  headPitch: number;
  headYaw: number;
  leftArmPitch: number;
  rightArmPitch: number;
  leftArmRoll: number;
  rightArmRoll: number;
  leftLegPitch: number;
  rightLegPitch: number;
  shouldInterruptAim: boolean;
  shouldInterruptSprint: boolean;
};

const BASE = {
  'head-snap': { durationSeconds: 0.34, torsoPitch: 0.035, headPitch: 0.34, headYaw: 0.12, leftArmPitch: 0.04, rightArmPitch: 0.04, leftArmRoll: 0, rightArmRoll: 0, leftLegPitch: 0, rightLegPitch: 0 },
  'chest-recoil': { durationSeconds: 0.58, torsoPitch: -0.16, headPitch: 0.12, headYaw: 0.03, leftArmPitch: -0.78, rightArmPitch: -0.78, leftArmRoll: -0.25, rightArmRoll: 0.25, leftLegPitch: 0.08, rightLegPitch: 0.08 },
  'abdomen-fold': { durationSeconds: 0.52, torsoPitch: 0.24, headPitch: -0.12, headYaw: 0.02, leftArmPitch: -0.48, rightArmPitch: -0.48, leftArmRoll: -0.12, rightArmRoll: 0.12, leftLegPitch: 0.04, rightLegPitch: 0.04 },
  'arm-flinch': { durationSeconds: 0.38, torsoPitch: 0.035, headPitch: 0.035, headYaw: 0, leftArmPitch: -0.58, rightArmPitch: -0.58, leftArmRoll: 0.28, rightArmRoll: -0.28, leftLegPitch: 0, rightLegPitch: 0 },
  'leg-buckle': { durationSeconds: 0.62, torsoPitch: 0.08, headPitch: 0.04, headYaw: 0, leftArmPitch: -0.42, rightArmPitch: -0.42, leftArmRoll: -0.1, rightArmRoll: 0.1, leftLegPitch: 0.42, rightLegPitch: 0.42 },
  'pelvis-stagger': { durationSeconds: 0.5, torsoPitch: 0.08, headPitch: 0.02, headYaw: 0, leftArmPitch: -0.35, rightArmPitch: -0.35, leftArmRoll: 0, rightArmRoll: 0, leftLegPitch: 0.18, rightLegPitch: 0.18 },
  'generic-flinch': { durationSeconds: 0.4, torsoPitch: 0.06, headPitch: 0.06, headYaw: 0, leftArmPitch: -0.28, rightArmPitch: -0.28, leftArmRoll: 0, rightArmRoll: 0, leftLegPitch: 0.04, rightLegPitch: 0.04 },
} as const;

function chooseKind(part: CombatBodyPart): HitReactionKind {
  if (part === 'head' || part === 'neck') return 'head-snap';
  if (part === 'chest') return 'chest-recoil';
  if (part === 'abdomen') return 'abdomen-fold';
  if (part.endsWith('UpperArm') || part.endsWith('LowerArm') || part.endsWith('Hand')) return 'arm-flinch';
  if (part.endsWith('Thigh') || part.endsWith('Calf') || part.endsWith('Foot')) return 'leg-buckle';
  if (part === 'pelvis') return 'pelvis-stagger';
  return 'generic-flinch';
}

function rangeScale(range: CombatRangeBand): number {
  switch (range) { case 'pointBlank': return 0.88; case 'close': return 0.94; case 'medium': return 1; case 'long': return 1.08; case 'extreme': return 1.12; default: return 1; }
}
function weaponScale(weapon: CombatWeaponClass): number {
  switch (weapon) { case 'sniper': return 1.22; case 'shotgun': return 1.12; case 'support': return 1.08; case 'closeRange': return 0.82; case 'pistol': return 0.9; default: return 1; }
}

/** Creates a cosmetic reaction only from an authoritative, successfully applied hit. */
export function resolveHitReactionProfile(hit: CombatHitEvent): HitReactionProfile | null {
  if (hit.damageApplied <= 0) return null;
  const kind = chooseKind(hit.bodyPart);
  const base = BASE[kind];
  const intensity = Math.max(0.35, Math.min(1.35, rangeScale(hit.rangeBand) * weaponScale(hit.weaponClass) * (0.72 + Math.min(hit.damageApplied, 100) / 180)));
  const sideSign = hit.hitSide === 'left' ? -1 : hit.hitSide === 'right' ? 1 : 0;
  const scale = (v: number) => Number((v * intensity).toFixed(4));
  return Object.freeze({
    kind, bodyPart: hit.bodyPart, hitSide: hit.hitSide,
    durationSeconds: Number((base.durationSeconds * Math.min(1.18, intensity)).toFixed(3)),
    intensity: Number(intensity.toFixed(3)),
    torsoPitch: scale(base.torsoPitch),
    torsoRoll: scale(sideSign * 0.11),
    headPitch: scale(base.headPitch),
    headYaw: scale(base.headYaw + sideSign * 0.1),
    leftArmPitch: scale(base.leftArmPitch), rightArmPitch: scale(base.rightArmPitch),
    leftArmRoll: scale(base.leftArmRoll + (hit.hitSide === 'left' ? -0.18 : 0)),
    rightArmRoll: scale(base.rightArmRoll + (hit.hitSide === 'right' ? 0.18 : 0)),
    leftLegPitch: scale(base.leftLegPitch + (hit.bodyPart.startsWith('left') && kind === 'leg-buckle' ? 0.22 : 0)),
    rightLegPitch: scale(base.rightLegPitch + (hit.bodyPart.startsWith('right') && kind === 'leg-buckle' ? 0.22 : 0)),
    shouldInterruptAim: true,
    shouldInterruptSprint: kind === 'chest-recoil' || kind === 'abdomen-fold' || kind === 'leg-buckle',
  });
}

/** Smooth attack-and-recovery envelope; elapsed time is supplied by the renderer. */
export function sampleHitReactionEnvelope(profile: HitReactionProfile, elapsedSeconds: number): number {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) return 0;
  const t = elapsedSeconds / profile.durationSeconds;
  if (t >= 1) return 0;
  const attack = Math.min(1, t / 0.16);
  const recovery = Math.max(0, (1 - t) / 0.84);
  const easedAttack = attack * attack * (3 - 2 * attack);
  const easedRecovery = recovery * recovery * (3 - 2 * recovery);
  return Math.max(0, Math.min(1, easedAttack * easedRecovery));
}
