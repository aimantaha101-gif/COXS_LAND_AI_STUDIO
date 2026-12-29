import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WEAPON_CATALOG, createWeaponState, findWeapon } from '../src/systems/gameplay/weaponCatalog.ts';
import { createInventory, addItem, getItemCount } from '../src/systems/gameplay/survivalInventory.ts';
import { reloadWeaponFromInventory } from '../src/systems/gameplay/ammunitionSystem.ts';
import { createWorldWeaponDrop, dropWeaponFromLoadout, pickupWorldWeapon } from '../src/systems/gameplay/weaponLootSystem.ts';
import { createWeaponVisual } from '../src/engine/render/weaponVisuals.ts';
import { attachHelmetToHead, attachWeaponToHand } from '../src/engine/render/humanoidEquipment.ts';
import { createHumanoidRig } from '../src/engine/render/humanoidMesh.ts';
import { GameplayManager } from '../src/systems/gameplay/gameplayManager.ts';

test('all catalog firearm definitions can produce a procedural 3D visual', () => {
  for (const def of WEAPON_CATALOG.filter((item) => item.magazineSize > 0)) {
    const visual = createWeaponVisual(def);
    assert.equal(visual.userData.weaponId, def.id);
    assert.equal(visual.userData.assetStatus, 'procedural-fallback');
    assert.ok(visual.children.length >= 5);
    visual.userData.updatePose(1 / 60, 'fire');
  }
});

test('weapon drop preserves magazine and reserve and can be picked up only once', () => {
  const pistol = findWeapon('wpn-p1')!;
  const loadout = [createWeaponState(pistol), createWeaponState(findWeapon('wpn-r1')!)];
  loadout[0].magazine = 3;
  loadout[0].reserve = 11;
  const dropped = dropWeaponFromLoadout(loadout, 0, { x: 2, y: 0, z: 4 }, () => 'drop-1');
  assert.equal(dropped.ok, true);
  assert.equal(loadout.length, 1);
  assert.equal(dropped.drop?.state.magazine, 3);
  assert.equal(dropped.drop?.state.reserve, 11);
  assert.equal(pickupWorldWeapon(loadout, dropped.drop!).ok, true);
  assert.equal(pickupWorldWeapon(loadout, dropped.drop!).ok, false);
});

test('weapon pickup respects the configured loadout slot limit', () => {
  const loadout = [createWeaponState(findWeapon('wpn-p1')!), createWeaponState(findWeapon('wpn-r1')!)];
  const drop = createWorldWeaponDrop('drop-2', 'wpn-s1', { x: 0, y: 0, z: 0 })!;
  assert.equal(pickupWorldWeapon(loadout, drop, 2).ok, false);
});

test('inventory ammunition reloads the matching magazine and leaves other ammo untouched', () => {
  const inventory = createInventory();
  addItem(inventory, 'ammo.pistol', 25);
  addItem(inventory, 'ammo.longRange', 40);
  const def = findWeapon('wpn-p2')!;
  const state = createWeaponState(def);
  state.magazine = 5;
  const result = reloadWeaponFromInventory(inventory, def, state);
  assert.equal(result.loaded, 10);
  assert.equal(state.magazine, 15);
  assert.equal(getItemCount(inventory, 'ammo.pistol'), 15);
  assert.equal(getItemCount(inventory, 'ammo.longRange'), 40);
});

test('unknown weapon IDs cannot create world drops', () => {
  assert.equal(createWorldWeaponDrop('drop-x', 'not-a-weapon', { x: 0, y: 0, z: 0 }), null);
});

test('helmet attachment replaces the default proxy and restores it on detach', () => {
  const rig = createHumanoidRig({
    suitHex: 0x2f6f4e, vestHex: 0x3b4436, skinHex: 0xc2936d,
    helmetHex: 0x2d3a2c, visorHex: 0x1e293b, withRifle: true, withBackpack: true,
  });
  const shell = rig.headPivot.getObjectByName('defaultHelmetShell');
  assert.ok(shell);
  const attachment = attachHelmetToHead(rig.headPivot, 2);
  assert.equal(shell.visible, false);
  assert.equal(attachment.root.parent, rig.headPivot);
  attachment.dispose();
  assert.equal(shell.visible, true);
  rig.dispose();
});

test('weapon attachment mounts to the humanoid wrist and supports muzzle flash state', () => {
  const rig = createHumanoidRig({
    suitHex: 0x2f6f4e, vestHex: 0x3b4436, skinHex: 0xc2936d,
    helmetHex: 0x2d3a2c, visorHex: 0x1e293b, withRifle: true, withBackpack: true,
  });
  const wrist = rig.rightArm.userData.wrist as import('three').Object3D;
  const attachment = attachWeaponToHand(wrist, 'wpn-r1');
  assert.ok(attachment);
  assert.equal(attachment.root.parent, wrist);
  attachment.root.userData.setMuzzleFlash(true);
  attachment.root.userData.updatePose(1 / 60, 'fire');
  attachment.dispose();
  rig.dispose();
});

test('GameplayManager seeds ammo inventory, consumes it on timed reload and supports weapon drop/pickup', () => {
  const manager = new GameplayManager({
    isWater: () => false,
    isRiverWater: () => false,
    isRoad: () => false,
    fishingZoneAt: () => null,
    armyCampCenter: { x: 0, z: 0 },
  }, 12, () => [], () => null, 'weapon-inventory-test');
  const active = manager.getActiveWeapon();
  assert.ok(active);
  const def = findWeapon(active.state.defId)!;
  const family = def.weaponClass === 'pistol' ? 'ammo.pistol' : 'ammo.longRange';
  const before = getItemCount(manager.inventory, family);
  active.state.magazine = 0;
  assert.equal(manager.reloadActiveWeapon(), true);
  manager.update(def.reloadSec + 0.05);
  assert.equal(active.state.magazine, def.magazineSize);
  assert.equal(getItemCount(manager.inventory, family), before - def.magazineSize);
  const dropped = manager.dropActiveWeapon({ x: 1, y: 0, z: 2 });
  assert.ok(dropped);
  assert.equal(manager.loadout.length, 1);
  assert.equal(manager.pickupWeaponDrop(dropped), true);
  assert.equal(manager.loadout.length, 2);
  assert.equal(manager.pickupWeaponDrop(dropped), false);
});
