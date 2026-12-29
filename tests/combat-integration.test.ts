import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyCombatHitSide, classifyCombatRange, CombatEventDeduplicator, createCombatHitEvent } from '../src/systems/combat/combatEventFactory.ts';
import { calculateCombatHitDamage, isHitscanObstructed, resolveHitscanTarget } from '../src/systems/combat/combatResolver.ts';
import { findWeapon } from '../src/systems/gameplay/weaponCatalog.ts';

const forward = { x: 0, y: 0, z: -1 };

test('combat hit side and range are deterministic', () => {
  assert.equal(classifyCombatHitSide({ x: 0, y: 0, z: 1 }, forward), 'front');
  assert.equal(classifyCombatHitSide({ x: 0, y: 0, z: -1 }, forward), 'back');
  assert.equal(classifyCombatHitSide({ x: -1, y: 0, z: 0 }, forward), 'right');
  assert.equal(classifyCombatHitSide({ x: 1, y: 0, z: 0 }, forward), 'left');
  assert.equal(classifyCombatRange(3), 'pointBlank');
  assert.equal(classifyCombatRange(15), 'close');
  assert.equal(classifyCombatRange(50), 'medium');
  assert.equal(classifyCombatRange(120), 'long');
  assert.equal(classifyCombatRange(null), 'unknown');
});

test('combat hit factory normalizes direction and freezes valid events', () => {
  const event = createCombatHitEvent({
    eventId: 'hit-1', sequence: 1, matchId: 'match-1', occurredAtMs: 100,
    authority: 'localOnly', attackerId: 'player-1', targetId: 'guard-1',
    attackKind: 'bullet', weaponId: 'wpn-r1', weaponClass: 'rifle', projectileId: null,
    bodyPart: 'chest', hitPoint: { x: 0, y: 1.2, z: -5 },
    incomingDirection: { x: 0, y: 0, z: 4 }, targetForward: forward,
    sourceDistanceMeters: 5, damageApplied: 20, healthBefore: 100, healthAfter: 80,
    lethal: false, targetMotionState: 'idle',
  });
  assert.deepEqual(event.incomingDirection, { x: 0, y: 0, z: 1 });
  assert.equal(event.hitSide, 'front');
  assert.equal(event.rangeBand, 'close');
  assert.equal(event.damageApplied, 20);
  assert.ok(Object.isFrozen(event));
});

test('combat hit factory rejects zero vectors and impossible lethal health', () => {
  const base = {
    eventId: 'hit-2', sequence: 1, matchId: 'match-1', occurredAtMs: 100,
    authority: 'localOnly' as const, attackerId: null, targetId: 'guard-1',
    attackKind: 'bullet' as const, weaponId: null, weaponClass: 'unknown' as const,
    projectileId: null, bodyPart: 'unknown' as const, hitPoint: { x: 0, y: 0, z: 0 },
    incomingDirection: { x: 0, y: 0, z: 1 }, targetForward: forward,
    sourceDistanceMeters: null, damageApplied: 0, healthBefore: 100, healthAfter: 100,
    lethal: false, targetMotionState: 'unknown' as const,
  };
  assert.throws(() => createCombatHitEvent({ ...base, incomingDirection: { x: 0, y: 0, z: 0 } }), /zero-length/);
  assert.throws(() => createCombatHitEvent({ ...base, lethal: true }), /zero remaining health/);
});

test('event dedupe rejects repeats and remains bounded', () => {
  const dedupe = new CombatEventDeduplicator(2, 100);
  assert.equal(dedupe.accept('a', 0), true);
  assert.equal(dedupe.accept('a', 1), false);
  assert.equal(dedupe.accept('b', 2), true);
  assert.equal(dedupe.accept('c', 3), true);
  assert.equal(dedupe.size, 2);
});

test('anatomical hitscan selects the nearest target and respects range', () => {
  const hit = resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: -1 }, 80, [
    { id: 'far', position: { x: 0, y: 0, z: -12 } },
    { id: 'near', position: { x: 0, y: 0, z: -6 } },
  ]);
  assert.ok(hit);
  assert.equal(hit.target.id, 'near');
  assert.equal(hit.bodyPart, 'chest');
  assert.equal(resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: -1 }, 5, [
    { id: 'far', position: { x: 0, y: 0, z: -12 } },
  ]), null);
});

test('solid structure AABB blocks shots before target but not behind target', () => {
  const origin = { x: 0, y: 1.2, z: 0 };
  const point = { x: 0, y: 1.2, z: -10 };
  const wall = [{ minX: -2, maxX: 2, minY: 0, maxY: 3, minZ: -6, maxZ: -5 }];
  assert.equal(isHitscanObstructed(origin, point, wall), true);
  assert.equal(isHitscanObstructed(origin, point, [{ ...wall[0], minZ: -12, maxZ: -11 }]), false);
});

test('body-zone damage multipliers use existing weapon falloff', () => {
  const weapon = findWeapon('wpn-r1');
  assert.ok(weapon);
  const head = calculateCombatHitDamage(weapon, 10, 'head');
  const chest = calculateCombatHitDamage(weapon, 10, 'chest');
  const arm = calculateCombatHitDamage(weapon, 10, 'leftUpperArm');
  assert.ok(head > chest && chest > arm);
  assert.equal(calculateCombatHitDamage(weapon, weapon.rangeMeters + 1, 'head'), 0);
});
