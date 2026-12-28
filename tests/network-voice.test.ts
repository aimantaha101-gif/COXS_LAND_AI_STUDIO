import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NetworkDiagnostics } from '../src/systems/network/networkDiagnostics.ts';
import { canHearVoice, createVoicePrivacyState, markUserReported, micStatus, setEnemyVoiceConsent, setUserBlocked, setUserMuted, upsertVoiceUser } from '../src/systems/voice/voicePrivacy.ts';
import { worldToMap } from '../src/systems/world/mapCoordinates.ts';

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
  state = upsertVoiceUser(state, { id: 'local', teamId: 'blue', micEnabled: true, allowEnemyVoice: false });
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
