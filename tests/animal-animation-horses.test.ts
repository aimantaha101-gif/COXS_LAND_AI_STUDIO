import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANIMAL_RIG_PROFILES, getAnimalRigProfile, validateAnimalRigCoverage } from '../src/systems/gameplay/animalAnimationProfiles.ts';
import { HORSES_PER_MATCH, HORSE_COATS, HORSE_ART_DIRECTION, createMatchHorsePopulation, createWildHorseBond, applyPositiveHorseInteraction, canMountHorse } from '../src/systems/gameplay/horseProfiles.ts';

test('all requested wildlife species and horses have individual rig and animation contracts',()=>{
  assert.deepEqual(validateAnimalRigCoverage(),[]);
  assert.equal(ANIMAL_RIG_PROFILES.length,16);
  for(const species of ['deer','fox','hyena','bear','tiger','horse','parrot','shalik','crow','kite']){
    const profile=getAnimalRigProfile(species as never);
    assert.ok(profile);
    assert.ok(profile.skeleton.length>=20);
    assert.ok(profile.gaits.length>=2);
    assert.ok(profile.eyeLookDegrees>0);
    assert.ok(profile.neckLookDegrees>0);
    assert.ok(profile.furOrFeatherDetail.length>20);
  }
});

test('horse gait profile distinguishes walk, trot, run and gallop',()=>{
  const horse=getAnimalRigProfile('horse');
  assert.ok(horse);
  assert.deepEqual(horse.gaits.map(g=>g.gait),['walk','trot','run','gallop']);
  assert.ok(horse.gaits[3].strideLengthBodyUnits>horse.gaits[0].strideLengthBodyUnits);
  assert.ok(horse.gaits[3].footLiftBodyUnits>horse.gaits[0].footLiftBodyUnits);
});

test('each seeded match generates 10–15 varied horses deterministically',()=>{
  assert.equal(HORSES_PER_MATCH.min,10);
  assert.equal(HORSES_PER_MATCH.max,15);
  for(let seed=0;seed<100;seed++){
    const herd=createMatchHorsePopulation(seed);
    assert.ok(herd.length>=10 && herd.length<=15);
    assert.ok(herd.every(h=>HORSE_COATS.includes(h.coat)));
    assert.ok(herd.every(h=>h.bodyScale>=0.91 && h.bodyScale<=1.11));
    assert.ok(herd.every(h=>h.markingSeed>=0));
    assert.deepEqual(herd,createMatchHorsePopulation(seed));
  }
});

test('horse bonding requires trust threshold and no active startle window',()=>{
  let bond=createWildHorseBond();
  assert.equal(canMountHorse(bond,100),false);
  bond=applyPositiveHorseInteraction(bond,12,100);
  assert.equal(bond.state,'approaching');
  bond=applyPositiveHorseInteraction(bond,12,200);
  bond=applyPositiveHorseInteraction(bond,12,300);
  bond=applyPositiveHorseInteraction(bond,12,400);
  bond=applyPositiveHorseInteraction(bond,12,500);
  bond=applyPositiveHorseInteraction(bond,12,600);
  bond=applyPositiveHorseInteraction(bond,12,700);
  bond=applyPositiveHorseInteraction(bond,12,800);
  assert.equal(bond.trust,96);
  assert.equal(bond.state,'ride-ready');
  assert.equal(canMountHorse(bond,1000),true);
  bond={...bond,startledUntil:1200};
  assert.equal(canMountHorse(bond,1100),false);
  assert.equal(canMountHorse(bond,1200),true);
});

test('horse art direction includes coat, mane, hoof, anatomy and mobile LOD requirements',()=>{
  assert.ok(HORSE_ART_DIRECTION.anatomy.length>=6);
  assert.ok(HORSE_ART_DIRECTION.coat.some(item=>item.includes('strand')));
  assert.ok(HORSE_ART_DIRECTION.rig.some(item=>item.includes('fetlock')));
  assert.ok(HORSE_ART_DIRECTION.mobileOptimization.length>=4);
});
