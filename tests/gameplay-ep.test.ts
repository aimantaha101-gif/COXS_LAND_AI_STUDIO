import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GameplayManager } from '../src/systems/gameplay/gameplayManager.ts';

const env = {
  isWater: () => false,
  isRiverWater: () => false,
  isRoad: () => false,
  fishingZoneAt: () => null,
  armyCampCenter: { x: 0, z: 0 },
};
const createManager = () => new GameplayManager(env, 15, () => [], () => ({
  pos: { x: 200, y: 0, z: 200 },
  moveState: 'idle',
}));

test('EP starts empty with one starter antidote bottle and one syringe', () => {
  const manager = createManager();
  assert.equal(manager.vitals.ep, 0);
  assert.equal(manager.epInjectionCount, 1);
  assert.equal(manager.antidoteBottleCount, 1);
  assert.equal(manager.syringeInjectionCount, 1);
});

test('Antidote bottle restores 40 EP once and cannot be duplicated', () => {
  const manager = createManager();
  assert.equal(manager.useEPInjection(), true);
  assert.equal(manager.vitals.ep, 40);
  assert.equal(manager.epInjectionCount, 0);
  assert.equal(manager.useEPInjection(), false);
  assert.equal(manager.vitals.ep, 40);
});

test('Antidote bottle clamps at 100 and cannot be used while full', () => {
  const manager = createManager();
  manager.addEP(70);
  assert.equal(manager.useEPInjection(), true);
  assert.equal(manager.vitals.ep, 100);
  assert.equal(manager.epInjectionCount, 0);
  assert.equal(manager.useEPInjection(), false);
});

test('EP restores one HP per two seconds and consumes one EP', () => {
  const manager = createManager();
  manager.vitals.health = 90;
  manager.vitals.ep = 5;
  manager.update(1.99);
  assert.equal(manager.vitals.health, 90);
  assert.equal(manager.vitals.ep, 5);
  manager.update(0.01);
  assert.equal(manager.vitals.health, 91);
  assert.equal(manager.vitals.ep, 4);
  manager.update(8);
  assert.equal(manager.vitals.health, 95);
  assert.equal(manager.vitals.ep, 0);
});

test('EP recovery stops at full HP and discards unused recovery time', () => {
  const manager = createManager();
  manager.vitals.health = 99;
  manager.vitals.ep = 10;
  manager.update(2);
  assert.equal(manager.vitals.health, 100);
  assert.equal(manager.vitals.ep, 9);
  manager.update(10);
  assert.equal(manager.vitals.health, 100);
  assert.equal(manager.vitals.ep, 9);
});

test('EP and HP values remain clamped', () => {
  const manager = createManager();
  assert.equal(manager.addEP(500), 100);
  assert.equal(manager.vitals.ep, 100);
  assert.equal(manager.addEP(-50), 0);
  manager.vitals.health = 100;
  manager.vitals.ep = 100;
  manager.update(20);
  assert.equal(manager.vitals.health, 100);
  assert.equal(manager.vitals.ep, 100);
});

test('syringe injection restores a small amount of HP and does not restore EP', () => {
  const manager = createManager();
  manager.vitals.health = 50;
  assert.equal(manager.useSyringeInjection(), true);
  assert.equal(manager.vitals.health, 75);
  assert.equal(manager.vitals.ep, 0);
  assert.equal(manager.syringeInjectionCount, 0);
  assert.equal(manager.useSyringeInjection(), false);
});

test('Super Medi consumes one syringe and one antidote for combined recovery', () => {
  const manager = createManager();
  manager.vitals.health = 30;
  manager.vitals.ep = 10;
  assert.equal(manager.useSuperMedi(), true);
  assert.equal(manager.vitals.health, 100);
  assert.equal(manager.vitals.ep, 100);
  assert.equal(manager.syringeInjectionCount, 0);
  assert.equal(manager.antidoteBottleCount, 0);
  assert.equal(manager.useSuperMedi(), false);
});

test('medical items are not consumed when their target vital is already full', () => {
  const manager = createManager();
  manager.vitals.health = 100;
  manager.vitals.ep = 100;
  assert.equal(manager.useSyringeInjection(), false);
  assert.equal(manager.useAntidoteBottle(), false);
  assert.equal(manager.useSuperMedi(), false);
  assert.equal(manager.syringeInjectionCount, 1);
  assert.equal(manager.antidoteBottleCount, 1);
});


test('Super Medi fully restores EP even when EP starts at one percent', () => {
  const manager = createManager();
  manager.vitals.health = 41;
  manager.vitals.ep = 1;
  assert.equal(manager.useSuperMedi(), true);
  assert.equal(manager.vitals.health, 100);
  assert.equal(manager.vitals.ep, 100);
  assert.equal(manager.syringeInjectionCount, 0);
  assert.equal(manager.antidoteBottleCount, 0);
});
