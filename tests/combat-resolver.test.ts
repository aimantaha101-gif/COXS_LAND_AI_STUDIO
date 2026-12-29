import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateCombatHitDamage, isHitscanObstructed, resolveHitscanTarget } from '../src/systems/combat/combatResolver.ts';
import { findWeapon } from '../src/systems/gameplay/weaponCatalog.ts';

test('hitscan resolves the nearest body zone and reports a world-space hit point', () => {
  const hit = resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: -1 }, 80, [
    { id: 'far', position: { x: 0, y: 0, z: -12 } },
    { id: 'near', position: { x: 0, y: 0, z: -6 } },
  ]);
  assert.ok(hit);
  assert.equal(hit.target.id, 'near');
  assert.equal(hit.bodyPart, 'chest');
  assert.ok(hit.distanceMeters > 5 && hit.distanceMeters < 6);
  assert.ok(Math.abs(hit.hitPoint.y - 1.2) < 0.001);
});

test('hitscan respects range, direction and empty target sets', () => {
  const target = [{ id: 'guard', position: { x: 0, y: 0, z: -10 } }];
  assert.equal(resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: -1 }, 5, target), null);
  assert.equal(resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 1, y: 0, z: 0 }, 50, target), null);
  assert.equal(resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: -1 }, 50, []), null);
});

test('solid world AABBs block shots before the target but not behind it', () => {
  const origin = { x: 0, y: 1.2, z: 0 };
  const hitPoint = { x: 0, y: 1.2, z: -10 };
  const wall = [{ minX: -2, maxX: 2, minY: 0, maxY: 3, minZ: -6, maxZ: -5 }];
  assert.equal(isHitscanObstructed(origin, hitPoint, wall), true);
  assert.equal(isHitscanObstructed(origin, hitPoint, [{ ...wall[0], minZ: -12, maxZ: -11 }]), false);
  assert.equal(isHitscanObstructed(origin, hitPoint, []), false);
});

test('head and limb zones use distinct abstract game damage multipliers', () => {
  const weapon = findWeapon('wpn-r1');
  assert.ok(weapon);
  const head = calculateCombatHitDamage(weapon, 10, 'head');
  const chest = calculateCombatHitDamage(weapon, 10, 'chest');
  const arm = calculateCombatHitDamage(weapon, 10, 'leftUpperArm');
  assert.ok(head > chest);
  assert.ok(chest > arm);
  assert.equal(calculateCombatHitDamage(weapon, weapon.rangeMeters + 1, 'head'), 0);
});
