import { getItemDefinition, type EquipmentSlot } from './itemCatalog.ts';
export type ItemStack = { itemId: string; quantity: number };
export type EquipmentState = Partial<Record<Exclude<EquipmentSlot,'none'>, string>>;
export type InventoryState = { stacks: ItemStack[]; equipment: EquipmentState; maxWeight: number; baseMaxWeight: number };
export type InventoryResult = { ok: boolean; added: number; remainder: number; reason: string };
export function createInventory(maxWeight = 80): InventoryState {
  return { stacks: [], equipment: {}, maxWeight, baseMaxWeight: maxWeight };
}
export function inventoryWeight(inventory: InventoryState): number {
  return inventory.stacks.reduce((sum, stack) => sum + (getItemDefinition(stack.itemId)?.weight ?? 0) * stack.quantity, 0);
}
export function getItemCount(inventory: InventoryState, itemId: string): number {
  return inventory.stacks.filter((s) => s.itemId === itemId).reduce((sum,s) => sum+s.quantity,0);
}
export function addItem(inventory: InventoryState, itemId: string, quantity: number): InventoryResult {
  const def = getItemDefinition(itemId);
  if (!def) return { ok:false, added:0, remainder:quantity, reason:'Unknown item.' };
  if (!Number.isInteger(quantity) || quantity <= 0) return { ok:false, added:0, remainder:quantity, reason:'Quantity must be a positive integer.' };
  const freeWeight = Math.max(0, inventory.maxWeight - inventoryWeight(inventory));
  const byWeight = def.weight === 0 ? quantity : Math.floor((freeWeight + 1e-9) / def.weight);
  const roomInStacks = Math.max(0, def.stackLimit - getItemCount(inventory,itemId));
  const accepted = Math.min(quantity, byWeight, roomInStacks);
  let remaining = accepted;
  for (const stack of inventory.stacks) {
    if (stack.itemId !== itemId || stack.quantity >= def.stackLimit) continue;
    const add = Math.min(def.stackLimit-stack.quantity,remaining); stack.quantity += add; remaining -= add;
    if (!remaining) break;
  }
  while (remaining > 0) {
    const add = Math.min(def.stackLimit,remaining);
    inventory.stacks.push({itemId,quantity:add}); remaining -= add;
  }
  const remainder = quantity-accepted;
  return {ok:accepted>0,added:accepted,remainder,reason:remainder?'Inventory weight or stack limit reached.':'Added.'};
}
export function removeItem(inventory: InventoryState, itemId: string, quantity: number): boolean {
  if (!Number.isInteger(quantity) || quantity <= 0 || getItemCount(inventory,itemId)<quantity) return false;
  let remaining=quantity;
  for (let i=inventory.stacks.length-1;i>=0 && remaining>0;i--) {
    const stack=inventory.stacks[i]; if(stack.itemId!==itemId) continue;
    const take=Math.min(stack.quantity,remaining); stack.quantity-=take; remaining-=take;
    if(stack.quantity===0) inventory.stacks.splice(i,1);
  }
  return remaining===0;
}
export function equipItem(inventory: InventoryState, itemId: string): {ok:boolean; replacedItemId?:string; reason:string} {
  const def=getItemDefinition(itemId);
  if(!def || def.equipmentSlot==='none') return {ok:false,reason:'Item cannot be equipped.'};
  if(getItemCount(inventory,itemId)<1) return {ok:false,reason:'Item is not in inventory.'};
  const slot=def.equipmentSlot;
  if(slot==='head'||slot==='torso'||slot==='back'||slot==='shirt'||slot==='pants'||slot==='shoes'||slot==='hands') {
    const previous=inventory.equipment[slot];
    const removed=removeItem(inventory,itemId,1); if(!removed) return {ok:false,reason:'Unable to consume equipment item.'};
    if(previous) {
      const returned=addItem(inventory,previous,1);
      if(!returned.ok) { addItem(inventory,itemId,1); return {ok:false,reason:'Not enough inventory capacity to swap equipment.'}; }
    }
    inventory.equipment[slot]=itemId;
    if (slot==='back') inventory.maxWeight=def.capacity ?? inventory.baseMaxWeight;
    return {ok:true,replacedItemId:previous,reason:'Equipped.'};
  }
  return {ok:false,reason:'Unsupported equipment slot.'};
}
export function unequipItem(inventory: InventoryState, slot: Exclude<EquipmentSlot,'none'>): boolean {
  const itemId=inventory.equipment[slot]; if(!itemId) return false;
  const added=addItem(inventory,itemId,1); if(!added.ok) return false;
  delete inventory.equipment[slot];
  if (slot==='back') inventory.maxWeight=inventory.baseMaxWeight;
  return true;
}
export type WorldLootItem = { id:string; itemId:string; quantity:number; x:number; y:number; z:number; collected:boolean };
export function pickupLoot(inventory:InventoryState,loot:WorldLootItem):InventoryResult {
  if(loot.collected) return {ok:false,added:0,remainder:loot.quantity,reason:'Loot already collected.'};
  const result=addItem(inventory,loot.itemId,loot.quantity);
  if(result.added>0) { loot.quantity=result.remainder; if(loot.quantity===0) loot.collected=true; }
  return result;
}
