import assert from 'node:assert/strict';
import test from 'node:test';
import { AutoRunController } from '../src/ui/autoRunController.ts';

test('auto-run starts forward and remains active when the joystick is untouched', () => {
  const controller = new AutoRunController();
  controller.setActive(true);
  const result = controller.resolve({ x: 0, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(result.run, true);
  assert.equal(result.z, -1);
  assert.equal(result.autoRunActive, true);
});

test('any deliberate joystick movement cancels auto-run and switches to manual walking', () => {
  for (const stick of [{ x: 0.8, z: 0 }, { x: 0, z: -1 }, { x: -0.65, z: 0.2 }]) {
    const controller = new AutoRunController();
    controller.setActive(true);
    const result = controller.resolve(stick, { x: 0, z: 0 }, false);
    assert.equal(result.run, false);
    assert.equal(result.autoRunActive, false);
    assert.equal(controller.isActive(), false);
    assert.equal(result.x, stick.x);
    assert.equal(result.z, stick.z);
  }
});

test('releasing the joystick after manual takeover does not restart auto-run', () => {
  const controller = new AutoRunController();
  controller.setActive(true);
  controller.resolve({ x: 0.6, z: 0 }, { x: 0, z: 0 }, false);
  const released = controller.resolve({ x: 0, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(released.run, false);
  assert.equal(released.x, 0);
  assert.equal(released.z, 0);
  assert.equal(released.autoRunActive, false);
});

test('manual joystick movement takes precedence over keyboard run input', () => {
  const controller = new AutoRunController();
  controller.setActive(true);
  const result = controller.resolve({ x: 0.4, z: -0.3 }, { x: 0, z: -1 }, true);
  assert.equal(result.run, false);
  assert.equal(result.autoRunActive, false);
});
