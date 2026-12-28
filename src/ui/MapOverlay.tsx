import { useState, type CSSProperties } from 'react';
import { CURRENT_MAP_POIS, CURRENT_MAP_VIEWPORT, worldToMap } from '../systems/world/mapCoordinates.ts';

type Props = { playerX: number; playerZ: number };

/** Tactical map overlay for the currently implemented island; not a final cartographic map. */
export function MapOverlay({ playerX, playerZ }: Props) {
  const [expanded, setExpanded] = useState(false);
  const size = 320;
  const player = worldToMap({ x: playerX, z: playerZ }, CURRENT_MAP_VIEWPORT, size);
  const pois = CURRENT_MAP_POIS.map((p) => ({ ...p, point: worldToMap(p, CURRENT_MAP_VIEWPORT, size) }));
  const panelStyle: CSSProperties = {
    position: 'fixed', top: 'max(10px, env(safe-area-inset-top))', left: 'max(10px, env(safe-area-inset-left))', zIndex: 9, width: 112,
    padding: 7, borderRadius: 12, color: '#f4f7f4',
    background: 'rgba(8,18,22,.72)', border: '1px solid rgba(205,225,218,.35)',
    boxShadow: '0 6px 22px rgba(0,0,0,.35)', font: '11px/1.35 system-ui,sans-serif',
  };
  const mapSvg = (large: boolean) => (
    <svg viewBox="0 0 320 320" role="img" aria-label="COX'S LAND tactical island map" style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 8, background: '#164b60' }}>
      <defs>
        <pattern id="mapGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#a8d4d1" strokeOpacity=".13" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="320" height="320" fill="url(#mapGrid)" />
      <path d="M34 82 L54 51 98 35 137 42 168 29 205 44 238 42 274 75 288 117 277 155 287 193 263 231 229 260 187 273 145 267 112 284 75 263 47 231 31 192 38 151 25 116Z" fill="#63865a" stroke="#c5d5a0" strokeWidth="2.2"/>
      <path d="M47 102 Q92 116 130 99 T202 106 T272 111" fill="none" stroke="#9bc9d0" strokeWidth="3" opacity=".7"/>
      <path d="M155 41 C130 84 177 112 148 151 S171 206 146 267" fill="none" stroke="#3b9db8" strokeWidth="9" strokeLinecap="round"/>
      <path d="M155 41 C130 84 177 112 148 151 S171 206 146 267" fill="none" stroke="#a8dce3" strokeWidth="1.2" strokeDasharray="4 5"/>
      <path d="M145 187 L175 187 L175 198 L145 198Z" fill="#c8b78b" stroke="#f0e3bc" strokeWidth="1.2"/>
      <path d="M255 255 C266 246 284 249 291 264 C285 281 268 287 253 276Z" fill="#7da76d" stroke="#d4dfa9" strokeWidth="2"/>
      {pois.map((p) => (
        <g key={p.id}>
          <circle cx={p.point.x} cy={p.point.y} r="4.4" fill={p.id === 'army-camp' ? '#f0a34a' : '#f5e6a3'} stroke="#182a28" strokeWidth="1.5"/>
          {large && <text x={p.point.x + 7} y={p.point.y - 6} fill="#fff" fontSize="8" stroke="#17302b" strokeWidth=".6" paintOrder="stroke">{p.label}</text>}
        </g>
      ))}
      <circle cx={player.x} cy={player.y} r="7" fill="#e9f4ff" stroke="#1e78e6" strokeWidth="3"/>
      <path d={`M${player.x} ${player.y-13} L${player.x-4} ${player.y-6} L${player.x+4} ${player.y-6}Z`} fill="#1e78e6"/>
      {large && <text x="12" y="16" fill="#fff" fontSize="9">CURRENT PLAYABLE WORLD · SCHEMATIC</text>}
    </svg>
  );
  return (
    <>
      <div style={panelStyle}>
        <button type="button" onClick={() => setExpanded(true)} style={{ width: '100%', border: 0, background: 'transparent', color: 'inherit', padding: 0, cursor: 'pointer' }}>
          {mapSvg(false)}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 2px 0' }}>
            <strong>MAP</strong><span>OPEN ↗</span>
          </div>
        </button>
      </div>
      {expanded && (
        <div role="dialog" aria-modal="true" aria-label="Full island map" onClick={() => setExpanded(false)} style={{ position: 'fixed', inset: 0, zIndex: 90, display: 'grid', placeItems: 'center', padding: 18, background: 'rgba(0,0,0,.82)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(92vw,620px)', maxHeight: '92vh', overflow: 'auto', padding: 14, borderRadius: 16, color: '#fff', background: '#12252a', border: '1px solid #58716d' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong>COX'S LAND · FULL MAP</strong>
              <button type="button" onClick={() => setExpanded(false)} style={{ padding: '7px 12px' }}>CLOSE ✕</button>
            </div>
            {mapSvg(true)}
            <p style={{ fontSize: 12, opacity: .82 }}>This overlay maps the current 380m island, river bridge, Army Camp and offshore islet. The planned 250% expansion and separate large island are not yet implemented.</p>
          </div>
        </div>
      )}
    </>
  );
}
