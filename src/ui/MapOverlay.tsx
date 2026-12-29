import { useState, type CSSProperties } from 'react';
import {
  CURRENT_MAP_BUILDINGS,
  CURRENT_MAP_POIS,
  CURRENT_MAP_ROADS,
  CURRENT_MAP_VIEWPORT,
  worldToMap,
} from '../systems/world/mapCoordinates.ts';
import {
  BRIDGE_DEF,
  EXPANDED_ISLAND_RADIUS,
  OFFSHORE_ISLET,
  OFFSHORE_ROAD_BRIDGE_DEF,
  SMALL_OFFSHORE_ISLET,
  riverCenterX,
} from '../systems/world/islandWorld.ts';

type Props = { playerX: number; playerZ: number };

const MAP_SIZE = 640;
const scale = MAP_SIZE / (CURRENT_MAP_VIEWPORT.halfExtent * 2);
const px = (metres: number): number => metres * scale;

function riverPolygon(): string {
  const left: Array<{ x: number; z: number }> = [];
  const right: Array<{ x: number; z: number }> = [];
  for (let z = -175; z <= 385; z += 8) {
    const flareT = Math.max(0, Math.min(1, (z - 190) / 150));
    const flare = flareT * flareT * (3 - 2 * flareT);
    const halfWidth = 9.2 + Math.sin(z * 0.04) * 1.1 + flare * 20.5;
    const cx = riverCenterX(z);
    left.push({ x: cx - halfWidth, z });
    right.push({ x: cx + halfWidth, z });
  }
  return [...left, ...right.reverse()].map((p) => {
    const point = worldToMap(p, CURRENT_MAP_VIEWPORT, MAP_SIZE);
    return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
  }).join(' ');
}

