import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { IslandWorld } from '../src/systems/world/islandWorld.ts';
import { createRainImpactSystem, RAIN_IMPACT_MAX_ACTIVE } from '../src/engine/render/rainImpactSystem.ts';

test('rain impacts use bounded reusable spray and irregular ripple geometry', () => {
  const world = new IslandWorld('rain-impact-test');
  const owned: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => { owned.push(item); return item; };
  const impacts = createRainImpactSystem(world, track);
  assert.equal(impacts.group.children.length, 2);
  assert.equal(RAIN_IMPACT_MAX_ACTIVE, 72);
  const spray = impacts.group.children.find((child) => child.name === 'rain-impact-micro-droplets');
  const ripples = impacts.group.children.find((child) => child.name === 'rain-impact-broken-micro-ripples');
  assert.ok(spray instanceof THREE.Points);
  assert.ok(ripples instanceof THREE.LineSegments);
  assert.equal((spray as THREE.Points).geometry.getAttribute('position').count, 72 * 5);
  assert.equal((ripples as THREE.LineSegments).geometry.getAttribute('position').count, 72 * 7 * 2);

  for (let frame = 0; frame < 30; frame++) impacts.update(frame / 60, 1, { x: world.spawnPoint.x, z: world.spawnPoint.z });
  assert.equal(impacts.group.visible, true);
  for (const child of impacts.group.children) {
    if (!(child instanceof THREE.Points) && !(child instanceof THREE.LineSegments)) continue;
    const values = child.geometry.getAttribute('position').array as ArrayLike<number>;
    for (let i = 0; i < values.length; i++) assert.ok(Number.isFinite(values[i]), 'rain impact vertices must remain finite');
  }
  for (const resource of owned) resource.dispose();
});
