import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createCharacterAssetRuntime,
  inspectHumanoidBones,
  normalizeCharacterName,
  resolveCharacterAnimationClips,
} from '../src/engine/render/characterAssetRuntime.ts';

test('character names normalize punctuation and Mixamo prefixes', () => {
  assert.equal(normalizeCharacterName('mixamorig:Hips'), 'mixamorighips');
});

test('animation roles resolve common exported clip names', () => {
  const clips = [
    new THREE.AnimationClip('Idle_Breathing', 1, []),
    new THREE.AnimationClip('Walking', 1, []),
    new THREE.AnimationClip('Sprint_Run', 1, []),
    new THREE.AnimationClip('FreeFall', 1, []),
  ];
  const resolved = resolveCharacterAnimationClips(clips);
  assert.equal(resolved.idle?.name, 'Idle_Breathing');
  assert.equal(resolved.walk?.name, 'Walking');
  assert.equal(resolved.run?.name, 'Sprint_Run');
  assert.equal(resolved.fall?.name, 'FreeFall');
});

test('humanoid bone inspection reports present and missing semantic bones', () => {
  const root = new THREE.Group();
  const hips = new THREE.Bone();
  hips.name = 'mixamorig:Hips';
  const head = new THREE.Bone();
  head.name = 'mixamorig:Head';
  root.add(hips);
  hips.add(head);

  const result = inspectHumanoidBones(root);
  assert.equal(result.found.hips, hips);
  assert.equal(result.found.head, head);
  assert.ok(result.missing.includes('leftFoot'));
});

test('character runtime clones the source, updates and disposes safely', () => {
  const source = new THREE.Group();
  source.name = 'SourceCharacter';
  const idle = new THREE.AnimationClip('Idle', 1, []);
  const gltf = { scene: source, animations: [idle] } as unknown as GLTF;
  const runtime = createCharacterAssetRuntime(gltf, { initialAnimation: 'idle' });

  assert.notEqual(runtime.root, source);
  assert.equal(runtime.play('idle'), true);
  assert.equal(runtime.play('walk'), false);
  runtime.update(1 / 30);
  runtime.setPlaybackRate(1.2);
  runtime.setVisible(false);
  assert.equal(runtime.root.visible, false);
  runtime.dispose();
  assert.equal(runtime.root.parent, null);
  assert.equal(source.parent, null);
});
