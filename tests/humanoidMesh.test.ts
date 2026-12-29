import assert from 'node:assert/strict';
import test from 'node:test';
import { createHumanoidRig } from '../src/engine/render/humanoidMesh.ts';

test('local survivor rig builds detailed face, articulated hands, footwear and equipment', () => {
  const rig = createHumanoidRig({
    suitHex: 0x2f6f4e,
    vestHex: 0x3b4437,
    skinHex: 0xb98263,
    helmetHex: 0x343b32,
    visorHex: 0x1e293b,
    withRifle: true,
    withBackpack: true,
  });
  let meshCount = 0;
  const names = new Set<string>();
  rig.group.traverse((node) => {
    names.add(node.name);
    if ((node as THREE.Mesh).isMesh) meshCount += 1;
  });
  assert.ok(meshCount >= 150, `expected detailed local-player geometry, got ${meshCount} meshes`);
  assert.ok(names.has('COXSLAND_ArticulatedHumanoid'));
  assert.ok(names.has('headHitReactionPivot'));
  assert.ok(names.has('defaultHelmetShell'));
  assert.ok(names.has('proceduralRifle'));
  assert.ok(names.has('leftHip'));
  assert.ok(names.has('rightHip'));
  rig.dispose();
});
