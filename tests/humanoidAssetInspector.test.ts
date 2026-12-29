import assert from 'node:assert/strict';
import testCase from 'node:test';
import * as THREE from 'three';
import { inspectHumanoidAsset } from '../src/engine/render/humanoidAssetInspector.ts';

testCase('rejects a procedural mesh without a weighted skeleton', () => {
  const root = new THREE.Group();
  root.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial()));
  const report = inspectHumanoidAsset(root, []);
  assert.equal(report.usable, false);
  assert.equal(report.skinnedMeshCount, 0);
  assert.ok(report.errors.some((error) => error.includes('No SkinnedMesh')));
});

testCase('accepts a weighted humanoid and reports anchors, clips and mobile budget', () => {
  const root = new THREE.Group();
  const bones = Array.from({ length: 30 }, (_, index) => {
    const bone = new THREE.Bone();
    bone.name = index === 0 ? 'Hips' : index === 1 ? 'Head' : index === 2 ? 'RightHand' : index === 3 ? 'LeftHand' : `Bone_${index}`;
    return bone;
  });
  root.add(bones[0]);
  for (let i = 1; i < bones.length; i++) bones[i - 1].add(bones[i]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0, 1, 0, 0, 0, 1, 0,
  ], 3));
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Array(12).fill(0), 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
  const mesh = new THREE.SkinnedMesh(geometry, new THREE.MeshStandardMaterial());
  mesh.add(bones[0]);
  mesh.bind(new THREE.Skeleton(bones));
  root.add(mesh);
  const clips = ['Idle', 'Walk', 'Run', 'Crouch', 'Prone', 'Aim', 'Reload', 'Death', 'Hit'].map(
    (name) => new THREE.AnimationClip(name, 1, []),
  );

  const report = inspectHumanoidAsset(root, clips);
  assert.equal(report.usable, true);
  assert.equal(report.skinnedMeshCount, 1);
  assert.equal(report.boneCount, 30);
  assert.deepEqual(report.anchors, { rightHand: true, leftHand: true, head: true, hips: true });
  assert.deepEqual(report.missingCommonAnimations, []);
  assert.equal(report.triangleCount, 1);
  assert.equal(report.weightedVertexCount, 3);
  assert.equal(report.invalidSkinWeightVertexCount, 0);
});


testCase('rejects a SkinnedMesh with no skin weights instead of treating bone presence as a usable rig', () => {
  const root = new THREE.Group();
  const bone = new THREE.Bone();
  bone.name = 'Hips';
  root.add(bone);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  const mesh = new THREE.SkinnedMesh(geometry, new THREE.MeshStandardMaterial());
  mesh.add(bone);
  mesh.bind(new THREE.Skeleton([bone]));
  root.add(mesh);

  const report = inspectHumanoidAsset(root, []);
  assert.equal(report.usable, false);
  assert.equal(report.weightedVertexCount, 0);
  assert.ok(report.errors.some((error) => error.includes('valid normalized skin weights')));
});
