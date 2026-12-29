import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIREARM_WEAPON_CATALOG, FIREARM_WEAPON_IDS, getMatchWeaponPoolIds, selectMatchWeaponPool } from '../src/systems/gameplay/matchWeaponPool.ts';
import { getFirearmVisualProfiles, validateFirearmVisualCoverage } from '../src/systems/gameplay/weaponPresentation.ts';
import { getFirearmHandlingProfiles, validateWeaponHandlingCoverage } from '../src/systems/gameplay/weaponHandlingProfiles.ts';

test('the battle-royale firearm roster contains exactly 35 unique weapons', () => {
  assert.equal(FIREARM_WEAPON_IDS.length, 35);
  assert.equal(FIREARM_WEAPON_CATALOG.length, 35);
  assert.equal(new Set(FIREARM_WEAPON_IDS).size, 35);
  assert.ok(FIREARM_WEAPON_CATALOG.some((weapon) => weapon.name === 'Desert Eagle'));
});

test('every firearm has a distinct high-detail visual specification', () => {
  assert.equal(getFirearmVisualProfiles().length, 35);
  assert.deepEqual(validateFirearmVisualCoverage(), []);
  for (const profile of getFirearmVisualProfiles()) {
    assert.ok(profile.silhouette.length > 15);
    assert.ok(profile.receiverAndControls.length > 15);
    assert.ok(profile.materialFinish.length > 10);
    assert.ok(profile.microDetails.length >= 4);
    assert.equal(profile.assetStatus, 'specification-only');
  }
});

test('each match receives 15–20 unique firearm types and covers all six classes', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const pool = selectMatchWeaponPool(seed);
    assert.ok(pool.length >= 15 && pool.length <= 20);
    assert.equal(new Set(pool.map((weapon) => weapon.id)).size, pool.length);
    for (const weaponClass of ['pistol', 'rifle', 'sniper', 'shotgun', 'closeRange', 'support']) {
      assert.ok(pool.some((weapon) => weapon.weaponClass === weaponClass), `missing ${weaponClass} for seed ${seed}`);
    }
  }
});

test('match weapon pool is deterministic for the same seed', () => {
  assert.deepEqual(getMatchWeaponPoolIds('coxsl-match-2026-001'), getMatchWeaponPoolIds('coxsl-match-2026-001'));
});

test('different match seeds can rotate the selected weapon subset', () => {
  const first = getMatchWeaponPoolIds('match-alpha').sort().join(',');
  const second = getMatchWeaponPoolIds('match-bravo').sort().join(',');
  assert.notEqual(first, second);
});

test('pool bounds reject impossible values', () => {
  assert.throws(() => selectMatchWeaponPool(1, { minWeapons: 10 }), RangeError);
  assert.throws(() => selectMatchWeaponPool(1, { maxWeapons: 36 }), RangeError);
  assert.throws(() => selectMatchWeaponPool(1, { minWeapons: 18, maxWeapons: 15 }), RangeError);
});

test('all 35 firearms have individual ADS, recoil, animation and audio event contracts', () => {
  assert.equal(getFirearmHandlingProfiles().length, 35);
  assert.deepEqual(validateWeaponHandlingCoverage(), []);
  for (const profile of getFirearmHandlingProfiles()) {
    assert.ok(profile.adsFov >= 20 && profile.adsFov <= 50);
    assert.ok(profile.recoilVertical > 0);
    assert.ok(profile.recoilRecoverySec > 0);
    assert.ok(profile.fireAnimationId.startsWith('anim.'));
    assert.ok(profile.reloadAnimationId.startsWith('anim.'));
    assert.ok(profile.fireAudioEventId.startsWith('sfx.'));
    assert.equal(profile.audioAssetStatus, 'event-id-defined-audio-file-pending');
  }
});

import { calculateWeaponShotDirection } from '../src/systems/gameplay/weaponBallistics.ts';

test('weapon shot spread is deterministic, normalized and bounded', () => {
  const forward = { x: 0, y: 0, z: -1 };
  const first = calculateWeaponShotDirection(forward, 0.04, 12345);
  const repeated = calculateWeaponShotDirection(forward, 0.04, 12345);
  assert.deepEqual(first, repeated);
  assert.ok(Math.abs(Math.hypot(first.x, first.y, first.z) - 1) < 1e-10);
  assert.ok(Math.acos(Math.max(-1, Math.min(1, first.z * -1))) <= 0.040001);
  assert.deepEqual(calculateWeaponShotDirection(forward, 0, 99), forward);
});

test('weapon shot spread handles vertical aim and invalid inputs safely', () => {
  const vertical = calculateWeaponShotDirection({ x: 0, y: 1, z: 0 }, 0.08, 8);
  assert.ok(Math.abs(Math.hypot(vertical.x, vertical.y, vertical.z) - 1) < 1e-10);
  const invalid = calculateWeaponShotDirection({ x: 0, y: 0, z: 0 }, Number.NaN, 1);
  assert.deepEqual(invalid, { x: 0, y: 0, z: -1 });
});
