import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyCombatHitSide, classifyCombatRange, CombatEventDeduplicator, createCombatHitEvent } from '../src/systems/combat/combatEventFactory.ts';

const forward = { x: 0, y: 0, z: -1 };

test('combat side classification uses the incoming projectile vector and target facing', () => {
  assert.equal(classifyCombatHitSide({ x: 0, y: 0, z: 1 }, forward), 'front');
  assert.equal(classifyCombatHitSide({ x: 0, y: 0, z: -1 }, forward), 'back');
  assert.equal(classifyCombatHitSide({ x: -1, y: 0, z: 0 }, forward), 'right');
  assert.equal(classifyCombatHitSide({ x: 1, y: 0, z: 0 }, forward), 'left');
  assert.equal(classifyCombatHitSide({ x: 0, y: -1, z: 0 }, forward), 'top');
  assert.equal(classifyCombatHitSide({ x: 0, y: 1, z: 0 }, forward), 'bottom');
});

test('combat range bands have explicit, deterministic boundaries', () => {
  assert.equal(classifyCombatRange(null), 'unknown');
  assert.equal(classifyCombatRange(0), 'pointBlank');
  assert.equal(classifyCombatRange(3), 'pointBlank');
  assert.equal(classifyCombatRange(3.01), 'close');
  assert.equal(classifyCombatRange(15), 'close');
  assert.equal(classifyCombatRange(50), 'medium');
  assert.equal(classifyCombatRange(120), 'long');
  assert.equal(classifyCombatRange(120.01), 'extreme');
});

test('combat hit factory normalizes directions and derives side/range without changing damage', () => {
  const event = createCombatHitEvent({
    eventId: 'hit-1', sequence: 1, matchId: 'match-1', occurredAtMs: 100,
    authority: 'localOnly', attackerId: 'attacker-1', targetId: 'target-1',
    attackKind: 'bullet', weaponId: 'wpn-s1', weaponClass: 'sniper', projectileId: 'projectile-1',
    bodyPart: 'chest', hitPoint: { x: 2, y: 1, z: 3 },
    incomingDirection: { x: 0, y: 0, z: 4 }, targetForward: forward,
    sourceDistanceMeters: 80, damageApplied: 20, healthBefore: 100, healthAfter: 80,
    lethal: false, targetMotionState: 'run',
  });
  assert.deepEqual(event.incomingDirection, { x: 0, y: 0, z: 1 });
  assert.equal(event.hitSide, 'front');
  assert.equal(event.rangeBand, 'long');
  assert.equal(event.damageApplied, 20);
  assert.equal(event.schemaVersion, 1);
  assert.ok(Object.isFrozen(event));
});

test('combat hit factory rejects invalid IDs, vectors, impossible health and lethal state', () => {
  const base = {
    eventId: 'hit-1', sequence: 1, matchId: 'match-1', occurredAtMs: 100,
    authority: 'localOnly' as const, attackerId: null, targetId: 'target-1',
    attackKind: 'bullet' as const, weaponId: null, weaponClass: 'unknown' as const, projectileId: null,
    bodyPart: 'unknown' as const, hitPoint: { x: 0, y: 0, z: 0 },
    incomingDirection: { x: 0, y: 0, z: 1 }, targetForward: forward,
    sourceDistanceMeters: null, damageApplied: 0, healthBefore: 100, healthAfter: 100,
    lethal: false, targetMotionState: 'unknown' as const,
  };
  assert.throws(() => createCombatHitEvent({ ...base, eventId: ' ' }), /non-empty/);
  assert.throws(() => createCombatHitEvent({ ...base, incomingDirection: { x: 0, y: 0, z: 0 } }), /zero-length/);
  assert.throws(() => createCombatHitEvent({ ...base, healthBefore: 50, healthAfter: 60 }), /cannot increase/);
  assert.throws(() => createCombatHitEvent({ ...base, lethal: true }), /zero remaining health/);
  assert.throws(() => createCombatHitEvent({ ...base, sourceDistanceMeters: -1 }), /non-negative/);
});

test('combat event deduplicator rejects repeats, expires old entries and stays bounded', () => {
  const dedupe = new CombatEventDeduplicator(2, 100);
  assert.equal(dedupe.accept('a', 0), true);
  assert.equal(dedupe.accept('a', 1), false);
  assert.equal(dedupe.accept('b', 2), true);
  assert.equal(dedupe.accept('c', 3), true);
  assert.equal(dedupe.size, 2);
  assert.equal(dedupe.accept('a', 4), true); // oldest was evicted to respect memory cap
  assert.equal(dedupe.accept('b', 200), true); // expired entries are accepted again
});
