export type ArmorZone='head'|'torso'|'other';
export type ArmorPiece={level:1|2|3;durability:number;maxDurability:number;protection:number};
export type ArmorLoadout={helmet:ArmorPiece|null;vest:ArmorPiece|null;shieldDurability:number;shieldMaxDurability:number;shieldRaised:boolean};
export type DamageResolution={incoming:number;absorbed:number;healthDamage:number;armorDurabilityLost:number;armorBroken:boolean};
export function createArmorLoadout():ArmorLoadout{return{helmet:null,vest:null,shieldDurability:50,shieldMaxDurability:50,shieldRaised:false};}
export function createArmorPiece(level:1|2|3,kind:'helmet'|'vest'):ArmorPiece {
  const durability=(kind==='helmet'?70:100)+level*(kind==='helmet'?30:50);
  const protection=Math.min(0.55,level*(kind==='helmet'?0.14:0.12));
  return {level,durability,maxDurability:durability,protection};
}
export function resolveArmorDamage(loadout:ArmorLoadout,zone:ArmorZone,damage:number):DamageResolution {
  const incoming=Number.isFinite(damage)?Math.max(0,damage):0;
  const piece=zone==='head'?loadout.helmet:zone==='torso'?loadout.vest:null;
  if(!piece||piece.durability<=0||incoming<=0) return {incoming,absorbed:0,healthDamage:incoming,armorDurabilityLost:0,armorBroken:false};
  const absorbed=Math.min(incoming*piece.protection,piece.durability);
  piece.durability=Math.max(0,piece.durability-absorbed);
  return {incoming,absorbed,healthDamage:Math.max(0,incoming-absorbed),armorDurabilityLost:absorbed,armorBroken:piece.durability===0};
}
export function setShieldRaised(loadout:ArmorLoadout,raised:boolean,activeWeaponClass?:'pistol'|'twoHanded'):boolean {
  if(raised && (loadout.shieldDurability<=0 || (activeWeaponClass && activeWeaponClass!=='pistol'))) return false;
  loadout.shieldRaised=raised; return true;
}
export function shieldCoversIncomingDirection(loadout:ArmorLoadout,shieldForwardX:number,shieldForwardZ:number,incomingX:number,incomingZ:number,halfArcDegrees=55):boolean {
  if(!loadout.shieldRaised||loadout.shieldDurability<=0) return false;
  const fl=Math.hypot(shieldForwardX,shieldForwardZ),il=Math.hypot(incomingX,incomingZ);
  if(fl===0||il===0)return false;
  const dot=(shieldForwardX*incomingX+shieldForwardZ*incomingZ)/(fl*il);
  return dot>=Math.cos((halfArcDegrees*Math.PI)/180);
}
export function applyShieldImpact(loadout:ArmorLoadout,damage:number):{blocked:number;broken:boolean} {
  if(!loadout.shieldRaised||loadout.shieldDurability<=0||!Number.isFinite(damage)||damage<=0)return{blocked:0,broken:false};
  const blocked=Math.min(damage,loadout.shieldDurability);loadout.shieldDurability=Math.max(0,loadout.shieldDurability-blocked);
  return{blocked,broken:loadout.shieldDurability===0};
}
