import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VehicleInteractionSystem } from '../src/systems/gameplay/vehicleInteraction.ts';

const vehicles = [
  { id: 'bus-hanif', kind: 'bus' as const, operator: 'HANIF' as const, cx: 0, cz: 0, baseY: 0, yaw: 0, color: 0xc2543e },
  { id: 'jeep-1', kind: 'jeep' as const, cx: 30, cz: 0, baseY: 0, yaw: 0, color: 0x5c6852 },
];

test('vehicle door opens, player enters, searches cabin once, then exits', () => {
  const system = new VehicleInteractionSystem(vehicles);
  assert.match(system.interact(2, 0).message, /door.*opened/i);
  assert.match(system.interact(2, 0).message, /Entered vehicle cabin/i);
  const loot = system.interact(2, 0);
  assert.equal(loot.loot?.length, 2);
  assert.match(loot.message, /Supplies collected/i);
  assert.equal(system.interact(2, 0).message, 'You exited the vehicle.');
  const state = system.visualStates().find((item) => item.id === 'bus-hanif');
  assert.equal(state?.doorOpen, true);
  assert.equal(state?.entered, false);
});

test('vehicle glass damage is directional and breaks windshield before side windows', () => {
  const system = new VehicleInteractionSystem(vehicles);
  assert.equal(system.damageNearestWindow(0, -2, 0, 1).handled, true);
  const state = system.visualStates().find((item) => item.id === 'bus-hanif');
  assert.equal(state?.windshieldBroken, true);
  assert.equal(state?.sideWindowsBroken, 0);
  assert.equal(system.damageNearestWindow(0, -2, 0, 1).handled, true);
  assert.equal(system.visualStates().find((item) => item.id === 'bus-hanif')?.sideWindowsBroken, 1);
});

test('vehicle loot is not duplicated after a cabin is searched', () => {
  const system = new VehicleInteractionSystem(vehicles);
  system.interact(2, 0);
  system.interact(2, 0);
  const loot = system.interact(2, 0).loot;
  assert.equal(loot?.length, 2);
  system.interact(2, 0); // exit
  system.interact(2, 0); // re-enter
  const repeated = system.interact(2, 0);
  assert.equal(repeated.loot, undefined);
});

test('vehicle occupancy supplies an interior anchor and a safe outside exit anchor', () => {
  const system = new VehicleInteractionSystem(vehicles);
  system.interact(2, 0); // open door
  system.interact(2, 0); // enter
  assert.equal(system.isInsideVehicle(), true);
  const inside = system.consumePlayerAnchor();
  assert.deepEqual(inside, { x: 0, y: 0.72, z: -0.15 });
  system.interact(2, 0); // search
  system.interact(2, 0); // exit
  assert.equal(system.isInsideVehicle(), false);
  const outside = system.consumePlayerAnchor();
  assert.deepEqual(outside, { x: 3.1, y: 0, z: 0.8 });
  assert.equal(system.consumePlayerAnchor(), null);
});
