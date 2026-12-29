import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/core/game.ts';
import { STEP } from '../src/core/loop.ts';
import { MemoryStore } from '../src/core/save.ts';
import { PLAYER_CONFIG, PlayerSystem, sampleFootContactHeight } from '../src/systems/player/playerSystem.ts';
import { IslandWorld, OFFSHORE_ISLET, SMALL_OFFSHORE_ISLET, SEA_LEVEL, grassCoverageAt, mountainForestDensityAt, riverCenterX } from '../src/systems/world/islandWorld.ts';
import { grassEcologyProfileAt, shouldPlaceGrassAt } from '../src/systems/world/grassEcology.ts';
import { buildDetailedFruitTreeGeometry, buildDetailedShrubGeometry, buildRealisticJhauTree, createGrassAccentGeometries, createGroundSpeciesGeometries } from '../src/engine/render/realisticVegetation.ts';
import { createWeatherSurfaceSystem } from '../src/engine/render/weatherSurface.ts';
import { createMountainLandmarks, getWaterfallCascadeProfile, MOUNTAIN_LANDMARK_LAYOUT } from '../src/engine/render/mountainLandmarks.ts';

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
  assert.equal(world.isWater(650, 0), true);
  assert.equal(world.isWater(0, -700), true);
  assert.ok(world.heightAt(650, 0) < SEA_LEVEL);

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
  assert.ok(world.props.grass.length >= 40000, `expected dense grass population, got ${world.props.grass.length}`);
  assert.ok(world.props.bushes.length >= 2900, `expected doubled shrub population, got ${world.props.bushes.length}`);
  // A continuous collision line protects the narrow waterfall spring mouth.
  assert.ok(world.obstacles.filter((obstacle) => obstacle.x === 252).length >= 5);
  assert.ok(world.getActiveCollisionBoxes().some((box) => box.id === 'waterfall-spring-boulder-barrier'));
});

test('grass exclusion follows paved roads, bridge decks and building-to-road access paths', () => {
  const world = new IslandWorld('coxs-land');
  assert.equal(world.isGrassExcludedAt(-150, 135), true, 'main Kolatoli road must remain grass-free');
  assert.equal(world.isGrassExcludedAt(0, 88), true, 'bridge deck must remain grass-free');
  assert.equal(world.isGrassExcludedAt(-92, 126), true, 'clear path from the Dolphin Cafe entrance to the road must remain grass-free');
  assert.equal(world.isGrassExcludedAt(-85, 126), false, 'nearby eligible ground outside the access corridor should retain grass eligibility');
});

test('micro grass tuft geometry contains individually curved blade detail', () => {
  const geometries = createGroundSpeciesGeometries();
  try {
    assert.ok(geometries.tuft.attributes.position.count >= 5000, 'ultra-detail tuft should contain 18 individually curved, finely segmented blades');
    assert.ok(geometries.clump.attributes.position.count >= 5000, 'layered clump should contain dense, finely segmented individual blades');
    for (const [form, geometry] of Object.entries(geometries)) {
      assert.ok(geometry.attributes.position.count > 0, form + ' geometry must not be empty');
      assert.ok(geometry.attributes.normal, form + ' geometry must have computed normals');
    }
  } finally {
    Object.values(geometries).forEach((geometry) => geometry.dispose());
  }
});

test('grass ecology produces deterministic habitat-specific density and natural accents', () => {
  const dense = grassEcologyProfileAt(18, 42, {
    surface: 'grass', elevation: 4, slope: 0.08, forestDensity: 0.08, riverDistance: 90, coastDistance: 130,
  });
  const wet = grassEcologyProfileAt(12, 90, {
    surface: 'grass', elevation: 1.8, slope: 0.06, forestDensity: 0.12, riverDistance: 8, coastDistance: 100,
  });
  const cliff = grassEcologyProfileAt(108, -205, {
    surface: 'rock', elevation: 34, slope: 1.25, forestDensity: 0.1, riverDistance: 150, coastDistance: 220,
  });
  const jungle = grassEcologyProfileAt(-110, -200, {
    surface: 'forest', elevation: 12, slope: 0.18, forestDensity: 0.88, riverDistance: 75, coastDistance: 260,
  });
  assert.equal(dense.biome, 'dense_tropical');
  assert.equal(wet.biome, 'riverbank_wetland');
  assert.equal(cliff.biome, 'rocky_mountain');
  assert.equal(jungle.biome, 'jungle_floor');
  const mountain = grassEcologyProfileAt(108, -185, {
    surface: 'hill', elevation: 16, slope: 0.24, forestDensity: 0.82, riverDistance: 120, coastDistance: 180,
  });
  assert.equal(mountain.biome, 'coastal_mountain', 'upper forested slopes must retain the mixed mountain habitat');
  assert.ok(wet.density > cliff.density, 'wet riverbanks should support much more grass than exposed cliffs');
  assert.ok(cliff.exposedGround > 0.9, 'rocky slopes should preserve visible exposed ground');
  assert.ok(dense.flowerChance <= 0.09 && dense.seedHeadChance <= 0.36, 'flower and seed-head accents must remain naturally sparse');
  assert.equal(
    grassEcologyProfileAt(18, 42, {
      surface: 'grass', elevation: 4, slope: 0.08, forestDensity: 0.08, riverDistance: 90, coastDistance: 130,
    }).density,
    dense.density,
    'same coordinates and environmental inputs must produce identical ecological density',
  );
  assert.equal(shouldPlaceGrassAt(18.25, 42.75, dense.density, 17), shouldPlaceGrassAt(18.25, 42.75, dense.density, 17));
});

