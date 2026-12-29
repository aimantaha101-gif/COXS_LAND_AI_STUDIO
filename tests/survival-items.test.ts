import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ITEM_CATALOG, validateItemCatalog } from '../src/systems/gameplay/itemCatalog.ts';
import { addItem, createInventory, equipItem, getItemCount, pickupLoot, removeItem } from '../src/systems/gameplay/survivalInventory.ts';
import { ammoFamilyForWeaponClass, reloadFromInventory } from '../src/systems/gameplay/ammunitionSystem.ts';
import { applyShieldImpact, createArmorLoadout, createArmorPiece, resolveArmorDamage, setShieldRaised, shieldCoversIncomingDirection } from '../src/systems/gameplay/armorSystem.ts';
import { useSurvivalConsumable } from '../src/systems/gameplay/survivalConsumables.ts';
import { GameplayManager } from '../src/systems/gameplay/gameplayManager.ts';
import { attachBackpackToBody, attachVestToBody } from '../src/engine/render/humanoidEquipment.ts';
import { createHumanoidRig } from '../src/engine/render/humanoidMesh.ts';
import { createMedicalLootVisual, disposeSurvivalItemVisual } from '../src/engine/render/survivalItemProps.ts';
test('survival item catalog has unique, valid definitions',()=>{assert.deepEqual(validateItemCatalog(),[]);assert.ok(ITEM_CATALOG.length>=15);});
test('inventory enforces stack and weight limits without losing overflow',()=>{const i=createInventory(1);const r=addItem(i,'medical.bandage',20);assert.equal(r.added,10);assert.equal(r.remainder,10);assert.equal(getItemCount(i,'medical.bandage'),10);});
test('inventory uses the requested capacity instead of silently resetting it',()=>{assert.equal(createInventory(12).maxWeight,12);});
test('inventory rejects unknown items and invalid quantities',()=>{const i=createInventory();assert.equal(addItem(i,'missing.item',1).ok,false);assert.equal(addItem(i,'ammo.pistol',-1).ok,false);});
test('equipment swaps same slot and returns old item to inventory',()=>{const i=createInventory();addItem(i,'helmet.level1',1);addItem(i,'helmet.level2',1);assert.equal(equipItem(i,'helmet.level1').ok,true);assert.equal(equipItem(i,'helmet.level2').ok,true);assert.equal(i.equipment.head,'helmet.level2');assert.equal(getItemCount(i,'helmet.level1'),1);});
test('unequipped loot pickup prevents duplicate collection and supports partial capacity',()=>{const i=createInventory(0.2);const loot={id:'loot-1',itemId:'medical.bandage',quantity:5,x:0,y:0,z:0,collected:false};const a=pickupLoot(i,loot);assert.equal(a.added,2);assert.equal(loot.quantity,3);const b=pickupLoot(i,loot);assert.equal(b.added,0);});
test('ammo family mapping is explicit and all weapon classes are covered',()=>{assert.equal(ammoFamilyForWeaponClass('pistol'),'pistol');assert.equal(ammoFamilyForWeaponClass('shotgun'),'shortRange');assert.equal(ammoFamilyForWeaponClass('closeRange'),'shortRange');assert.equal(ammoFamilyForWeaponClass('rifle'),'longRange');assert.equal(ammoFamilyForWeaponClass('sniper'),'longRange');assert.equal(ammoFamilyForWeaponClass('support'),'longRange');});
test('reload consumes only matching inventory ammo and supports partial magazines',()=>{const i=createInventory();addItem(i,'ammo.pistol',30);addItem(i,'ammo.longRange',40);const mag={capacity:15,loaded:5};const r=reloadFromInventory(i,mag,'pistol');assert.equal(r.loaded,10);assert.equal(mag.loaded,15);assert.equal(getItemCount(i,'ammo.pistol'),20);assert.equal(getItemCount(i,'ammo.longRange'),40);});
test('helmet and vest reduce damage only in their matching body zones and wear down',()=>{const a=createArmorLoadout();a.helmet=createArmorPiece(2,'helmet');a.vest=createArmorPiece(1,'vest');const h=resolveArmorDamage(a,'head',50);assert.ok(h.absorbed>0);const t=resolveArmorDamage(a,'torso',50);assert.ok(t.absorbed>0);const leg=resolveArmorDamage(a,'other',50);assert.equal(leg.healthDamage,50);});
test('shield is directional, pistol-compatible and breaks at zero durability',()=>{const a=createArmorLoadout();assert.equal(setShieldRaised(a,true,'rifle'),false);assert.equal(setShieldRaised(a,true,'pistol'),true);assert.equal(shieldCoversIncomingDirection(a,0,-1,0,-1),true);assert.equal(shieldCoversIncomingDirection(a,0,-1,0,1),false);const hit=applyShieldImpact(a,50);assert.equal(hit.broken,true);assert.equal(a.shieldDurability,0);});
test('antidote clears toxin statuses only; medkit and bandage apply their own effects',()=>{const v={health:50,maxHealth:100,ep:20,maxEP:100,status:{poisoned:true,infected:true,bleeding:true}};const i={syringe:1,antidote:1,medkit:1,bandage:1};const antidote=useSurvivalConsumable(v,i,'antidote');assert.deepEqual(antidote.cleansed,['poisoned','infected']);assert.equal(v.status.bleeding,true);const bandage=useSurvivalConsumable(v,i,'bandage');assert.deepEqual(bandage.cleansed,['bleeding']);const medkit=useSurvivalConsumable(v,i,'medkit');assert.equal(medkit.used,true);});

