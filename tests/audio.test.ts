import assert from 'node:assert/strict';
import test from 'node:test';

import {
  AUDIO_REGISTRY,
  footstepKeyForSurface,
  getAudioRegistryEntry,
  type AudioFolder,
  type SurfaceAudioType,
} from '../src/data/audioRegistry.ts';
import {
  LOCAL_AUDIO_ASSETS,
  MISSING_AUDIO_FILES,
  getEssentialAudioAssets,
  getPresentAudioUrl,
  toAssetManifestEntries,
} from '../src/data/audioAssetMap.ts';
import { AudioManager } from '../src/engine/audio.ts';
import { WEAPON_CATALOG } from '../src/systems/gameplay/weaponCatalog.ts';
import { getWeaponAudioProfile, getWeaponReloadTimeline, NORMAL_MEDI_AUDIO, SUPER_MEDI_AUDIO } from '../src/data/combatAudioProfiles.ts';

const VALID_FOLDERS = new Set<AudioFolder>([
  'player',
  'footsteps',
  'water',
  'combat',
  'explosions',
  'vehicles',
  'environment',
  'medical',
]);

test('AUDIO_REGISTRY defines 86 unique events with valid metadata and all assets honestly marked missing', () => {
  assert.equal(AUDIO_REGISTRY.length, 86);
  const seen = new Set<string>();
  for (const entry of AUDIO_REGISTRY) {
    assert.ok(!seen.has(entry.key), `duplicate key: ${entry.key}`);
    seen.add(entry.key);
    assert.ok(VALID_FOLDERS.has(entry.folder), `invalid folder: ${entry.folder}`);
    assert.equal(entry.expectedDir, `public/audio/${entry.folder}/`);
    assert.ok(['music', 'sfx', 'ambience'].includes(entry.bus));
    assert.equal(entry.status, 'missing');
    assert.ok(entry.cooldownMs >= 0);
    assert.ok(entry.maxDistance >= 0);
    assert.equal(getAudioRegistryEntry(entry.key), entry);
  }
});

test('footstepKeyForSurface maps all 8 terrain surface types to registry keys', () => {
  const surfaces: SurfaceAudioType[] = [
    'grass',
    'drySand',
    'wetSand',
    'mud',
    'gravel',
    'road',
    'rock',
    'water',
  ];
  const mapped = new Set<string>();
  for (const s of surfaces) {
    const key = footstepKeyForSurface(s);
    const entry = getAudioRegistryEntry(key);
    assert.ok(entry, `missing registry entry for surface ${s} -> ${key}`);
    assert.equal(entry.folder, 'footsteps');
    mapped.add(key);
  }
  assert.equal(mapped.size, 8);
});

test('AudioManager.computePan returns left/center/right relative to listener yaw', () => {
  // Listener at origin facing forward (yaw = 0 -> right vector is +X).
  assert.equal(AudioManager.computePan(0, 0, 0, 0, 0), 0);
  assert.equal(AudioManager.computePan(10, 0, 0, 0, 0), 1);
  assert.equal(AudioManager.computePan(-10, 0, 0, 0, 0), -1);
  assert.equal(AudioManager.computePan(0, -10, 0, 0, 0), 0);

  // Turned 90° CCW (yaw = Math.PI / 2 -> right vector is -Z).
  assert.ok(Math.abs(AudioManager.computePan(0, -10, 0, 0, Math.PI / 2) - 1) < 1e-6);
  assert.ok(Math.abs(AudioManager.computePan(0, 10, 0, 0, Math.PI / 2) - -1) < 1e-6);
});

