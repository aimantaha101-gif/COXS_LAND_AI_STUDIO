import * as THREE from 'three';
import { RIVER_LEVEL, riverCenterX, type IslandWorld } from '../../systems/world/islandWorld.ts';

/**
 * First-22 environment pass.
 * All geometry is original procedural Three.js geometry; no external asset licensing dependency.
 * Coordinates are shared with IslandWorld's terrain profile.
 */
export const MOUNTAIN_LANDMARK_LAYOUT = {
  largeMountain: { x: 110, z: -205, plateauY: 56, plateauRadiusX: 180, plateauRadiusZ: 145 },
  smallMountain: { x: -110, z: -200, plateauY: 32, plateauRadiusX: 52, plateauRadiusZ: 40 },
  largeTemple: { x: 148, z: -218, yaw: -0.42, scale: 1.35 },
  smallTemple: { x: -126, z: -204, yaw: 0.34, scale: 0.82 },
  waterfall: { sourceX: 250, midX: 300, lowerX: 350, z: -205, width: 9.2 },
} as const;

type Track = <T extends { dispose: () => void }>(item: T) => T;

function makeStandard(track: Track, color: number, roughness: number, metalness = 0): THREE.MeshStandardMaterial {
  return track(new THREE.MeshStandardMaterial({ color, roughness, metalness }));
}

