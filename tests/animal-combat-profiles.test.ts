import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANIMAL_COMBAT_PROFILES, getAnimalCombatProfile, validateAnimalCombatProfiles } from '../src/systems/gameplay/animalCombatProfiles.ts';

test('every requested animal has a species-specific combat profile', () => {
  assert.deepEqual(validateAnimalCombatProfiles(), []);
  assert.equal(ANIMAL_COMBAT_PROFILES.length, 16);
});

test('hyena is the toughest wildlife target and has aggressive corpse-scavenging abilities', () => {
  const hyena = getAnimalCombatProfile('hyena');
  assert.ok(hyena);
  assert.deepEqual(hyena.referenceRifleHits, [18, 24]);
  assert.ok(hyena.aggression >= 0.9);
  assert.ok(hyena.abilities.includes('scavenge-unburied-remains'));
  assert.ok(hyena.abilities.includes('relentless-chase'));
});

test('elephants and deer have low hit durability but deer are exceptionally evasive', () => {
  const elephant = getAnimalCombatProfile('elephant-adult');
  const deer = getAnimalCombatProfile('deer');
  assert.ok(elephant && deer);
  assert.deepEqual(elephant.referenceRifleHits, [3, 4]);
  assert.deepEqual(deer.referenceRifleHits, [1, 2]);
  assert.ok(deer.hitDifficulty > 0.9);
});

test('horses and birds are difficult targets for different reasons', () => {
  const horse = getAnimalCombatProfile('horse');
  const parrot = getAnimalCombatProfile('parrot');
  const kite = getAnimalCombatProfile('kite');
  assert.ok(horse && parrot && kite);
  assert.deepEqual(horse.referenceRifleHits, [10, 14]);
  assert.ok(horse.hitDifficulty >= 0.85);
  assert.ok(parrot.hitDifficulty >= 0.9);
  assert.ok(kite.hitDifficulty >= 0.95);
});
