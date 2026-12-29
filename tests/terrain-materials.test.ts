import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createTerrainMicroBumpTexture } from '../src/engine/render/materialLibrary.ts';

test('terrain micro-bump texture is tileable, varied and mipmapped', () => {
  const texture = createTerrainMicroBumpTexture(4, 360);
  const pixels = texture.image.data as Uint8Array;
  const uniqueHeights = new Set<number>();

  for (let i = 0; i < pixels.length; i += 4) uniqueHeights.add(pixels[i]);

  assert.equal(texture.image.width, 256);
  assert.equal(texture.image.height, 256);
  assert.equal(texture.wrapS, THREE.RepeatWrapping);
  assert.equal(texture.wrapT, THREE.RepeatWrapping);
  assert.equal(texture.repeat.x, 360);
  assert.equal(texture.repeat.y, 360);
  assert.equal(texture.generateMipmaps, true);
  assert.ok(uniqueHeights.size > 20, 'micro-relief must contain real height variation');

  texture.dispose();
});
