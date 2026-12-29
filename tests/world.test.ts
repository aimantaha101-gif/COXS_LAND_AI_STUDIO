import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Game } from '../src/core/game.ts';
import { STEP } from '../src/core/loop.ts';
import { MemoryStore } from '../src/core/save.ts';
import { PLAYER_CONFIG, PlayerSystem, sampleFootContactHeight } from '../src/systems/player/playerSystem.ts';
import { IslandWorld, OFFSHORE_ISLET, OFFSHORE_ROAD_BRIDGE_DEF, SMALL_OFFSHORE_ISLET, EXPANDED_ISLAND_RADIUS, SEA_LEVEL, TARGET_TREE_POPULATION, mountainForestDensityAt, riverCenterX } from '../src/systems/world/islandWorld.ts';
import { buildDetailedFruitTreeGeometry, buildDetailedCanopyTreeGeometry, buildDetailedShrubGeometry, buildNaturalPalmDeadFronds, buildNaturalPalmTrunk, buildNaturalPalmCrown, buildDetailedBanyanGeometry, buildDetailedBambooGeometry, buildDetailedKeyaGeometry, buildRealisticJhauTree, createGroundSpeciesGeometries } from '../src/engine/render/realisticVegetation.ts';
import { createGroundCoverDetails } from '../src/engine/render/groundCoverDetails.ts';
import { BANGLADESH_BIRD_POPULATION, createWildlifeAndWreck } from '../src/engine/render/wildlifeAndWreck.ts';
import { createWeatherSurfaceSystem } from '../src/engine/render/weatherSurface.ts';
import { createMountainLandmarks, MOUNTAIN_COMPLETION_FEATURES } from '../src/engine/render/mountainLandmarks.ts';

const noopReport = () => {};

test('island generation is deterministic for the same seed', () => {
  const a = new IslandWorld('coxs-land');
  const b = new IslandWorld('coxs-land');
  assert.deepEqual(a.spawnPoint, b.spawnPoint);
  assert.equal(a.heightAt(0, 0), b.heightAt(0, 0));
  assert.equal(a.heightAt(50, -40), b.heightAt(50, -40));
  assert.equal(a.props.palms.length, b.props.palms.length);
  assert.equal(a.obstacles.length, b.obstacles.length);
});

test('island has surrounding ocean, dry beach spawn, hills, and rocky high ground', () => {
  const world = new IslandWorld('coxs-land');
  // Outer ocean is submerged.
  assert.equal(world.isWater(600, 0), true);
  assert.equal(world.isWater(0, -650), true);
  assert.ok(world.heightAt(600, 0) < SEA_LEVEL);

  // Spawn is dry, on gentle terrain, and clear of obstacles.
  assert.equal(world.isWater(world.spawnPoint.x, world.spawnPoint.z), false);
  assert.ok(world.spawnPoint.y >= 0.9 && world.spawnPoint.y <= 2.3);
  for (const obs of world.obstacles) {
    const dist = Math.hypot(world.spawnPoint.x - obs.x, world.spawnPoint.z - obs.z);
    assert.ok(dist > obs.radius + 1.0);
  }

  // Interior rises above beach into hills/high ground.
  let maxH = -Infinity;
  for (let z = -180; z <= 180; z += 15) {
    for (let x = -180; x <= 180; x += 15) {
      const h = world.heightAt(x, z);
      if (h > maxH) maxH = h;
    }
  }
  assert.ok(maxH > 18, `expected highland peak > 18m, got ${maxH}`);
  assert.ok(world.props.palms.length > 20);
  assert.ok(world.props.trees.length > 40);
  assert.ok(world.props.rocks.length > 20);
  assert.ok(world.props.grass.length > 100);
});