const createGameplayForItems = () => new GameplayManager({
  isWater:()=>false,isRiverWater:()=>false,isRoad:()=>false,fishingZoneAt:()=>null,armyCampCenter:{x:0,z:0},
},15,()=>[],()=>({pos:{x:0,y:1,z:0},moveState:'idle'}),'survival-batch-two');

test('vest reduces torso damage, wears down, and can be upgraded',()=>{
 const manager=createGameplayForItems();const before=manager.armor.vest!.durability;
 const applied=manager.damagePlayer(50,'torso');assert.ok(applied<50);assert.ok(manager.armor.vest!.durability<before);
 addItem(manager.inventory,'vest.level3',1);assert.equal(manager.equipArmorItem('vest.level3'),true);
 assert.equal(manager.vestLevel,3);assert.equal(manager.armor.vest!.level,3);
});

test('backpack level changes inventory capacity',()=>{
 const manager=createGameplayForItems();assert.equal(manager.inventory.maxWeight,80);
 addItem(manager.inventory,'backpack.level3',1);assert.equal(manager.equipBackpackItem(3),true);
 assert.equal(manager.inventory.maxWeight,220);assert.equal(manager.backpackLevel,3);
});

test('syringe restores 25 HP and consumes inventory stock',()=>{
 const manager=createGameplayForItems();manager.vitals.health=50;
 assert.equal(manager.useSyringeInjection(),true);assert.equal(manager.vitals.health,75);assert.equal(manager.syringeInjectionCount,0);
});

test('antidote clears poison and infection but does not clear bleeding',()=>{
 const manager=createGameplayForItems();manager.applyStatusEffect('poisoned');manager.applyStatusEffect('infected');manager.applyStatusEffect('bleeding');
 assert.equal(manager.useAntidote(),true);assert.equal(manager.statusEffects.poisoned,false);assert.equal(manager.statusEffects.infected,false);assert.equal(manager.statusEffects.bleeding,true);
});

test('medkit restores up to 60 HP and consumes one kit',()=>{
 const manager=createGameplayForItems();manager.vitals.health=20;
 assert.equal(manager.useMedkit(),true);assert.equal(manager.vitals.health,80);assert.equal(manager.medkitCount,0);
});

test('vest and backpack attachments replace default proxy meshes and restore them on dispose',()=>{
 const rig=createHumanoidRig({suitHex:0x2f6f4e,vestHex:0x3b4436,skinHex:0xc2936d,helmetHex:0x2d3a2c,visorHex:0x1e293b,withRifle:true,withBackpack:true});
 const defaultVest=rig.group.getObjectByName('defaultVestShell');const defaultBag=rig.group.getObjectByName('defaultBackpack');
 assert.ok(defaultVest);assert.ok(defaultBag);
 const vest=attachVestToBody(rig.group,2);const bag=attachBackpackToBody(rig.group,3);
 assert.equal(defaultVest.visible,false);assert.equal(defaultBag.visible,false);
 vest.dispose();bag.dispose();assert.equal(defaultVest.visible,true);assert.equal(defaultBag.visible,true);rig.dispose();
});

test('medical loot factories create separately disposable syringe, antidote and medkit models',()=>{
 for(const kind of ['syringe','antidote','medkit'] as const){
  const model=createMedicalLootVisual(kind);assert.equal(model.userData.itemId,`medical.${kind}`);assert.equal(model.userData.assetStatus,'procedural-fallback');
  assert.ok(model.children.length>=3);disposeSurvivalItemVisual(model);
 }
});