function addBox(
  parent: THREE.Group,
  track: Track,
  material: THREE.Material,
  size: [number, number, number],
  position: [number, number, number],
  bevel = 0,
): THREE.Mesh {
  const geometry = track(bevel > 0
    ? new THREE.BoxGeometry(size[0], size[1], size[2], 1, 1, 1)
    : new THREE.BoxGeometry(...size));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addTemple(
  root: THREE.Group,
  track: Track,
  scale: number,
  large: boolean,
  materials: {
    stone: THREE.Material;
    trim: THREE.Material;
    roof: THREE.Material;
    dark: THREE.Material;
  },
): void {
  const s = scale;
  const width = (large ? 15.5 : 9.2) * s;
  const depth = (large ? 12.0 : 7.8) * s;
  const plinthH = 0.72 * s;
  const floorY = plinthH + 0.18 * s;
  const slabT = 0.42 * s;
  const columnH = (large ? 3.35 : 2.65) * s;
  const columnR = 0.19 * s;

  // Broad stepped stone footing, with the floor slab as a clean, continuous datum.
  const foundation = addBox(root, track, materials.stone, [width + 2.0 * s, 0.34 * s, depth + 2.0 * s], [0, 0.17 * s, 0]);
  foundation.name = 'temple-foundation-footing';
  // The raised plinth fills the full interval between the footing top and the slab underside.
  const plinthRise = floorY - 0.34 * s;
  const plinth = addBox(root, track, materials.trim, [width + 1.2 * s, plinthRise, depth + 1.2 * s], [0, 0.34 * s + plinthRise * 0.5, 0]);
  plinth.name = 'temple-raised-plinth';
  const floorSlab = addBox(root, track, materials.stone, [width, slabT, depth], [0, floorY + slabT * 0.5, 0]);
  floorSlab.name = 'temple-floor-slab';

  // Rear sanctum walls sit on the slab, leaving a readable open pillared veranda.
  const wallH = columnH * 0.82;
  const wallT = 0.42 * s;
  addBox(root, track, materials.stone, [width * 0.58, wallH, wallT], [0, floorY + slabT + wallH * 0.5, -depth * 0.30]);
  addBox(root, track, materials.stone, [wallT, wallH, depth * 0.54], [-width * 0.29, floorY + slabT + wallH * 0.5, -depth * 0.02]);
  addBox(root, track, materials.stone, [wallT, wallH, depth * 0.54], [width * 0.29, floorY + slabT + wallH * 0.5, -depth * 0.02]);

  // Veranda columns terminate exactly at the underside of the roof beam.
  // Their bases sit on top of the finished floor slab: no penetration and no floating gaps.
  const roofBeamY = floorY + slabT + columnH;
  const columns: Array<[number, number]> = [];
  for (const x of [-width * 0.43, 0, width * 0.43]) {
    columns.push([x, depth * 0.34], [x, -depth * 0.12]);
  }
  for (const [x, z] of columns) {
    const column = new THREE.Mesh(
      track(new THREE.CylinderGeometry(columnR * 0.82, columnR * 1.12, columnH, 12, 1)),
      materials.trim,
    );
    column.name = 'temple-veranda-column';
    column.position.set(x, floorY + slabT + columnH * 0.5, z);
    column.castShadow = true;
    column.receiveShadow = true;
    root.add(column);
    const foot = new THREE.Mesh(track(new THREE.CylinderGeometry(columnR * 1.5, columnR * 1.65, 0.16 * s, 12)), materials.stone);
    foot.name = 'temple-veranda-column-foot';
    foot.position.set(x, floorY + slabT + 0.08 * s, z);
    root.add(foot);
    const capital = new THREE.Mesh(track(new THREE.BoxGeometry(columnR * 3.0, 0.16 * s, columnR * 3.0)), materials.trim);
    capital.name = 'temple-veranda-column-capital';
    capital.position.set(x, roofBeamY - 0.08 * s, z);
    root.add(capital);
  }

  addBox(root, track, materials.trim, [width + 0.8 * s, 0.32 * s, depth + 0.8 * s], [0, roofBeamY + 0.12 * s, 0]);
  // Two layered, gently sloped roof tiers with overhanging eaves.
  const roof1 = new THREE.Mesh(track(new THREE.ConeGeometry(width * 0.78, 1.65 * s, 4)), materials.roof);
  roof1.position.set(0, roofBeamY + 1.05 * s, -0.02 * s);
  roof1.rotation.y = Math.PI * 0.25;
  roof1.scale.z = depth / width;
  roof1.castShadow = true;
  root.add(roof1);
  const roof2 = new THREE.Mesh(track(new THREE.ConeGeometry(width * 0.53, 1.2 * s, 4)), materials.roof);
  roof2.position.set(0, roofBeamY + 2.05 * s, -0.02 * s);
  roof2.rotation.y = Math.PI * 0.25;
  roof2.scale.z = depth / width;
  roof2.castShadow = true;
  root.add(roof2);

  // Dark recessed sanctum doorway and a raised lintel.
  addBox(root, track, materials.dark, [1.55 * s, 2.45 * s, 0.10 * s], [0, floorY + slabT + 1.22 * s, -depth * 0.30 - wallT * 0.56]);
  addBox(root, track, materials.trim, [2.1 * s, 0.28 * s, 0.55 * s], [0, floorY + slabT + 2.62 * s, -depth * 0.30]);

  // Front approach steps; each tread overlaps the next by a small safe amount.
  const steps = 5;
  const stepRise = floorY / steps;
  for (let i = 0; i < steps; i++) {
    const tread = new THREE.Mesh(track(new THREE.BoxGeometry(width * 0.34, stepRise + 0.025 * s, 0.72 * s)), materials.stone);
    tread.position.set(0, (i + 0.5) * stepRise, depth * 0.5 + (steps - i - 0.5) * 0.62 * s);
    tread.castShadow = true;
    tread.receiveShadow = true;
    root.add(tread);
  }
}

function createSnowPatch(
  world: IslandWorld,
  track: Track,
  centerX: number,
  centerZ: number,
  radiusX: number,
  radiusZ: number,
  seed: number,
): THREE.Mesh {
  const rings = 12;
  const slices = 48;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let ring = 0; ring <= rings; ring++) {
    const r = ring / rings;
    for (let i = 0; i <= slices; i++) {
      const a = (i / slices) * Math.PI * 2;
      const wobble = 1 + 0.055 * Math.sin(a * 5 + seed) + 0.032 * Math.cos(a * 9 - seed * 0.7);
      const x = centerX + Math.cos(a) * radiusX * r * wobble;
      const z = centerZ + Math.sin(a) * radiusZ * r * wobble;
      const y = world.terrainHeightAt(x, z) + 0.16 + 0.04 * Math.sin(a * 3 + seed) * r;
      positions.push(x, y, z);
    }
  }
  for (let ring = 0; ring < rings; ring++) {
    for (let i = 0; i < slices; i++) {
      const a = ring * (slices + 1) + i;
      const b = a + slices + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geometry = track(new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const material = track(new THREE.MeshStandardMaterial({
    color: 0xf1f4f1,
    roughness: 0.94,
    metalness: 0,
    side: THREE.DoubleSide,
  }));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

function createCascadeSheet(
  track: Track,
  start: THREE.Vector3,
  end: THREE.Vector3,
  width: number,
  seed: number,
): THREE.Mesh {
  const along = 28;
  const across = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const direction = end.clone().sub(start);
  for (let i = 0; i <= along; i++) {
    const t = i / along;
    const center = start.clone().lerp(end, t);
    const edgeWave = Math.sin(t * Math.PI * 5 + seed) * 0.22 + Math.sin(t * Math.PI * 11 + seed * 0.6) * 0.09;
    for (let j = 0; j <= across; j++) {
      const u = j / across;
      const edge = (u - 0.5) * (width + edgeWave * (Math.abs(u - 0.5) * 2));
      const streak = Math.sin(u * 47 + t * 31 + seed) * 0.035 + Math.sin(u * 83 - t * 17) * 0.018;
      positions.push(center.x + direction.x * 0.025 + streak, center.y + Math.sin(t * Math.PI) * 0.08, center.z + edge);
      uvs.push(u * 2.5, t * 3.5);
    }
  }
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j;
      const b = a + across + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geometry = track(new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const material = track(new THREE.MeshPhysicalMaterial({
    color: 0x9bdce8,
    roughness: 0.14,
    metalness: 0.02,
    transmission: 0.22,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
  }));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.renderOrder = 3;
  return mesh;
}

function createStreamRibbon(
  world: IslandWorld,
  track: Track,
  points: THREE.Vector3[],
  width: number,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.35);
  const segments = 96;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    for (let edge = 0; edge <= 1; edge++) {
      const offset = (edge - 0.5) * width * (0.94 + 0.06 * Math.sin(t * 31 + edge));
      const x = p.x + side.x * offset;
      const z = p.z + side.z * offset;
      const y = Math.max(p.y, world.terrainHeightAt(x, z) + 0.19);
      positions.push(x, y, z);
      uvs.push(edge, t * 12);
    }
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const geometry = track(new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const material = track(new THREE.MeshPhysicalMaterial({
    color: 0x4eabb4,
    roughness: 0.2,
    metalness: 0.02,
    transparent: true,
    opacity: 0.78,
    transmission: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
    clearcoat: 0.7,
    clearcoatRoughness: 0.16,
  }));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'waterfall-to-river-surface-ribbon';
  mesh.receiveShadow = true;
  mesh.renderOrder = 2;
  return mesh;
}

function createCliffBackdrop(
  track: Track,
  centerX: number,
  centerZ: number,
  topY: number,
  bottomY: number,
  width: number,
): THREE.Mesh {
  const height = Math.max(8, topY - bottomY + 3.5);
  const geometry = track(new THREE.PlaneGeometry(width, height, 32, 12));
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const strata = Math.sin(x * 0.16 + y * 0.09) * 0.52 + Math.sin(x * 0.37 - y * 0.21) * 0.18;
    position.setXYZ(i, centerX + x, (topY + bottomY) * 0.5 + y, centerZ + strata);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const material = track(new THREE.MeshStandardMaterial({
    color: 0x686a63,
    roughness: 0.96,
    metalness: 0.01,
    side: THREE.DoubleSide,
  }));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'waterfall-weathered-cliff-face';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createPool(track: Track, x: number, y: number, z: number, rx: number, rz: number): THREE.Group {
  const group = new THREE.Group();
  const waterMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x3c9ca9, roughness: 0.19, metalness: 0.02,
    transparent: true, opacity: 0.84, transmission: 0.18,
    clearcoat: 0.82, clearcoatRoughness: 0.1,
  }));
  const pool = new THREE.Mesh(track(new THREE.CircleGeometry(1, 48)), waterMat);
  pool.rotation.x = -Math.PI / 2;
  pool.scale.set(rx, rz, 1);
  pool.position.y = y;
  pool.receiveShadow = true;
  group.add(pool);

  const foamMat = track(new THREE.MeshBasicMaterial({ color: 0xe6f4f3, transparent: true, opacity: 0.62, side: THREE.DoubleSide }));
  const foam = new THREE.Mesh(track(new THREE.TorusGeometry(Math.min(rx, rz) * 0.78, 0.12, 6, 64)), foamMat);
  foam.rotation.x = Math.PI / 2;
  foam.scale.set(rx / Math.min(rx, rz), rz / Math.min(rx, rz), 1);
  foam.position.y = y + 0.035;
  group.add(foam);
  group.position.set(x, 0, z);
  return group;
}

export function getWaterfallCascadeProfile(world: IslandWorld): {
  sourceY: number;
  intermediateY: number;
  lowerY: number;
} {
  const wf = MOUNTAIN_LANDMARK_LAYOUT.waterfall;
  const sourceY = world.terrainHeightAt(wf.sourceX, wf.z) + 1.15;
  const intermediateY = Math.max(world.terrainHeightAt(wf.midX, wf.z) + 0.55, sourceY - 11.5);
  // The lower receiving pool must sit on its sampled rock basin; the lower fall may be taller than the upper fall.
  const lowerY = world.terrainHeightAt(wf.lowerX, wf.z) + 0.48;
  return { sourceY, intermediateY, lowerY };
}

function addTempleFlowerGarden(group: THREE.Group, track: Track, world: IslandWorld): void {
  const meadow = new THREE.Group();
  meadow.name = 'small-temple-flower-meadow';
  const flowerCount = 156;
  const stemGeo = track(new THREE.CylinderGeometry(0.018, 0.028, 0.48, 5));
  const leafGeo = track(new THREE.SphereGeometry(0.11, 6, 5));
  const petalGeo = track(new THREE.SphereGeometry(0.105, 7, 5));
  const centerGeo = track(new THREE.SphereGeometry(0.075, 7, 5));
  const stemMat = track(new THREE.MeshStandardMaterial({ color: 0x426d32, roughness: 0.9 }));
  const leafMat = track(new THREE.MeshStandardMaterial({ color: 0x5b8d3d, roughness: 0.86 }));
  const petalMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, vertexColors: true }));
  const centerMat = track(new THREE.MeshStandardMaterial({ color: 0xe6bd45, roughness: 0.66 }));
  const stems = track(new THREE.InstancedMesh(stemGeo, stemMat, flowerCount));
  const leaves = track(new THREE.InstancedMesh(leafGeo, leafMat, flowerCount * 2));
  const petals = track(new THREE.InstancedMesh(petalGeo, petalMat, flowerCount * 5));
  const centers = track(new THREE.InstancedMesh(centerGeo, centerMat, flowerCount));
  const dummy = new THREE.Object3D();
  const palette = [0xf0e6c9, 0xf4d8df, 0xe7b7ce, 0xf1c85c, 0xc8d9ec, 0xd9e8b2];
  let leafIndex = 0;
  let petalIndex = 0;
  for (let i = 0; i < flowerCount; i++) {
    const angle = i * 2.399963;
    const radius = 9.2 + ((i * 17) % 97) / 97 * 12.5;
    const x = MOUNTAIN_LANDMARK_LAYOUT.smallTemple.x + Math.cos(angle) * radius;
    const z = MOUNTAIN_LANDMARK_LAYOUT.smallTemple.z + Math.sin(angle) * radius * 0.76;
    const y = world.terrainHeightAt(x, z);
    const height = 0.38 + (i % 5) * 0.055;
    dummy.position.set(x, y + height * 0.5, z);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.set(0.9 + (i % 3) * 0.12, height / 0.48, 0.9 + (i % 3) * 0.12);
    dummy.updateMatrix();
    stems.setMatrixAt(i, dummy.matrix);
    for (let leaf = 0; leaf < 2; leaf++) {
      dummy.position.set(x + Math.cos(angle + leaf * Math.PI) * 0.10, y + height * (0.32 + leaf * 0.2), z + Math.sin(angle + leaf * Math.PI) * 0.10);
      dummy.rotation.set(0.45 * (leaf ? -1 : 1), angle + leaf * Math.PI, 0.28 * (leaf ? -1 : 1));
      dummy.scale.set(1.2, 0.65, 0.55);
      dummy.updateMatrix();
      leaves.setMatrixAt(leafIndex++, dummy.matrix);
    }
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      dummy.position.set(x + Math.cos(a) * 0.105, y + height + 0.015, z + Math.sin(a) * 0.105);
      dummy.rotation.set(0.12, a, 0.18 * Math.sin(a));
      dummy.scale.set(1.0, 0.62, 1.75);
      dummy.updateMatrix();
      petals.setMatrixAt(petalIndex, dummy.matrix);
      petals.setColorAt(petalIndex, new THREE.Color(palette[(i + Math.floor(i / 7)) % palette.length]));
      petalIndex++;
    }
    dummy.position.set(x, y + height + 0.02, z);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    centers.setMatrixAt(i, dummy.matrix);
  }
  for (const mesh of [stems, leaves, petals, centers]) {
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = true;
    meadow.add(mesh);
  }
  if (petals.instanceColor) petals.instanceColor.needsUpdate = true;
  group.add(meadow);
}

