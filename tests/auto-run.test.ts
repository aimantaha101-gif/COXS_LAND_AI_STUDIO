import assert from 'node:assert/strict';
import test from 'node:test';
import { AutoRunController } from '../src/ui/autoRunController.ts';

test('RUN toggles sprint mode but does not move without a joystick or keyboard direction', () => {
  const controller = new AutoRunController();
  controller.setActive(true);
  const result = controller.resolve({ x: 0, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(result.run, false);
  assert.equal(result.x, 0);
  assert.equal(result.z, 0);
  assert.equal(result.autoRunActive, true);
});

test('joystick direction remains fully manual while RUN is enabled', () => {
  const controller = new AutoRunController();
  controller.setActive(true);
  for (const stick of [{ x: 0.8, z: 0 }, { x: 0, z: -1 }, { x: -0.65, z: 0.2 }]) {
    const result = controller.resolve(stick, { x: 0, z: 0 }, false);
    assert.equal(result.run, true);
    assert.equal(result.autoRunActive, true);
    assert.equal(result.x, stick.x);
    assert.equal(result.z, stick.z);
  }
});

test('releasing joystick stops movement while sprint mode remains selected', () => {
  const controller = new AutoRunController();
  controller.setActive(true);
  const released = controller.resolve({ x: 0, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(released.run, false);
  assert.equal(released.x, 0);
  assert.equal(released.z, 0);
  assert.equal(released.autoRunActive, true);
});

test('keyboard movement and shift sprint remain supported', () => {
  const controller = new AutoRunController();
  const result = controller.resolve({ x: 0, z: 0 }, { x: 0.4, z: -0.3 }, true);
  assert.equal(result.run, true);
  assert.equal(result.x, 0.4);
  assert.equal(result.z, -0.3);
});