test('player spawns safely on island beach and floats at ocean surface when swimming', async () => {
  const world = new IslandWorld('coxs-land');
  const game = new Game(new MemoryStore(), noopReport);
  const playerSystem = new PlayerSystem(game, world, world.obstacles, {
    position: world.spawnPoint,
    yaw: world.spawnYaw,
    worldBound: world.oceanBound,
  });
  game.add(world);
  game.add(playerSystem);
  await game.start();
  const player = playerSystem.ensureLocalPlayer();
  assert.equal(player.position.y, world.spawnPoint.y);

  // Place player into deep ocean inside world bounds and confirm they float near sea level.
  player.position.x = 600;
  player.position.z = 0;
  player.position.y = 0;
  for (let i = 0; i < 60; i++) game.tick(STEP);
  assert.equal(player.moveState, 'swim');
  assert.ok(
    Math.abs(player.position.y - (SEA_LEVEL + PLAYER_CONFIG.swimDepthOffset)) < 0.25,
    `expected swim Y near ${SEA_LEVEL + PLAYER_CONFIG.swimDepthOffset}, got ${player.position.y}`,
  );
});

test('chunk provider emits load and unload notifications as player moves', () => {
  const world = new IslandWorld('coxs-land');
  let pos = { x: 0, y: 0, z: 0 };
  world.setPlayerPositionReader(() => pos);
  let loaded = 0;
  let unloaded = 0;
  world.subscribe({
    onChunkLoaded: () => void loaded++,
    onChunkUnloaded: () => void unloaded++,
  });
  world.update(STEP);
  assert.equal(loaded, 49); // 7x7 grid
  pos = { x: 200, y: 0, z: 0 };
  world.update(STEP);
  assert.ok(unloaded > 0);
});

test('overhaul features: estuary river mouth, beach rocks, Sitakunda peak, Dolphin Mor, and 3 guards', () => {
  const world = new IslandWorld('coxs-land');
  // River estuary extends straight into the southern sea (z = 320).
  assert.equal(world.isRiverWater(riverCenterX(320), 320), true);
  // Coastal & intertidal beach rocks present.
  assert.ok(world.props.beachRocks.length > 20, `expected beachRocks > 20, got ${world.props.beachRocks.length}`);
  // Dolphin Mor roundabout & paved roads defined.
  assert.ok(world.structures.dolphinMor.outerRadius > world.structures.dolphinMor.innerRadius);
  assert.ok(world.structures.pavedRoads.length >= 4);
  // Army Camp main gate open by default with 3 armed guards.
  assert.equal(world.isGateOpen(world.structures.armyGate.id), true);
  assert.equal(world.structures.armyGuards.length, 3);
  // Integrated Sitakunda-inspired massif reaches high elevation directly on terrain.
  let maxPeak = -Infinity;
  for (let z = -230; z <= -175; z += 5) {
    for (let x = 75; x <= 145; x += 5) {
      const h = world.terrainHeightAt(x, z);
      if (h > maxPeak) maxPeak = h;
    }
  }
  assert.ok(maxPeak > 30, `expected Sitakunda peak > 30m, got ${maxPeak}`);
});