export type MountainLandmarksHandle = {
  group: THREE.Group;
  update: (timeSec: number) => void;
};

export function createMountainLandmarks(world: IslandWorld, track: Track): MountainLandmarksHandle {
  const group = new THREE.Group();
  group.name = 'coxs-alpine-mountain-landmarks';

  const stone = makeStandard(track, 0xaaa99f, 0.88);
  const trim = makeStandard(track, 0xd2c9b6, 0.76);
  const roof = makeStandard(track, 0x536b70, 0.78);
  const dark = makeStandard(track, 0x292d2b, 0.94);
  const snow = [
    createSnowPatch(world, track, 110, -205, 78, 58, 1.2),
    createSnowPatch(world, track, 158, -224, 38, 27, 3.4),
    createSnowPatch(world, track, 185, -205, 24, 36, 5.1),
    createSnowPatch(world, track, 238, -205, 23, 31, 6.2),
    createSnowPatch(world, track, 80, -252, 31, 23, 7.3),
  ];
  for (const patch of snow) group.add(patch);

  // Large snowy-side temple and the smaller green-side temple share the same grounded construction.
  const largeTemple = new THREE.Group();
  addTemple(largeTemple, track, MOUNTAIN_LANDMARK_LAYOUT.largeTemple.scale, true, { stone, trim, roof, dark });
  largeTemple.position.set(
    MOUNTAIN_LANDMARK_LAYOUT.largeTemple.x,
    world.terrainHeightAt(MOUNTAIN_LANDMARK_LAYOUT.largeTemple.x, MOUNTAIN_LANDMARK_LAYOUT.largeTemple.z),
    MOUNTAIN_LANDMARK_LAYOUT.largeTemple.z,
  );
  largeTemple.rotation.y = MOUNTAIN_LANDMARK_LAYOUT.largeTemple.yaw;
  largeTemple.name = 'large-snow-mountain-temple';
  group.add(largeTemple);

  const smallTemple = new THREE.Group();
  addTemple(smallTemple, track, MOUNTAIN_LANDMARK_LAYOUT.smallTemple.scale, false, { stone, trim, roof, dark });
  smallTemple.position.set(
    MOUNTAIN_LANDMARK_LAYOUT.smallTemple.x,
    world.terrainHeightAt(MOUNTAIN_LANDMARK_LAYOUT.smallTemple.x, MOUNTAIN_LANDMARK_LAYOUT.smallTemple.z),
    MOUNTAIN_LANDMARK_LAYOUT.smallTemple.z,
  );
  smallTemple.rotation.y = MOUNTAIN_LANDMARK_LAYOUT.smallTemple.yaw;
  smallTemple.name = 'small-green-mountain-temple';
  group.add(smallTemple);
  addTempleFlowerGarden(group, track, world);

  // Two separate falling sheets and two receiving pools. The water is anchored to sampled cliff heights.
  const wf = MOUNTAIN_LANDMARK_LAYOUT.waterfall;
  const cascadeProfile = getWaterfallCascadeProfile(world);
  const topY = cascadeProfile.sourceY;
  const midY = cascadeProfile.intermediateY;
  const lowY = cascadeProfile.lowerY;
  const source = new THREE.Vector3(wf.sourceX, topY, wf.z);
  const cliffFace = createCliffBackdrop(track, (wf.sourceX + wf.lowerX) * 0.5, wf.z - 1.15, topY + 1.8, lowY - 2.5, wf.lowerX - wf.sourceX + 16);
  group.add(cliffFace);
  const middle = new THREE.Vector3(wf.midX, midY, wf.z);
  const lower = new THREE.Vector3(wf.lowerX, lowY, wf.z);

  const sourceSpring = new THREE.Group();
  const springRockColors = [0x777e7a, 0x666e6c, 0x89877e, 0x59625f];
  const springRockMats = springRockColors.map((color) => makeStandard(track, color, 0.9));
  // Layered, irregular boulders form a natural overhang across the spring mouth.
  // The cascade begins behind this lip so water visibly emerges from the dark gaps underneath.
  for (let i = 0; i < 15; i++) {
    const lane = i % 5;
    const row = Math.floor(i / 5);
    const rock = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(0.92 + (i % 4) * 0.24, 2)),
      springRockMat.clone(),
    );
    (rock.material as THREE.MeshStandardMaterial).color.setHex(springRockColors[i % springRockColors.length]);
    const z = source.z - 5.2 + lane * 2.6 + (row % 2) * 0.35;
    const x = source.x + (row - 1) * 1.15 + Math.sin(i * 1.7) * 0.28;
    rock.position.set(x, topY - 0.48 + (row === 1 ? 0.52 : 0) + (lane % 2) * 0.12, z);
    rock.scale.set(1.45 + (i % 3) * 0.22, 0.85 + (i % 4) * 0.13, 1.12 + (i % 2) * 0.16);
    rock.castShadow = true;
    rock.receiveShadow = true;
    sourceSpring.add(rock);
  }
  group.add(sourceSpring);

  const upperPool = createPool(track, middle.x + 1.6, midY - 0.12, middle.z, 7.8, 5.4);
  upperPool.name = 'waterfall-intermediate-pool';
  const lowerPool = createPool(track, lower.x + 2.0, lowY - 0.12, lower.z, 10.4, 7.2);
  lowerPool.name = 'waterfall-plunge-pool';
  group.add(upperPool, lowerPool);

  const upperSheet = createCascadeSheet(track, source, new THREE.Vector3(middle.x, midY + 0.25, middle.z), wf.width, 1.7);
  upperSheet.name = 'waterfall-upper-cascade-sheet';
  const lowerSheet = createCascadeSheet(track, new THREE.Vector3(middle.x + 3.5, midY + 0.18, middle.z + 0.15), new THREE.Vector3(lower.x, lowY + 0.22, lower.z), wf.width * 0.86, 4.9);
  lowerSheet.name = 'waterfall-lower-cascade-sheet';
  group.add(upperSheet, lowerSheet);

  // A shallow rock-lined runout visually carries the lower pool toward the existing upper river.
  const riverJoinX = riverCenterX(-140);
  const runout = createStreamRibbon(world, track, [
    new THREE.Vector3(lower.x + 7, lowY + 0.12, lower.z + 1.2),
    new THREE.Vector3(410, lowY - 0.7, -170),
    new THREE.Vector3(430, lowY - 1.5, -100),
    new THREE.Vector3(430, lowY - 2.0, -60),
    new THREE.Vector3(350, lowY - 3.0, -20),
    new THREE.Vector3(250, lowY - 4.0, -20),
    new THREE.Vector3(150, lowY - 5.0, -20),
    new THREE.Vector3(60, lowY - 6.0, -30),
    new THREE.Vector3(-20, lowY - 6.5, -60),
    new THREE.Vector3(-40, lowY - 6.8, -90),
    new THREE.Vector3(riverJoinX, RIVER_LEVEL + 0.16, -140),
  ], 3.6);
  runout.name = 'waterfall-river-runout';
  group.add(runout);

  // Small fixed foam clusters at both impacts, not an unbounded particle emitter.
  const foamMat = makeStandard(track, 0xe7f4f2, 0.42);
  for (const [p, radius] of [[middle, 1.45], [lower, 2.0]] as Array<[THREE.Vector3, number]>) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const foam = new THREE.Mesh(track(new THREE.SphereGeometry(radius * 0.32, 8, 6)), foamMat);
      foam.position.set(p.x + Math.cos(a) * radius, p.y + 0.08, p.z + Math.sin(a) * radius * 0.65);
      foam.scale.y = 0.16;
      group.add(foam);
    }
  }

  return {
    group,
    update(timeSec): void {
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 1.8);
      upperPool.scale.setScalar(1 + pulse * 0.006);
      lowerPool.scale.setScalar(1 + Math.sin(timeSec * 1.35 + 0.7) * 0.008);
      if (upperSheet.material instanceof THREE.MeshPhysicalMaterial) upperSheet.material.opacity = 0.72 + pulse * 0.06;
      if (lowerSheet.material instanceof THREE.MeshPhysicalMaterial) lowerSheet.material.opacity = 0.72 + (1 - pulse) * 0.06;
    },
  };
}