test('generated grass placements carry biome identity and sparse flower/seed-head accents', () => {
  const world = new IslandWorld('grass-ecology-acceptance');
  assert.ok(world.props.vegetation.length >= 40000);
  assert.ok(world.props.vegetation.every((item) => typeof item.flowerAccent === 'boolean' && typeof item.seedHeadAccent === 'boolean'));
  assert.ok(world.props.vegetation.every((item) => item.ecologyBiome.length > 0));
  assert.ok(world.props.vegetation.some((item) => item.flowerAccent), 'natural flower accents should appear in eligible habitats');
  assert.ok(world.props.vegetation.some((item) => item.seedHeadAccent), 'mature grass seed heads should appear in eligible species');
  assert.equal(world.isGrassExcludedAt(430, -100), true, 'waterfall stream must remain free of terrestrial grass');
});

test('flower and seed-head accent geometries contain finite, shaded botanical detail', () => {
  const accents = createGrassAccentGeometries();
  try {
    for (const geometry of [accents.flower, accents.seedHead]) {
      const positions = geometry.attributes.position.array as ArrayLike<number>;
      assert.ok(positions.length > 60, 'accent geometry must contain visible botanical structure');
      assert.ok(geometry.attributes.color, 'accent geometry must provide natural vertex colour variation');
      assert.ok(geometry.attributes.normal, 'accent geometry must have computed normals');
      for (let i = 0; i < positions.length; i++) assert.ok(Number.isFinite(positions[i]));
    }
  } finally {
    accents.flower.dispose();
    accents.seedHead.dispose();
  }
});

test('macro grass patch mask targets 40–45 percent coverage across the island grid', () => {
  let covered = 0;
  let samples = 0;
  for (let z = -480; z <= 480; z += 8) {
    for (let x = -480; x <= 480; x += 8) {
      if (Math.hypot(x, z) > 475) continue;
      covered += grassCoverageAt(x + 0.25, z + 0.25);
      samples++;
    }
  }
  const ratio = covered / samples;
  assert.ok(ratio >= 0.40 && ratio <= 0.46, `expected 40–45% macro grass patch coverage, got ${(ratio * 100).toFixed(2)}%`);
});

test('expanded world has a high snowy mountain, lower green mountain, separating valley and two waterfall drops', () => {
  const world = new IslandWorld('coxs-land');
  assert.equal(world.radius, 520, 'main island radius should be expanded from the previous 380m footprint');
  const largePeak = world.terrainHeightAt(110, -205);
  const smallPeak = world.terrainHeightAt(-110, -200);
  const valley = world.terrainHeightAt(0, -205);
  assert.ok(largePeak >= 55, `large mountain plateau should be near 56m, got ${largePeak}`);
  assert.ok(smallPeak >= 31, `small green mountain bench should be near 32m, got ${smallPeak}`);
  assert.ok(largePeak > smallPeak && smallPeak > valley, 'the two mountain masses must read as separate elevations with a lower valley');
  assert.ok(MOUNTAIN_LANDMARK_LAYOUT.waterfall.sourceX < MOUNTAIN_LANDMARK_LAYOUT.waterfall.midX);
  const cascade = getWaterfallCascadeProfile(world);
  assert.ok(cascade.sourceY > cascade.intermediateY, 'upper waterfall must visibly descend into the intermediate pool');
  assert.ok(cascade.intermediateY > cascade.lowerY, 'lower waterfall must be a distinct second drop');
  assert.ok(MOUNTAIN_LANDMARK_LAYOUT.waterfall.midX < MOUNTAIN_LANDMARK_LAYOUT.waterfall.lowerX);
  assert.equal(MOUNTAIN_LANDMARK_LAYOUT.largeTemple.x > 0, true, 'large temple belongs on the snowy mountain');
  assert.equal(MOUNTAIN_LANDMARK_LAYOUT.smallTemple.x < 0, true, 'small temple belongs on the green mountain');
});

