import type { CombatVector3 } from '../../core/combatContracts.ts';
import type {
  CombatHitInput,
  CombatHitSide,
  CombatHitEvent,
  CombatRangeBand,
} from '../../core/combatContracts.ts';

const VECTOR_EPSILON = 1e-8;

const ATTACK_KINDS = ['bullet', 'projectile', 'explosion', 'melee', 'environmental', 'fall', 'animal'] as const;
const WEAPON_CLASSES = ['pistol', 'rifle', 'sniper', 'shotgun', 'closeRange', 'support', 'explosive', 'environmental', 'unknown'] as const;
const BODY_PARTS = ['head', 'neck', 'chest', 'abdomen', 'pelvis', 'leftUpperArm', 'leftLowerArm', 'leftHand', 'rightUpperArm', 'rightLowerArm', 'rightHand', 'leftThigh', 'leftCalf', 'leftFoot', 'rightThigh', 'rightCalf', 'rightFoot', 'unknown'] as const;
const AUTHORITIES = ['server', 'host', 'localPrediction', 'localOnly'] as const;
const MOTION_STATES = ['idle', 'walk', 'run', 'jump', 'fall', 'land', 'swim', 'climb', 'aim', 'crouch', 'prone', 'vehicle', 'unknown'] as const;

function assertAllowed(value: string, allowed: readonly string[], label: string): void {
  if (!allowed.includes(value)) throw new Error(`Combat event has unsupported ${label}: ${value}`);
}

function normalizeVector(vector: CombatVector3, label: string): CombatVector3 {
  if (![vector.x, vector.y, vector.z].every(Number.isFinite)) {
    throw new Error(`Combat event has a non-finite ${label} vector`);
  }
  const length = Math.hypot(vector.x, vector.y, vector.z);
  if (length < VECTOR_EPSILON) throw new Error(`Combat event has a zero-length ${label} vector`);
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
}

export function classifyCombatHitSide(incomingDirection: CombatVector3, targetForward: CombatVector3): CombatHitSide {
  const incoming = normalizeVector(incomingDirection, 'incoming direction');
  const forward = normalizeVector(targetForward, 'target forward');
  // Source direction points from target back toward the attacker.
  const sourceX = -incoming.x;
  const sourceY = -incoming.y;
  const sourceZ = -incoming.z;
  const verticalDot = sourceY;
  const horizontalSourceLength = Math.hypot(sourceX, sourceZ);
  const horizontalForwardLength = Math.hypot(forward.x, forward.z);
  if (horizontalSourceLength < VECTOR_EPSILON || horizontalForwardLength < VECTOR_EPSILON) {
    if (Math.abs(verticalDot) > 0.65) return verticalDot > 0 ? 'top' : 'bottom';
    return 'unknown';
  }
  if (Math.abs(verticalDot) > 0.82) return verticalDot > 0 ? 'top' : 'bottom';
  const dot = (sourceX * forward.x + sourceZ * forward.z) / (horizontalSourceLength * horizontalForwardLength);
  const cross = (forward.x * sourceZ) - (forward.z * sourceX);
  if (dot >= 0.7071) return 'front';
  if (dot <= -0.7071) return 'back';
  return cross >= 0 ? 'right' : 'left';
}

export function classifyCombatRange(distanceMeters: number | null): CombatRangeBand {
  if (distanceMeters === null) return 'unknown';
  if (!Number.isFinite(distanceMeters) || distanceMeters < 0) throw new Error('Combat distance must be a finite non-negative number');
  if (distanceMeters <= 3) return 'pointBlank';
  if (distanceMeters <= 15) return 'close';
  if (distanceMeters <= 50) return 'medium';
  if (distanceMeters <= 120) return 'long';
  return 'extreme';
}

/**
 * Validates and freezes the resolved-hit data shape.
 * Damage/health values are observations from the authoritative damage resolver; this
 * function deliberately does not calculate damage, hitboxes, ballistics, or health.
 */
