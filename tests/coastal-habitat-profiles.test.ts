import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COASTAL_SPAWN_PROFILES, getCoastalSpawnWeight, validateCoastalSpawnProfiles } from '../src/systems/gameplay/coastalHabitatProfiles.ts';

test('all requested coastal creatures have profiles', () => {
  assert.deepEqual(validateCoastalSpawnProfiles(), []);
  assert.equal(COASTAL_SPAWN_PROFILES.length, 4);
});

test('bright red crabs strongly prefer rocky white beaches and avoid urban waterfronts', () => {
  assert.equal(getCoastalSpawnWeight('red-crab', 'rocky-white'), 1);
  assert.equal(getCoastalSpawnWeight('red-crab', 'urban-waterfront'), 0);
  const crab = COASTAL_SPAWN_PROFILES.find((item) => item.species === 'red-crab');
  assert.equal(crab?.visual.primaryColor, '#F20D16');
  assert.equal(crab?.visual.contrastTarget, '#F4EBDD');
  assert.deepEqual(crab?.groupSize, [8, 24]);
});

test('turtles and fish are water-zone creatures with species-specific abilities', () => {
  const turtle = COASTAL_SPAWN_PROFILES.find((item) => item.species === 'sea-turtle');
  const fish = COASTAL_SPAWN_PROFILES.find((item) => item.species === 'marine-fish');
  assert.ok(turtle?.zones.includes('shallow-coast'));
  assert.ok(turtle?.abilities.includes('surface-breathe'));
  assert.ok(fish?.zones.includes('reef'));
  assert.ok(fish?.abilities.includes('schooling-turn'));
});

test('shore snails prefer damp rocks and do not spawn on urban waterfronts', () => {
  assert.ok(getCoastalSpawnWeight('shore-snail', 'rocky-white') > 0.8);
  assert.equal(getCoastalSpawnWeight('shore-snail', 'urban-waterfront'), 0);
});