test('procedural temples have slab-aligned veranda supports and waterfall has exactly two cascade sheets', () => {
  const world = new IslandWorld('coxs-land');
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };
  const landmarks = createMountainLandmarks(world, track);
  try {
    const largeTemple = landmarks.group.getObjectByName('large-snow-mountain-temple');
    const smallTemple = landmarks.group.getObjectByName('small-green-mountain-temple');
    assert.ok(largeTemple, 'large snowy-side temple must be present');
    assert.ok(smallTemple, 'small green-side temple must be present');

    for (const temple of [largeTemple, smallTemple]) {
      const slab = temple.getObjectByName('temple-floor-slab') as unknown as {
        position: { y: number };
        geometry: { parameters: { height: number } };
      };
      const plinth = temple.getObjectByName('temple-raised-plinth') as unknown as {
        position: { y: number };
        geometry: { parameters: { height: number } };
      };
      assert.ok(slab && plinth, 'temple needs a continuous floor slab and raised plinth');
      const slabBottom = slab.position.y - slab.geometry.parameters.height * 0.5;
      const slabTop = slab.position.y + slab.geometry.parameters.height * 0.5;
      const plinthTop = plinth.position.y + plinth.geometry.parameters.height * 0.5;
      assert.ok(Math.abs(slabBottom - plinthTop) < 1e-6, 'floor slab must sit directly on the plinth');

      const columns: Array<{ position: { y: number }; geometry: { parameters: { height: number } } }> = [];
      const feet: Array<{ position: { y: number }; geometry: { parameters: { height: number } } }> = [];
      temple.traverse((object) => {
        if (object.name === 'temple-veranda-column') columns.push(object as unknown as typeof columns[number]);
        if (object.name === 'temple-veranda-column-foot') feet.push(object as unknown as typeof feet[number]);
      });
      assert.equal(columns.length, 6, 'each temple should have six detailed veranda supports');
      assert.equal(feet.length, 6, 'each support should have a matching stone foot');
      for (const column of columns) {
        const bottom = column.position.y - column.geometry.parameters.height * 0.5;
        assert.ok(Math.abs(bottom - slabTop) < 1e-6, 'support column must start at the top surface of the floor slab');
      }
      for (const foot of feet) {
        const bottom = foot.position.y - foot.geometry.parameters.height * 0.5;
        assert.ok(Math.abs(bottom - slabTop) < 1e-6, 'column foot must rest on the floor slab, not penetrate it');
      }
    }

    const cascadeNames: string[] = [];
    landmarks.group.traverse((object) => {
      if (object.name.includes('waterfall-') && object.name.includes('cascade-sheet')) cascadeNames.push(object.name);
    });
    assert.equal(cascadeNames.length, 2, 'waterfall must contain exactly two distinct falling sheets');
    assert.ok(landmarks.group.getObjectByName('waterfall-intermediate-pool'));
    assert.ok(landmarks.group.getObjectByName('waterfall-plunge-pool'));
    assert.ok(landmarks.group.getObjectByName('small-temple-flower-meadow'));
  } finally {
    disposables.forEach((item) => item.dispose());
  }
});

test('waterfall runout is a carved descending channel and joins the central river', () => {
  const world = new IslandWorld('coxs-land');
  const streamSamples = [
    [357, -203], [410, -170], [430, -100], [430, -60], [350, -20],
    [250, -20], [150, -20], [60, -30], [-20, -60], [-40, -90],
    [riverCenterX(-140), -140],
  ] as const;
  const heights = streamSamples.map(([x, z]) => world.terrainHeightAt(x, z));
  for (let i = 0; i < heights.length - 1; i++) {
    assert.ok(heights[i] > heights[i + 1], `stream should descend continuously at segment ${i}: ${heights[i]} -> ${heights[i + 1]}`);
  }
  assert.equal(world.isWaterfallStream(357, -203), true);
  assert.equal(world.isRiverWater(riverCenterX(-140), -140), true);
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
  player.position.x = 700;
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
    position: { x: 540, y: 0, z: 340 },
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
  for (let i = 0; i < 60 * 35; i++) {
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
  assert.ok(bigR >= 85 && bigR <= 95, 'large island should occupy about 5–7% of main-island area');
  assert.ok(smallR < bigR * 0.3, 'secondary islet should remain distinctly smaller');
  assert.ok(world.oceanBound > Math.hypot(bigX, bigZ) + bigR);
  assert.ok(world.oceanBound > Math.hypot(smallX, smallZ) + smallR);
  assert.equal(world.isWater(bigX, bigZ), false);
  assert.equal(world.isWater(smallX, smallZ), false);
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

  const geometries = [
    jhau.trunkGeo, jhau.canopyGeo,
    mango.trunkGeo, mango.leafGeo, mango.fruitGeo,
    jackfruit.trunkGeo, jackfruit.leafGeo, jackfruit.fruitGeo,
    shrubA, shrubB,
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
  assert.notEqual(shrubA.attributes.position.count, shrubB.attributes.position.count, 'shrub variants must have different foliage geometry');

  geometries.forEach((geometry) => geometry.dispose());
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
    assert.ok(collider!.maxZ - collider!.minZ > 10, `${operator} coach length collider is too short`);
    assert.ok(collider!.maxX - collider!.minX < 3.5, `${operator} coach width collider is too wide`);
    assert.ok(collider!.maxY - collider!.minY >= 4, `${operator} coach height collider is too short`);
  }
});
