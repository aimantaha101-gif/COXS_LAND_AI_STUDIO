import assert from 'node:assert/strict';
import test from 'node:test';
import { getBulletImpactProfile, getStandardExplosionVfxProfile, getStandardImpactVfxProfile } from '../src/systems/combat/impactVfxProfiles.ts';
import { resolveExplosionTargetImpact } from '../src/systems/combat/explosionImpactResolver.ts';
const base={eventId:'impact-1',explosionEventId:'explosion-1',targetId:'player-1',blastPosition:{x:0,y:0,z:0},targetPosition:{x:0,y:0,z:-4},targetForward:{x:0,y:0,z:-1},blastRadiusMeters:10,intensity:1,lethal:false};
test('bullet profiles distinguish materials',()=>{
 assert.equal(getBulletImpactProfile('flesh').effect,'soft-hit');assert.equal(getBulletImpactProfile('metal').effect,'spark');
 assert.equal(getBulletImpactProfile('wood').effect,'splinter');assert.equal(getBulletImpactProfile('stone').effect,'stone-dust');
 assert.equal(getBulletImpactProfile('sand').effect,'sand-puff');assert.equal(getBulletImpactProfile('water').effect,'water-splash');
 assert.equal(getBulletImpactProfile('glass').effect,'glass-shatter');assert.equal(getBulletImpactProfile('unknown').particleBudget,4);
});
test('particle profiles stay within authored budgets',()=>{
 const a=getStandardImpactVfxProfile(),b=getStandardExplosionVfxProfile();
 assert.ok(a.layers.reduce((s,l)=>s+l.count,0)<=a.maxConcurrentParticles);
 assert.ok(b.layers.reduce((s,l)=>s+l.count,0)<=b.maxConcurrentParticles);assert.equal(b.smokeDurationSeconds,3.8);
});
test('front blast pushes player backward',()=>{
 const r=resolveExplosionTargetImpact(base);assert.equal(r.knockbackDirection.z,-1);assert.equal(r.severity,'strong');assert.equal(r.reaction,'knockdown');
});
test('side blast pushes player away from source',()=>{
 const l=resolveExplosionTargetImpact({...base,blastPosition:{x:-3,y:0,z:0},targetPosition:{x:0,y:0,z:0}});
 const r=resolveExplosionTargetImpact({...base,blastPosition:{x:3,y:0,z:0},targetPosition:{x:0,y:0,z:0}});
 assert.ok(l.knockbackDirection.x>0);assert.ok(r.knockbackDirection.x<0);
});
test('direct overlap collapses player and requests charred appearance',()=>{
 const r=resolveExplosionTargetImpact({...base,blastPosition:{x:0,y:0,z:-4},targetPosition:{x:0,y:0,z:-4},lethal:true});
 assert.equal(r.severity,'direct');assert.equal(r.reaction,'direct-collapse');assert.equal(r.forceProne,true);
 assert.equal(r.bodyPresentation,'charred');assert.equal(r.lethal,true);assert.deepEqual(r.knockbackDirection,{x:0,y:0,z:1});
});
test('invalid radius, strength, range and direction are rejected',()=>{
 assert.throws(()=>resolveExplosionTargetImpact({...base,blastRadiusMeters:0}),/radius/);
 assert.throws(()=>resolveExplosionTargetImpact({...base,intensity:1.1}),/intensity/);
 assert.throws(()=>resolveExplosionTargetImpact({...base,targetPosition:{x:100,y:0,z:0}}),/outside/);
 assert.throws(()=>resolveExplosionTargetImpact({...base,targetForward:{x:0,y:0,z:0}}),/zero-length/);
});
