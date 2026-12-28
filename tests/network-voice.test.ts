import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NetworkDiagnostics } from '../src/systems/network/networkDiagnostics.ts';
import { canHearVoice, canTransmitVoice, createVoicePrivacyState, markUserReported, micStatus, setEnemyVoiceConsent, setUserBlocked, setUserMuted, upsertVoiceUser } from '../src/systems/voice/voicePrivacy.ts';
import { worldToMap } from '../src/systems/world/mapCoordinates.ts';
import { GameplayManager } from '../src/systems/gameplay/gameplayManager.ts';
import { createDefaultSettings, sanitizeGameSettings } from '../src/systems/settings/gameSettings.ts';
import { InputPredictionQueue, SnapshotBuffer } from '../src/systems/network/replication.ts';

test('network diagnostics calculate RTT, jitter and packet loss', () => {
  const net = new NetworkDiagnostics();
  assert.equal(net.read().state, 'offline');
  net.begin();
  assert.equal(net.read().state, 'connecting');
  net.record({ ok: true, rttMs: 42 }, 100);
  net.record({ ok: true, rttMs: 58 }, 200);
  assert.equal(net.read().state, 'online');
  assert.equal(net.read().rttMs, 50);
  assert.equal(net.read().jitterMs, 16);
  net.record({ ok: false }, 300);
  assert.equal(net.read().packetLossPct, 33.3);
  assert.equal(net.read().state, 'degraded');
  net.reset();
  assert.equal(net.read().state, 'offline');
});

test('voice policy denies unknown and mic-off speakers and allows teammates', () => {
  let state = createVoicePrivacyState('local');
  assert.equal(micStatus(state, 'local'), 'off');
  assert.equal(canTransmitVoice(state, true, true), false);
  state = upsertVoiceUser(state, { id: 'local', teamId: 'blue', micEnabled: true, allowEnemyVoice: false });
  assert.equal(canTransmitVoice(state, false, true), false);
  assert.equal(canTransmitVoice(state, true, false), false);
  assert.equal(canTransmitVoice(state, true, true), true);
  state = upsertVoiceUser(state, { id: 'mate', teamId: 'blue', micEnabled: true, allowEnemyVoice: false });
  state = upsertVoiceUser(state, { id: 'enemy', teamId: 'red', micEnabled: true, allowEnemyVoice: true });
  assert.equal(canHearVoice(state, 'unknown'), false);
  assert.equal(canHearVoice(state, 'mate'), true);
  assert.equal(canHearVoice(state, 'enemy'), false);
  assert.equal(micStatus(state, 'mate'), 'on');
  state = upsertVoiceUser(state, { id: 'mate', teamId: 'blue', micEnabled: false, allowEnemyVoice: false });
  assert.equal(canHearVoice(state, 'mate'), false);
  assert.equal(micStatus(state, 'mate'), 'off');
});

test('enemy voice requires mutual consent and mute/block/report are per-user', () => {
  let state = createVoicePrivacyState('local');
  state = upsertVoiceUser(state, { id: 'local', teamId: 'blue', micEnabled: true, allowEnemyVoice: false });
  state = upsertVoiceUser(state, { id: 'enemyA', teamId: 'red', micEnabled: true, allowEnemyVoice: true });
  state = upsertVoiceUser(state, { id: 'enemyB', teamId: 'red', micEnabled: true, allowEnemyVoice: true });
  assert.equal(canHearVoice(state, 'enemyA'), false);
  state = setEnemyVoiceConsent(state, true);
  assert.equal(canHearVoice(state, 'enemyA'), true);
  state = setUserMuted(state, 'enemyA', true);
  assert.equal(canHearVoice(state, 'enemyA'), false);
  assert.equal(canHearVoice(state, 'enemyB'), true);
  state = setUserBlocked(state, 'enemyB', true);
  assert.equal(canHearVoice(state, 'enemyB'), false);
  state = markUserReported(state, 'enemyB');
  assert.equal(state.reported.has('enemyB'), true);
});

test('world map projection maps viewport centre to map centre', () => {
  const p = worldToMap({ x: 0, z: 0 });
  assert.equal(p.x, 160);
  assert.equal(p.y, 160);
});

test('snapshot buffer rejects stale packets and interpolates remote movement', () => {
  const buffer = new SnapshotBuffer();
  const first = { playerId: 'remote-1', sequence: 1, serverTimeMs: 1000, position: { x: 0, y: 0, z: 0 }, yaw: 3.1, moveState: 'walk' as const };
  const second = { playerId: 'remote-1', sequence: 2, serverTimeMs: 1100, position: { x: 10, y: 2, z: 4 }, yaw: -3.1, moveState: 'run' as const };
  assert.equal(buffer.push(first), true);
  assert.equal(buffer.push({ ...first, sequence: 1 }), false);
  assert.equal(buffer.push(second), true);
  const sample = buffer.sample('remote-1', 1150, 100);
  assert.ok(sample);
  assert.equal(sample.position.x, 5);
  assert.equal(sample.position.y, 1);
  assert.equal(sample.position.z, 2);
  assert.equal(sample.moveState, 'run');
  assert.equal(sample.extrapolated, false);
  assert.equal(buffer.sample('missing', 1200), null);
});

test('input prediction queue normalizes inputs and removes acknowledged frames', () => {
  const queue = new InputPredictionQueue();
  const one = queue.create(2, 2, true, 100);
  const two = queue.create(0, -1, false, 116);
  assert.equal(one.sequence, 1);
  assert.ok(Math.abs(Math.hypot(one.moveX, one.moveZ) - 1) < 1e-9);
  assert.equal(two.sequence, 2);
  queue.acknowledge(1);
  assert.deepEqual(queue.pending().map((frame) => frame.sequence), [2]);
  queue.reset();
  assert.equal(queue.create(0, 0, false, 132).sequence, 1);
});

test('local player health clamps damage and healing safely', () => {
  const gameplay = new GameplayManager(
    { isWater: () => false, isRiverWater: () => false, isRoad: () => false, fishingZoneAt: () => null, armyCampCenter: { x: 0, z: 0 } },
    15,
    () => [],
    () => null,
  );
  assert.equal(gameplay.vitals.health, 100);
  assert.equal(gameplay.damagePlayer(35), 35);
  assert.equal(gameplay.vitals.health, 65);
  assert.equal(gameplay.healPlayer(60), 35);
  assert.equal(gameplay.vitals.health, 100);
  assert.equal(gameplay.damagePlayer(-10), 0);
  assert.equal(gameplay.vitals.health, 100);
});

test('display settings keep FPS enabled by default and sanitize old saved settings', () => {
  const defaults = createDefaultSettings();
  assert.equal(defaults.display.showFps, true);
  const migrated = sanitizeGameSettings({ version: 1, camera: {}, controls: {}, audio: {}, character: {} });
  assert.equal(migrated.display.showFps, true);
  const hidden = sanitizeGameSettings({ ...defaults, display: { showFps: false } });
  assert.equal(hidden.display.showFps, false);
});