export function createCombatHitEvent(input: CombatHitInput): CombatHitEvent {
  if (!input.eventId.trim() || !input.matchId.trim() || !input.targetId.trim()) {
    throw new Error('Combat hit event requires non-empty event, match, and target IDs');
  }
  assertAllowed(input.attackKind, ATTACK_KINDS, 'attack kind');
  assertAllowed(input.weaponClass, WEAPON_CLASSES, 'weapon class');
  assertAllowed(input.bodyPart, BODY_PARTS, 'body part');
  assertAllowed(input.authority, AUTHORITIES, 'authority');
  assertAllowed(input.targetMotionState, MOTION_STATES, 'target motion state');
  for (const [label, value] of [['attacker ID', input.attackerId], ['weapon ID', input.weaponId], ['projectile ID', input.projectileId]] as const) {
    if (value !== null && !value.trim()) throw new Error(`Combat event ${label} cannot be empty when supplied`);
  }
  if (!Number.isSafeInteger(input.sequence) || input.sequence < 0) throw new Error('Combat sequence must be a non-negative safe integer');
  if (!Number.isFinite(input.occurredAtMs) || input.occurredAtMs < 0) throw new Error('Combat timestamp must be finite and non-negative');
  if (!Number.isFinite(input.damageApplied) || input.damageApplied < 0) throw new Error('Applied damage must be finite and non-negative');
  if (input.sourceDistanceMeters !== null && (!Number.isFinite(input.sourceDistanceMeters) || input.sourceDistanceMeters < 0)) {
    throw new Error('Combat distance must be null or finite and non-negative');
  }
  for (const [label, value] of [['hit point', input.hitPoint], ['incoming direction', input.incomingDirection], ['target forward', input.targetForward]] as const) {
    if (![value.x, value.y, value.z].every(Number.isFinite)) throw new Error(`Combat event has invalid ${label}`);
  }
  if (input.healthBefore !== null && (!Number.isFinite(input.healthBefore) || input.healthBefore < 0)) throw new Error('healthBefore must be null or non-negative');
  if (input.healthAfter !== null && (!Number.isFinite(input.healthAfter) || input.healthAfter < 0)) throw new Error('healthAfter must be null or non-negative');
  if (input.healthBefore !== null && input.healthAfter !== null && input.healthAfter > input.healthBefore) {
    throw new Error('A hit event cannot increase target health');
  }
  if (input.lethal && input.healthAfter !== null && input.healthAfter > 0) {
    throw new Error('Lethal hit must have zero remaining health when health is supplied');
  }
  if (input.lethal && input.healthAfter === null) throw new Error('Lethal hit requires authoritative remaining health');
  const incomingDirection = normalizeVector(input.incomingDirection, 'incoming direction');
  const targetForward = normalizeVector(input.targetForward, 'target forward');
  return Object.freeze({
    ...input,
    schemaVersion: 1 as const,
    incomingDirection,
    targetForward,
    rangeBand: input.rangeBand ?? classifyCombatRange(input.sourceDistanceMeters),
    hitSide: classifyCombatHitSide(incomingDirection, targetForward),
    hitPoint: Object.freeze({ ...input.hitPoint }),
  });
}

/** Bounded, time-window deduplication for retried network/event deliveries. */
export class CombatEventDeduplicator {
  private readonly seen = new Map<string, number>();
  private readonly maxEntries: number;
  private readonly retentionMs: number;
  constructor(maxEntries = 2048, retentionMs = 15000) {
    this.maxEntries = maxEntries;
    this.retentionMs = retentionMs;
    if (!Number.isSafeInteger(maxEntries) || maxEntries < 1) throw new Error('maxEntries must be a positive safe integer');
    if (!Number.isFinite(retentionMs) || retentionMs < 0) throw new Error('retentionMs must be finite and non-negative');
  }

  accept(eventId: string, nowMs: number): boolean {
    if (!eventId.trim()) throw new Error('Combat event ID cannot be empty');
    if (!Number.isFinite(nowMs) || nowMs < 0) throw new Error('Deduplicator time must be finite and non-negative');
    for (const [id, seenAt] of this.seen) {
      if (nowMs - seenAt > this.retentionMs) this.seen.delete(id);
    }
    if (this.seen.has(eventId)) return false;
    this.seen.set(eventId, nowMs);
    while (this.seen.size > this.maxEntries) {
      const oldest = this.seen.keys().next().value as string | undefined;
      if (oldest === undefined) break;
      this.seen.delete(oldest);
    }
    return true;
  }

  clear(): void {
    this.seen.clear();
  }

  get size(): number {
    return this.seen.size;
  }
}
