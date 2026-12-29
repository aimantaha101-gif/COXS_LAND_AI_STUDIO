import assert from 'node:assert/strict';
import test from 'node:test';

import { AutoRunController, AUTO_RUN_CANCEL_THRESHOLD } from '../src/ui/autoRunController.ts';
import { DAY_FRACTION, MatchClock, MATCH_DURATION, formatMatchTime } from '../src/systems/match/matchClock.ts';
import { evaluateTeamVictory, MIN_MATCH_END_SECONDS, type TeamStandingInput } from '../src/systems/match/teamVictory.ts';
import { WEAPON_CATALOG, computeFalloffDamage, createWeaponState, findWeapon } from '../src/systems/gameplay/weaponCatalog.ts';
import { SurvivalToolsSystem, MAX_HOLE_DEPTH, MAX_TERRAIN_HOLES } from '../src/systems/gameplay/survivalTools.ts';
import { ArmyCampRaidSystem } from '../src/systems/gameplay/armyCampRaid.ts';
import { PLAYER_CONFIG, resolveBoxCollisions } from '../src/systems/player/playerSystem.ts';
import { BANGLADESH_GROUND_VEGETATION } from '../src/systems/world/bangladeshGroundVegetation.ts';
import {
  ARMY_CAMP_POI,
  BRIDGE_DEF,
  IslandWorld,
  OFFSHORE_ISLET,
  RIVER_LEVEL,
  riverCenterX,
} from '../src/systems/world/islandWorld.ts';

