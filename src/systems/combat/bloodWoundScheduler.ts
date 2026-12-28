import type { CombatBodyPart, CombatHitEvent, CombatVector3 } from '../../core/combatContracts.ts';
import { getBloodVfxProfile, type BloodVfxProfile } from './bloodVfxProfiles.ts';
export type BloodWoundStartInput={hit:CombatHitEvent;targetPosition:CombatVector3;startedAtSeconds:number};
export type BloodHitVisualPlan={eventId:string;targetId:string;bodyPart:CombatBodyPart;hitPoint:CombatVector3;incomingDirection:CombatVector3;profile:BloodVfxProfile;initialBurstCount:number};
export type BloodDripEmission={woundId:string;targetId:string;bodyPart:CombatBodyPart;position:CombatVector3;velocity:CombatVector3;scale:number;lifetimeSeconds:number;sequence:number};
type ActiveWound={id:string;targetId:string;bodyPart:CombatBodyPart;offset:CombatVector3;anchor:CombatVector3;profile:BloodVfxProfile;remaining:number;accumulator:number;seed:number;sequence:number;startedAt:number};
const MAX_ACTIVE_WOUNDS=48,MAX_WOUNDS_PER_TARGET=4,MAX_DRIPS_PER_FRAME=10,MAX_DEDUPE_IDS=512,EPSILON=1e-7;
function validVector(v:CombatVector3):boolean{return [v.x,v.y,v.z].every(Number.isFinite);}
function normalize(v:CombatVector3):CombatVector3{const len=Math.hypot(v.x,v.y,v.z);return len>EPSILON?{x:v.x/len,y:v.y/len,z:v.z/len}:{x:0,y:0,z:-1};}
function hash(value:string):number{let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function random01(seed:number):number{let x=seed>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;}
function clone(v:CombatVector3):CombatVector3{return{x:v.x,y:v.y,z:v.z};}
/** Deterministic visual scheduler only; damage/health remain owned by gameplay authority. */
export class BloodWoundScheduler{
 private wounds=new Map<string,ActiveWound>();private seen=new Set<string>();private seenOrder:string[]=[];
 startHit(input:BloodWoundStartInput):BloodHitVisualPlan|null{
  const {hit,targetPosition,startedAtSeconds}=input;
  if(!hit.eventId.trim()||!hit.targetId.trim())throw new Error('Blood VFX requires event and target IDs');
  if(!validVector(hit.hitPoint)||!validVector(hit.incomingDirection)||!validVector(targetPosition))throw new Error('Blood VFX received a non-finite position or direction');
  if(!Number.isFinite(hit.damageApplied)||hit.damageApplied<=0)return null;
  if(!Number.isFinite(startedAtSeconds)||startedAtSeconds<0)throw new Error('Invalid blood VFX start time');
  if(this.seen.has(hit.eventId))return null;
  this.seen.add(hit.eventId);this.seenOrder.push(hit.eventId);if(this.seenOrder.length>MAX_DEDUPE_IDS)this.seen.delete(this.seenOrder.shift()!);
  const profile=getBloodVfxProfile(hit.bodyPart,hit.damageApplied,hit.lethal);
  const sameTarget=[...this.wounds.values()].filter(w=>w.targetId===hit.targetId).sort((a,b)=>a.startedAt-b.startedAt);
  while(sameTarget.length>=MAX_WOUNDS_PER_TARGET){const oldest=sameTarget.shift();if(oldest)this.wounds.delete(oldest.id);}
  while(this.wounds.size>=MAX_ACTIVE_WOUNDS){const oldest=[...this.wounds.values()].sort((a,b)=>a.startedAt-b.startedAt)[0];if(!oldest)break;this.wounds.delete(oldest.id);}
  const id=hit.eventId,offset={x:hit.hitPoint.x-targetPosition.x,y:hit.hitPoint.y-targetPosition.y,z:hit.hitPoint.z-targetPosition.z};
  this.wounds.set(id,{id,targetId:hit.targetId,bodyPart:hit.bodyPart,offset,anchor:clone(hit.hitPoint),profile,remaining:profile.bleedDurationSeconds,accumulator:0,seed:hash(id),sequence:0,startedAt:startedAtSeconds});
  return Object.freeze({eventId:id,targetId:hit.targetId,bodyPart:hit.bodyPart,hitPoint:clone(hit.hitPoint),incomingDirection:normalize(hit.incomingDirection),profile,initialBurstCount:profile.burstParticles});
 }
 update(dtSeconds:number,targetPositions:ReadonlyMap<string,CombatVector3>):BloodDripEmission[]{
  if(!Number.isFinite(dtSeconds)||dtSeconds<=0)return[];const emissionDt=Math.min(dtSeconds,0.1),output:BloodDripEmission[]=[];
  for(const [id,wound] of this.wounds){
   const target=targetPositions.get(wound.targetId);if(target&&validVector(target))wound.anchor={x:target.x+wound.offset.x,y:target.y+wound.offset.y,z:target.z+wound.offset.z};
   wound.remaining=Math.max(0,wound.remaining-dtSeconds);wound.accumulator+=emissionDt*wound.profile.dripRatePerSecond;
   while(wound.accumulator>=1&&output.length<MAX_DRIPS_PER_FRAME){
    wound.accumulator-=1;wound.sequence++;const seed=(wound.seed^Math.imul(wound.sequence,0x9e3779b1))>>>0;
    const jitterX=(random01(seed)-0.5)*0.22,jitterZ=(random01(seed+0x51ed270b)-0.5)*0.22;
    output.push({woundId:id,targetId:wound.targetId,bodyPart:wound.bodyPart,position:clone(wound.anchor),velocity:{x:jitterX,y:-0.75-random01(seed+17)*0.55,z:jitterZ},scale:wound.profile.dropletScale*(0.82+random01(seed+29)*0.32),lifetimeSeconds:0.75,sequence:wound.sequence});
   }
   if(wound.remaining<=0)this.wounds.delete(id);if(output.length>=MAX_DRIPS_PER_FRAME)break;
  }
  return output;
 }
 removeTarget(targetId:string):void{for(const[id,w]of this.wounds)if(w.targetId===targetId)this.wounds.delete(id);}
 clear():void{this.wounds.clear();this.seen.clear();this.seenOrder=[];}
 get activeWoundCount():number{return this.wounds.size;}
 getActiveWoundsForTarget(targetId:string):number{let n=0;for(const w of this.wounds.values())if(w.targetId===targetId)n++;return n;}
}