test('LOCAL_AUDIO_ASSETS maps all 72 expected WAVs and marks only inventory-verified imports present', () => {
  assert.equal(LOCAL_AUDIO_ASSETS.length, 72);
  const seenIds = new Set<string>();
  for (const asset of LOCAL_AUDIO_ASSETS) {
    assert.ok(!seenIds.has(asset.id), `duplicate asset id: ${asset.id}`);
    seenIds.add(asset.id);
    assert.ok(asset.localPath.startsWith('./audio/'), `expected relative ./audio/ path, got ${asset.localPath}`);
    assert.ok(!/^https?:\/\//i.test(asset.localPath), `external URL not allowed: ${asset.localPath}`);
    assert.ok(asset.filename.endsWith('.wav'));
    if (asset.status === 'present') assert.match(asset.localPath, /^\.\/audio\/imported\/part-[1-4]\//);
    else assert.equal(asset.status, 'awaiting_file');
    const reg = getAudioRegistryEntry(asset.eventKey);
    assert.ok(reg, `missing registry entry for ${asset.eventKey}`);
    assert.equal(asset.loop, reg.loop, `loop mismatch on ${asset.filename} -> ${asset.eventKey}`);
  }
  assert.ok(getEssentialAudioAssets().length > 0);
  const present = LOCAL_AUDIO_ASSETS.filter((asset) => asset.status === 'present');
  assert.equal(present.length, 9);
  assert.equal(toAssetManifestEntries().length, 18);
  assert.equal(getPresentAudioUrl('walking_normal_01'), undefined);
  assert.equal(getPresentAudioUrl('combat.rifleFire'), './audio/imported/part-1/Combat/rifle_single_shot_01.wav');
  assert.equal(getPresentAudioUrl('explosion.default'), './audio/imported/part-2/Explosions/outdoor_explosion_01.wav');
  assert.equal(getPresentAudioUrl('vehicle.jeep'), './audio/imported/part-1/Vehicles/jeep_engine_01.wav');
  assert.equal(getPresentAudioUrl('vehicle.car'), './audio/imported/part-2/Vehicles/private_car_engine_01.wav');
  assert.equal(getPresentAudioUrl('vehicle.truck'), './audio/imported/part-2/Vehicles/heavy_truck_engine_01.wav');
  assert.equal(getPresentAudioUrl('vehicle.motorcycle'), './audio/imported/part-3/Vehicles/motorcycle_engine_01.wav');
});

test('MISSING_AUDIO_FILES tracks all 9 missing recordings with no substitution allowed', () => {
  assert.equal(MISSING_AUDIO_FILES.length, 9);
  for (const missing of MISSING_AUDIO_FILES) {
    assert.equal(missing.status, 'missing');
    assert.equal(missing.allowSubstitute, false);
    assert.ok(getAudioRegistryEntry(missing.eventKey));
  }
});


test('all 35 firearm definitions resolve to the correct weapon-class audio routing profiles', () => {
  const firearms = WEAPON_CATALOG.filter((weapon) => weapon.magazineSize > 0 && weapon.id !== 'wpn-sp1');
  assert.equal(firearms.length, 35);
  for (const weapon of firearms) {
    const profile = getWeaponAudioProfile(weapon);
    assert.ok(profile.profileLabel.length > 0, `missing audio profile label for ${weapon.name}`);
    assert.ok(profile.reloadDurationSec >= 0);
    if (weapon.weaponClass === 'pistol' || weapon.weaponClass === 'rifle' || weapon.weaponClass === 'sniper' || weapon.weaponClass === 'shotgun') {
      assert.ok(profile.fireEvent, `missing fire event for ${weapon.name}`);
    }
    for (const event of profile.reloadEvents) assert.ok(getAudioRegistryEntry(event));
    if (profile.fireEvent) assert.ok(getAudioRegistryEntry(profile.fireEvent));
  }
});

test('medical audio timelines are synchronized to two-second normal and three-second Super Medi use', () => {
  assert.equal(NORMAL_MEDI_AUDIO.durationSec, 2);
  assert.equal(SUPER_MEDI_AUDIO.durationSec, 3);
  for (const sequence of [NORMAL_MEDI_AUDIO, SUPER_MEDI_AUDIO]) {
    assert.ok(sequence.events.length >= 3);
    assert.equal(sequence.events[0].event, sequence.durationSec === 2 ? 'medical.syringeUncap' : 'medical.bottleHandle');
    assert.equal(sequence.events.at(-1)?.event, sequence.durationSec === 2 ? 'medical.normalUse' : 'medical.superMediUse');
    for (const cue of sequence.events) {
      assert.ok(cue.atSec >= 0 && cue.atSec <= sequence.durationSec);
      assert.ok(getAudioRegistryEntry(cue.event));
    }
  }
  assert.ok(!NORMAL_MEDI_AUDIO.events.some((cue) => cue.event === 'medical.stopperOpen'));
  assert.ok(NORMAL_MEDI_AUDIO.events.some((cue) => cue.event === 'medical.syringeUncap'));
  assert.ok(SUPER_MEDI_AUDIO.events.some((cue) => cue.event === 'medical.syringePierceStopper'));
  assert.ok(SUPER_MEDI_AUDIO.events.some((cue) => cue.event === 'medical.syringeWithdraw'));
});

test('reload timeline cues remain within the weapon reload duration', () => {
  for (const weapon of WEAPON_CATALOG.filter((entry) => entry.magazineSize > 0)) {
    const timeline = getWeaponReloadTimeline(weapon);
    for (const cue of timeline.events) {
      assert.ok(cue.atSec >= 0);
      assert.ok(cue.atSec <= weapon.reloadSec);
      assert.ok(getAudioRegistryEntry(cue.event));
    }
  }
});