function mapSvg(large: boolean, playerX: number, playerZ: number) {
  const player = worldToMap({ x: playerX, z: playerZ }, CURRENT_MAP_VIEWPORT, MAP_SIZE);
  const main = worldToMap({ x: 0, z: 0 }, CURRENT_MAP_VIEWPORT, MAP_SIZE);
  const offshore = worldToMap(OFFSHORE_ISLET, CURRENT_MAP_VIEWPORT, MAP_SIZE);
  const small = worldToMap(SMALL_OFFSHORE_ISLET, CURRENT_MAP_VIEWPORT, MAP_SIZE);
  const bridge = worldToMap({ x: 0, z: BRIDGE_DEF.centerZ }, CURRENT_MAP_VIEWPORT, MAP_SIZE);
  const seaBridge = worldToMap({ x: OFFSHORE_ROAD_BRIDGE_DEF.centerX, z: OFFSHORE_ROAD_BRIDGE_DEF.centerZ }, CURRENT_MAP_VIEWPORT, MAP_SIZE);
  const mainRadiusX = px(EXPANDED_ISLAND_RADIUS / 0.92);
  const mainRadiusZ = px(EXPANDED_ISLAND_RADIUS / 0.86);

  return (
    <svg viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`} role="img" aria-label="COX'S LAND world-coordinate map" style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 8, background: '#164b60' }}>
      <defs>
        <pattern id="coxs-map-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="#a8d4d1" strokeOpacity=".13" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={MAP_SIZE} height={MAP_SIZE} fill="url(#coxs-map-grid)" />

      {/* These are world-coordinate landform envelopes, not fabricated coastline contours. */}
      <ellipse cx={main.x} cy={main.y} rx={mainRadiusX} ry={mainRadiusZ} fill="#527b50" fillOpacity=".22" stroke="#b6c99a" strokeOpacity=".5" strokeDasharray="7 6" strokeWidth="1.5" />
      <circle cx={offshore.x} cy={offshore.y} r={px(OFFSHORE_ISLET.radius)} fill="#5f8758" fillOpacity=".68" stroke="#d2d8a8" strokeWidth="2" />
      <circle cx={small.x} cy={small.y} r={Math.max(3, px(SMALL_OFFSHORE_ISLET.radius))} fill="#789568" stroke="#d2d8a8" strokeWidth="1.5" />

      {/* River channel follows the canonical world centreline and width function. */}
      <polygon points={riverPolygon()} fill="#318eb0" fillOpacity=".88" stroke="#9bd8e5" strokeWidth="1.2" />

      {/* Road geometry comes from WorldStructures, the same definitions used by the 3D renderer. */}
      {CURRENT_MAP_ROADS.map((road) => {
        const points = road.points.map((p) => {
          const q = worldToMap(p, CURRENT_MAP_VIEWPORT, MAP_SIZE);
          return `${q.x},${q.y}`;
        }).join(' ');
        return <g key={road.id}>
          <polyline points={points} fill="none" stroke="#272e30" strokeWidth={Math.max(1.2, px(road.width + 1.2))} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={points} fill="none" stroke="#b8b4a7" strokeWidth={Math.max(.8, px(road.width))} strokeLinecap="round" strokeLinejoin="round" />
          {road.hasCenterLine && <polyline points={points} fill="none" stroke="#e8d9a8" strokeWidth=".9" strokeDasharray="3 5" strokeLinecap="round" />}
        </g>;
      })}

      {/* Real building footprints are projected from generated world structure definitions. */}
      {CURRENT_MAP_BUILDINGS.map((building) => {
        const p = worldToMap({ x: building.x, z: building.z }, CURRENT_MAP_VIEWPORT, MAP_SIZE);
        const w = Math.max(2, px(building.width));
        const h = Math.max(2, px(building.depth));
        const color = building.district === 'armyCamp' ? '#c68e56' : building.district === 'saintMartin' ? '#d2b37a' : '#d7d0bb';
        return <rect key={building.id} x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} rx="1.2" fill={color} fillOpacity=".86" stroke="#26312e" strokeWidth=".8" />;
      })}

      {/* Bridge decks are drawn at their exact world coordinates and dimensions. */}
      <rect x={bridge.x - px(BRIDGE_DEF.lengthX) / 2} y={bridge.y - px(BRIDGE_DEF.widthZ) / 2} width={px(BRIDGE_DEF.lengthX)} height={px(BRIDGE_DEF.widthZ)} fill="#c5b99c" stroke="#f1e6c9" strokeWidth="1.4" />
      <rect x={seaBridge.x - px(OFFSHORE_ROAD_BRIDGE_DEF.widthX) / 2} y={seaBridge.y - px(OFFSHORE_ROAD_BRIDGE_DEF.lengthZ) / 2} width={px(OFFSHORE_ROAD_BRIDGE_DEF.widthX)} height={px(OFFSHORE_ROAD_BRIDGE_DEF.lengthZ)} fill="#aaa99e" stroke="#e5e2d7" strokeWidth="1.4" />

      {CURRENT_MAP_POIS.map((poi) => {
        const p = worldToMap(poi, CURRENT_MAP_VIEWPORT, MAP_SIZE);
        const major = ['dolphin-mor', 'army-camp', 'river-bridge', 'offshore-road-bridge', 'large-offshore-island', 'small-offshore-islet'].includes(poi.id);
        return <g key={poi.id}>
          <circle cx={p.x} cy={p.y} r={major ? 5 : 3.2} fill={poi.id === 'army-camp' ? '#f0a34a' : '#f5e6a3'} stroke="#182a28" strokeWidth="1.5" />
          {large && <text x={p.x + 8} y={p.y - 6} fill="#fff" fontSize="11" stroke="#17302b" strokeWidth="2.2" paintOrder="stroke">{poi.label}</text>}
        </g>;
      })}

      <circle cx={player.x} cy={player.y} r={large ? 8 : 6} fill="#e9f4ff" stroke="#1e78e6" strokeWidth="3" />
      <path d={`M${player.x} ${player.y - 15} L${player.x - 5} ${player.y - 6} L${player.x + 5} ${player.y - 6}Z`} fill="#1e78e6" />
      {large && <text x="16" y="24" fill="#fff" fontSize="14" stroke="#17302b" strokeWidth="2.4" paintOrder="stroke">WORLD COORDINATES · IMPLEMENTED ROADS & BUILDINGS</text>}
    </svg>
  );
}

export function MapOverlay({ playerX, playerZ }: Props) {
  const [expanded, setExpanded] = useState(false);
  const panelStyle: CSSProperties = {
    position: 'fixed', top: 'max(10px, env(safe-area-inset-top))', left: 'max(10px, env(safe-area-inset-left))', zIndex: 9, width: 118,
    padding: 7, borderRadius: 12, color: '#f4f7f4',
    background: 'rgba(8,18,22,.78)', border: '1px solid rgba(205,225,218,.35)',
    boxShadow: '0 6px 22px rgba(0,0,0,.35)', font: '11px/1.35 system-ui,sans-serif',
  };
  return (
    <>
      <div style={panelStyle}>
        <button type="button" onClick={() => setExpanded(true)} style={{ width: '100%', border: 0, background: 'transparent', color: 'inherit', padding: 0, cursor: 'pointer' }}>
          {mapSvg(false, playerX, playerZ)}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 2px 0' }}>
            <strong>MAP</strong><span>OPEN ↗</span>
          </div>
        </button>
      </div>
      {expanded && (
        <div role="dialog" aria-modal="true" aria-label="Full island map" onClick={() => setExpanded(false)} style={{ position: 'fixed', inset: 0, zIndex: 90, display: 'grid', placeItems: 'center', padding: 18, background: 'rgba(0,0,0,.84)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(94vw,760px)', maxHeight: '94vh', overflow: 'auto', padding: 14, borderRadius: 16, color: '#fff', background: '#12252a', border: '1px solid #58716d' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong>COX'S LAND · FULL MAP</strong>
              <button type="button" onClick={() => setExpanded(false)} style={{ padding: '7px 12px' }}>CLOSE ✕</button>
            </div>
            {mapSvg(true, playerX, playerZ)}
            <p style={{ fontSize: 12, opacity: .82 }}>Roads, bridge decks, building footprints and markers use current world coordinates. Dashed landform outlines are extent guides, not surveyed coastline contours.</p>
          </div>
        </div>
      )}
    </>
  );
}
