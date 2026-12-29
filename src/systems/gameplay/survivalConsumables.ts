export type SurvivalStatusEffects={poisoned:boolean;infected:boolean;bleeding:boolean};
export type ConsumableVitals={health:number;maxHealth:number;ep:number;maxEP:number;status:SurvivalStatusEffects};
export type ConsumableInventory={syringe:number;antidote:number;medkit:number;bandage:number};
export type ConsumableResult={used:boolean;item:keyof ConsumableInventory|null;healthRestored:number;epRestored:number;cleansed:(keyof SurvivalStatusEffects)[];reason:string};
const fail=(reason:string):ConsumableResult=>({used:false,item:null,healthRestored:0,epRestored:0,cleansed:[],reason});
export function useSurvivalConsumable(v:ConsumableVitals,i:ConsumableInventory,item:keyof ConsumableInventory):ConsumableResult {
  if(![v.health,v.maxHealth,v.ep,v.maxEP].every(Number.isFinite)||v.maxHealth<=0||v.maxEP<=0) return fail('Invalid vitals.');
  if(!Number.isInteger(i[item])||i[item]<0) return fail('Invalid item count.');
  if(v.health<=0) return fail('Downed players cannot use items.');
  const beforeHP=v.health,beforeEP=v.ep;const cleansed:(keyof SurvivalStatusEffects)[]=[];
  if(item==='syringe') {if(i.syringe===0||v.health>=v.maxHealth)return fail('No syringe or health already full.');v.health=Math.min(v.maxHealth,v.health+25);}
  if(item==='antidote') {if(i.antidote===0||(!v.status.poisoned&&!v.status.infected))return fail('No antidote or no toxin effect to remove.');if(v.status.poisoned){v.status.poisoned=false;cleansed.push('poisoned');}if(v.status.infected){v.status.infected=false;cleansed.push('infected');}}
  if(item==='medkit') {if(i.medkit===0||v.health>=v.maxHealth)return fail('No medical kit or health already full.');v.health=Math.min(v.maxHealth,v.health+60);}
  if(item==='bandage') {if(i.bandage===0||(!v.status.bleeding&&v.health>=v.maxHealth))return fail('No bandage or no wound to treat.');if(v.status.bleeding){v.status.bleeding=false;cleansed.push('bleeding');}v.health=Math.min(v.maxHealth,v.health+10);}
  i[item]-=1;
  return {used:true,item,healthRestored:v.health-beforeHP,epRestored:v.ep-beforeEP,cleansed,reason:item==='antidote'?'Toxin status cleared.':`${item} used successfully.`};
}
