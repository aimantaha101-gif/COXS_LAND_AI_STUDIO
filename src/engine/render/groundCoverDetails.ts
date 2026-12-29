import * as THREE from 'three';
import type { IslandWorld } from '../../systems/world/islandWorld.ts';

type Track = <T extends { dispose: () => void }>(item: T) => T;

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeLeafGeometry(track: Track, length: number, width: number, bend: number): THREE.BufferGeometry {
  const geo = track(new THREE.PlaneGeometry(width, length, 2, 5));
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + length * 0.5;
    const t = THREE.MathUtils.clamp(y / length, 0, 1);
    const taper = 0.08 + Math.pow(1 - t, 0.72) * 0.92;
    const x = p.getX(i) * taper;
    const keel = (1 - Math.abs(p.getX(i)) / Math.max(0.001, width * 0.5)) * 0.025;
    p.setXYZ(i, x, y, bend * t * t + keel);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeFlowerGeometry(track: Track, variant: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const stem = track(new THREE.CylinderGeometry(0.009, 0.013, 0.24 + variant * 0.025, 5));
  stem.translate(0, 0.12 + variant * 0.012, 0);
  parts.push(stem);
  const petalCount = variant === 0 ? 5 : variant === 1 ? 6 : 8;
  const petalLength = 0.085 + variant * 0.012;
  for (let i = 0; i < petalCount; i++) {
    const a = (i / petalCount) * Math.PI * 2;
    const petal = track(new THREE.SphereGeometry(0.075, 7, 5));
    petal.scale(0.7, 0.28, 1.0);
    petal.rotateY(-a);
    petal.translate(Math.cos(a) * petalLength, 0.255 + variant * 0.02, Math.sin(a) * petalLength);
    parts.push(petal);
  }
  const center = track(new THREE.SphereGeometry(0.045, 7, 5));
  center.translate(0, 0.265 + variant * 0.02, 0);
  parts.push(center);
  const geo = new THREE.BufferGeometry();
  const geometries = parts.map((part) => part.toNonIndexed());
  let count = 0;
  for (const part of geometries) count += part.attributes.position.count;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  let offset = 0;
  for (const part of geometries) {
    if (!part.attributes.normal) part.computeVertexNormals();
    positions.set(part.attributes.position.array as Float32Array, offset * 3);
    normals.set(part.attributes.normal.array as Float32Array, offset * 3);
    offset += part.attributes.position.count;
    part.dispose();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return geo;
}

/**
 * Adds grounded forest-floor litter and a small native flower meadow around the smaller
 * mountain shrine. All placements are seeded and terrain sampled; instancing bounds draw calls.
 */
export function createGroundCoverDetails(world: IslandWorld, track: Track): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ground-cover-leaf-litter-roots-moss-and-temple-meadow';
  const rand = seeded(world.seedNum ^ 0x6d2b79f5);

  const leafGeos = [
    makeLeafGeometry(track, 0.32, 0.16, 0.035),
    makeLeafGeometry(track, 0.24, 0.21, 0.018),
    makeLeafGeometry(track, 0.39, 0.11, 0.052),
  ];
  const leafMats = [
    track(new THREE.MeshStandardMaterial({ color: 0x73543a, roughness: 0.98, side: THREE.DoubleSide })),
    track(new THREE.MeshStandardMaterial({ color: 0x8a6745, roughness: 0.98, side: THREE.DoubleSide })),
    track(new THREE.MeshStandardMaterial({ color: 0x4e5a2e, roughness: 0.98, side: THREE.DoubleSide })),
  ];
  const litterPositions: Array<{ x: number; z: number; y: number; yaw: number; scale: number; variant: number }> = [];
  for (let i = 0; i < 1150; i++) {
    const x = (rand() * 2 - 1) * world.radius * 0.88;
    const z = (rand() * 2 - 1) * world.radius * 0.88;
    const h = world.terrainHeightAt(x, z);
    if (h < 1.4 || h > 31 || world.slopeAt(x, z) > 0.58) continue;
    if (world.isRoad(x, z) || world.isRiverWater(x, z) || world.isInsideStructureFootprint(x, z)) continue;
    const forest = Math.max(0, Math.min(1, (h - 1.5) / 24));
    if (rand() > 0.32 + forest * 0.55) continue;
    litterPositions.push({ x, z, y: h + 0.018, yaw: rand() * Math.PI * 2, scale: 0.55 + rand() * 0.95, variant: Math.floor(rand() * 3) });
  }
  for (let variant = 0; variant < 3; variant++) {
    const items = litterPositions.filter((p) => p.variant === variant);
    if (!items.length) continue;
    const mesh = track(new THREE.InstancedMesh(leafGeos[variant], leafMats[variant], items.length));
    mesh.name = `forest-floor-leaf-litter-variant-${variant}`;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(-Math.PI * 0.5 + (rand() - 0.5) * 0.24, p.yaw, (rand() - 0.5) * 0.22);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Fine fallen twigs: varied length and yaw, laid close to the soil surface.
  const twigGeo = track(new THREE.CylinderGeometry(0.018, 0.032, 1, 5));
  const twigMat = track(new THREE.MeshStandardMaterial({ color: 0x59402b, roughness: 0.99 }));
  const twigCount = 240;
  const twigs = track(new THREE.InstancedMesh(twigGeo, twigMat, twigCount));
  twigs.name = 'forest-floor-fallen-twigs';
  const dummy = new THREE.Object3D();
  let twigIndex = 0;
  for (let i = 0; i < twigCount * 4 && twigIndex < twigCount; i++) {
    const x = (rand() * 2 - 1) * world.radius * 0.88;
    const z = (rand() * 2 - 1) * world.radius * 0.88;
    const h = world.terrainHeightAt(x, z);
    if (h < 1.4 || h > 31 || world.slopeAt(x, z) > 0.5 || world.isRoad(x, z) || world.isRiverWater(x, z) || world.isInsideStructureFootprint(x, z)) continue;
    dummy.position.set(x, h + 0.025, z);
    dummy.rotation.set((rand() - 0.5) * 0.22, rand() * Math.PI * 2, Math.PI * 0.5 + (rand() - 0.5) * 0.18);
    const length = 0.35 + rand() * 1.15;
    dummy.scale.set(1, length, 1);
    dummy.updateMatrix();
    twigs.setMatrixAt(twigIndex++, dummy.matrix);
  }
  twigs.count = twigIndex;
  twigs.instanceMatrix.needsUpdate = true;
  group.add(twigs);

  // Small moss cushions, flattened and irregular rather than bright green ground decals.
  const mossGeo = track(new THREE.IcosahedronGeometry(0.42, 1));
  const mossMat = track(new THREE.MeshStandardMaterial({ color: 0x49633b, roughness: 1 }));
  const mossCount = 180;
  const moss = track(new THREE.InstancedMesh(mossGeo, mossMat, mossCount));
  moss.name = 'forest-floor-moss-cushions';
  let mossIndex = 0;
  for (let i = 0; i < mossCount * 5 && mossIndex < mossCount; i++) {
    const x = (rand() * 2 - 1) * world.radius * 0.86;
    const z = (rand() * 2 - 1) * world.radius * 0.86;
    const h = world.terrainHeightAt(x, z);
    if (h < 2 || h > 30 || world.slopeAt(x, z) > 0.52 || world.isRoad(x, z) || world.isRiverWater(x, z) || world.isInsideStructureFootprint(x, z)) continue;
    dummy.position.set(x, h + 0.06, z);
    dummy.rotation.set(rand() * 0.18, rand() * Math.PI * 2, rand() * 0.18);
    dummy.scale.set(0.75 + rand() * 1.2, 0.12 + rand() * 0.12, 0.55 + rand() * 0.8);
    dummy.updateMatrix();
    moss.setMatrixAt(mossIndex++, dummy.matrix);
  }
  moss.count = mossIndex;
  moss.instanceMatrix.needsUpdate = true;
  group.add(moss);

  // Exposed fine roots follow the surface in short branching arcs at mature forest edges.
  const rootCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.9, 0.02, 0),
    new THREE.Vector3(-0.35, 0.055, 0.05),
    new THREE.Vector3(0.2, 0.025, -0.04),
    new THREE.Vector3(0.85, 0.01, 0.12),
  ]);
  const rootGeo = track(new THREE.TubeGeometry(rootCurve, 9, 0.025, 5, false));
  const rootMat = track(new THREE.MeshStandardMaterial({ color: 0x5b4932, roughness: 0.98 }));
  const roots = track(new THREE.InstancedMesh(rootGeo, rootMat, 120));
  roots.name = 'forest-floor-exposed-fine-roots';
  let rootIndex = 0;
  for (let i = 0; i < 120 * 5 && rootIndex < 120; i++) {
    const x = (rand() * 2 - 1) * world.radius * 0.86;
    const z = (rand() * 2 - 1) * world.radius * 0.86;
    const h = world.terrainHeightAt(x, z);
    if (h < 2 || h > 30 || world.slopeAt(x, z) > 0.45 || world.isRoad(x, z) || world.isRiverWater(x, z) || world.isInsideStructureFootprint(x, z)) continue;
    dummy.position.set(x, h + 0.025, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(0.55 + rand() * 0.9, 0.7 + rand() * 0.7, 0.6 + rand() * 0.8);
    dummy.updateMatrix();
    roots.setMatrixAt(rootIndex++, dummy.matrix);
  }
  roots.count = rootIndex;
  roots.instanceMatrix.needsUpdate = true;
  group.add(roots);

  // Small, partly embedded stones break up the leaf litter and moss patches.
  const stoneGeo = track(new THREE.IcosahedronGeometry(0.28, 1));
  const stoneMat = track(new THREE.MeshStandardMaterial({ color: 0x77776d, roughness: 0.96 }));
  const stones = track(new THREE.InstancedMesh(stoneGeo, stoneMat, 160));
  stones.name = 'forest-floor-small-embedded-stones';
  let stoneIndex = 0;
  for (let i = 0; i < 160 * 5 && stoneIndex < 160; i++) {
    const x = (rand() * 2 - 1) * world.radius * 0.86;
    const z = (rand() * 2 - 1) * world.radius * 0.86;
    const h = world.terrainHeightAt(x, z);
    if (h < 1.8 || h > 30 || world.slopeAt(x, z) > 0.56 || world.isRoad(x, z) || world.isRiverWater(x, z) || world.isInsideStructureFootprint(x, z)) continue;
    dummy.position.set(x, h - 0.025, z);
    dummy.rotation.set(rand() * 0.4, rand() * Math.PI * 2, rand() * 0.4);
    dummy.scale.set(0.45 + rand() * 1.0, 0.22 + rand() * 0.25, 0.55 + rand() * 0.9);
    dummy.updateMatrix();
    stones.setMatrixAt(stoneIndex++, dummy.matrix);
  }
  stones.count = stoneIndex;
  stones.instanceMatrix.needsUpdate = true;
  group.add(stones);

  // Flower meadow on the green small-temple side; preserve a clear access ring and paths.
  const meadowCenter = { x: -110, z: -200 };
  const flowerSpecs = [
    { color: 0xe9d56b, count: 95, radius: 36 },
    { color: 0xd98eb4, count: 72, radius: 32 },
    { color: 0xe8e4d3, count: 58, radius: 40 },
  ];
  for (let variant = 0; variant < flowerSpecs.length; variant++) {
    const spec = flowerSpecs[variant];
    const geo = makeFlowerGeometry(track, variant);
    const mat = track(new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.82, side: THREE.DoubleSide }));
    const flowers = track(new THREE.InstancedMesh(geo, mat, spec.count));
    flowers.name = `small-temple-native-flower-meadow-${variant}`;
    let index = 0;
    for (let i = 0; i < spec.count * 5 && index < spec.count; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 12 + Math.sqrt(rand()) * spec.radius;
      const x = meadowCenter.x + Math.cos(angle) * radius;
      const z = meadowCenter.z + Math.sin(angle) * radius;
      const h = world.terrainHeightAt(x, z);
      if (h < 1.2 || h > 34 || world.slopeAt(x, z) > 0.46 || world.isRoad(x, z) || world.isRiverWater(x, z) || world.isInsideStructureFootprint(x, z)) continue;
      if (Math.hypot(x - meadowCenter.x, z - meadowCenter.z) < 10.5) continue;
      dummy.position.set(x, h + 0.015, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, (rand() - 0.5) * 0.08);
      const scale = 0.62 + rand() * 0.3;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      flowers.setMatrixAt(index++, dummy.matrix);
    }
    flowers.count = index;
    flowers.instanceMatrix.needsUpdate = true;
    flowers.castShadow = false;
    group.add(flowers);
  }

  return group;
}
