// Canonical 2D projection and map features derived from the same world definitions
// used by terrain, road, building and collision generation.
import {
  ARMY_CAMP_POI,
  BRIDGE_DEF,
  EXPANDED_ISLAND_RADIUS,
  OFFSHORE_ISLET,
  OFFSHORE_ROAD_BRIDGE_DEF,
  SMALL_OFFSHORE_ISLET,
  riverCenterX,
} from './islandWorld.ts';
import { buildWorldStructures } from './worldStructures.ts';

export type MapPoint = { x: number; z: number };
export type MapViewport = { centerX: number; centerZ: number; halfExtent: number };
export type MapRoad = {
  id: string;
  width: number;
  points: ReadonlyArray<MapPoint>;
  hasSidewalks: boolean;
  hasCenterLine: boolean;
};
export type MapBuilding = {
  id: string;
  label: string;
  district: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  floors: number;
};

const structures = buildWorldStructures(
  { x: ARMY_CAMP_POI.x, z: ARMY_CAMP_POI.z, elevation: ARMY_CAMP_POI.elevation },
  { x: OFFSHORE_ISLET.x, z: OFFSHORE_ISLET.z },
  () => 2,
  {
    centerX: riverCenterX(BRIDGE_DEF.centerZ),
    centerZ: BRIDGE_DEF.centerZ,
    lengthX: BRIDGE_DEF.lengthX,
    widthZ: BRIDGE_DEF.widthZ,
    deckY: BRIDGE_DEF.deckY,
  },
  OFFSHORE_ROAD_BRIDGE_DEF,
);

/** Actual road centre-lines and widths, reused from the world structure generator. */
export const CURRENT_MAP_ROADS: readonly MapRoad[] = structures.pavedRoads.map((road) => ({
  id: road.id,
  width: road.width,
  points: road.points,
  hasSidewalks: road.hasSidewalks,
  hasCenterLine: road.hasCenterLine,
}));

/** Actual building footprints and district labels from the world structure generator. */
export const CURRENT_MAP_BUILDINGS: readonly MapBuilding[] = structures.buildings.map((building) => ({
  id: building.id,
  label: building.label,
  district: building.district,
  x: building.cx,
  z: building.cz,
  width: building.width,
  depth: building.depth,
  floors: building.floors,
}));

const districtAnchors = [
  { id: 'dolphin-mor', label: 'Dolphin Mor', x: structures.dolphinMor.cx, z: structures.dolphinMor.cz },
  { id: 'army-camp', label: 'Army Camp', x: ARMY_CAMP_POI.x, z: ARMY_CAMP_POI.z },
  { id: 'river-bridge', label: 'River Bridge', x: riverCenterX(BRIDGE_DEF.centerZ), z: BRIDGE_DEF.centerZ },
  { id: 'offshore-road-bridge', label: 'Sea Bridge', x: OFFSHORE_ROAD_BRIDGE_DEF.centerX, z: OFFSHORE_ROAD_BRIDGE_DEF.centerZ },
  { id: 'large-offshore-island', label: 'Offshore Island', x: OFFSHORE_ISLET.x, z: OFFSHORE_ISLET.z },
  { id: 'small-offshore-islet', label: 'Small Islet', x: SMALL_OFFSHORE_ISLET.x, z: SMALL_OFFSHORE_ISLET.z },
] as const;

const keyBuildingIds = new Set([
  'cb-hotel-1', 'cb-shop-1', 'cb-hotel-2', 'cb-rest-1',
  'cb-hotel-3', 'cb-shop-2', 'cb-hotel-4', 'cb-rest-2',
  'sm-hut-1', 'sm-hut-2', 'sm-hut-3',
]);

/** Major POIs are anchored to actual generated structures, never map-only guesses. */
export const CURRENT_MAP_POIS = [
  ...districtAnchors,
  ...structures.buildings
    .filter((building) => keyBuildingIds.has(building.id))
    .map((building) => ({
      id: building.id,
      label: building.label,
      x: building.cx,
      z: building.cz,
    })),
] as const;

function includeBounds(bounds: { minX: number; maxX: number; minZ: number; maxZ: number }, x: number, z: number, pad = 0): void {
  bounds.minX = Math.min(bounds.minX, x - pad);
  bounds.maxX = Math.max(bounds.maxX, x + pad);
  bounds.minZ = Math.min(bounds.minZ, z - pad);
  bounds.maxZ = Math.max(bounds.maxZ, z + pad);
}

/** Bounds include the mainland, both offshore landforms, bridges, roads and buildings. */
function createMapViewport(): MapViewport {
  const bounds = {
    minX: -EXPANDED_ISLAND_RADIUS,
    maxX: EXPANDED_ISLAND_RADIUS,
    minZ: -EXPANDED_ISLAND_RADIUS,
    maxZ: EXPANDED_ISLAND_RADIUS,
  };
  includeBounds(bounds, OFFSHORE_ISLET.x, OFFSHORE_ISLET.z, OFFSHORE_ISLET.radius);
  includeBounds(bounds, SMALL_OFFSHORE_ISLET.x, SMALL_OFFSHORE_ISLET.z, SMALL_OFFSHORE_ISLET.radius);
  includeBounds(bounds, OFFSHORE_ROAD_BRIDGE_DEF.centerX, OFFSHORE_ROAD_BRIDGE_DEF.centerZ, Math.max(OFFSHORE_ROAD_BRIDGE_DEF.lengthZ, OFFSHORE_ROAD_BRIDGE_DEF.widthX) * 0.5);
  includeBounds(bounds, ARMY_CAMP_POI.x, ARMY_CAMP_POI.z, ARMY_CAMP_POI.plateauRadius);
  for (const road of CURRENT_MAP_ROADS) {
    for (const point of road.points) includeBounds(bounds, point.x, point.z, road.width * 0.5 + 4);
  }
  for (const building of CURRENT_MAP_BUILDINGS) {
    includeBounds(bounds, building.x, building.z, Math.max(building.width, building.depth) * 0.5 + 3);
  }
  const centerX = (bounds.minX + bounds.maxX) * 0.5;
  const centerZ = (bounds.minZ + bounds.maxZ) * 0.5;
  const halfWidth = (bounds.maxX - bounds.minX) * 0.5;
  const halfDepth = (bounds.maxZ - bounds.minZ) * 0.5;
  // Square viewport preserves equal world scale on X/Z and leaves a safe visual margin.
  return { centerX, centerZ, halfExtent: Math.max(halfWidth, halfDepth) + 45 };
}

export const CURRENT_MAP_VIEWPORT = createMapViewport();

export function worldToMap(point: MapPoint, viewport = CURRENT_MAP_VIEWPORT, size = 320): { x: number; y: number } {
  const span = Math.max(1, viewport.halfExtent * 2);
  return {
    x: ((point.x - viewport.centerX) / span + 0.5) * size,
    y: ((point.z - viewport.centerZ) / span + 0.5) * size,
  };
}