test('swimming allows reaching Saint Martin offshore islet unobstructed with buoyant bobbing', async () => {
  const world = new IslandWorld('coxs-land');
  const isletCenterDist = Math.hypot(OFFSHORE_ISLET.x, OFFSHORE_ISLET.z);
  assert.ok(
    world.oceanBound > isletCenterDist + OFFSHORE_ISLET.radius,
    `oceanBound ${world.oceanBound} must enclose offshore islet outer edge (${isletCenterDist + OFFSHORE_ISLET.radius})`,
  );

  const game = new Game(new MemoryStore(), noopReport);
  const playerSystem = new PlayerSystem(game, world, [], {
    position: { x: 20, y: 0, z: 520 },
    worldBound: world.oceanBound,
  });
  game.add(world);
  game.add(playerSystem);
  await game.start();
  const player = playerSystem.ensureLocalPlayer();
  const dx = OFFSHORE_ISLET.x - player.position.x;
  const dz = OFFSHORE_ISLET.z - player.position.z;
  const len = Math.hypot(dx, dz);
  game.commands.send({ type: 'move', player: player.id, x: dx / len, z: dz / len, run: false });
  let sawSwim = false;
  let reachedIsletOnFoot = false;
  for (let i = 0; i < 60 * 60; i++) {
    game.tick(STEP);
    const dist = Math.hypot(player.position.x - OFFSHORE_ISLET.x, player.position.z - OFFSHORE_ISLET.z);
    if (player.moveState === 'swim') sawSwim = true;
    if (sawSwim && dist < OFFSHORE_ISLET.radius && !world.isWater(player.position.x, player.position.z)) {
      reachedIsletOnFoot = true;
      break;
    }
  }
  assert.ok(sawSwim, 'expected player to swim across open ocean channel');
  assert.ok(reachedIsletOnFoot, 'expected player to exit ocean and walk onto Saint Martin offshore islet');
});



test('two offshore islands are generated within the playable ocean boundary', () => {
  const world = new IslandWorld('coxs-land');
  const { x: bigX, z: bigZ, radius: bigR } = OFFSHORE_ISLET;
  const { x: smallX, z: smallZ, radius: smallR } = SMALL_OFFSHORE_ISLET;
  assert.equal(EXPANDED_ISLAND_RADIUS, 500, 'main island radius should be 500 m');
  assert.equal(bigR, 150, 'large offshore island radius should be 150 m');
  assert.equal(smallR, 25, 'small offshore island radius should be 25 m');
  assert.ok(smallR < bigR * 0.3, 'secondary islet should remain distinctly smaller');
  assert.ok(world.oceanBound > Math.hypot(bigX, bigZ) + bigR);
  assert.ok(world.oceanBound > Math.hypot(smallX, smallZ) + smallR);
  assert.equal(world.isWater(bigX, bigZ), false);
  assert.equal(world.isWater(smallX, smallZ), false);

  // Measure actual generated terrain shorelines along the bridge axis, not nominal radii alone.
  let mainlandShoreZ = 0;
  for (let z = 0; z <= 550; z += 1) {
    if (world.terrainHeightAt(0, z) >= SEA_LEVEL) mainlandShoreZ = z;
  }
  let largeIslandShoreZ = OFFSHORE_ISLET.z;
  for (let z = OFFSHORE_ISLET.z; z >= 550; z -= 1) {
    if (world.terrainHeightAt(0, z) >= SEA_LEVEL) largeIslandShoreZ = z;
    else break; // stop at the first water gap; do not count the mainland shore beyond it
  }
  const measuredSeaGap = largeIslandShoreZ - mainlandShoreZ;
  assert.ok(measuredSeaGap >= 70 && measuredSeaGap <= 110, `expected about 90 m of sea between shorelines, got ${measuredSeaGap} m`);

  const bridge = OFFSHORE_ROAD_BRIDGE_DEF;
  assert.equal(bridge.clearSeaGap, 90, 'offshore bridge should span an approximately 90 m sea gap');
  assert.equal(world.isOnOffshoreRoadBridge(bridge.centerX, bridge.centerZ), true);
  assert.equal(world.isWater(bridge.centerX, bridge.centerZ), false);
  assert.equal(world.surfaceAt(bridge.centerX, bridge.centerZ), 'road');
  assert.ok(Math.abs(world.heightAt(bridge.centerX, bridge.centerZ) - bridge.deckY) < 0.01);
  assert.ok(world.structures.collisionBoxes.some((box) => box.id === 'offshore-road-bridge-rail-east'));
  assert.ok(world.structures.collisionBoxes.some((box) => box.id === 'offshore-road-bridge-rail-west'));
});

