import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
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
    if (node.type === 'Mesh') meshCount += 1;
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

test('local survivor uses a rounded anatomical torso and pelvis instead of a block torso', () => {
  const rig = createHumanoidRig({
    suitHex: 0x2f6f4e,
    vestHex: 0x3b4437,
    skinHex: 0xb98263,
    helmetHex: 0x343b32,
    visorHex: 0x1e293b,
    withRifle: true,
    withBackpack: true,
  });
  const torso = rig.group.getObjectByName('anatomicalTorso') as import('three').Mesh | undefined;
  const pelvis = rig.group.getObjectByName('anatomicalPelvis') as import('three').Mesh | undefined;
  const face = rig.headPivot.getObjectByName('faceBase');
  assert.ok(torso, 'anatomical tapered torso must exist');
  assert.ok(pelvis, 'anatomical pelvis transition must exist');
  assert.ok(face, 'single named facial base must exist');
  assert.ok(torso.geometry instanceof THREE.LatheGeometry);
  assert.ok(pelvis.geometry instanceof THREE.LatheGeometry);
  rig.dispose();
});

test('local survivor materials include subtle procedural skin and fabric micro-surface maps', () => {
  const rig = createHumanoidRig({
    suitHex: 0x2f6f4e,
    vestHex: 0x3b4437,
    skinHex: 0xb98263,
    helmetHex: 0x343b32,
    visorHex: 0x1e293b,
    withRifle: true,
    withBackpack: true,
  });
  const skinMesh = rig.headPivot.getObjectByName('faceBase') as THREE.Mesh;
  assert.ok(skinMesh.material instanceof THREE.MeshStandardMaterial);
  assert.ok(skinMesh.material.map instanceof THREE.DataTexture);
  const torso = rig.group.getObjectByName('anatomicalTorso') as THREE.Mesh;
  assert.ok(torso.material instanceof THREE.MeshStandardMaterial);
  assert.ok(torso.material.map instanceof THREE.DataTexture);
  assert.ok(torso.material.roughnessMap instanceof THREE.DataTexture);
  rig.dispose();
});

test('local survivor face uses a high-resolution sculpted continuous head surface', () => {
  const rig = createHumanoidRig({
    suitHex: 0x2f6f4e,
    vestHex: 0x3b4437,
    skinHex: 0xb98263,
    helmetHex: 0x343b32,
    visorHex: 0x1e293b,
    withRifle: true,
    withBackpack: true,
  });
  const face = rig.headPivot.getObjectByName('faceBase') as THREE.Mesh;
  assert.ok(face.geometry instanceof THREE.SphereGeometry);
  assert.ok(face.geometry.getAttribute('position').count >= 3000);
  assert.ok(face.geometry.getAttribute('normal').count >= 3000);
  assert.ok(face.material instanceof THREE.MeshStandardMaterial);
  assert.ok(face.material.map instanceof THREE.DataTexture);
  assert.ok(face.material.bumpMap instanceof THREE.DataTexture);
  assert.ok(face.material.bumpScale > 0 && face.material.bumpScale <= 0.003);
  rig.dispose();
});

test('local survivor clothing contains raised 3D folds and individual thread stitches', () => {
  const rig = createHumanoidRig({
    suitHex: 0x2f6f4e,
    vestHex: 0x3b4437,
    skinHex: 0xb98263,
    helmetHex: 0x343b32,
    visorHex: 0x1e293b,
    withRifle: true,
    withBackpack: true,
  });
  const folds: THREE.Mesh[] = [];
  const stitches: THREE.Mesh[] = [];
  rig.group.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    if (node.name === 'raisedClothFold') folds.push(node);
    if (node.name === 'individualThreadStitch') stitches.push(node);
  });
  assert.ok(folds.length >= 8, `expected raised fabric fold meshes, got ${folds.length}`);
  assert.ok(stitches.length >= 30, `expected individual stitch geometry, got ${stitches.length}`);
  for (const fold of folds) {
    assert.ok(fold.geometry instanceof THREE.BufferGeometry);
    assert.ok(fold.geometry.getAttribute('position').count >= 100);
    assert.ok(fold.geometry.getAttribute('normal').count >= 100);
  }
  rig.dispose();
});
