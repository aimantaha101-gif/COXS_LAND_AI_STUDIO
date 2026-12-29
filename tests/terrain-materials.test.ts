import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createBeachSandPBRTextures } from '../src/engine/render/materialLibrary.ts';

test('terrain PBR normal map combines seamless fine-grain relief', () => {
  const textures = createBeachSandPBRTextures(4, 56);
  const normalPixels = textures.normalMap.image.data as Uint8Array;
  const uniqueNormalValues = new Set<number>();

  for (let i = 0; i < normalPixels.length; i += 4) uniqueNormalValues.add(normalPixels[i]);

  assert.equal(textures.normalMap.image.width, 256);
  assert.equal(textures.normalMap.image.height, 256);
  assert.equal(textures.normalMap.wrapS, THREE.RepeatWrapping);
  assert.equal(textures.normalMap.wrapT, THREE.RepeatWrapping);
  assert.equal(textures.normalMap.repeat.x, 56);
  assert.equal(textures.normalMap.colorSpace, THREE.NoColorSpace);
  assert.equal(textures.normalMap.generateMipmaps, true);
  assert.ok(uniqueNormalValues.size > 20, 'normal map must contain varied micro-relief');

  textures.dispose();
});