test('terrain relief is deterministic and exposes distinct elevation bands across inland ground', () => {
  const worldA = new IslandWorld('terrain-relief-audit');
  const worldB = new IslandWorld('terrain-relief-audit');
  const samples = [
    [-150, -80], [-125, -55], [-100, -30], [-75, -5],
    [45, -145], [75, -165], [105, -185], [135, -205],
  ] as const;
  const heightsA = samples.map(([x, z]) => worldA.terrainHeightAt(x, z));
  const heightsB = samples.map(([x, z]) => worldB.terrainHeightAt(x, z));
  assert.deepEqual(heightsA, heightsB, 'procedural relief must remain seed-deterministic');
  assert.ok(Math.max(...heightsA) - Math.min(...heightsA) > 4, 'sampled inland terrain should expose visible elevation variation');
  for (const [x, z] of samples) {
    assert.ok(Number.isFinite(worldA.slopeAt(x, z)), 'terrain slope samples must remain finite');
  }
});

test('mountain forest density fades gradually, preserves a waterfall viewing corridor and keeps camp at the forest edge', () => {
  const deepForest = mountainForestDensityAt(108, -205);
  const outerForest = mountainForestDensityAt(250, -205);
  const waterfallCorridor = mountainForestDensityAt(riverCenterX(-205), -205);
  const connectingValley = mountainForestDensityAt(0, -205);
  const campCenter = mountainForestDensityAt(56, -120);
  const campEdge = mountainForestDensityAt(56, -48);
  assert.ok(deepForest > 0.45, `expected dense mountain interior, got ${deepForest}`);
  assert.ok(connectingValley > 0.25, `the valley between the two mountain masses should support dense jungle, got ${connectingValley}`);
  assert.ok(deepForest > 0.7, `mountain interiors should have a strong forest canopy, got ${deepForest}`);
  assert.ok(outerForest < deepForest, `forest edge should be lighter than the interior, got ${outerForest}`);
  assert.ok(waterfallCorridor < deepForest, `waterfall approach should be more open, got ${waterfallCorridor}`);
  assert.ok(campCenter < campEdge, `army camp should sit at the forest edge, got center ${campCenter} and edge ${campEdge}`);
  assert.ok(campEdge > 0.12, `camp surroundings should still have woodland, got ${campEdge}`);
});

test('foot contact sampling uses the highest nearby ground point to prevent ridge penetration', () => {
  const heights = new Map<string, number>([
    ['0,0', 2.0], ['0.288,0', 2.15], ['-0.288,0', 1.9],
    ['0,0.288', 2.08], ['0,-0.288', 2.02],
  ]);
  const world = {
    heightAt: (x: number, z: number) => heights.get(`${Number(x.toFixed(3))},${Number(z.toFixed(3))}`) ?? 0,
    isWater: () => false,
    nearby: () => [],
    hasLineOfSight: () => true,
  };
  assert.equal(sampleFootContactHeight(world, 0, 0), 2.15);
});


