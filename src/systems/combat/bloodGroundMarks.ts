import type { CombatVector3 } from '../../core/combatContracts.ts';
export type BloodMarkSurface='sand'|'soil'|'stone'|'concrete'|'wood'|'metal'|'glass'|'water'|'vegetation'|'unknown';
export type BloodMarkPolicy={allowed:boolean;lifetimeSeconds:number;maxOpacity:number;minScale:number;maxScale:number};
export type BloodGroundMarkInput={id:string;targetId:string;position:CombatVector3;surface:BloodMarkSurface;scale:number;createdAtSeconds:number};
export type BloodGroundMark=BloodGroundMarkInput&{policy:BloodMarkPolicy};
export type VisibleBloodGroundMark=BloodGroundMark&{opacity:number};
const POLICIES:Record<BloodMarkSurface,BloodMarkPolicy>={
 sand:{allowed:true,lifetimeSeconds:18,maxOpacity:0.42,minScale:0.035,maxScale:0.16},soil:{allowed:true,lifetimeSeconds:28,maxOpacity:0.48,minScale:0.04,maxScale:0.18},
 stone:{allowed:true,lifetimeSeconds:34,maxOpacity:0.38,minScale:0.03,maxScale:0.14},concrete:{allowed:true,lifetimeSeconds:32,maxOpacity:0.4,minScale:0.03,maxScale:0.15},
 wood:{allowed:true,lifetimeSeconds:14,maxOpacity:0.32,minScale:0.025,maxScale:0.12},metal:{allowed:false,lifetimeSeconds:0,maxOpacity:0,minScale:0,maxScale:0},
 glass:{allowed:false,lifetimeSeconds:0,maxOpacity:0,minScale:0,maxScale:0},water:{allowed:false,lifetimeSeconds:0,maxOpacity:0,minScale:0,maxScale:0},
 vegetation:{allowed:false,lifetimeSeconds:0,maxOpacity:0,minScale:0,maxScale:0},unknown:{allowed:false,lifetimeSeconds:0,maxOpacity:0,minScale:0,maxScale:0}};
const MAX_MARKS=96;
function validPosition(p:CombatVector3):boolean{return[p.x,p.y,p.z].every(Number.isFinite);}
export function getBloodMarkPolicy(surface:BloodMarkSurface):BloodMarkPolicy{return POLICIES[surface]??POLICIES.unknown;}
/** Bounded, non-gameplay ledger for renderer-owned ground decal instances. */
export class BloodGroundMarkLedger{
 private marks:BloodGroundMark[]=[];
 add(input:BloodGroundMarkInput):BloodGroundMark|null{
  if(!input.id.trim()||!input.targetId.trim())throw new Error('Blood mark requires non-empty IDs');
  if(!validPosition(input.position)||!Number.isFinite(input.scale)||!Number.isFinite(input.createdAtSeconds)||input.createdAtSeconds<0)throw new Error('Invalid blood mark transform or time');
  const policy=getBloodMarkPolicy(input.surface);if(!policy.allowed)return null;if(this.marks.some(m=>m.id===input.id))return null;
  const mark:BloodGroundMark={...input,position:{...input.position},scale:Math.max(policy.minScale,Math.min(policy.maxScale,input.scale)),policy};
  this.marks.push(mark);if(this.marks.length>MAX_MARKS)this.marks.shift();return mark;
 }
 visibleAt(nowSeconds:number):VisibleBloodGroundMark[]{
  if(!Number.isFinite(nowSeconds)||nowSeconds<0)return[];
  this.marks=this.marks.filter(m=>nowSeconds-m.createdAtSeconds<m.policy.lifetimeSeconds);
  return this.marks.map(m=>{const age=Math.max(0,nowSeconds-m.createdAtSeconds),fade=Math.max(0,1-age/m.policy.lifetimeSeconds);return{...m,opacity:Number((m.policy.maxOpacity*fade).toFixed(4))};});
 }
 removeTarget(targetId:string):void{this.marks=this.marks.filter(m=>m.targetId!==targetId);}
 clear():void{this.marks=[];}
 get size():number{return this.marks.length;}
}
