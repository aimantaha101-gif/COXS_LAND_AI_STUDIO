import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveHitReactionProfile, sampleHitReactionEnvelope } from '../src/systems/combat/hitReactionProfiles.ts';
import { createCombatHitEvent } from '../src/systems/combat/combatEventFactory.ts';

function hit(bodyPart: any, weaponClass: any = 'rifle', rangeBand: any = 'medium', damageApplied = 35) {
  return createCombatHitEvent({
    eventId: 'hit-' + bodyPart, sequence: 1, matchId: 'match-1', occurredAtMs: 1000,
    authority: 'server', attackerId: 'enemy-1', targetId: 'player-1',
    attackKind: 'bullet', weaponId: 'test-weapon', weaponClass, projectileId: 'bullet-1',
    bodyPart, hitPoint: { x: 0, y: 1, z: 0 }, incomingDirection: { x: 0, y: 0, z: -1 },
    targetForward: { x: 0, y: 0, z: -1 }, sourceDistanceMeters: 20, rangeBand,
    damageApplied, healthBefore: 100, healthAfter: 100 - damageApplied, lethal: false,
    targetMotionState: 'run',
  });
}

test('body zones map to distinct readable hit reactions', () => {
  assert.equal(resolveHitReactionProfile(hit('head'))?.kind, 'head-snap');
  assert.equal(resolveHitReactionProfile(hit('chest'))?.kind, 'chest-recoil');
  assert.equal(resolveHitReactionProfile(hit('abdomen'))?.kind, 'abdomen-fold');
  assert.equal(resolveHitReactionProfile(hit('leftHand'))?.kind, 'arm-flinch');
  assert.equal(resolveHitReactionProfile(hit('rightCalf'))?.kind, 'leg-buckle');
  assert.equal(resolveHitReactionProfile(hit('pelvis'))?.kind, 'pelvis-stagger');
  assert.equal(resolveHitReactionProfile(hit('unknown'))?.kind, 'generic-flinch');
});

test('sniper long-range reaction is stronger than close-range SMG reaction', () => {
  const sniper = resolveHitReactionProfile(hit('chest', 'sniper', 'long'))!;
  const smg = resolveHitReactionProfile(hit('chest', 'closeRange', 'pointBlank'))!;
  assert.ok(sniper.intensity > smg.intensity);
  assert.ok(sniper.durationSeconds > smg.durationSeconds);
  assert.equal(sniper.shouldInterruptSprint, true);
});

test('zero-damage or rejected hit never creates a reaction', () => {
  assert.equal(resolveHitReactionProfile(hit('chest', 'rifle', 'medium', 0)), null);
});

test('reaction envelope eases in, peaks and recovers to zero', () => {
  const p = resolveHitReactionProfile(hit('chest'))!;
  assert.equal(sampleHitReactionEnvelope(p, -1), 0);
  assert.ok(sampleHitReactionEnvelope(p, p.durationSeconds * 0.3) > 0);
  assert.equal(sampleHitReactionEnvelope(p, p.durationSeconds), 0);
  assert.equal(sampleHitReactionEnvelope(p, p.durationSeconds + 1), 0);
});
