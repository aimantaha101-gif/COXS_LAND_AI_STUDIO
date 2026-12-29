import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_MAP_BUILDINGS,
  CURRENT_MAP_POIS,
  CURRENT_MAP_ROADS,
  CURRENT_MAP_VIEWPORT,
  worldToMap,
} from '../src/systems/world/mapCoordinates.ts';
import {
  BRIDGE_DEF,
  OFFSHORE_ISLET,
  OFFSHORE_ROAD_BRIDGE_DEF,
  SMALL_OFFSHORE_ISLET,
  IslandWorld,
} from '../src/systems/world/islandWorld.ts';

const SIZE = 640;

function assertInsideMap(x: number, z: number, label: string): void {
  const point = worldToMap({ x, z }, CURRENT_MAP_VIEWPORT, SIZE);
  assert.ok(point.x >= 0 && point.x <= SIZE, `${label} X must fit map viewport (got ${point.x})`);
  assert.ok(point.y >= 0 && point.y <= SIZE, `${label} Z must fit map viewport (got ${point.y})`);
}

test('map viewport contains mainland and both offshore landforms', () => {
  assertInsideMap(-500, -500, 'mainland north-west extent');
  assertInsideMap(500, 500, 'mainland south-east extent');
  assertInsideMap(OFFSHORE_ISLET.x - OFFSHORE_ISLET.radius, OFFSHORE_ISLET.z - OFFSHORE_ISLET.radius, 'large island north-west');
  assertInsideMap(OFFSHORE_ISLET.x + OFFSHORE_ISLET.radius, OFFSHORE_ISLET.z + OFFSHORE_ISLET.radius, 'large island south-east');
  assertInsideMap(SMALL_OFFSHORE_ISLET.x - SMALL_OFFSHORE_ISLET.radius, SMALL_OFFSHORE_ISLET.z - SMALL_OFFSHORE_ISLET.radius, 'small islet north-west');
  assertInsideMap(SMALL_OFFSHORE_ISLET.x + SMALL_OFFSHORE_ISLET.radius, SMALL_OFFSHORE_ISLET.z + SMALL_OFFSHORE_ISLET.radius, 'small islet south-east');
});

test('all generated roads, buildings and POIs project inside the shared viewport', () => {
  for (const road of CURRENT_MAP_ROADS) {
    for (const point of road.points) assertInsideMap(point.x, point.z, `road ${road.id}`);
  }
  for (const building of CURRENT_MAP_BUILDINGS) {
    assertInsideMap(building.x, building.z, `building ${building.id}`);
  }
  for (const poi of CURRENT_MAP_POIS) assertInsideMap(poi.x, poi.z, `POI ${poi.id}`);
});

test('central and offshore bridge anchors are covered by the map viewport', () => {
  assertInsideMap(BRIDGE_DEF.centerX, BRIDGE_DEF.centerZ, 'central river bridge');
  assertInsideMap(OFFSHORE_ROAD_BRIDGE_DEF.centerX, OFFSHORE_ROAD_BRIDGE_DEF.centerZ, 'offshore road bridge');
  assert.ok(CURRENT_MAP_POIS.some((poi) => poi.id === 'offshore-road-bridge'));
  assert.ok(CURRENT_MAP_POIS.some((poi) => poi.id === 'small-offshore-islet'));
});

test('canonical road data includes both offshore bridge landing tie-ins', () => {
  const ids = new Set(CURRENT_MAP_ROADS.map((road) => road.id));
  assert.ok(ids.has('road-offshore-west-landing'));
  assert.ok(ids.has('road-offshore-east-landing'));
  const west = CURRENT_MAP_ROADS.find((road) => road.id === 'road-offshore-west-landing')!;
  const east = CURRENT_MAP_ROADS.find((road) => road.id === 'road-offshore-east-landing')!;
  assert.equal(west.points.at(-1)?.z, OFFSHORE_ROAD_BRIDGE_DEF.centerZ - OFFSHORE_ROAD_BRIDGE_DEF.lengthZ * 0.5);
  assert.equal(east.points[0]?.z, OFFSHORE_ROAD_BRIDGE_DEF.centerZ + OFFSHORE_ROAD_BRIDGE_DEF.lengthZ * 0.5);
});

test('central bridge road meets both deck ends without a map-only gap', () => {
  const mainRoad = CURRENT_MAP_ROADS.find((road) => road.id === 'road-kolatoli-main')!;
  const eastRoad = CURRENT_MAP_ROADS.find((road) => road.id === 'road-bridge-east')!;
  const actualBridgeCenterX = (await import('../src/systems/world/islandWorld.ts')).riverCenterX(BRIDGE_DEF.centerZ);
  assert.equal(mainRoad.points[mainRoad.points.length - 1]?.x, actualBridgeCenterX - BRIDGE_DEF.lengthX * 0.5);
  assert.equal(eastRoad.points[0]?.x, actualBridgeCenterX + BRIDGE_DEF.lengthX * 0.5);
});

test('offshore bridge landing tie-ins resolve as walkable road surfaces', () => {
  const world = new IslandWorld();
  assert.equal(world.surfaceAt(0, 478), 'road');
  assert.equal(world.surfaceAt(0, 612), 'road');
  assert.equal(world.surfaceAt(0, OFFSHORE_ROAD_BRIDGE_DEF.centerZ), 'road');
});
