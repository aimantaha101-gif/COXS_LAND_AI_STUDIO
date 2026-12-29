import type { CombatHitInput, CombatHitSide, CombatHitEvent, CombatRangeBand, CombatVector3 } from '../../core/combatContracts.ts';

const EPSILON = 1e-8;
function normalize(v: CombatVector3, label: string): CombatVector3 {
  if (!isFiniteVector(v)) throw new Error(`Combat event has invalid ${label}`);
  const length = Math.hypot(v.x, v.y, v.z);
  if (length < EPSILON) throw new Error(`Combat event has zero-length ${label}`);
  return { x: v.x / length, y: v.y / length, z: v.z / length };
}
function isFiniteVector(v: CombatVector3): boolean {
  return Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);
}
export function classifyCombatRange(distance: number | null): CombatRangeBand {
  if (distance === null) return 'unknown';
  if (!Number.isFinite(distance) || distance < 0) throw new Error('Combat distance must be finite and non-negative');
  if (distance <= 3) return 'pointBlank';
  if (distance <= 15) return 'close';
  if (distance <= 50) return 'medium';
  if (distance <= 120) return 'long';
  return 'extreme';
}
export function classifyCombatHitSide(incoming: CombatVector3, forward: CombatVector3): CombatHitSide {
  const i = normalize(incoming, 'incoming direction');
  const f = normalize(forward, 'target forward');
  const sx = -i.x, sy = -i.y, sz = -i.z;
  const h = Math.hypot(sx, sz), hf = Math.hypot(f.x, f.z);
  if (h < EPSILON || hf < EPSILON) return Math.abs(sy) > 0.65 ? (sy > 0 ? 'top' : 'bottom') : 'unknown';
  if (Math.abs(sy) > 0.82) return sy > 0 ? 'top' : 'bottom';
  const dot = (sx * f.x + sz * f.z) / (h * hf);
  const cross = f.x * sz - f.z * sx;
  if (dot >= 0.7071) return 'front';
  if (dot <= -0.7071) return 'back';
  return cross >= 0 ? 'right' : 'left';
}
export function createCombatHitEvent(input: CombatHitInput): CombatHitEvent {
  if (!input.eventId.trim() || !input.matchId.trim() || !input.targetId.trim()) throw new Error('Combat hit event requires non-empty IDs');
  if (!Number.isSafeInteger(input.sequence) || input.sequence < 0) throw new Error('Combat sequence must be a non-negative safe integer');
  if (!Number.isFinite(input.occurredAtMs) || input.occurredAtMs < 0) throw new Error('Combat timestamp must be finite and non-negative');
  if (!Number.isFinite(input.damageApplied) || input.damageApplied < 0) throw new Error('Applied damage must be non-negative');
  if (input.sourceDistanceMeters !== null && (!Number.isFinite(input.sourceDistanceMeters) || input.sourceDistanceMeters < 0)) throw new Error('Combat distance must be non-negative');
  if (input.healthBefore !== null && (!Number.isFinite(input.healthBefore) || input.healthBefore < 0)) throw new Error('Invalid healthBefore');
  if (input.healthAfter !== null && (!Number.isFinite(input.healthAfter) || input.healthAfter < 0)) throw new Error('Invalid healthAfter');
  if (input.healthBefore !== null && input.healthAfter !== null && input.healthAfter > input.healthBefore) throw new Error('A hit cannot increase health');
  if (input.lethal && input.healthAfter !== 0) throw new Error('Lethal hit requires zero remaining health');
  const incomingDirection = normalize(input.incomingDirection, 'incoming direction');
  const targetForward = normalize(input.targetForward, 'target forward');
  return Object.freeze({
    ...input, schemaVersion: 1 as const, incomingDirection, targetForward,
    rangeBand: input.rangeBand ?? classifyCombatRange(input.sourceDistanceMeters),
    hitSide: classifyCombatHitSide(incomingDirection, targetForward),
    hitPoint: Object.freeze({ ...input.hitPoint }),
  });
}
export class CombatEventDeduplicator {
  private readonly seen = new Map<string, number>();
  constructor(private readonly maxEntries = 2048, private readonly retentionMs = 15000) {
    if (!Number.isSafeInteger(maxEntries) || maxEntries < 1) throw new Error('maxEntries must be positive');
    if (!Number.isFinite(retentionMs) || retentionMs < 0) throw new Error('retentionMs must be non-negative');
  }
  accept(id: string, nowMs: number): boolean {
    if (!id.trim() || !Number.isFinite(nowMs) || nowMs < 0) throw new Error('Invalid dedupe input');
    for (const [key, at] of this.seen) if (nowMs - at > this.retentionMs) this.seen.delete(key);
    if (this.seen.has(id)) return false;
    this.seen.set(id, nowMs);
    while (this.seen.size > this.maxEntries) this.seen.delete(this.seen.keys().next().value as string);
    return true;
  }
  clear(): void { this.seen.clear(); }
  get size(): number { return this.seen.size; }
}