test('detailed vegetation builders create non-empty finite Jhau, fruit-tree, and shrub geometry', () => {
  const jhau = buildRealisticJhauTree();
  const mango = buildDetailedFruitTreeGeometry('mango');
  const jackfruit = buildDetailedFruitTreeGeometry('jackfruit');
  const shrubA = buildDetailedShrubGeometry(0);
  const shrubB = buildDetailedShrubGeometry(1);
  const palm = buildNaturalPalmTrunk(0);
  const deadPalmFronds = buildNaturalPalmDeadFronds(palm.crownTip, 0);

  const geometries = [
    jhau.trunkGeo, jhau.canopyGeo,
    mango.trunkGeo, mango.leafGeo, mango.fruitGeo,
    jackfruit.trunkGeo, jackfruit.leafGeo, jackfruit.fruitGeo,
    shrubA, shrubB, palm.geometry, deadPalmFronds,
  ];
  for (const geometry of geometries) {
    const positions = geometry.attributes.position.array as ArrayLike<number>;
    assert.ok(positions.length > 0, 'vegetation geometry must contain vertices');
    for (let i = 0; i < positions.length; i++) {
      assert.ok(Number.isFinite(positions[i]), 'vegetation vertex coordinates must be finite');
    }
  }
  assert.ok(jhau.canopyGeo.attributes.position.count > 1000, 'Jhau must have detailed needle foliage');
  assert.ok(mango.leafGeo.attributes.position.count > 1000, 'Mango must have individually modelled leaves');
  assert.ok(jackfruit.leafGeo.attributes.position.count > 1000, 'Jackfruit must have individually modelled leaves');
  assert.ok(mango.fruitGeo.attributes.position.count > 0, 'Mango tree must visibly bear fruit');
  assert.ok(jackfruit.fruitGeo.attributes.position.count > 0, 'Jackfruit tree must visibly bear fruit');
  assert.ok(deadPalmFronds.attributes.position.count > 500, 'Aged coconut palms must have detailed attached dry fronds');
  assert.notEqual(shrubA.attributes.position.count, shrubB.attributes.position.count, 'shrub variants must have different foliage geometry');

  geometries.forEach((geometry) => geometry.dispose());
});


test('all tree species use detailed 3D geometry with individually modelled foliage', () => {
  const palm = buildNaturalPalmCrown(buildNaturalPalmTrunk(0).crownTip, 0);
  const banyan = buildDetailedBanyanGeometry();
  const bamboo = buildDetailedBambooGeometry();
  const keya = buildDetailedKeyaGeometry();
  const geometries = [palm, banyan.trunkGeo, banyan.leafGeo, bamboo.culmGeo, bamboo.leafGeo, keya.trunkGeo, keya.leafGeo];
  assert.ok(palm.attributes.position.count > 2500, 'palm crown must use individual feather leaflets, not a few flat frond cards');
  assert.ok(banyan.trunkGeo.attributes.position.count > 1200, 'banyan must include trunk, buttress roots, branches and aerial roots');
  assert.ok(banyan.leafGeo.attributes.position.count > 2500, 'banyan canopy must use individual leaves');
  assert.ok(bamboo.culmGeo.attributes.position.count > 2500, 'bamboo must include many segmented culms and node rings');
  assert.ok(bamboo.leafGeo.attributes.position.count > 2500, 'bamboo must include compound leafy branches');
  assert.ok(keya.trunkGeo.attributes.position.count > 100, 'keya must include woody stem and prop roots');
  assert.ok(keya.leafGeo.attributes.position.count > 1500, 'keya must include curved strap leaves');
  for (const geometry of geometries) {
    const values = geometry.attributes.position.array as ArrayLike<number>;
    for (let i = 0; i < values.length; i++) assert.ok(Number.isFinite(values[i]), 'all generated tree vertices must be finite');
    geometry.dispose();
  }
});

test('monsoon ground response accumulates during rain and dries gradually after rain', () => {
  const weather = createWeatherSurfaceSystem();
  for (let i = 0; i < 240; i++) weather.update(1, 0.8, i * 0.1, 0.1);
  const rainWetness = weather.uniforms.uRainWetness.value;
  const saturatedGround = weather.uniforms.uGroundSaturation.value;
  assert.ok(rainWetness > 0.9, `rain wetness should approach saturation, got ${rainWetness}`);
  assert.ok(saturatedGround > 0.7, `soil should retain significant water, got ${saturatedGround}`);

  for (let i = 0; i < 120; i++) weather.update(0, 0.45, 24 + i * 0.1, 0.1);
  const afterRainWetness = weather.uniforms.uRainWetness.value;
  const afterRainGround = weather.uniforms.uGroundSaturation.value;
  assert.ok(afterRainWetness < rainWetness, 'surface film should begin drying after rain');
  assert.ok(afterRainGround > 0.55, 'soil should remain damp after the shower instead of instantly drying');
  assert.ok(afterRainGround < saturatedGround, 'soil moisture should gradually drain after rain');
});

