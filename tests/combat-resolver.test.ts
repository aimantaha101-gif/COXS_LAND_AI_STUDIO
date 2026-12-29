import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateCombatHitDamage, isHitscanObstructed, resolveHitscanOccluder, resolveHitscanTarget } from '../src/systems/combat/combatResolver.ts';
import { findWeapon } from '../src/systems/gameplay/weaponCatalog.ts';

test('3D hitscan selects the nearest anatomical body zone', () => {
  const hit = resolveHitscanTarget(
    { x: 0, y: 1.2, z: 0 },
    { x: 0, y: 0, z: -1 },
    80,
    [
      { id: 'far-guard', position: { x: 0, y: 0, z: -12 } },
      { id: 'near-guard', position: { x: 0, y: 0, z: -6 } },
    ],
  );
  assert.ok(hit);
  assert.equal(hit.target.id, 'near-guard');
  assert.equal(hit.bodyPart, 'chest');
  assert.ok(hit.distanceMeters > 5 && hit.distanceMeters < 6);
});

test('3D hitscan rejects out-of-range, zero-direction and empty targets', () => {
  const target = [{ id: 'guard', position: { x: 0, y: 0, z: -10 } }];
  assert.equal(resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: -1 }, 5, target), null);
  assert.equal(resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: 0 }, 50, target), null);
  assert.equal(resolveHitscanTarget({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: -1 }, 50, []), null);
});

test('left and right arm zones are resolved independently of the torso', () => {
  const left = resolveHitscanTarget(
    { x: -0.31, y: 1.22, z: 0 },
    { x: 0, y: 0, z: -1 },
    20,
    [{ id: 'guard', position: { x: 0, y: 0, z: -6 }, yaw: 0 }],
  );
  const right = resolveHitscanTarget(
    { x: 0.31, y: 1.22, z: 0 },
    { x: 0, y: 0, z: -1 },
    20,
    [{ id: 'guard', position: { x: 0, y: 0, z: -6 }, yaw: 0 }],
  );
  assert.ok(left);
  assert.ok(right);
  assert.equal(left.bodyPart, 'leftUpperArm');
  assert.equal(right.bodyPart, 'rightUpperArm');
});

test('solid world AABBs block shots before the hit point, not behind it', () => {
  const origin = { x: 0, y: 1.2, z: 0 };
  const point = { x: 0, y: 1.2, z: -10 };
  const wall = [{ minX: -2, maxX: 2, minY: 0, maxY: 3, minZ: -6, maxZ: -5 }];
  assert.equal(isHitscanObstructed(origin, point, wall), true);
  assert.equal(isHitscanObstructed(origin, point, [{ ...wall[0], minZ: -12, maxZ: -11 }]), false);
  assert.equal(isHitscanObstructed(origin, point, []), false);
});

test('structure raycast reports the nearest surface, normal and material family', () => {
  const hit = resolveHitscanOccluder(
    { x: 0, y: 1.2, z: 0 },
    { x: 0, y: 0, z: -1 },
    60,
    [
      { id: 'far-wall', tag: 'armyBuilding', minX: -2, maxX: 2, minY: 0, maxY: 3, minZ: -12, maxZ: -11 },
      { id: 'near-gate', tag: 'armyGate', minX: -2, maxX: 2, minY: 0, maxY: 3, minZ: -6, maxZ: -5 },
    ],
  );
  assert.ok(hit);
  assert.equal(hit.id, 'near-gate');
  assert.equal(hit.materialFamily, 'metal');
  assert.ok(hit.distanceMeters > 4.9 && hit.distanceMeters < 5.1);
  assert.equal(hit.normal.z, 1);
});

test('body-zone damage applies existing weapon range falloff', () => {
  const weapon = findWeapon('wpn-r1');
  assert.ok(weapon);
  const head = calculateCombatHitDamage(weapon, 10, 'head');
  const chest = calculateCombatHitDamage(weapon, 10, 'chest');
  const arm = calculateCombatHitDamage(weapon, 10, 'leftUpperArm');
  assert.ok(head > chest);
  assert.ok(chest > arm);
  assert.equal(calculateCombatHitDamage(weapon, weapon.rangeMeters + 1, 'head'), 0);
});