test('AutoRunController: joystick movement cancels persistent auto-run until RUN is tapped again', () => {
  const ctrl = new AutoRunController();
  const idle = ctrl.resolve({ x: 0, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(idle.autoRunActive, false);
  assert.equal(idle.run, false);
  assert.equal(idle.z, 0);

  // Tap RUN once -> persistent forward run with zero manual input.
  assert.equal(ctrl.toggle(), true);
  const autoForward = ctrl.resolve({ x: 0, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(autoForward.autoRunActive, true);
  assert.equal(autoForward.run, true);
  assert.equal(autoForward.z, -1);

  // Any joystick direction is a deliberate manual takeover and cancels running.
  const steered = ctrl.resolve({ x: 0.7, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(steered.autoRunActive, false);
  assert.equal(steered.run, false);
  assert.equal(steered.x, 0.7);
  assert.equal(steered.z, 0);
  assert.equal(ctrl.isActive(), false);

  // Pulling backward is manual walking/reversing, never a hidden auto-run state.
  const reverse = ctrl.resolve({ x: 0, z: 0.95 }, { x: 0, z: 0 }, false);
  assert.equal(reverse.run, false);
  assert.equal(reverse.autoRunActive, false);
  assert.ok(reverse.z > 0);

  // Releasing joystick does not restart run; player must tap RUN again.
  const released = ctrl.resolve({ x: 0, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(released.run, false);
  assert.equal(released.z, 0);
  assert.equal(released.autoRunActive, false);

  assert.equal(ctrl.toggle(), true);
  const restarted = ctrl.resolve({ x: 0, z: 0 }, { x: 0, z: 0 }, false);
  assert.equal(restarted.run, true);
  assert.equal(restarted.z, -1);

  assert.equal(ctrl.toggle(), false);
  ctrl.toggle();
  ctrl.reset();
  assert.equal(ctrl.isActive(), false);
});
test('MatchClock: clamps 10-20 min, keeps 72% day / 28% night, starts at sunrise with weather states', () => {
  assert.equal(new MatchClock(5).durationSeconds, MATCH_DURATION.minMinutes * 60);
  assert.equal(new MatchClock(35).durationSeconds, MATCH_DURATION.maxMinutes * 60);

  // 20-minute match: 14.4 min day / 5.6 min night (within 14-15m day / 5-6m night requirement)
  const clock20 = new MatchClock(20);
  const dayMinutes = (clock20.durationSeconds * DAY_FRACTION) / 60;
  const nightMinutes = (clock20.durationSeconds * (1 - DAY_FRACTION)) / 60;
  assert.ok(dayMinutes >= 14 && dayMinutes <= 15, `expected 14-15m day, got ${dayMinutes}`);
  assert.ok(nightMinutes >= 5 && nightMinutes <= 6, `expected 5-6m night, got ${nightMinutes}`);

  // Start bright at sunrise instead of dark night
  const start = clock20.getLighting();
  assert.equal(start.phase, 'sunrise');
  assert.ok(start.sunDirection.y > 0);
  assert.equal(start.sunVisible, true);

  // Bright midday
  clock20.advance(clock20.durationSeconds * 0.25);
  const morning = clock20.getLighting();
  assert.equal(morning.phase, 'day');
  assert.equal(morning.dayRatio, 1);

  // Cloudy & Rain windows exist deterministically inside daytime
  clock20.reset();
  clock20.advance(clock20.durationSeconds * 0.35);
  assert.equal(clock20.getLighting().weather, 'cloudy');
  clock20.reset();
  clock20.advance(clock20.durationSeconds * 0.445);
  assert.equal(clock20.getLighting().weather, 'rain');
  assert.ok(clock20.getLighting().rainIntensity > 0.5);

  // Warm sunset approaching 72%
  clock20.reset();
  clock20.advance(clock20.durationSeconds * 0.67);
  assert.equal(clock20.getLighting().phase, 'sunset');

  // Night occupies final 28% (72%..100%)
  clock20.reset();
  clock20.advance(clock20.durationSeconds * 0.86);
  const night = clock20.getLighting();
  assert.equal(night.phase, 'night');
  assert.ok(night.sunDirection.y < 0);

  clock20.advance(clock20.durationSeconds * 0.14);
  assert.equal(clock20.isTimeUp(), true);
  assert.equal(formatMatchTime(clock20.remainingSeconds()), '00:00');
});

test('TeamVictory: enforces minute-10 floor, duo winners, draw handling, and tiebreakers', () => {
  const twoAlive: TeamStandingInput[] = [
    {
      teamId: 'team-1',
      teamName: 'Coral Squad',
      livingMembers: [
        { id: 'p1', displayName: 'Player' },
        { id: 'p2', displayName: 'Ally' },
      ],
      objectiveProgress: 1,
      foodReserve: 40,
      waterReserve: 40,
    },
    {
      teamId: 'team-2',
      teamName: 'Reef Guard',
      livingMembers: [],
      objectiveProgress: 0,
      foodReserve: 10,
      waterReserve: 10,
    },
  ];

  // Cannot end before 600s even with 1 surviving team
  const early = evaluateTeamVictory(twoAlive, 420, 900);
  assert.equal(early.ended, false);

  // Ends after 600s and names full living duo
  const won = evaluateTeamVictory(twoAlive, MIN_MATCH_END_SECONDS, 900);
  assert.equal(won.ended, true);
  assert.equal(won.isDraw, false);
  assert.equal(won.winnerTeamId, 'team-1');
  assert.equal(won.winningMembers.length, 2);

  // Draw when all teams eliminated after 600s
  const allDead = twoAlive.map((t) => ({ ...t, livingMembers: [] }));
  const draw = evaluateTeamVictory(allDead, 650, 900);
  assert.equal(draw.ended, true);
  assert.equal(draw.isDraw, true);

  // Tiebreakers at time limit: living -> objectives -> food+water
  const tiedAtEnd: TeamStandingInput[] = [
    {
      teamId: 'team-a',
      teamName: 'Alpha',
      livingMembers: [{ id: 'a1', displayName: 'A1' }],
      objectiveProgress: 1,
      foodReserve: 50,
      waterReserve: 50,
    },
    {
      teamId: 'team-b',
      teamName: 'Bravo',
      livingMembers: [{ id: 'b1', displayName: 'B1' }],
      objectiveProgress: 3,
      foodReserve: 20,
      waterReserve: 20,
    },
  ];
  const byObjective = evaluateTeamVictory(tiedAtEnd, 900, 900);
  assert.equal(byObjective.ended, true);
  assert.equal(byObjective.winnerTeamId, 'team-b');
  assert.equal(byObjective.reason, 'Won on objective progress');

  const sameObjectives = tiedAtEnd.map((t) => ({ ...t, objectiveProgress: 2 }));
  const byReserves = evaluateTeamVictory(sameObjectives, 900, 900);
  assert.equal(byReserves.winnerTeamId, 'team-a');
  assert.equal(byReserves.reason, 'Won on combined food and water reserves');
});

test('Expanded IslandWorld: bridge, river, offshore islet, Army Camp plateau, and fishing zones', () => {
  const world = new IslandWorld();
  const bridgeCenterX = riverCenterX(BRIDGE_DEF.centerZ);

  // Bridge is walkable and dry above river water
  assert.equal(world.isOnBridge(bridgeCenterX, BRIDGE_DEF.centerZ), true);
  assert.equal(world.isWater(bridgeCenterX, BRIDGE_DEF.centerZ), false);
  assert.ok(world.heightAt(bridgeCenterX, BRIDGE_DEF.centerZ) >= BRIDGE_DEF.deckY);
  assert.ok(BRIDGE_DEF.deckY > RIVER_LEVEL);

  // River just north of the bridge is freshwater below river surface
  const riverZ = BRIDGE_DEF.centerZ - 16;
  const rx = riverCenterX(riverZ);
  assert.equal(world.isRiverWater(rx, riverZ), true);
  assert.equal(world.isWater(rx, riverZ), true);
  assert.ok(world.terrainHeightAt(rx, riverZ) < RIVER_LEVEL);

  // Offshore islet rises above sea level
  assert.ok(world.terrainHeightAt(OFFSHORE_ISLET.x, OFFSHORE_ISLET.z) > 1.5);
  assert.equal(world.fishingZoneAt(OFFSHORE_ISLET.x + OFFSHORE_ISLET.radius + 12, OFFSHORE_ISLET.z), 'islet');

  // Army Camp plateau is flat at the requested elevation
  assert.ok(Math.abs(world.terrainHeightAt(ARMY_CAMP_POI.x, ARMY_CAMP_POI.z) - ARMY_CAMP_POI.elevation) < 0.1);
  assert.equal(world.surfaceAt(ARMY_CAMP_POI.x, ARMY_CAMP_POI.z), 'campPad');

  // Outer deep sea fishing zone exists
  assert.equal(world.fishingZoneAt(650, 0), 'deepSea');
});

test('Weapon catalog: 35 firearms plus 4 legacy utility entries across 6 classes with accurate range falloff', () => {
  assert.equal(WEAPON_CATALOG.length, 39);
  const byClass = new Map<string, number>();
  for (const w of WEAPON_CATALOG) {
    byClass.set(w.weaponClass, (byClass.get(w.weaponClass) ?? 0) + 1);
    const state = createWeaponState(w);
    assert.equal(state.magazine, w.magazineSize);
  }
  assert.equal(byClass.get('pistol'), 6);
  assert.equal(byClass.get('rifle'), 9);
  assert.equal(byClass.get('sniper'), 6);
  assert.equal(byClass.get('shotgun'), 5);
  assert.equal(byClass.get('closeRange'), 9);
  assert.equal(byClass.get('support'), 4);

  const rifle = findWeapon('wpn-r1')!;
  assert.equal(computeFalloffDamage(rifle, rifle.rangeMeters * 0.25), rifle.damage);
  assert.ok(computeFalloffDamage(rifle, rifle.rangeMeters) < rifle.damage);
  assert.equal(computeFalloffDamage(rifle, rifle.rangeMeters + 5), 0);
});

test('SurvivalToolsSystem: harvesting, bounded digging/filling, campfire, fishing, burial, and hyena AI', () => {
  const tools = new SurvivalToolsSystem();

  const chopped = tools.chopTree(1);
  assert.ok(chopped && chopped.wood >= 4);
  assert.equal(tools.chopTree(1), null); // cannot double-harvest same tree

  const cut = tools.cutGrass(3);
  assert.deepEqual(cut, { fiber: 2 });

  // Digging guards
  assert.equal(tools.digHole(0, 0, { isWater: true, isRoad: false, isProtected: false }).ok, false);
  assert.equal(tools.digHole(0, 0, { isWater: false, isRoad: true, isProtected: false }).ok, false);
  assert.equal(tools.digHole(0, 0, { isWater: false, isRoad: false, isProtected: true }).ok, false);

  // Depth cap and filling
  for (let i = 0; i < 5; i++) {
    tools.digHole(10, 10, { isWater: false, isRoad: false, isProtected: false });
  }
  assert.equal(tools.holes.length, 1);
  assert.equal(tools.holes[0].depth, MAX_HOLE_DEPTH);
  assert.ok(tools.depthOffsetAt(10, 10) < 0);
  assert.equal(tools.fillHole(10, 10), true);
  assert.equal(tools.depthOffsetAt(10, 10), 0);
  assert.ok(MAX_TERRAIN_HOLES >= 40);

  // Campfire + fishing
  assert.equal(tools.lightCampfire('cf-1', 2, 2, 0), false);
  assert.equal(tools.lightCampfire('cf-1', 2, 2, 2), true);
  const catchResult = tools.catchFish('deepSea', true);
  assert.ok(catchResult.foodValue > 0);

  // Non-graphic burial stops hyena scavenging, and hyena flees living player
  tools.recordEliminatedRemains('rem-1', 40, 40);
  tools.hyenas.push({ id: 'h-1', x: 40, z: 40, state: 'hidden', targetRemainsId: null });

  tools.update(0.5, true, { x: 0, z: 0 });
  assert.equal(tools.hyenas[0].state, 'scavenging');

  assert.equal(tools.buryRemains('rem-1', 1.0), false);
  assert.equal(tools.buryRemains('rem-1', 2.0), true);
  tools.update(0.5, true, { x: 0, z: 0 });
  assert.equal(tools.hyenas[0].state, 'prowling');

  // Living player nearby triggers flee
  tools.update(0.5, true, { x: 42, z: 42 });
  assert.equal(tools.hyenas[0].state, 'fleeing');
});

test('ArmyCampRaidSystem: alert progression, ONE finite reinforcement wave, armory lock, extraction, tank bay', () => {
  const center = { x: ARMY_CAMP_POI.x, z: ARMY_CAMP_POI.z };
  const raid = new ArmyCampRaidSystem(center);
  const initialGuards = raid.guards.length;

  // Locked armory cannot be looted before unlock
  assert.equal(raid.lootCrate('crate-armory-1'), null);
  assert.equal(raid.unlockArmory(false), false);
  assert.equal(raid.unlockArmory(true), true);
  assert.ok(raid.lootCrate('crate-armory-1'));

  // Extraction requires at least one looted crate and proximity to extraction point
  assert.equal(raid.completeExtraction(center.x, center.z), false);
  assert.equal(raid.completeExtraction(raid.extractionPoint.x, raid.extractionPoint.z), true);

  // Alert state machine & strictly ONE finite reinforcement wave
  raid.update(0.5, center.x + 28, center.z);
  assert.equal(raid.alertState, 'suspicious');
  raid.update(0.5, center.x + 10, center.z);
  assert.equal(raid.alertState, 'alerted');
  raid.update(16, center.x + 10, center.z);
  assert.equal(raid.reinforcementSpawned, true);
  assert.equal(raid.alertState, 'reinforcementCall');
  assert.equal(raid.guards.length, initialGuards + 3);

  // Subsequent ticks must not spawn more reinforcements
  raid.triggerAlarm();
  raid.update(30, center.x + 10, center.z);
  assert.equal(raid.guards.length, initialGuards + 3);

  // Tank bay starts locked with limited fuel
  assert.equal(raid.tankBay.unlocked, false);
  assert.ok(raid.tankBay.fuel > 0 && raid.tankBay.fuel < raid.tankBay.maxFuel);
  assert.equal(raid.unlockTankBay(true), true);
});

test('Bangladesh vegetation catalog, Army Camp flat foundation, 5.6m wall/gate collisions, and enterable doorways', () => {
  assert.equal(BANGLADESH_GROUND_VEGETATION.length, 54);
  const world = new IslandWorld();
  assert.ok(world.props.vegetation.length > 200);
  assert.ok(world.props.casuarinas.length > 10);
  assert.ok(world.props.banyans.length > 0);
  assert.ok(world.props.bamboo.length > 0);
  assert.ok(world.props.keya.length > 0);

  // Every corner of the Army Camp compound sits on the flat foundation plateau (zero floating!).
  for (const [ox, oz] of [[-36, -34], [36, -34], [-36, 34], [36, 34]]) {
    const h = world.terrainHeightAt(ARMY_CAMP_POI.x + ox, ARMY_CAMP_POI.z + oz);
    assert.ok(Math.abs(h - ARMY_CAMP_POI.elevation) < 0.05, `corner (${ox},${oz}) height ${h} != ${ARMY_CAMP_POI.elevation}`);
  }

  // Army Camp perimeter wall height > 5m and closed gate blocks passage.
  const gate = world.structures.armyGate;
  const wallAttempt = { x: ARMY_CAMP_POI.x - 18, y: ARMY_CAMP_POI.elevation, z: gate.cz };
  resolveBoxCollisions(wallAttempt, PLAYER_CONFIG.radius, PLAYER_CONFIG.height, world.getActiveCollisionBoxes());
  assert.ok(Math.abs(wallAttempt.z - gate.cz) >= 0.7, 'perimeter wall must push player out');

  // Even jumping cannot clear the tall perimeter wall!
  const jumpWall = { x: ARMY_CAMP_POI.x - 18, y: ARMY_CAMP_POI.elevation + 2.5, z: gate.cz };
  resolveBoxCollisions(jumpWall, PLAYER_CONFIG.radius, PLAYER_CONFIG.height, world.getActiveCollisionBoxes());
  assert.ok(Math.abs(jumpWall.z - gate.cz) >= 0.7, 'jumping must not clear Army Camp perimeter wall');

  // Main gate starts open by default (guarded by 3 armed soldiers); closing blocks entry.
  assert.equal(world.isGateOpen(gate.id), true, 'main gate must start open by default');
  const defaultOpenAttempt = { x: gate.cx, y: gate.baseY, z: gate.cz };
  resolveBoxCollisions(defaultOpenAttempt, PLAYER_CONFIG.radius, PLAYER_CONFIG.height, world.getActiveCollisionBoxes());
  assert.equal(defaultOpenAttempt.z, gate.cz, 'default open gate must allow player entry');

  world.setGateOpen(gate.id, false);
  const closedGateAttempt = { x: gate.cx, y: gate.baseY, z: gate.cz };
  resolveBoxCollisions(closedGateAttempt, PLAYER_CONFIG.radius, PLAYER_CONFIG.height, world.getActiveCollisionBoxes());
  assert.ok(Math.abs(closedGateAttempt.z - gate.cz) >= 0.4, 'closed gate must block entry');

  world.setGateOpen(gate.id, true);
  const openGateAttempt = { x: gate.cx, y: gate.baseY, z: gate.cz };
  resolveBoxCollisions(openGateAttempt, PLAYER_CONFIG.radius, PLAYER_CONFIG.height, world.getActiveCollisionBoxes());
  assert.equal(openGateAttempt.z, gate.cz, 'unlocked gate must allow player entry');

  // Enterable Barracks: south doorway is open while east/west/north walls block clipping.
  const barracks = world.structures.buildings.find((b) => b.id === 'ac-barracks')!;
  const doorwayPos = { x: barracks.cx, y: barracks.baseY, z: barracks.cz + barracks.depth * 0.5 };
  resolveBoxCollisions(doorwayPos, PLAYER_CONFIG.radius, PLAYER_CONFIG.height, world.getActiveCollisionBoxes());
  assert.equal(doorwayPos.z, barracks.cz + barracks.depth * 0.5, 'barracks doorway must stay open');

  const sideWallPos = { x: barracks.cx + barracks.width * 0.5, y: barracks.baseY, z: barracks.cz };
  resolveBoxCollisions(sideWallPos, PLAYER_CONFIG.radius, PLAYER_CONFIG.height, world.getActiveCollisionBoxes());
  assert.ok(sideWallPos.x !== barracks.cx + barracks.width * 0.5, 'barracks side wall must block clipping');
});
