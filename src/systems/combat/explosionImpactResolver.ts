import type { CombatVector3, ExplosionBodyPresentation, ExplosionReaction, ExplosionSeverity, ExplosionTargetImpact, ExplosionTargetInput } from '../../core/combatContracts.ts';
const EPSILON=1e-7;
function normalize(v:CombatVector3,label:string):CombatVector3 {
 if(![v.x,v.y,v.z].every(Number.isFinite)) throw new Error('Invalid '+label+' vector');
 const len=Math.hypot(v.x,v.y,v.z); if(len<EPSILON) throw new Error('Cannot normalize zero-length '+label+' vector');
 return {x:v.x/len,y:v.y/len,z:v.z/len};
}
function validatePoint(v:CombatVector3,label:string):void { if(![v.x,v.y,v.z].every(Number.isFinite)) throw new Error('Invalid '+label+' vector'); }
function severity(d:number,r:number):ExplosionSeverity { const ratio=d/r; if(d<=0.75)return 'direct'; if(ratio<=0.22)return 'critical'; if(ratio<=0.55)return 'strong'; return 'outer'; }
function reaction(s:ExplosionSeverity):ExplosionReaction { switch(s){case 'direct':return 'direct-collapse';case 'critical':return 'violent-knockback';case 'strong':return 'knockdown';default:return 'stagger';} }
function presentation(s:ExplosionSeverity):ExplosionBodyPresentation { if(s==='direct')return 'charred'; if(s==='critical')return 'soot-marked'; if(s==='strong')return 'dust-covered'; return 'normal'; }
/** Blast in front pushes backward; a side blast pushes the target away from the source.
 * Direct overlap uses reverse target-forward because a zero-distance radial vector is undefined.
 * impulseScale is abstract; physics must convert it to a mass-aware, clamped response.
 */
export function resolveExplosionTargetImpact(input:ExplosionTargetInput):ExplosionTargetImpact {
 if(!input.eventId.trim()||!input.explosionEventId.trim()||!input.targetId.trim())throw new Error('Explosion impact requires non-empty IDs');
 validatePoint(input.blastPosition,'blast position'); validatePoint(input.targetPosition,'target position');
 if(!Number.isFinite(input.blastRadiusMeters)||input.blastRadiusMeters<=0)throw new Error('Blast radius must be positive and finite');
 if(!Number.isFinite(input.intensity)||input.intensity<0||input.intensity>1)throw new Error('Blast intensity must be between 0 and 1');
 if(typeof input.lethal!=='boolean')throw new Error('Lethal must be authoritative boolean');
 const forward=normalize(input.targetForward,'target forward');
 const dx=input.targetPosition.x-input.blastPosition.x,dy=input.targetPosition.y-input.blastPosition.y,dz=input.targetPosition.z-input.blastPosition.z;
 const distance=Math.hypot(dx,dy,dz); if(distance>input.blastRadiusMeters)throw new Error('Target is outside the configured explosion radius');
 const direction=distance>EPSILON?{x:dx/distance,y:dy/distance,z:dz/distance}:{x:forward.x===0?0:-forward.x,y:forward.y===0?0:-forward.y,z:forward.z===0?0:-forward.z};
 const tier=severity(distance,input.blastRadiusMeters),falloff=Math.max(0,1-distance/input.blastRadiusMeters);
 const multiplier=tier==='direct'?2.2:tier==='critical'?1.65:tier==='strong'?1.15:0.65;
 return Object.freeze({schemaVersion:1 as const,eventId:input.eventId,explosionEventId:input.explosionEventId,targetId:input.targetId,
 distanceMeters:Number(distance.toFixed(4)),severity:tier,reaction:reaction(tier),knockbackDirection:Object.freeze(direction),
 impulseScale:Number((falloff*input.intensity*multiplier).toFixed(4)),bodyPresentation:presentation(tier),
 forceProne:tier!=='outer',lethal:input.lethal});
}