test('Bangladesh intercity buses have collision bounds matching their long coach body', () => {
  const world = new IslandWorld('coxs-land');
  for (const operator of ['HANIF', 'SAUDIA', 'BIPUL', 'BRTC'] as const) {
    const bus = world.structures.vehicles.find((vehicle) => vehicle.kind === 'bus' && vehicle.operator === operator);
    assert.ok(bus, `missing ${operator} bus`);
    const collider = world.structures.collisionBoxes.find((box) => box.id === bus!.id);
    assert.ok(collider, `missing collision for ${operator}`);
    assert.ok(collider!.maxX - collider!.minX > 10, `${operator} coach length collider must follow the road direction`);
    assert.ok(collider!.maxZ - collider!.minZ < 3.5, `${operator} coach width collider is too wide`);
    assert.ok(Math.abs(bus!.yaw - Math.PI * 0.5) < 0.001, `${operator} coach must align parallel to the main road`);
    assert.ok(Math.abs(bus!.cz - 145) < 0.01, `${operator} coach must stay in the main-road lay-by row`);
    assert.ok(world.structures.pavedRoads.some((road) => road.id.startsWith('road-main-coach-bay-') &&
      road.points.some((point) => Math.abs(point.x - bus!.cx) <= 7 && Math.abs(point.z - bus!.cz) <= 0.1)),
      `${operator} coach must have a matching paved main-road bay`);
    assert.ok(collider!.maxY - collider!.minY >= 4, `${operator} coach height collider is too short`);
  }
});


test('mountain completion pack contains both temples, waterfall, snow, conifers and bear habitat', () => {
  const world = new IslandWorld('coxs-land');
  const owned: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    owned.push(item);
    return item;
  };
  const group = createMountainLandmarks(world, track);
  assert.equal(MOUNTAIN_COMPLETION_FEATURES.length, 15);
  assert.ok(group.getObjectByName('large-mountain-temple'));
  assert.ok(group.getObjectByName('small-mountain-shrine'));
  assert.ok(group.getObjectByName('two-stage-snowmelt-waterfall'));
  assert.ok(group.getObjectByName('high-altitude-snow-ice-and-conifers'));
  assert.ok(group.getObjectByName('highland-bear-habitat-den'));
  assert.ok(group.getObjectByName('waterfall-outlet-to-river'));
  assert.ok(owned.length > 40, 'mountain pack should own and dispose its generated meshes/materials');
  for (const resource of owned) resource.dispose();
});

test('mountain forest population targets are doubled from the previous audit baseline', () => {
  const world = new IslandWorld('coxs-land');
  assert.ok(world.props.broadleaf.length >= 1440, `broadleaf tree population should reach the doubled 1,440 target, got ${world.props.broadleaf.length}`);
  assert.ok(world.props.grass.length >= 21600, `ground vegetation should reach the doubled 21,600 target, got ${world.props.grass.length}`);
});


test('five Bangladesh broadleaf archetypes generate distinct detailed branch and leaf geometry', () => {
  const kinds = ['rainTree', 'koroi', 'arjun'] as const;
  const fruitKinds = ['mango', 'jackfruit'] as const;
  const all = [
    ...kinds.map((kind) => buildDetailedCanopyTreeGeometry(kind)),
    ...fruitKinds.map((kind) => buildDetailedFruitTreeGeometry(kind)),
  ];
  for (const tree of all) {
    assert.ok(tree.trunkGeo.attributes.position.count > 100, 'tree trunk and branches must be modelled');
    assert.ok(tree.leafGeo.attributes.position.count > 900, 'tree canopy must contain individual leaf geometry');
    for (const geometry of Object.values(tree)) {
      const values = geometry.attributes.position.array as ArrayLike<number>;
      for (let i = 0; i < values.length; i++) assert.ok(Number.isFinite(values[i]));
      geometry.dispose();
    }
  }
});

