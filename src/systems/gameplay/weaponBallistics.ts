/**
 * Deterministic, allocation-light shot spread for client prediction and repeatable tests.
 * Spread is a game-balance cone, not a real-world firearm model.
 */
export type Direction3 = { x: number; y: number; z: number };

function normalize(v: Direction3): Direction3 {
  const length = Math.hypot(v.x, v.y, v.z);
  if (!Number.isFinite(length) || length < 1e-9) return { x: 0, y: 0, z: -1 };
  return { x: v.x / length, y: v.y / length, z: v.z / length };
}

function hashUnit(seed: number, salt: number): number {
  let value = (Math.trunc(seed) ^ Math.imul(salt + 1, 0x9e3779b1)) | 0;
  value = Math.imul(value ^ (value >>> 16), 0x21f0aaad);
  value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
  value = (value ^ (value >>> 15)) >>> 0;
  return value / 0x1_0000_0000;
}

/** Returns a normalized direction inside a uniformly sampled circular cone. */
export function calculateWeaponShotDirection(
  forward: Direction3,
  spreadRadians: number,
  shotSeed: number,
): Direction3 {
  const axis = normalize(forward);
  const spread = Number.isFinite(spreadRadians) ? Math.max(0, Math.min(0.45, spreadRadians)) : 0;
  if (spread <= 1e-8) return axis;

  const helper: Direction3 = Math.abs(axis.y) < 0.92
    ? { x: 0, y: 1, z: 0 }
    : { x: 1, y: 0, z: 0 };
  const right = normalize({
    x: axis.y * helper.z - axis.z * helper.y,
    y: axis.z * helper.x - axis.x * helper.z,
    z: axis.x * helper.y - axis.y * helper.x,
  });
  const up = normalize({
    x: right.y * axis.z - right.z * axis.y,
    y: right.z * axis.x - right.x * axis.z,
    z: right.x * axis.y - right.y * axis.x,
  });
  const radius = Math.sqrt(hashUnit(shotSeed, 0)) * Math.tan(spread);
  const angle = hashUnit(shotSeed, 1) * Math.PI * 2;
  return normalize({
    x: axis.x + radius * (right.x * Math.cos(angle) + up.x * Math.sin(angle)),
    y: axis.y + radius * (right.y * Math.cos(angle) + up.y * Math.sin(angle)),
    z: axis.z + radius * (right.z * Math.cos(angle) + up.z * Math.sin(angle)),
  });
}
