export type CombatVector3 = { x: number; y: number; z: number };

/**
 * Engine-agnostic, serializable combat vocabulary.
 * Keep this module free of Three.js, DOM, renderer, and gameplay implementation imports.
 */

export type CombatAttackKind = 'bullet' | 'projectile' | 'explosion' | 'melee' | 'environmental' | 'fall' | 'animal';
export type CombatWeaponClass = 'pistol' | 'rifle' | 'sniper' | 'shotgun' | 'closeRange' | 'support' | 'explosive' | 'environmental' | 'unknown';
export type CombatBodyPart =
  | 'head' | 'neck' | 'chest' | 'abdomen' | 'pelvis'
  | 'leftUpperArm' | 'leftLowerArm' | 'leftHand'
  | 'rightUpperArm' | 'rightLowerArm' | 'rightHand'
  | 'leftThigh' | 'leftCalf' | 'leftFoot'
  | 'rightThigh' | 'rightCalf' | 'rightFoot'
  | 'unknown';
export type CombatHitSide = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'unknown';
export type CombatRangeBand = 'pointBlank' | 'close' | 'medium' | 'long' | 'extreme' | 'unknown';
export type CombatMotionState = 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'land' | 'swim' | 'climb' | 'aim' | 'crouch' | 'prone' | 'vehicle' | 'unknown';
export type CombatAuthority = 'server' | 'host' | 'localPrediction' | 'localOnly';
export type CombatDeathStyle = 'heavyCollapse' | 'instantDirectionalFall' | 'headshotFall' | 'explosiveKnockback' | 'genericFall';

export type CombatHitEvent = {
  schemaVersion: 1;
  eventId: string;
  sequence: number;
  matchId: string;
  occurredAtMs: number;
  authority: CombatAuthority;
  attackerId: string | null;
  targetId: string;
  attackKind: CombatAttackKind;
  weaponId: string | null;
  weaponClass: CombatWeaponClass;
  projectileId: string | null;
  bodyPart: CombatBodyPart;
  /** World-space point on the target where the hit was resolved. */
  hitPoint: CombatVector3;
  /** Normalized world-space travel direction, from attacker/projectile toward target. */
  incomingDirection: CombatVector3;
  /** Normalized world-space direction the target considers forward. */
  targetForward: CombatVector3;
  /** Distance at impact, in game-world metres. */
  sourceDistanceMeters: number | null;
  rangeBand: CombatRangeBand;
  damageApplied: number;
  healthBefore: number | null;
  healthAfter: number | null;
  lethal: boolean;
  targetMotionState: CombatMotionState;
  hitSide: CombatHitSide;
};

export type CombatDeathEvent = {
  schemaVersion: 1;
  eventId: string;
  sequence: number;
  matchId: string;
  occurredAtMs: number;
  authority: CombatAuthority;
  targetId: string;
  sourceHitEventId: string;
  bodyPart: CombatBodyPart;
  deathStyle: CombatDeathStyle;
  /** Direction in which the body should be driven by the resolved impact. */
  fallDirection: CombatVector3;
  durationSeconds: number;
  shouldDropHeldWeapon: boolean;
};

export type CombatExplosionEvent = {
  schemaVersion: 1;
  eventId: string;
  sequence: number;
  matchId: string;
  occurredAtMs: number;
  authority: CombatAuthority;
  sourceEntityId: string | null;
  explosiveId: string;
  position: CombatVector3;
  radiusMeters: number;
  intensity: number;
};

export type CombatVfxImpactEvent = {
  schemaVersion: 1;
  eventId: string;
  sequence: number;
  matchId: string;
  occurredAtMs: number;
  targetId: string | null;
  attackKind: CombatAttackKind;
  position: CombatVector3;
  normal: CombatVector3;
  surfaceId: string;
  materialFamily: 'flesh' | 'cloth' | 'metal' | 'wood' | 'stone' | 'sand' | 'soil' | 'water' | 'vegetation' | 'unknown';
};

export type CombatHitInput = Omit<CombatHitEvent, 'schemaVersion' | 'rangeBand' | 'hitSide' | 'incomingDirection' | 'targetForward'> & {
  incomingDirection: CombatVector3;
  targetForward: CombatVector3;
  rangeBand?: CombatRangeBand;
};

export type CombatEventEnvelope = CombatHitEvent | CombatDeathEvent | CombatExplosionEvent | CombatVfxImpactEvent;

export function isFiniteCombatVector(value: CombatVector3): boolean {
  return Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z);
}