test('grass species use detailed 3D blade silhouettes rather than flat carpet cards', () => {
  const geometries = createGroundSpeciesGeometries();
  assert.ok(geometries.tuft.attributes.position.count > 500, 'tuft must contain many individually shaped blades');
  assert.ok(geometries.clump.attributes.position.count > 500, 'jungle clump must contain layered curved blades');
  assert.ok(geometries.tallGrass.attributes.position.count > 900, 'tall grass must include varied blades and seed-head details');
  for (const geometry of Object.values(geometries)) {
    const positions = geometry.attributes.position.array as ArrayLike<number>;
    for (let i = 0; i < positions.length; i++) assert.ok(Number.isFinite(positions[i]));
    geometry.dispose();
  }
});

test('ground cover adds grounded forest-floor litter, twigs, moss and the small-temple flower meadow', () => {
  const world = new IslandWorld('coxs-land');
  const owned: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => { owned.push(item); return item; };
  const group = createGroundCoverDetails(world, track);
  const names = group.children.map((child) => child.name);
  assert.ok(names.some((name) => name === 'forest-floor-fallen-twigs'));
  assert.ok(names.some((name) => name === 'forest-floor-moss-cushions'));
  assert.ok(names.some((name) => name === 'forest-floor-exposed-fine-roots'));
  assert.ok(names.some((name) => name === 'forest-floor-small-embedded-stones'));
  assert.ok(names.some((name) => name.startsWith('forest-floor-leaf-litter-variant-')));
  assert.ok(names.some((name) => name.startsWith('small-temple-native-flower-meadow-')));
  assert.ok(group.children.length >= 7, 'multiple ground-cover layers should be present');
  for (const resource of owned) resource.dispose();
});

test('world generates exactly 2,500 detailed tree placements, including palms in the total', () => {
  const world = new IslandWorld('coxs-land');
  assert.equal(TARGET_TREE_POPULATION, 2500);
  assert.equal(world.props.trees.length, TARGET_TREE_POPULATION, `expected exactly 2,500 trees, got ${world.props.trees.length}`);
  assert.equal(world.props.trees.length, world.props.palms.length + world.props.casuarinas.length + world.props.broadleaf.length + world.props.banyans.length + world.props.bamboo.length);
  assert.ok(world.props.broadleaf.length >= 1440, `expected at least 1,440 broadleaf trees, got ${world.props.broadleaf.length}`);
  assert.ok(world.props.grass.length >= 21600, `expected at least 21,600 ground plants, got ${world.props.grass.length}`);
  assert.ok(world.props.bushes.length >= 1900, `expected expanded shrub understory, got ${world.props.bushes.length}`);
  assert.ok(world.props.bamboo.length >= 60, `expected at least 60 detailed bamboo clumps, got ${world.props.bamboo.length}`);
});

test('Bangladesh bird roster preserves the requested five species populations', () => {
  assert.deepEqual(BANGLADESH_BIRD_POPULATION, { parrot: 15, shalik: 15, crow: 10, kite: 10, elaiMyna: 5 });
  assert.equal(Object.values(BANGLADESH_BIRD_POPULATION).reduce((sum, count) => sum + count, 0), 55);
});


test('wildlife scene instantiates the complete 55-bird population and updates flight/perch cycles', () => {
  const world = new IslandWorld('coxs-land');
  const parent = new THREE.Group();
  const wildlife = createWildlifeAndWreck(parent, world);
  const birds = parent.children.filter((child) => child.name.startsWith('wildlife-bird-'));
  assert.equal(birds.length, 55);
  wildlife.update(0.25);
  wildlife.update(8.5);
  wildlife.update(21.0);
  assert.ok(birds.every((bird) => Number.isFinite(bird.position.x) && Number.isFinite(bird.position.y) && Number.isFinite(bird.position.z)));
  wildlife.dispose();
});
