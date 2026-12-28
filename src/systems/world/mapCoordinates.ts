// Shared map projection for the current 380m island world. Expansion coordinates
// are intentionally not baked in until the owner confirms the requested scale basis.
import { ARMY_CAMP_POI, BRIDGE_DEF, EXPANDED_ISLAND_RADIUS, OFFSHORE_ISLET } from './islandWorld.ts';
export type MapPoint = { x: number; z: number };
export type MapViewport = { centerX: number; centerZ: number; halfExtent: number };
export const CURRENT_MAP_VIEWPORT: MapViewport = {
  centerX: 0,
  centerZ: 0,
  halfExtent: Math.max(EXPANDED_ISLAND_RADIUS, OFFSHORE_ISLET.x + OFFSHORE_ISLET.radius) + 45,
};
export const CURRENT_MAP_POIS = [
  { id: 'army-camp', label: 'Army Camp', x: ARMY_CAMP_POI.x, z: ARMY_CAMP_POI.z },
  { id: 'river-bridge', label: 'River Bridge', x: BRIDGE_DEF.centerX, z: BRIDGE_DEF.centerZ },
  { id: 'offshore-islet', label: 'Offshore Islet', x: OFFSHORE_ISLET.x, z: OFFSHORE_ISLET.z },
] as const;

export function worldToMap(point: MapPoint, viewport = CURRENT_MAP_VIEWPORT, size = 320): { x: number; y: number } {
  const span = Math.max(1, viewport.halfExtent * 2);
  return {
    x: ((point.x - viewport.centerX) / span + 0.5) * size,
    y: ((point.z - viewport.centerZ) / span + 0.5) * size,
  };
}
