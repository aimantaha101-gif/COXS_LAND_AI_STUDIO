// Advanced Realistic World Overhaul renderer for COX'S LAND:
// - Integrated Sitakunda-inspired mountain terrain (detached fake volcano/snowPeak cones removed)
// - Continuous central river flowing straight into a flaring Bay of Bengal estuary
// - GPU-accelerated ShaderMaterial ocean with multi-layer waves, Fresnel reflection & synchronized white shoreline foam
// - Fine-grain sand/soil/rock bump-mapped terrain with wet reflective shoreline sand
// - 11-blade curved grass clumps with root-to-tip shading, feathered palm fronds, Jhau pine cards, dense jungle
// - 3 distinct noise-eroded boulder geometries for beach rocks (dry & intertidal), cliffs & river stones
// - Paved asphalt roads with curbs/markings, Dolphin Mor roundabout with sculpted 3D leaping dolphins, Tourist Police Box
// - Open Army Camp main gate + 3 composite humanoid armed guards with patrol & muzzle-flash states
// - Soft feathered layered cloud canopy & smooth GLSL sky dome
// Only src/engine/render imports Three.js.
import * as THREE from 'three';
import type { QualityProfile } from '../../core/config.ts';
import type { LightingSnapshot } from '../../systems/match/matchClock.ts';
import {
  ARMY_CAMP_POI,
  BRIDGE_DEF,
  OFFSHORE_BRIDGE_DEF,
  RIVER_LEVEL,
  SEA_LEVEL,
  riverCenterX,
  type IslandWorld,
  type PropPlacement,
} from '../../systems/world/islandWorld.ts';
import type {
  AbandonedVehicleDef,
  ArmyGuardDef,
  BeachFurnitureDef,
  BuildingDef,
  DolphinMorDef,
  PavedRoadDef,
  StreetPropDef,
} from '../../systems/world/worldStructures.ts';
import { createHumanoidRig, type HumanoidRig } from './humanoidMesh.ts';
import type { HitReactionProfile } from '../../systems/combat/hitReactionProfiles.ts';
import type { CombatDeathStyle, CombatVector3 } from '../../core/combatContracts.ts';
import { createCommercialAircraft } from './aircraftModels.ts';
import { createRealisticRoadMaterial } from './realisticRoadSystem.ts';
import { createWeatherSurfaceSystem } from './weatherSurface.ts';
import {
  createBeachSandPBRTextures,
  createCoastalRockPBRTextures,
  createTerrainWetSandMaterial,
  createWetCoastalRockMaterial,
} from './materialLibrary.ts';
import {
  applyWindSway,
  buildErodedCoastalRock,
  buildDetailedFruitTreeGeometry,
  buildDetailedShrubGeometry,
  buildNaturalPalmCrown,
  buildNaturalPalmTrunk,
  buildPalmCoconutCluster,
  buildRealisticJhauTree,
  createGroundSpeciesGeometries,
  createWindUniforms,
} from './realisticVegetation.ts';
import { createShorelineInteraction, type ShorelineSystem } from './shorelineInteraction.ts';
import {
  createAsphaltRoadTexture,
  createCasuarinaNeedleTexture,
  createCloudPuffTexture,
  createFlowingRiverTexture,
  createPalmBarkTexture,
  createPalmFrondTexture,
  createSecurityFenceTexture,
  createSignTexture,
} from './textures.ts';
import { createWaterSurface } from './waterSurface.ts';
import { createMountainLandmarks } from './mountainLandmarks.ts';
import { createWildlifeAndWreck } from './wildlifeAndWreck.ts';
import { buildDetailedBanyanTree, buildDetailedBambooTree, buildDetailedCanopyTree } from './treeDetailModels.ts';
import type { VegetationForm } from '../../systems/world/bangladeshGroundVegetation.ts';

export type GuardVisualState = {
  id: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  alive: boolean;
  alerted: boolean;
  firing: boolean;
  speedNorm: number;
  hitReaction?: HitReactionProfile | null;
  hitReactionElapsedSeconds?: number;
  dying?: boolean;
  deathDirection?: CombatVector3;
  deathElapsedSeconds?: number;
  deathDurationSeconds?: number;
  deathStyle?: CombatDeathStyle;
};

function mergeGeometriesSimple(geos: THREE.BufferGeometry[], includeUv = false, includeColor = false): THREE.BufferGeometry {
  let totalVerts = 0;
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of nonIndexed) totalVerts += g.attributes.position.count;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = includeUv ? new Float32Array(totalVerts * 2) : null;
  const colors = includeColor ? new Float32Array(totalVerts * 3) : null;

  let offset = 0;
  for (const g of nonIndexed) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const count = g.attributes.position.count;
    positions.set(g.attributes.position.array as Float32Array, offset * 3);
    normals.set(g.attributes.normal.array as Float32Array, offset * 3);
    if (uvs && g.attributes.uv) uvs.set(g.attributes.uv.array as Float32Array, offset * 2);
    if (colors && g.attributes.color) colors.set(g.attributes.color.array as Float32Array, offset * 3);
    offset += count;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (uvs) merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (colors) merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return merged;
}



function buildBanyanTrunkGeometry(): THREE.BufferGeometry {
  const main = new THREE.CylinderGeometry(0.68, 1.18, 5.0, 9);
  main.translate(0, 2.5, 0);
  const parts: THREE.BufferGeometry[] = [main];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const root = new THREE.CylinderGeometry(0.11, 0.22, 4.7, 6);
    root.rotateZ((i % 2 === 0 ? 1 : -1) * 0.12);
    root.translate(Math.cos(a) * 2.35, 2.3, Math.sin(a) * 2.35);
    parts.push(root);
  }
  return mergeGeometriesSimple(parts);
}

function buildOrganicCanopyGeometry(lobes: Array<[number, number, number, number, number, number]>): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < lobes.length; i++) {
    const [r, sx, sy, sz, ox, oy] = lobes[i];
    const g = new THREE.IcosahedronGeometry(r, 1);
    const pos = g.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v);
      const y = pos.getY(v);
      const z = pos.getZ(v);
      const n = 0.88 + Math.sin(x * 2.3 + i) * Math.cos(z * 2.1 - i) * 0.16;
      pos.setXYZ(v, x * sx * n + ox, y * sy * n + oy, z * sz * n + (i % 2 === 0 ? 0.6 : -0.6));
    }
    g.computeVertexNormals();
    parts.push(g);
  }
  return mergeGeometriesSimple(parts);
}

function buildBambooCulmsGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const h = 6.8 + (i % 3) * 0.9;
    const culm = new THREE.CylinderGeometry(0.075, 0.13, h, 6);
    culm.translate(0, h * 0.5, 0);
    culm.rotateZ((i % 2 === 0 ? 1 : -1) * 0.085);
    culm.rotateY(a);
    culm.translate(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5);
    parts.push(culm);
  }
  return mergeGeometriesSimple(parts);
}

function buildKeyaGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const blade = new THREE.PlaneGeometry(0.32, 2.3, 1, 3);
    const pos = blade.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v) + 1.15;
      const t = y / 2.3;
      pos.setX(v, pos.getX(v) * (1 - t * 0.85));
      pos.setZ(v, t * t * 0.72);
      pos.setY(v, y);
    }
    blade.rotateX(0.32 + (i % 2) * 0.2);
    blade.rotateY(a);
    blade.computeVertexNormals();
    parts.push(blade);
  }
  return mergeGeometriesSimple(parts);
}



function applyInstances(
  mesh: THREE.InstancedMesh,
  items: readonly PropPlacement[],
  palette: readonly number[],
  sinkOffset = 0,
): void {
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    dummy.position.set(item.x, item.y + sinkOffset, item.z);
    dummy.rotation.set(item.leanX, item.yaw, item.leanZ);
    dummy.scale.setScalar(item.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    if (palette.length > 0) {
      const idx = Math.min(palette.length - 1, Math.floor(item.tint * palette.length));
      color.setHex(palette[idx]);
      color.offsetHSL((item.tint - 0.5) * 0.025, 0, (item.tint - 0.5) * 0.075);
      mesh.setColorAt(i, color);
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}

function buildTerrainMesh(
  world: IslandWorld,
  shoreline: ShorelineSystem,
  weatherSurface: ReturnType<typeof createWeatherSurfaceSystem>,
  maxAnisotropy: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Mesh {
  const size = 1600;
  // 400 subdivisions retain ~4m terrain cells after the island footprint expansion,
  // materially improving ridge silhouettes and foot-contact visual fidelity without an excessive mobile vertex budget.
  const segments = 400;
  const geo = track(new THREE.PlaneGeometry(size, size, segments, segments));
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();

  // Calibrated natural Cox's Bazar coastal palette (dynamic wetness handled per-pixel by materialLibrary).
  const deepSand = new THREE.Color(0x9b8256);
  const lowerSand = new THREE.Color(0xd2bc92);
  const drySand = new THREE.Color(0xe8d5ab);
  const riverBed = new THREE.Color(0x887756);
  const roadShoulder = new THREE.Color(0x7c7465);
  const campPad = new THREE.Color(0x76746c);
  const coastGrass = new THREE.Color(0x638e43);
  const lushGrass = new THREE.Color(0x3a6f31);
  const forestFloor = new THREE.Color(0x2a4e23);
  const mountainMoss = new THREE.Color(0x425e33);
  const rockGray = new THREE.Color(0x726b5f);
  const rockDark = new THREE.Color(0x4e4a43);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = world.terrainHeightAt(x, z);
    pos.setY(i, y);

    const surface = world.surfaceAt(x, z);
    const slope = world.slopeAt(x, z);
    // World-space multi-frequency color breakup avoids broad, uniform terrain patches.
    // Keep variation deterministic and low amplitude so it reads as natural soil, not camouflage noise.
    const macro = (
      Math.sin(x * 0.021 + Math.cos(z * 0.013) * 1.7) *
      Math.cos(z * 0.024 - Math.sin(x * 0.017) * 1.3)
    ) * 0.055;
    const medium = Math.sin(x * 0.083 + z * 0.061) * Math.cos(z * 0.071 - x * 0.047) * 0.026;
    const micro = Math.sin(x * 0.21 + z * 0.17) * 0.014 + Math.sin(x * 0.37 - z * 0.29) * 0.008;
    const strata = Math.sin(y * 0.82 + x * 0.018 - z * 0.014) * 0.018;
    const slopeExposure = THREE.MathUtils.clamp((slope - 0.22) / 0.9, 0, 1);

    if (surface === 'campPad') c.copy(campPad);
    else if (surface === 'road') c.copy(roadShoulder);
    else if (surface === 'river') c.copy(riverBed);
    else if (y < -1.6) c.copy(deepSand);
    else if (y < 0.75) c.lerpColors(lowerSand, drySand, THREE.MathUtils.clamp((y + 0.55) / 1.3, 0, 1));
    else if (surface === 'beach') c.copy(drySand);
    else if (surface === 'rock' || y > 26) {
      const strata = (Math.sin(y * 1.4) * 0.5 + 0.5) * 0.35;
      c.lerpColors(rockGray, rockDark, THREE.MathUtils.clamp((y - 20) / 18 + strata, 0, 1));
    } else if (surface === 'hill') c.lerpColors(lushGrass, mountainMoss, THREE.MathUtils.clamp((y - 12) / 14, 0, 1));
    else if (surface === 'forest') c.lerpColors(lushGrass, forestFloor, 0.58);
    else c.lerpColors(coastGrass, lushGrass, THREE.MathUtils.clamp((y - 2.6) / 9.5, 0, 1));

    if (slope > 0.28 && y > 2.0 && surface !== 'road' && surface !== 'campPad') {
      // Exposed convex slopes reveal mineral soil/rock; sheltered slopes retain more vegetation.
      c.lerp(rockGray, slopeExposure * THREE.MathUtils.clamp((y - 3.0) / 24, 0.08, 0.72));
    }
    if (surface === 'hill' || surface === 'rock') c.offsetHSL(0, -0.025, strata);

    // Subtle elevation-aware tonal separation makes ridges, shoulders and hollows readable at distance.
    const elevationShade = THREE.MathUtils.clamp((y - 3.0) / 42, -0.18, 0.18) * 0.11;
    c.offsetHSL(0, 0, macro + medium + micro + elevationShade);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const sandTexSet = track(createBeachSandPBRTextures(maxAnisotropy, 56));
  const mat = track(createTerrainWetSandMaterial(shoreline, sandTexSet, weatherSurface));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function buildPavedRoadMesh(
  road: PavedRoadDef,
  world: IslandWorld,
  roadMaterial: THREE.Material,
  curbMat: THREE.Material,
  sidewalkMat: THREE.Material,
  shoulderMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Group {
  const group = new THREE.Group();
  const curvePts = road.points.map((p) => new THREE.Vector3(p.x, world.terrainHeightAt(p.x, p.z) + 0.14, p.z));
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const segs = Math.max(16, Math.ceil(curve.getLength() / 4));
  const hw = road.width * 0.5;

  const buildStrip = (offsetHalfW: number, extraW: number, yOff: number, mat: THREE.Material, repeatLen: number) => {
    const positions = new Float32Array((segs + 1) * 2 * 3);
    const uvs = new Float32Array((segs + 1) * 2 * 2);
    const indices: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const rx = -tan.z;
      const rz = tan.x;
      const rLen = Math.hypot(rx, rz) || 1;
      const nx = rx / rLen;
      const nz = rz / rLen;

      const xL = p.x + nx * (offsetHalfW - extraW * 0.5);
      const zL = p.z + nz * (offsetHalfW - extraW * 0.5);
      const xR = p.x + nx * (offsetHalfW + extraW * 0.5);
      const zR = p.z + nz * (offsetHalfW + extraW * 0.5);
      const yBase = Math.max(world.terrainHeightAt(xL, zL), world.terrainHeightAt(xR, zR)) + yOff;

      const v = i * 2;
      positions[v * 3] = xL;
      positions[v * 3 + 1] = yBase;
      positions[v * 3 + 2] = zL;
      uvs[v * 2] = 0;
      uvs[v * 2 + 1] = (t * curve.getLength()) / repeatLen;

      positions[(v + 1) * 3] = xR;
      positions[(v + 1) * 3 + 1] = yBase;
      positions[(v + 1) * 3 + 2] = zR;
      uvs[(v + 1) * 2] = 1;
      uvs[(v + 1) * 2 + 1] = (t * curve.getLength()) / repeatLen;

      if (i < segs) indices.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
    }

    const g = track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, mat);
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  buildStrip(0, road.width, 0.14, roadMaterial, 12);

  // Concrete curbs flanking both road edges.
  buildStrip(-hw - 0.18, 0.36, 0.2, curbMat, 8);
  buildStrip(hw + 0.18, 0.36, 0.2, curbMat, 8);

  if (road.hasSidewalks) {
    buildStrip(-hw - 1.15, 1.65, 0.22, sidewalkMat, 8);
    buildStrip(hw + 1.15, 1.65, 0.22, sidewalkMat, 8);
  } else {
    // Rural/highway shoulders: compacted local gravel and dusty laterite, not urban concrete footpaths.
    buildStrip(-hw - 0.72, 0.72, 0.11, shoulderMat, 8);
    buildStrip(hw + 0.72, 0.72, 0.11, shoulderMat, 8);
  }
  return group;
}

function buildDolphinMorLandmark(
  dm: DolphinMorDef,
  world: IslandWorld,
  roadMaterial: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Group {
  const g = new THREE.Group();
  const baseY = Math.max(2.0, world.terrainHeightAt(dm.cx, dm.cz));
  g.position.set(dm.cx, baseY, dm.cz);

  const asphaltMat = roadMaterial;
  const curbMat = track(new THREE.MeshStandardMaterial({ color: 0xd9d5cc, roughness: 0.82 }));
  const grassMat = track(new THREE.MeshStandardMaterial({ color: 0x3f7b3a, roughness: 0.92 }));
  const waterMat = track(new THREE.MeshStandardMaterial({ color: 0x2ba4be, roughness: 0.14, metalness: 0.12 }));
  const dolphinMat = track(new THREE.MeshStandardMaterial({ color: 0xcfe2f2, roughness: 0.24, metalness: 0.35 }));
  const darkMetal = track(new THREE.MeshStandardMaterial({ color: 0x2b3440, roughness: 0.45, metalness: 0.65 }));

  // Outer asphalt roundabout ring.
  const ringGeo = track(new THREE.RingGeometry(dm.innerRadius, dm.outerRadius, 40));
  ringGeo.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(ringGeo, asphaltMat);
  ring.position.y = 0.16;
  ring.receiveShadow = true;
  g.add(ring);

  // Outer & inner concrete curbs.
  const innerCurb = new THREE.Mesh(track(new THREE.CylinderGeometry(dm.innerRadius, dm.innerRadius + 0.25, 0.42, 32)), curbMat);
  innerCurb.position.y = 0.21;
  g.add(innerCurb);

  // Landscaped central grass mound & fountain pool.
  const grassDisk = new THREE.Mesh(track(new THREE.CylinderGeometry(dm.innerRadius - 0.35, dm.innerRadius - 0.35, 0.46, 32)), grassMat);
  grassDisk.position.y = 0.23;
  g.add(grassDisk);

  const basin = new THREE.Mesh(track(new THREE.CylinderGeometry(4.2, 4.5, 0.65, 28)), curbMat);
  basin.position.y = 0.56;
  g.add(basin);

  const pool = new THREE.Mesh(track(new THREE.CylinderGeometry(3.8, 3.8, 0.15, 28)), waterMat);
  pool.position.y = 0.85;
  g.add(pool);

  // Central pedestal supporting the iconic Cox's Bazar Dolphin Mor leaping dolphins sculpture.
  const ped = new THREE.Mesh(track(new THREE.CylinderGeometry(1.15, 1.5, 1.9, 12)), curbMat);
  ped.position.y = 1.6;
  ped.castShadow = true;
  g.add(ped);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const dGroup = new THREE.Group();
    dGroup.rotation.y = a;

    const arc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 2.1, -1.2),
      new THREE.Vector3(0.85, 3.6 + (i === 0 ? 0.9 : 0), -0.35),
      new THREE.Vector3(1.15, 4.45 + (i === 0 ? 1.15 : 0), 0.75),
      new THREE.Vector3(0.9, 3.4 + (i === 0 ? 0.8 : 0), 1.45),
    ]);
    const body = new THREE.Mesh(track(new THREE.TubeGeometry(arc, 14, 0.28, 8, false)), dolphinMat);
    body.castShadow = true;
    dGroup.add(body);

    const snout = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.72, 8)), dolphinMat);
    snout.position.set(0.9, 3.2 + (i === 0 ? 0.8 : 0), 1.65);
    snout.rotation.x = Math.PI * 0.78;
    dGroup.add(snout);

    const fin = new THREE.Mesh(track(new THREE.ConeGeometry(0.22, 0.56, 4)), dolphinMat);
    fin.position.set(1.05, 4.65 + (i === 0 ? 1.15 : 0), 0.55);
    fin.rotation.x = -0.35;
    dGroup.add(fin);

    g.add(dGroup);
  }

  // Zebra crosswalk stripes on 4 approaches + roadside sign.
  const stripeMat = track(new THREE.MeshBasicMaterial({ color: 0xf4f6f8, polygonOffset: true, polygonOffsetFactor: -2 }));
  const stripeGeo = track(new THREE.PlaneGeometry(0.55, 2.8));
  stripeGeo.rotateX(-Math.PI / 2);
  for (let side = 0; side < 4; side++) {
    const sg = new THREE.Group();
    sg.rotation.y = (side * Math.PI) / 2;
    for (let s = -2.4; s <= 2.4; s += 1.2) {
      const m = new THREE.Mesh(stripeGeo, stripeMat);
      m.position.set(s, 0.19, dm.outerRadius + 1.1);
      sg.add(m);
    }
    g.add(sg);
  }

  // Bilingual landmark signboard.
  const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.12, 3.6, 6)), darkMetal);
  pole.position.set(dm.innerRadius - 0.8, 1.8, -dm.innerRadius + 1.8);
  g.add(pole);
  const signTex = track(createSignTexture('ডলফিন মোড়', 'DOLPHIN MOR ROUNDABOUT', '#123e68', '#f8fafc', '#f5b041'));
  const board = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.15, 0.16)), track(new THREE.MeshLambertMaterial({ map: signTex })));
  board.position.set(dm.innerRadius - 0.8, 3.6, -dm.innerRadius + 1.8);
  g.add(board);

  return g;
}

function buildRiverRibbon(
  track: <T extends { dispose: () => void }>(item: T) => T,
): { mesh: THREE.Mesh; texture: THREE.CanvasTexture; mat: THREE.MeshStandardMaterial } {
  const segsZ = 84;
  const zStart = -175;
  const zEnd = 370; // Extends straight into the Bay of Bengal estuary!
  const positions = new Float32Array((segsZ + 1) * 2 * 3);
  const uvs = new Float32Array((segsZ + 1) * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ;
    const z = zStart + (zEnd - zStart) * t;
    const cx = riverCenterX(z);
    const flare = z > 190 ? THREE.MathUtils.smoothstep(z, 190, 345) * 21.0 : 0;
    const halfW = 10.6 + flare;
    const y = z > 225 ? THREE.MathUtils.lerp(RIVER_LEVEL, SEA_LEVEL + 0.04, THREE.MathUtils.smoothstep(z, 225, 320)) : RIVER_LEVEL;
    const v = i * 2;
    positions[v * 3] = cx - halfW;
    positions[v * 3 + 1] = y;
    positions[v * 3 + 2] = z;
    uvs[v * 2] = 0;
    uvs[v * 2 + 1] = t;

    positions[(v + 1) * 3] = cx + halfW;
    positions[(v + 1) * 3 + 1] = y;
    positions[(v + 1) * 3 + 2] = z;
    uvs[(v + 1) * 2] = 1;
    uvs[(v + 1) * 2 + 1] = t;

    if (i < segsZ) indices.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
  }

  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const texture = track(createFlowingRiverTexture());
  const mat = track(
    new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      opacity: 0.78,
      roughness: 0.14,
      metalness: 0.12,
      depthWrite: false,
    }),
  );
  return { mesh: new THREE.Mesh(geo, mat), texture, mat };
}

function buildOffshoreBridgeGroup(track: <T extends { dispose: () => void }>(item: T) => T): THREE.Group {
  const group = new THREE.Group();
  group.position.set(OFFSHORE_BRIDGE_DEF.centerX, 0, OFFSHORE_BRIDGE_DEF.centerZ);
  group.rotation.y = -Math.atan2(OFFSHORE_BRIDGE_DEF.sin, OFFSHORE_BRIDGE_DEF.cos);

  const deckMat = track(new THREE.MeshStandardMaterial({ color: 0x756047, roughness: 0.88 }));
  const plankMat = track(new THREE.MeshStandardMaterial({ color: 0x8a7050, roughness: 0.9 }));
  const railMat = track(new THREE.MeshStandardMaterial({ color: 0x4e4638, roughness: 0.84 }));
  const pierMat = track(new THREE.MeshStandardMaterial({ color: 0x77766e, roughness: 0.93 }));

  const deck = new THREE.Mesh(
    track(new THREE.BoxGeometry(OFFSHORE_BRIDGE_DEF.length, 0.5, OFFSHORE_BRIDGE_DEF.width)),
    deckMat,
  );
  deck.position.set(0, OFFSHORE_BRIDGE_DEF.deckY - 0.25, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Individually readable transverse deck boards, kept in one shared geometry/material batch.
  const plankGeo = track(new THREE.BoxGeometry(0.34, 0.07, OFFSHORE_BRIDGE_DEF.width - 0.42));
  const plankCount = Math.ceil(OFFSHORE_BRIDGE_DEF.length / 0.62);
  const planks = track(new THREE.InstancedMesh(plankGeo, plankMat, plankCount));
  const plankTransform = new THREE.Object3D();
  for (let i = 0; i < plankCount; i++) {
    const x = -OFFSHORE_BRIDGE_DEF.length * 0.5 + 0.3 + i * 0.62;
    plankTransform.position.set(x, OFFSHORE_BRIDGE_DEF.deckY + 0.035, 0);
    plankTransform.rotation.set(0, 0, 0);
    plankTransform.scale.set(1, 1, 1);
    plankTransform.updateMatrix();
    planks.setMatrixAt(i, plankTransform.matrix);
  }
  planks.instanceMatrix.needsUpdate = true;
  planks.castShadow = true;
  planks.receiveShadow = true;
  group.add(planks);

  const railGeo = track(new THREE.BoxGeometry(OFFSHORE_BRIDGE_DEF.length, 0.16, 0.2));
  const postGeo = track(new THREE.BoxGeometry(0.22, 0.94, 0.22));
  for (const side of [-1, 1]) {
    const z = side * (OFFSHORE_BRIDGE_DEF.width * 0.5 - 0.16);
    const top = new THREE.Mesh(railGeo, railMat);
    top.position.set(0, OFFSHORE_BRIDGE_DEF.deckY + 0.86, z);
    group.add(top);
    const lower = new THREE.Mesh(railGeo, railMat);
    lower.position.set(0, OFFSHORE_BRIDGE_DEF.deckY + 0.38, z);
    group.add(lower);
    for (let x = -OFFSHORE_BRIDGE_DEF.length * 0.5 + 1.0; x <= OFFSHORE_BRIDGE_DEF.length * 0.5; x += 3.0) {
      const post = new THREE.Mesh(postGeo, railMat);
      post.position.set(x, OFFSHORE_BRIDGE_DEF.deckY + 0.45, z);
      group.add(post);
    }
  }

  const pierGeo = track(new THREE.CylinderGeometry(0.62, 0.82, 4.2, 10));
  for (const x of [-15.5, 0, 15.5]) {
    const pier = new THREE.Mesh(pierGeo, pierMat);
    pier.position.set(x, OFFSHORE_BRIDGE_DEF.deckY - 2.25, 0);
    pier.castShadow = true;
    group.add(pier);
  }
  return group;
}

function buildBridgeGroup(track: <T extends { dispose: () => void }>(item: T) => T): THREE.Group {
  const group = new THREE.Group();
  const cx = riverCenterX(BRIDGE_DEF.centerZ);
  const cz = BRIDGE_DEF.centerZ;
  const deckY = BRIDGE_DEF.deckY;

  const deckMat = track(new THREE.MeshStandardMaterial({ color: 0x6f553b, roughness: 0.85 }));
  const railMat = track(new THREE.MeshStandardMaterial({ color: 0x54402b, roughness: 0.78 }));
  const stoneMat = track(new THREE.MeshStandardMaterial({ color: 0x767168, roughness: 0.9 }));

  const deck = new THREE.Mesh(track(new THREE.BoxGeometry(BRIDGE_DEF.lengthX, 0.58, BRIDGE_DEF.widthZ)), deckMat);
  deck.position.set(cx, deckY - 0.29, cz);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  const railGeo = track(new THREE.BoxGeometry(BRIDGE_DEF.lengthX, 0.18, 0.28));
  const postGeo = track(new THREE.BoxGeometry(0.32, 1.0, 0.32));
  for (const side of [-1, 1]) {
    const rz = cz + side * (BRIDGE_DEF.widthZ * 0.5 - 0.2);
    const topRail = new THREE.Mesh(railGeo, railMat);
    topRail.position.set(cx, deckY + 0.9, rz);
    group.add(topRail);
    const midRail = new THREE.Mesh(railGeo, railMat);
    midRail.position.set(cx, deckY + 0.45, rz);
    group.add(midRail);
    for (let px = -BRIDGE_DEF.lengthX * 0.5 + 1.5; px <= BRIDGE_DEF.lengthX * 0.5 - 1.5; px += 4.5) {
      const post = new THREE.Mesh(postGeo, railMat);
      post.position.set(cx + px, deckY + 0.5, rz);
      group.add(post);
    }
  }

  const pierGeo = track(new THREE.CylinderGeometry(0.85, 1.05, 5.4, 8));
  for (const ox of [-11, 0, 11]) {
    for (const oz of [-2.1, 2.1]) {
      const pier = new THREE.Mesh(pierGeo, stoneMat);
      pier.position.set(cx + ox, deckY - 3.0, cz + oz);
      group.add(pier);
    }
  }
  return group;
}

function buildDetailedBuilding(
  b: BuildingDef,
  track: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Group {
  const g = new THREE.Group();
  const totalH = b.floors * b.floorHeight;
  const hw = b.width * 0.5;
  const hd = b.depth * 0.5;
  g.position.set(b.cx, b.baseY, b.cz);

  const wallMat = track(new THREE.MeshStandardMaterial({ color: b.wallColor, roughness: 0.82, metalness: 0.04 }));
  const trimMat = track(new THREE.MeshStandardMaterial({ color: b.trimColor, roughness: 0.72, metalness: 0.1 }));
  const roofMat = track(new THREE.MeshStandardMaterial({ color: b.roofColor, roughness: 0.86, metalness: 0.06 }));
  const glassMat = track(new THREE.MeshStandardMaterial({ color: 0x355873, roughness: 0.14, metalness: 0.65 }));
  const doorMat = track(new THREE.MeshStandardMaterial({ color: 0x2b2824, roughness: 0.62 }));

  const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  };

  // Solid foundation skirt extends below ground so zero gaps appear.
  addBox(b.width + 0.5, 1.5, b.depth + 0.5, 0, -0.6, 0, trimMat);

  if (b.enterable && b.doorSide !== 'none') {
    const t = 0.52;
    const doorW = b.doorWidth ?? 2.4;
    const doorH = 2.6;
    const halfD = doorW * 0.5;
    addBox(b.width, 0.2, b.depth, 0, 0.1, 0, trimMat);

    const buildWallSide = (side: 'north' | 'south' | 'west' | 'east') => {
      const hasDoor = b.doorSide === side;
      if (side === 'north' || side === 'south') {
        const z = side === 'south' ? hd - t * 0.5 : -hd + t * 0.5;
        if (!hasDoor) {
          addBox(b.width, totalH, t, 0, totalH * 0.5, z, wallMat);
        } else {
          const sideW = hw - halfD;
          if (sideW > 0.2) {
            addBox(sideW, totalH, t, -halfD - sideW * 0.5, totalH * 0.5, z, wallMat);
            addBox(sideW, totalH, t, halfD + sideW * 0.5, totalH * 0.5, z, wallMat);
          }
          addBox(doorW, totalH - doorH, t, 0, doorH + (totalH - doorH) * 0.5, z, wallMat);
        }
      } else {
        const x = side === 'east' ? hw - t * 0.5 : -hw + t * 0.5;
        if (!hasDoor) {
          addBox(t, totalH, b.depth, x, totalH * 0.5, 0, wallMat);
        } else {
          const sideD = hd - halfD;
          if (sideD > 0.2) {
            addBox(t, totalH, sideD, x, totalH * 0.5, -halfD - sideD * 0.5, wallMat);
            addBox(t, totalH, sideD, x, totalH * 0.5, halfD + sideD * 0.5, wallMat);
          }
          addBox(t, totalH - doorH, doorW, x, doorH + (totalH - doorH) * 0.5, 0, wallMat);
        }
      }
    };
    buildWallSide('north');
    buildWallSide('south');
    buildWallSide('west');
    buildWallSide('east');
  } else {
    addBox(b.width, totalH, b.depth, 0, totalH * 0.5, 0, wallMat);
    const dz = b.doorSide === 'north' ? -hd - 0.08 : hd + 0.08;
    if (b.doorSide === 'north' || b.doorSide === 'south') addBox(2.2, 2.5, 0.16, 0, 1.25, dz, doorMat);
    else if (b.doorSide === 'east' || b.doorSide === 'west') addBox(0.16, 2.5, 2.2, b.doorSide === 'east' ? hw + 0.08 : -hw - 0.08, 1.25, 0, doorMat);
  }

  // Distinct Tourist Police Box detail (layered awning roof, beacon light, framed glass booth, bollards).
  if (b.style === 'policeBox') {
    addBox(b.width + 1.2, 0.25, b.depth + 1.2, 0, 0.12, 0, trimMat); // sidewalk plinth
    addBox(b.width + 0.9, 0.34, b.depth + 0.9, 0, totalH + 0.17, 0, roofMat); // overhanging awning
    addBox(b.width * 0.65, 0.45, b.depth * 0.65, 0, totalH + 0.5, 0, trimMat);
    const beacon = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.18, 0.22, 0.36, 10)),
      track(new THREE.MeshBasicMaterial({ color: 0x3b82f6 })),
    );
    beacon.position.set(0, totalH + 0.9, 0);
    g.add(beacon);
    // Protective red/white bollards in front.
    const bolMat = track(new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.6 }));
    for (const bx of [-1.8, 0, 1.8]) {
      const bol = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.11, 0.85, 8)), bolMat);
      bol.position.set(bx, 0.42, hd + 0.85);
      g.add(bol);
    }
  } else if (b.style === 'thatchHut' || b.style === 'woodHut') {
    const roofGeo = track(new THREE.ConeGeometry(Math.max(b.width, b.depth) * 0.78, 2.4, 4));
    roofGeo.rotateY(Math.PI * 0.25);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = totalH + 1.1;
    roof.castShadow = true;
    g.add(roof);
  } else {
    addBox(b.width + 0.55, 0.48, b.depth + 0.55, 0, totalH + 0.24, 0, roofMat);
    if (b.floors >= 2) {
      const tank = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.95, 1.5, 10)), trimMat);
      tank.position.set(hw * 0.45, totalH + 1.18, -hd * 0.45);
      g.add(tank);
    }
  }

  // Windows & hotel balconies.
  for (let f = 0; f < b.floors; f++) {
    const wy = f * b.floorHeight + 1.9;
    const winCount = b.style === 'policeBox' ? 2 : Math.max(2, Math.floor(b.width / 4.2));
    for (let wi = 0; wi < winCount; wi++) {
      const wx = -hw + (b.style === 'policeBox' ? 1.2 : 2.2) + (wi * (b.width - (b.style === 'policeBox' ? 2.4 : 4.4))) / Math.max(1, winCount - 1);
      if (f === 0 && b.doorSide === 'south' && Math.abs(wx) < (b.style === 'policeBox' ? 0.9 : 2.2)) continue;
      addBox(b.style === 'policeBox' ? 1.25 : 1.4, 1.2, 0.14, wx, wy, hd + 0.06, glassMat);
      addBox(b.style === 'policeBox' ? 1.25 : 1.4, 1.2, 0.14, wx, wy, -hd - 0.06, glassMat);
    }
    if (b.hasBalconies && f >= 1) {
      addBox(b.width * 0.88, 0.24, 1.25, 0, f * b.floorHeight + 0.12, hd + 0.62, trimMat);
      addBox(b.width * 0.88, 0.72, 0.16, 0, f * b.floorHeight + 0.56, hd + 1.18, roofMat);
    }
  }

  if (b.signBn || b.signEn) {
    const signTex = track(
      createSignTexture(
        b.signBn ?? b.label,
        b.signEn ?? b.label,
        b.style === 'policeBox' ? '#123d73' : '#1f3a52',
        '#f8fafc',
        '#e8a838',
      ),
    );
    const signMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(Math.min(b.width * 0.92, 8.2), b.style === 'policeBox' ? 0.95 : 1.45, 0.2)),
      track(new THREE.MeshLambertMaterial({ map: signTex })),
    );
    signMesh.position.set(0, b.style === 'policeBox' ? totalH + 0.18 : Math.min(totalH - 0.9, 4.4), hd + (b.style === 'policeBox' ? 0.55 : 0.22));
    g.add(signMesh);
  }

  return g;
}

function buildArmyPerimeter(
  world: IslandWorld,
  track: <T extends { dispose: () => void }>(item: T) => T,
): { group: THREE.Group; gateMesh: THREE.Mesh } {
  const group = new THREE.Group();
  const baseY = ARMY_CAMP_POI.elevation;
  const concreteMat = track(new THREE.MeshStandardMaterial({ color: 0x6c6e66, roughness: 0.88 }));
  const steelMat = track(new THREE.MeshStandardMaterial({ color: 0x3b403c, roughness: 0.48, metalness: 0.55 }));
  const fenceTex = track(createSecurityFenceTexture());
  const fenceMat = track(new THREE.MeshLambertMaterial({ map: fenceTex, transparent: true, side: THREE.DoubleSide }));
  const wireMat = track(new THREE.MeshBasicMaterial({ color: 0x9aa29d, wireframe: true }));
  const apronMat = track(new THREE.MeshStandardMaterial({ color: 0x565752, roughness: 0.9 }));

  const slab = new THREE.Mesh(track(new THREE.BoxGeometry(88, 2.2, 84)), apronMat);
  slab.position.set(ARMY_CAMP_POI.x, baseY - 1.05, ARMY_CAMP_POI.z);
  slab.receiveShadow = true;
  group.add(slab);

  const apron = new THREE.Mesh(track(new THREE.BoxGeometry(12, 0.16, 28)), concreteMat);
  apron.position.set(ARMY_CAMP_POI.x, baseY + 0.04, ARMY_CAMP_POI.z + 36);
  apron.receiveShadow = true;
  group.add(apron);

  for (const w of world.structures.armyWalls) {
    const baseMesh = new THREE.Mesh(track(new THREE.BoxGeometry(w.width, w.baseHeight + 1.2, w.depth)), concreteMat);
    baseMesh.position.set(w.cx, baseY + w.baseHeight * 0.5 - 0.6, w.cz);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    const fenceMesh = new THREE.Mesh(track(new THREE.BoxGeometry(w.width, w.fenceHeight, w.depth * 0.45)), fenceMat);
    fenceMesh.position.set(w.cx, baseY + w.baseHeight + w.fenceHeight * 0.5, w.cz);
    group.add(fenceMesh);

    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(w.width + 0.15, 0.18, w.depth + 0.15)), steelMat);
    cap.position.set(w.cx, baseY + w.baseHeight + w.fenceHeight, w.cz);
    group.add(cap);

    if (w.hasBarbedWire) {
      const wireLen = Math.max(w.width, w.depth);
      const wireGeo = track(new THREE.CylinderGeometry(0.32, 0.32, wireLen, 6, 8));
      wireGeo.rotateZ(Math.PI * 0.5);
      if (w.depth > w.width) wireGeo.rotateY(Math.PI * 0.5);
      const wireMesh = new THREE.Mesh(wireGeo, wireMat);
      wireMesh.position.set(w.cx, baseY + w.baseHeight + w.fenceHeight + 0.35, w.cz);
      group.add(wireMesh);
    }
  }

  // Sliding steel main gate (starts slid open matching world.isGateOpen('army-main-gate')).
  const gd = world.structures.armyGate;
  const gateMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(gd.width, gd.height, gd.depth)),
    track(new THREE.MeshStandardMaterial({ color: 0x3b443a, roughness: 0.45, metalness: 0.6 })),
  );
  gateMesh.position.set(gd.cx + gd.width + 0.8, gd.baseY + gd.height * 0.5, gd.cz);
  gateMesh.castShadow = true;
  group.add(gateMesh);

  for (const [tx, tz] of [[-33, -31], [33, -31], [-33, 31], [33, 31]]) {
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 8.2, 3.6)), steelMat);
    leg.position.set(ARMY_CAMP_POI.x + tx, baseY + 4.1, ARMY_CAMP_POI.z + tz);
    leg.castShadow = true;
    group.add(leg);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.7, 5.2)), concreteMat);
    roof.position.set(ARMY_CAMP_POI.x + tx, baseY + 8.35, ARMY_CAMP_POI.z + tz);
    group.add(roof);
  }

  const mastMat = track(new THREE.MeshStandardMaterial({ color: 0xd99e32, roughness: 0.45, metalness: 0.4 }));
  const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.58, 26, 8)), mastMat);
  mast.position.set(ARMY_CAMP_POI.x + 16, baseY + 13, ARMY_CAMP_POI.z - 25);
  group.add(mast);

  const ext = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.14, 10)), mastMat);
  ext.position.set(ARMY_CAMP_POI.x + 28, baseY + 0.08, ARMY_CAMP_POI.z + 24);
  group.add(ext);

  return { group, gateMesh };
}

function createOperatorLiveryTexture(operator: string, baseColor: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable for bus livery');
  const hex = `#${baseColor.toString(16).padStart(6, '0')}`;
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.24)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.02)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#f5f1e8';
  ctx.fillRect(0, 178, 1024, 16);
  ctx.fillStyle = '#10202c';
  ctx.font = 'bold 82px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 8;
  ctx.fillText(operator, 512, 112);
  ctx.shadowBlur = 0;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function buildCompositeVehicle(
  v: AbandonedVehicleDef,
  track: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(v.cx, v.baseY, v.cz);
  g.rotation.y = v.yaw;

  const bodyMat = track(new THREE.MeshStandardMaterial({ color: v.color, roughness: 0.42, metalness: 0.28 }));
  const darkMat = track(new THREE.MeshStandardMaterial({ color: 0x20252a, roughness: 0.78, metalness: 0.18 }));
  const rubberMat = track(new THREE.MeshStandardMaterial({ color: 0x111315, roughness: 0.96 }));
  const rimMat = track(new THREE.MeshStandardMaterial({ color: 0xbac2cc, roughness: 0.28, metalness: 0.78 }));
  const glassMat = track(new THREE.MeshPhysicalMaterial({ color: 0x7894a8, roughness: 0.12, metalness: 0.12, transparent: true, opacity: 0.62, transmission: 0.12, thickness: 0.08 }));
  const headMat = track(new THREE.MeshStandardMaterial({ color: 0xffedbd, emissive: 0xffd98a, emissiveIntensity: 0.8 }));
  const tailMat = track(new THREE.MeshStandardMaterial({ color: 0x9b2020, emissive: 0x5c0808, emissiveIntensity: 0.35 }));
  const interiorMat = track(new THREE.MeshStandardMaterial({ color: 0x343b40, roughness: 0.92 }));
  const chromeMat = track(new THREE.MeshStandardMaterial({ color: 0x9ca8b2, metalness: 0.82, roughness: 0.25 }));

  const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const addWheel = (x: number, y: number, z: number, rad: number, thick: number) => {
    const tire = new THREE.Mesh(track(new THREE.CylinderGeometry(rad * 0.92, rad, thick, 24)), rubberMat);
    tire.rotation.z = Math.PI * 0.5;
    tire.position.set(x, y, z);
    tire.castShadow = true;
    g.add(tire);
    const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(rad * 0.58, rad * 0.58, thick + 0.025, 20)), rimMat);
    rim.rotation.z = Math.PI * 0.5;
    rim.position.set(x, y, z);
    g.add(rim);
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(rad * 0.16, rad * 0.16, thick + 0.04, 16)), chromeMat);
    hub.rotation.z = Math.PI * 0.5;
    hub.position.set(x, y, z);
    g.add(hub);
  };
  const addWindow = (w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, role: 'side' | 'windshield' = 'side') => {
    const pane = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), glassMat);
    pane.name = role === 'windshield' ? 'vehicle-windshield' : 'vehicle-side-glass';
    pane.position.set(x, y, z);
    pane.rotation.y = ry;
    pane.castShadow = false;
    g.add(pane);
    return pane;
  };

  if (v.kind === 'tank') {
    addBox(4.4, 1.3, 6.8, 0, 0.9, 0, bodyMat);
    addBox(4.55, 0.22, 1.4, 0, 1.45, 2.5, darkMat);
    const turret = new THREE.Mesh(track(new THREE.CylinderGeometry(1.35, 1.65, 1.05, 18)), bodyMat);
    turret.position.set(0, 2.0, -0.35); turret.castShadow = true; g.add(turret);
    const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 5.2, 14)), darkMat);
    barrel.rotation.x = Math.PI * 0.5; barrel.position.set(0, 2.05, 2.95); g.add(barrel);
    addBox(0.75, 0.85, 6.9, -2.25, 0.45, 0, darkMat); addBox(0.75, 0.85, 6.9, 2.25, 0.45, 0, darkMat);
    for (const wz of [-2.6, -1.3, 0, 1.3, 2.6]) { addWheel(-2.25, 0.46, wz, 0.42, 0.78); addWheel(2.25, 0.46, wz, 0.42, 0.78); }
  } else if (v.kind === 'bus') {
    // Bangladesh intercity coach: long monocoque body, raised passenger deck, separate glazing,
    // framed windows, realistic axle spacing, mirrors, lights and operator-specific side livery.
    const operator = v.operator ?? (/hanif/i.test(v.id) ? 'HANIF' : /saudia/i.test(v.id) ? 'SAUDIA' : /bipul/i.test(v.id) ? 'BIPUL' : /brtc/i.test(v.id) ? 'BRTC' : 'COX EXPRESS');
    const liveryTexture = track(createOperatorLiveryTexture(operator, v.color));
    const liveryMat = track(new THREE.MeshStandardMaterial({ map: liveryTexture, roughness: 0.48, metalness: 0.12 }));
    addBox(2.78, 0.34, 10.4, 0, 0.82, -0.08, darkMat); // chassis
    addBox(2.72, 2.18, 10.15, 0, 2.02, -0.05, bodyMat);
    addBox(2.74, 0.25, 9.95, 0, 0.98, -0.05, liveryMat); // lower painted belt
    addBox(2.735, 0.46, 9.92, 0, 1.25, -0.05, liveryMat); // operator graphic band
    addBox(2.68, 0.13, 9.9, 0, 3.14, -0.05, chromeMat);
    addBox(2.5, 0.12, 8.9, 0, 3.22, -0.05, darkMat);
    // Individual side windows with visible body pillars instead of one Roblox-like glass slab.
    for (const side of [-1, 1]) {
      for (let n = 0; n < 8; n++) {
        const z = -4.05 + n * 1.02;
        addWindow(0.045, 0.88, 0.86, side * 1.366, 2.48, z, side * 0.025);
        addBox(0.055, 0.055, 0.94, side * 1.39, 2.95, z, chromeMat);
      }
      addBox(0.055, 0.1, 9.8, side * 1.39, 1.68, -0.05, chromeMat);
      addBox(0.055, 0.08, 9.8, side * 1.39, 2.02, -0.05, darkMat);
      // Side mirrors and mirror arms.
      addBox(0.08, 0.08, 0.72, side * 1.48, 2.65, 4.8, darkMat);
      addBox(0.12, 0.32, 0.12, side * 1.48, 2.78, 4.55, chromeMat);
    }
    // Panoramic front windshield, divided into two panes with a central mullion.
    addWindow(1.28, 0.88, 0.055, -0.68, 2.55, 5.05, 0, 'windshield');
    addWindow(1.28, 0.88, 0.055, 0.68, 2.55, 5.05, 0, 'windshield');
    addBox(0.075, 0.96, 0.08, 0, 2.55, 5.09, darkMat);
    // Front destination board, layered grille, wiper arms and registration plate.
    addBox(1.42, 0.28, 0.09, 0, 3.08, 5.16, darkMat);
    addBox(1.12, 0.045, 0.035, 0, 3.08, 5.22, headMat);
    addBox(1.55, 0.34, 0.08, 0, 1.55, 5.16, chromeMat);
    for (let grilleLine = 0; grilleLine < 7; grilleLine++) {
      addBox(1.38, 0.025, 0.025, 0, 1.42 + grilleLine * 0.045, 5.215, darkMat);
    }
    for (const side of [-1, 1]) {
      const wiper = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.72, 0.035)), darkMat);
      wiper.position.set(side * 0.48, 2.08, 5.14);
      wiper.rotation.z = side * -0.24;
      g.add(wiper);
      addBox(0.42, 0.18, 0.045, side * 0.92, 1.22, 5.18, headMat);
      addBox(0.36, 0.15, 0.045, side * 0.92, 0.98, 5.18, tailMat);
    }
    addBox(0.68, 0.2, 0.05, 0, 1.03, 5.18, chromeMat);
    addWindow(2.42, 0.72, 0.055, 0, 2.48, -5.12, 0, 'windshield');
    // Driver cockpit and passenger cabin furniture visible through the glass.
    addBox(1.55, 0.12, 1.1, 0, 1.58, 4.12, interiorMat);
    addBox(0.08, 0.68, 0.08, -0.62, 1.98, 4.15, darkMat);
    const steering = new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.035, 8, 18)), darkMat);
    steering.position.set(-0.55, 2.05, 4.18); steering.rotation.x = Math.PI * 0.28; g.add(steering);
    for (let row = 0; row < 7; row++) {
      const z = 2.9 - row * 1.12;
      for (const x of [-0.68, 0.68]) {
        addBox(0.82, 0.62, 0.72, x, 1.78, z, interiorMat);
        addBox(0.82, 0.12, 0.18, x, 2.12, z - 0.26, darkMat);
      }
    }
    addBox(2.7, 0.12, 0.2, 0, 0.86, 5.16, darkMat);
    addBox(2.7, 0.12, 0.2, 0, 0.86, -5.16, darkMat);
    for (const [x, z] of [[-1.32, 3.55], [1.32, 3.55], [-1.32, -3.45], [1.32, -3.45], [-1.32, -2.55], [1.32, -2.55]]) addWheel(x, 0.58, z, 0.52, 0.38);
    for (const x of [-0.92, 0.92]) {
      addBox(0.48, 0.2, 0.09, x, 1.35, 5.19, headMat);
      addBox(0.42, 0.24, 0.09, x, 1.08, -5.19, tailMat);
    }
    const busDoor = new THREE.Group();
    busDoor.name = 'vehicle-door';
    busDoor.position.set(-1.38, 1.72, 4.62);
    const busDoorPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 1.52, 0.82)), bodyMat);
    busDoorPanel.position.set(0, 0, -0.41);
    busDoor.add(busDoorPanel);
    const busDoorGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.62, 0.68)), glassMat);
    busDoorGlass.position.set(-0.045, 0.38, -0.41);
    busDoorGlass.name = 'vehicle-side-glass';
    busDoor.add(busDoorGlass);
    g.add(busDoor);
    addBox(0.08, 0.32, 0.08, -1.2, 1.82, 4.85, darkMat); // front door seam
    addBox(0.08, 0.32, 0.08, -1.2, 1.82, 3.85, darkMat);
    addBox(2.35, 0.08, 0.65, 0, 3.38, -0.35, darkMat); // rooftop AC pod
    for (let n = 0; n < 3; n++) addBox(0.62, 0.035, 0.16, 0, 3.43, -1.1 + n * 0.65, chromeMat);
  } else if (v.kind === 'cng') {
    addBox(1.85, 1.15, 2.9, 0, 0.92, -0.1, bodyMat);
    const roof = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.95, 2.1, 18, 1, false, 0, Math.PI)), darkMat);
    roof.rotation.z = Math.PI * 0.5; roof.rotation.y = Math.PI * 0.5; roof.position.set(0, 1.55, -0.15); g.add(roof);
    addWindow(0.8, 0.62, 0.045, -0.91, 1.58, 0.2); addWindow(0.8, 0.62, 0.045, 0.91, 1.58, 0.2);
    addWheel(0, 0.34, 1.25, 0.34, 0.22); addWheel(-0.92, 0.34, -0.95, 0.34, 0.22); addWheel(0.92, 0.34, -0.95, 0.34, 0.22);
    addBox(0.22, 0.18, 0.1, 0, 0.78, 1.4, headMat);
  } else if (v.kind === 'boat') {
    const hull = new THREE.Mesh(track(new THREE.CylinderGeometry(1.15, 0.72, 5.4, 16)), bodyMat);
    hull.rotation.x = Math.PI * 0.5; hull.scale.set(1, 1, 0.55); hull.position.y = 0.36; g.add(hull);
    addBox(1.65, 0.14, 0.35, 0, 0.62, -1.1, darkMat); addBox(1.75, 0.14, 0.35, 0, 0.62, 0.6, darkMat);
    addBox(0.14, 0.14, 3.8, 0, 0.66, 0.2, rimMat);
  } else {
    const isJeep = v.kind === 'jeep';
    const length = isJeep ? 4.4 : 4.25;
    addBox(2.18, 0.48, length, 0, 0.78, 0, darkMat); // underbody/chassis
    addBox(2.28, 0.62, length - 0.12, 0, 1.08, 0, bodyMat);
    addBox(2.02, 0.08, 2.55, 0, 1.48, -0.22, bodyMat); // roof
    addWindow(1.88, 0.66, 0.055, 0, 1.82, 1.1, 0, 'windshield');
    addWindow(1.78, 0.58, 0.055, 0, 1.78, -1.08, 0, 'windshield');
    for (const side of [-1, 1]) {
      addWindow(0.05, 0.54, 1.12, side * 1.15, 1.77, 0.05);
      addBox(0.06, 0.12, 4.05, side * 1.16, 1.43, 0, chromeMat);
      addBox(0.1, 0.1, 0.38, side * 1.34, 1.82, 1.25, darkMat);
      const doorPivot = new THREE.Group();
      doorPivot.name = 'vehicle-door';
      doorPivot.position.set(side * 1.13, 1.42, 0.78);
      const doorPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.66, 1.05)), bodyMat);
      doorPanel.position.set(side * 0.025, 0, -0.52);
      doorPivot.add(doorPanel);
      const doorGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.48, 0.9)), glassMat);
      doorGlass.position.set(side * 0.065, 0.12, -0.52);
      doorGlass.name = 'vehicle-side-glass';
      doorPivot.add(doorGlass);
      g.add(doorPivot);

    }
    addBox(2.25, 0.22, 0.28, 0, 0.55, 2.17, darkMat);
    addBox(2.25, 0.22, 0.28, 0, 0.55, -2.17, darkMat);
    for (const [wx, wz] of [[-1.18, 1.35], [1.18, 1.35], [-1.18, -1.35], [1.18, -1.35]]) {
      addWheel(wx, 0.48, wz, 0.43, 0.32);
      addBox(0.22, 0.14, 0.1, wx * 0.72, 0.9, 2.18, headMat);
    }
    addBox(0.9, 0.08, 0.08, 0, 1.42, 2.2, chromeMat);
    // Cabin seats, dashboard and steering wheel are modeled separately from the exterior.
    addBox(1.72, 0.12, 0.58, 0, 1.38, 0.55, interiorMat);
    addBox(1.72, 0.56, 0.14, 0, 1.68, 0.28, interiorMat);
    addBox(1.72, 0.12, 0.58, 0, 1.38, -0.75, interiorMat);
    const steering = new THREE.Mesh(track(new THREE.TorusGeometry(0.19, 0.03, 8, 16)), darkMat);
    steering.position.set(-0.55, 1.68, 1.18); steering.rotation.x = Math.PI * 0.3; g.add(steering);
    addBox(0.72, 0.22, 0.32, 0, 1.62, 1.1, darkMat);
    addBox(0.38, 0.18, 0.18, 0, 1.72, 1.25, chromeMat);
    addBox(0.38, 0.18, 0.18, 0, 1.72, -1.25, tailMat);
  }
  return g;
}
function buildStreetProp(p: StreetPropDef, track: <T extends { dispose: () => void }>(item: T) => T): THREE.Group {
  const g = new THREE.Group();
  g.position.set(p.cx, p.baseY, p.cz);
  g.rotation.y = p.yaw;
  const metalMat = track(new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.48, metalness: 0.62 }));
  const lightMat = track(new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  const boothMat = track(new THREE.MeshStandardMaterial({ color: 0x5c6158, roughness: 0.82 }));
  const accentMat = track(new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.52 }));

  if (p.kind === 'checkpointBooth') {
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 3.0, 2.8)), boothMat);
    body.position.y = 1.5;
    body.castShadow = true;
    g.add(body);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(3.5, 0.35, 3.5)), metalMat);
    roof.position.y = 3.1;
    g.add(roof);
  } else if (p.kind === 'barrierArm') {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.2, 0.45)), metalMat);
    post.position.y = 0.6;
    g.add(post);
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 0.22, 0.22)), accentMat);
    arm.position.set(0.2, 1.6, 0);
    arm.rotation.z = Math.PI * 0.42; // Raised upright because Army Camp gate is open!
    g.add(arm);
  } else if (p.kind === 'warningSign') {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 6)), metalMat);
    post.position.y = 1.4;
    g.add(post);
    const tex = track(createSignTexture('RESTRICTED AREA', 'ARMY CAMP', '#c93a2b', '#ffffff', '#facc15'));
    const board = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 0.9, 0.12)), track(new THREE.MeshLambertMaterial({ map: tex })));
    board.position.y = 2.6;
    g.add(board);
  } else {
    const h = p.kind === 'searchlight' ? 6.6 : 6.2;
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.18, h, 8)), metalMat);
    pole.position.y = h * 0.5;
    g.add(pole);
    if (p.kind === 'streetlight' || p.kind === 'searchlight') {
      const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.12, 0.12)), metalMat);
      arm.position.set(0.45, h, 0);
      g.add(arm);
      const lamp = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.26, 0.42)), lightMat);
      lamp.position.set(0.82, h - 0.12, 0);
      g.add(lamp);
    }
  }
  return g;
}

function buildBeachFurniture(
  items: readonly BeachFurnitureDef[],
  world: IslandWorld,
  track: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Group {
  const group = new THREE.Group();
  const poleMat = track(new THREE.MeshStandardMaterial({ color: 0x6f5538, roughness: 0.85 }));
  const canopyGeo = track(new THREE.ConeGeometry(2.15, 0.85, 10));
  const poleGeo = track(new THREE.CylinderGeometry(0.06, 0.08, 2.5, 6));
  const loungerGeo = track(new THREE.BoxGeometry(0.85, 0.35, 2.0));
  const benchGeo = track(new THREE.BoxGeometry(2.1, 0.48, 0.7));

  for (const item of items) {
    const y = Math.max(1.1, world.terrainHeightAt(item.cx, item.cz));
    const mat = track(new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.85 }));
    if (item.kind === 'umbrella') {
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(item.cx, y + 1.25, item.cz);
      group.add(pole);
      const top = new THREE.Mesh(canopyGeo, mat);
      top.position.set(item.cx, y + 2.55, item.cz);
      top.castShadow = true;
      group.add(top);
    } else if (item.kind === 'lounger') {
      const l = new THREE.Mesh(loungerGeo, mat);
      l.position.set(item.cx, y + 0.18, item.cz);
      l.rotation.y = item.yaw;
      group.add(l);
    } else if (item.kind === 'shelter') {
      const roof = new THREE.Mesh(track(new THREE.BoxGeometry(5.4, 0.32, 3.6)), mat);
      roof.position.set(item.cx, y + 2.7, item.cz);
      roof.castShadow = true;
      group.add(roof);
      for (const [px, pz] of [[-2.4, -1.5], [2.4, -1.5], [-2.4, 1.5], [2.4, 1.5]]) {
        const post = new THREE.Mesh(poleGeo, poleMat);
        post.position.set(item.cx + px, y + 1.25, item.cz + pz);
        group.add(post);
      }
    } else {
      const b = new THREE.Mesh(benchGeo, mat);
      b.position.set(item.cx, y + 0.24, item.cz);
      b.rotation.y = item.yaw;
      group.add(b);
    }
  }
  return group;
}

function buildSoftCloudCanopy(track: <T extends { dispose: () => void }>(item: T) => T): {
  group: THREE.Group;
  update: (timeSec: number, lighting: LightingSnapshot) => void;
} {
  // Soft feathered multi-lobe cloud layers (zero cubes, zero low-poly icosahedron chunks!).
  const group = new THREE.Group();
  const cloudTex = track(createCloudPuffTexture());
  const cumulusMat = track(
    new THREE.SpriteMaterial({ map: cloudTex, color: 0xfafcff, transparent: true, opacity: 0.72, depthWrite: false, fog: false }),
  );
  const cirrusMat = track(
    new THREE.SpriteMaterial({ map: cloudTex, color: 0xf0f6ff, transparent: true, opacity: 0.32, depthWrite: false, fog: false }),
  );

  type CloudEntry = { sprite: THREE.Sprite; speed: number; baseZ: number };
  const clouds: CloudEntry[] = [];

  for (let i = 0; i < 38; i++) {
    const isHigh = i >= 26;
    const sprite = new THREE.Sprite(isHigh ? cirrusMat : cumulusMat);
    const x = -760 + ((i * 211) % 1520);
    const z = -720 + ((i * 283) % 1440);
    const y = isHigh ? 235 + (i % 4) * 20 : 128 + (i % 4) * 24;
    const w = isHigh ? 280 + (i % 3) * 90 : 160 + (i % 5) * 38;
    const h = isHigh ? 48 + (i % 3) * 16 : 62 + (i % 4) * 18;
    sprite.position.set(x, y, z);
    sprite.scale.set(w, h, 1);
    group.add(sprite);
    clouds.push({ sprite, speed: isHigh ? 2.2 : 4.2 + (i % 3) * 1.15, baseZ: z });
  }

  return {
    group,
    update(timeSec: number, lighting: LightingSnapshot): void {
      cumulusMat.color.setHex(lighting.cloudColor);
      cirrusMat.color.setHex(lighting.cloudColor);
      cumulusMat.opacity = Math.min(0.88, lighting.cloudOpacity * 0.85);
      cirrusMat.opacity = Math.min(0.45, lighting.cloudOpacity * 0.4);
      const drift = lighting.windStrength;
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        let nx = c.sprite.position.x + c.speed * drift * 0.032;
        if (nx > 820) nx = -820;
        c.sprite.position.x = nx;
        c.sprite.position.z = c.baseZ + Math.sin(timeSec * 0.03 + i) * 6;
      }
    },
  };
}

function buildRainSystem(track: <T extends { dispose: () => void }>(item: T) => T): {
  points: THREE.Group;
  update: (timeSec: number, rainIntensity: number) => void;
} {
  // Two complementary layers: fine distant droplets and short streaks close to camera.
  // A fixed seed makes particle placement stable between launches and avoids visual popping.
  const count = 720;
  let seed = 0x51f15e;
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pointPositions = new Float32Array(count * 3);
  const streakPositions = new Float32Array(count * 2 * 3);
  const fallSpeeds = new Float32Array(count);
  const driftX = new Float32Array(count);
  const driftZ = new Float32Array(count);
  const streakLengths = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const x = (random() - 0.5) * 150;
    const y = random() * 58;
    const z = (random() - 0.5) * 150;
    pointPositions[i * 3] = x;
    pointPositions[i * 3 + 1] = y;
    pointPositions[i * 3 + 2] = z;
    fallSpeeds[i] = 22 + random() * 15;
    driftX[i] = (random() - 0.5) * 2.2;
    driftZ[i] = (random() - 0.5) * 2.2;
    streakLengths[i] = 1.55 + random() * 2.9;
    const j = i * 6;
    streakPositions[j] = x;
    streakPositions[j + 1] = y;
    streakPositions[j + 2] = z;
    streakPositions[j + 3] = x - driftX[i] * 0.045;
    streakPositions[j + 4] = y - streakLengths[i];
    streakPositions[j + 5] = z - driftZ[i] * 0.045;
  }

  const pointGeo = track(new THREE.BufferGeometry());
  pointGeo.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3));
  const pointMat = track(new THREE.PointsMaterial({
    color: 0xd9efff, size: 0.11, transparent: true, opacity: 0.34,
    depthWrite: false, sizeAttenuation: true,
  }));
  const droplets = new THREE.Points(pointGeo, pointMat);

  const streakGeo = track(new THREE.BufferGeometry());
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
  // The emitter is player-relative and all recycled particles remain inside this fixed volume.
  // Compute bounds once rather than recalculating two spheres on every frame.
  pointGeo.computeBoundingSphere();
  streakGeo.computeBoundingSphere();
  const streakMat = track(new THREE.LineBasicMaterial({
    color: 0xc6e4f5, transparent: true, opacity: 0.42, depthWrite: false,
  }));
  const streaks = new THREE.LineSegments(streakGeo, streakMat);

  const group = new THREE.Group();
  group.add(droplets, streaks);
  group.visible = false;
  let lastTime = 0;
  let initialized = false;

  return {
    points: group,
    update(timeSec: number, rainIntensity: number): void {
      group.visible = rainIntensity > 0.04;
      if (!group.visible) {
        initialized = false;
        return;
      }
      const dt = initialized ? THREE.MathUtils.clamp(timeSec - lastTime, 0, 0.05) : 0;
      lastTime = timeSec;
      initialized = true;
      const intensity = THREE.MathUtils.clamp(rainIntensity, 0, 1);
      pointMat.size = 0.09 + intensity * 0.045;
      pointMat.opacity = 0.12 + intensity * 0.32;
      streakMat.opacity = 0.16 + intensity * 0.48;
      streakMat.color.setRGB(0.72 + intensity * 0.12, 0.84 + intensity * 0.10, 0.94 + intensity * 0.06);

      for (let i = 0; i < count; i++) {
        const px = i * 3;
        const sx = i * 6;
        let x = pointPositions[px] + driftX[i] * dt * (0.35 + intensity);
        let y = pointPositions[px + 1] - fallSpeeds[i] * dt * (0.55 + intensity * 0.65);
        let z = pointPositions[px + 2] + driftZ[i] * dt * (0.35 + intensity);

        // Recycle only after a droplet crosses the lower camera volume; keep its horizontal
        // location local to the player-following emitter to avoid distant rain popping.
        if (y < -3) {
          x = (random() - 0.5) * 150;
          y = 48 + random() * 14;
          z = (random() - 0.5) * 150;
        }
        pointPositions[px] = x;
        pointPositions[px + 1] = y;
        pointPositions[px + 2] = z;

        streakPositions[sx] = x;
        streakPositions[sx + 1] = y;
        streakPositions[sx + 2] = z;
        streakPositions[sx + 3] = x - driftX[i] * 0.045;
        streakPositions[sx + 4] = y - streakLengths[i] * (0.55 + intensity * 0.45);
        streakPositions[sx + 5] = z - driftZ[i] * 0.045;
      }
      pointGeo.attributes.position.needsUpdate = true;
      streakGeo.attributes.position.needsUpdate = true;
    },
  };
}



function buildRainImpactSystem(
  world: IslandWorld,
  track: <T extends { dispose: () => void }>(item: T) => T,
): { group: THREE.Group; update: (timeSec: number, playerPos: { x: number; z: number } | undefined, intensity: number) => void } {
  const ringCount = 42;
  const segments = 12;
  const ringPositions = new Float32Array(ringCount * segments * 2 * 3);
  const ringColors = new Float32Array(ringPositions.length);
  const ringGeo = track(new THREE.BufferGeometry());
  ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3));
  ringGeo.setAttribute('color', new THREE.BufferAttribute(ringColors, 3));
  const ringMat = track(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.58, depthWrite: false }));
  const rings = new THREE.LineSegments(ringGeo, ringMat);

  const splashCount = 126;
  const splashPositions = new Float32Array(splashCount * 3);
  const splashVelocity = new Float32Array(splashCount * 3);
  const splashAge = new Float32Array(splashCount);
  const splashLife = new Float32Array(splashCount);
  const splashGeo = track(new THREE.BufferGeometry());
  splashGeo.setAttribute('position', new THREE.BufferAttribute(splashPositions, 3));
  const splashMat = track(new THREE.PointsMaterial({
    color: 0xb9d9e5, size: 0.075, transparent: true, opacity: 0.62,
    depthWrite: false, sizeAttenuation: true,
  }));
  const droplets = new THREE.Points(splashGeo, splashMat);

  const centersX = new Float32Array(ringCount);
  const centersZ = new Float32Array(ringCount);
  const groundY = new Float32Array(ringCount);
  const ringAge = new Float32Array(ringCount);
  const ringLife = new Float32Array(ringCount);
  const ringRadius = new Float32Array(ringCount);
  const ringPhase = new Float32Array(ringCount);
  const group = new THREE.Group();
  group.add(rings, droplets);
  group.visible = false;
  let ringCursor = 0;
  let splashCursor = 0;
  let lastTime = 0;
  let accumulator = 0;
  let seed = 0x72a41d;
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const spawn = (playerPos: { x: number; z: number }): void => {
    const a = random() * Math.PI * 2;
    const r = 4 + Math.sqrt(random()) * 32;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const wx = playerPos.x + x;
    const wz = playerPos.z + z;
    if (world.isWater(wx, wz) || world.surfaceAt(wx, wz) === 'road' || world.surfaceAt(wx, wz) === 'campPad') return;
    const i = ringCursor++ % ringCount;
    centersX[i] = x;
    centersZ[i] = z;
    groundY[i] = world.terrainHeightAt(wx, wz) + 0.028;
    ringAge[i] = 0;
    ringLife[i] = 0.48 + random() * 0.42;
    ringRadius[i] = 0.16 + random() * 0.26;
    ringPhase[i] = random() * Math.PI * 2;

    for (let n = 0; n < 3; n++) {
      const pIndex = splashCursor++ % splashCount;
      const p = pIndex * 3;
      splashPositions[p] = x + (random() - 0.5) * 0.1;
      splashPositions[p + 1] = groundY[i] + 0.012;
      splashPositions[p + 2] = z + (random() - 0.5) * 0.1;
      splashVelocity[p] = (random() - 0.5) * 1.25;
      splashVelocity[p + 1] = 0.35 + random() * 0.95;
      splashVelocity[p + 2] = (random() - 0.5) * 1.25;
      splashAge[pIndex] = 0;
      splashLife[pIndex] = 0.16 + random() * 0.16;
    }
  };

  return {
    group,
    update(timeSec, playerPos, intensity): void {
      const dt = lastTime > 0 ? THREE.MathUtils.clamp(timeSec - lastTime, 0, 0.06) : 0;
      lastTime = timeSec;
      const rain = THREE.MathUtils.clamp(intensity, 0, 1);
      group.visible = !!playerPos && rain > 0.12;
      if (!playerPos || !group.visible) return;
      accumulator += dt;
      const interval = 0.15 - rain * 0.095;
      while (accumulator >= interval) {
        accumulator -= interval;
        spawn(playerPos);
      }

      for (let i = 0; i < ringCount; i++) {
        if (ringAge[i] >= ringLife[i]) continue;
        ringAge[i] += dt;
        if (ringAge[i] >= ringLife[i]) {
          const base = i * segments * 6;
          for (let s = 0; s < segments; s++) {
            const j = base + s * 6;
            ringPositions[j + 1] = -1000;
            ringPositions[j + 4] = -1000;
            ringColors.fill(0, j, j + 6);
          }
          continue;
        }
        const t = THREE.MathUtils.clamp(ringAge[i] / ringLife[i], 0, 1);
        const radius = ringRadius[i] * (0.16 + t * 0.84);
        const fade = (1 - t) * 0.48;
        const base = i * segments * 6;
        for (let s = 0; s < segments; s++) {
          const a0 = (s / segments) * Math.PI * 2;
          const a1 = ((s + 1) / segments) * Math.PI * 2;
          const irregular0 = 1 + 0.13 * Math.sin(a0 * 3 + ringPhase[i]) + 0.07 * Math.sin(a0 * 5 + ringPhase[i] * 1.7);
          const irregular1 = 1 + 0.13 * Math.sin(a1 * 3 + ringPhase[i]) + 0.07 * Math.sin(a1 * 5 + ringPhase[i] * 1.7);
          const j = base + s * 6;
          ringPositions[j] = centersX[i] + Math.cos(a0) * radius * irregular0;
          ringPositions[j + 1] = groundY[i] + 0.012;
          ringPositions[j + 2] = centersZ[i] + Math.sin(a0) * radius * irregular0;
          ringPositions[j + 3] = centersX[i] + Math.cos(a1) * radius * irregular1;
          ringPositions[j + 4] = groundY[i] + 0.012;
          ringPositions[j + 5] = centersZ[i] + Math.sin(a1) * radius * irregular1;
          for (let k = 0; k < 2; k++) {
            const ci = j + k * 3;
            ringColors[ci] = 0.58 * fade;
            ringColors[ci + 1] = 0.72 * fade;
            ringColors[ci + 2] = 0.78 * fade;
          }
        }
      }

      for (let i = 0; i < splashCount; i++) {
        if (splashAge[i] >= splashLife[i]) continue;
        splashAge[i] += dt;
        const p = i * 3;
        splashPositions[p] += splashVelocity[p] * dt;
        splashPositions[p + 1] += splashVelocity[p + 1] * dt;
        splashPositions[p + 2] += splashVelocity[p + 2] * dt;
        splashVelocity[p + 1] -= 5.8 * dt;
        if (splashAge[i] >= splashLife[i]) splashPositions[p + 1] = -1000;
      }
      ringGeo.attributes.position.needsUpdate = true;
      ringGeo.attributes.color.needsUpdate = true;
      splashGeo.attributes.position.needsUpdate = true;
      ringMat.opacity = 0.36 + rain * 0.28;
      splashMat.opacity = 0.32 + rain * 0.38;
    },
  };
}

function buildWetFootstepSplashSystem(
  world: IslandWorld,
  track: <T extends { dispose: () => void }>(item: T) => T,
): { group: THREE.Group; update: (timeSec: number, playerPos: { x: number; z: number } | undefined, wetness: number) => void } {
  const count = 96;
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const ages = new Float32Array(count);
  const lives = new Float32Array(count);
  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = track(new THREE.PointsMaterial({
    color: 0x806347, size: 0.105, transparent: true, opacity: 0.78,
    depthWrite: false, sizeAttenuation: true,
  }));
  const points = new THREE.Points(geo, mat);
  const group = new THREE.Group();
  group.add(points);
  group.visible = false;
  let cursor = 0;
  let previous: { x: number; z: number } | undefined;
  let lastStepAt = 0;
  let lastTime = 0;
  let side = 1;
  let seed = 0x2f6e2b1;
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const spawn = (x: number, z: number): void => {
    const surface = world.surfaceAt(x, z);
    // Wet pavement, compact camp pads and beach sand do not throw muddy soil droplets.
    if (surface === 'road' || surface === 'campPad' || surface === 'beach') return;
    const ground = world.terrainHeightAt(x, z) + 0.055;
    for (let n = 0; n < 7; n++) {
      const i = cursor++ % count;
      const p = i * 3;
      positions[p] = x + (random() - 0.5) * 0.34;
      positions[p + 1] = ground;
      positions[p + 2] = z + (random() - 0.5) * 0.34;
      velocities[p] = (random() - 0.5) * 1.45;
      velocities[p + 1] = 0.65 + random() * 1.55;
      velocities[p + 2] = (random() - 0.5) * 1.45;
      ages[i] = 0;
      lives[i] = 0.24 + random() * 0.25;
    }
  };
  return {
    group,
    update(timeSec, playerPos, wetness): void {
      const dt = lastTime > 0 ? THREE.MathUtils.clamp(timeSec - lastTime, 0, 0.08) : 0;
      lastTime = timeSec;
      const wet = THREE.MathUtils.clamp(wetness, 0, 1);
      group.visible = wet > 0.12;
      if (!playerPos || !group.visible || world.isWater(playerPos.x, playerPos.z)) {
        previous = playerPos;
        return;
      }
      if (previous) {
        const dx = playerPos.x - previous.x;
        const dz = playerPos.z - previous.z;
        const distance = Math.hypot(dx, dz);
        const speed = dt > 1e-4 ? distance / dt : 0;
        if (speed > 1.25 && timeSec - lastStepAt > (speed > 5.7 ? 0.29 : 0.43)) {
          const inv = 1 / Math.max(distance, 1e-4);
          const px = playerPos.x + (-dz * inv) * 0.16 * side;
          const pz = playerPos.z + (dx * inv) * 0.16 * side;
          spawn(px, pz);
          side *= -1;
          lastStepAt = timeSec;
        }
      }
      previous = { x: playerPos.x, z: playerPos.z };
      for (let i = 0; i < count; i++) {
        if (ages[i] >= lives[i]) continue;
        ages[i] += dt;
        const p = i * 3;
        positions[p] += velocities[p] * dt;
        positions[p + 1] += velocities[p + 1] * dt;
        positions[p + 2] += velocities[p + 2] * dt;
        velocities[p + 1] -= 7.8 * dt;
        if (positions[p + 1] < world.terrainHeightAt(positions[p], positions[p + 2]) + 0.025) ages[i] = lives[i];
      }
      mat.opacity = 0.35 + wet * 0.48;
      geo.attributes.position.needsUpdate = true;
      geo.computeBoundingSphere();
    },
  };
}

function buildSkyDome(track: <T extends { dispose: () => void }>(item: T) => T): {
  mesh: THREE.Mesh;
  updateColors: (zenithHex: number, horizonHex: number) => void;
} {
  const geo = track(new THREE.SphereGeometry(1080, 22, 16));
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = track(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false }));
  const mesh = new THREE.Mesh(geo, mat);

  const zCol = new THREE.Color();
  const hCol = new THREE.Color();
  const tmp = new THREE.Color();
  let lastZenith = -1;
  let lastHorizon = -1;

  const updateColors = (zenithHex: number, horizonHex: number): void => {
    if (zenithHex === lastZenith && horizonHex === lastHorizon) return;
    lastZenith = zenithHex;
    lastHorizon = horizonHex;
    zCol.setHex(zenithHex);
    hCol.setHex(horizonHex);
    for (let i = 0; i < pos.count; i++) {
      const ny = THREE.MathUtils.clamp(pos.getY(i) / 1080, 0, 1);
      tmp.lerpColors(hCol, zCol, Math.pow(ny, 0.68));
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.attributes.color.needsUpdate = true;
  };
  return { mesh, updateColors };
}

export type VehicleSceneState = { id: string; doorOpen: boolean; windshieldBroken: boolean; sideWindowsBroken: number; entered: boolean };

export type IslandSceneHandle = {
  setVehicleStates: (states: readonly VehicleSceneState[]) => void;
  update: (timeSec: number, lighting: LightingSnapshot, playerPos?: { x: number; z: number }, guards?: readonly GuardVisualState[]) => void;
  setQuality: (profile: QualityProfile) => void;
  dispose: () => void;
};

export function createIslandScene(
  scene: THREE.Scene,
  world: IslandWorld,
  maxAnisotropy = 4,
  supportsVertexTextures = true,
): IslandSceneHandle {
  const group = new THREE.Group();
  // Ambient world flyover: a civilian commercial airliner, appropriate for the Cox's Bazar coastline.
  // The match-deployment transport is a separate gameplay system and must not be shown as ambient traffic.
  const civilianFlyoverAircraft = createCommercialAircraft({
    bodyColor: 0xe9ecef,
    accentColor: 0x17466c,
    windowColor: 0x17364b,
    scale: 0.82,
  });
  civilianFlyoverAircraft.name = 'coxs-civilian-airliner-flyover';
  civilianFlyoverAircraft.position.set(-520, 168, -42);
  civilianFlyoverAircraft.rotation.y = Math.PI * 0.5;
  group.add(civilianFlyoverAircraft);
  const vehicleVisuals = new Map<string, THREE.Group>();
  const glassShardGeometry = new THREE.TetrahedronGeometry(0.065, 0);
  const glassShardMaterial = new THREE.MeshPhysicalMaterial({ color: 0x9fc6d7, roughness: 0.08, metalness: 0.08, transparent: true, opacity: 0.72, transmission: 0.18, thickness: 0.035 });
  const wildlife = createWildlifeAndWreck(group, world);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Sky dome, orbiting sun disc + halo, soft feathered clouds, weather rain.
  const sky = buildSkyDome(track);
  group.add(sky.mesh);

  const sunDisc = new THREE.Mesh(
    track(new THREE.SphereGeometry(32, 16, 12)),
    track(new THREE.MeshBasicMaterial({ color: 0xfff5dc, fog: false })),
  );
  group.add(sunDisc);

  const sunHaloMat = track(new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0.34, fog: false }));
  const sunHalo = new THREE.Mesh(track(new THREE.SphereGeometry(66, 16, 12)), sunHaloMat);
  group.add(sunHalo);

  const clouds = buildSoftCloudCanopy(track);
  group.add(clouds.group);

  const rain = buildRainSystem(track);
  group.add(rain.points);
  const rainImpacts = buildRainImpactSystem(world, track);
  group.add(rainImpacts.group);
  const wetFootsteps = buildWetFootstepSplashSystem(world, track);
  group.add(wetFootsteps.group);

  // Synchronized dynamic shoreline & wind uniforms shared across ocean, wet sand, wet rocks & foliage.
  const shoreline = track(createShorelineInteraction((x, z) => world.terrainHeightAt(x, z)));
  const weatherSurface = createWeatherSurfaceSystem();
  const wind = createWindUniforms();

  // High-detail terrain with integrated Sitakunda mountain range + PBR sand ripples & wet shoreline shader.
  const terrain = buildTerrainMesh(world, shoreline, weatherSurface, maxAnisotropy, track);
  group.add(terrain);

  // Alpine environment landmarks: snowfields, two grounded temples and the two-stage waterfall.
  const mountainLandmarks = createMountainLandmarks(world, track);
  group.add(mountainLandmarks.group);

  // Proper paved asphalt roads with curbs, lane lines & sidewalks + Dolphin Mor roundabout.
  const roadTex = track(createAsphaltRoadTexture());
  roadTex.anisotropy = maxAnisotropy;
  const roadSurface = track(createRealisticRoadMaterial(roadTex, maxAnisotropy));
  const curbMat = track(new THREE.MeshStandardMaterial({ color: 0xcbc7be, roughness: 0.85 }));
  const sidewalkMat = track(new THREE.MeshStandardMaterial({ color: 0x9c988f, roughness: 0.9 }));
  const shoulderMat = track(new THREE.MeshStandardMaterial({ color: 0x777064, roughness: 0.98, metalness: 0.0 }));
  for (const r of world.structures.pavedRoads) {
    group.add(buildPavedRoadMesh(r, world, roadSurface.material, curbMat, sidewalkMat, shoulderMat, track));
  }
  group.add(buildDolphinMorLandmark(world.structures.dolphinMor, world, roadSurface.material, track));

  // Animated continuous river connecting straight into the Bay of Bengal estuary + bridge.
  const river = buildRiverRibbon(track);
  group.add(river.mesh);
  group.add(buildBridgeGroup(track));
  group.add(buildOffshoreBridgeGroup(track));

  // Army Camp open gate perimeter + buildings + Saint Martin jetty.
  const armyPerimeter = buildArmyPerimeter(world, track);
  group.add(armyPerimeter.group);
  const gateClosedX = world.structures.armyGate.cx;
  let gateSlide = world.isGateOpen(world.structures.armyGate.id) ? 1 : 0;

  // Composite armed military guard meshes flanking the open Army Camp entrance.
  const guardRigs = new Map<string, { def: ArmyGuardDef; rig: HumanoidRig }>();
  for (const gd of world.structures.armyGuards) {
    const rig = createHumanoidRig({
      suitHex: 0x4c5840,
      vestHex: 0x2f362a,
      skinHex: 0xc4956e,
      helmetHex: 0x3b4434,
      visorHex: 0x1b222c,
      withRifle: true,
      withBackpack: false,
    });
    rig.group.position.set(gd.cx, gd.baseY, gd.cz);
    rig.group.rotation.y = gd.yaw;
    group.add(rig.group);
    guardRigs.set(gd.id, { def: gd, rig });
  }

  for (const b of world.structures.buildings) {
    group.add(buildDetailedBuilding(b, track));
  }

  const j = world.structures.jetty;
  const jettyDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(j.length, 0.28, j.width)),
    track(new THREE.MeshStandardMaterial({ color: 0x7a5c3d, roughness: 0.88 })),
  );
  jettyDeck.position.set(j.cx, j.baseY, j.cz);
  jettyDeck.rotation.y = j.yaw;
  group.add(jettyDeck);

  // Composite rounded abandoned vehicles, street props & beach furniture.
  for (const v of world.structures.vehicles) {
    const vehicleGroup = buildCompositeVehicle(v, track);
    vehicleGroup.name = `vehicle:${v.id}`;
    vehicleVisuals.set(v.id, vehicleGroup);
    group.add(vehicleGroup);
  }
  for (const sp of world.structures.streetProps) group.add(buildStreetProp(sp, track));
  group.add(buildBeachFurniture(world.structures.beachFurniture, world, track));

  // Advanced Gerstner-wave Bay of Bengal ocean shader synchronized with shoreline wet sand!
  const ocean = track(createWaterSurface(shoreline, supportsVertexTextures));
  group.add(ocean.mesh);

  // Natural Coconut Palms: 3 distinct bent/upright/swept variants with root flare,
  // irregular bark rings, asymmetrical 14-frond 3-tier feathered crowns, coconuts & wind sway.
  const palmBarkTex = track(createPalmBarkTexture());
  palmBarkTex.anisotropy = maxAnisotropy;
  const palmFrondTex = track(createPalmFrondTexture());
  palmFrondTex.anisotropy = maxAnisotropy;
  const palmTrunkMat = track(new THREE.MeshStandardMaterial({ map: palmBarkTex, roughness: 0.92 }));
  const palmFrondMat = track(
    applyWindSway(
      new THREE.MeshStandardMaterial({ map: palmFrondTex, alphaTest: 0.36, side: THREE.DoubleSide, roughness: 0.7 }),
      wind,
      { heightRef: 11.0, amplitude: 0.28, speed: 1.45, key: 'coxs-palm-wind-v1' },
    ),
  );
  const coconutMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3e1e, roughness: 0.85 }));

  const splitByThird = (list: readonly PropPlacement[]) => {
    const out: PropPlacement[][] = [[], [], []];
    list.forEach((p, idx) => out[idx % 3].push(p));
    return out;
  };

  for (const [variant, list] of splitByThird(world.props.palms).entries()) {
    if (list.length === 0) continue;
    const { geometry: trunkGeo, crownTip } = buildNaturalPalmTrunk(variant);
    track(trunkGeo);
    const trunks = track(new THREE.InstancedMesh(trunkGeo, palmTrunkMat, list.length));
    trunks.castShadow = true;
    applyInstances(trunks, list, [0xffffff, 0xe8d9c5, 0xf2e6d4]);
    group.add(trunks);

    const crowns = track(new THREE.InstancedMesh(track(buildNaturalPalmCrown(crownTip, variant)), palmFrondMat, list.length));
    crowns.castShadow = true;
    applyInstances(crowns, list, [0xffffff, 0xd8f0cb, 0xe4f5db]);
    group.add(crowns);

    const nuts = track(new THREE.InstancedMesh(track(buildPalmCoconutCluster(crownTip)), coconutMat, list.length));
    applyInstances(nuts, list, []);
    group.add(nuts);
  }

  // Separate realistic Jhau Bon (Casuarina): slender forked branching trunks + wispy wind-swaying needle sprays.
  const casuarinaTex = track(createCasuarinaNeedleTexture());
  casuarinaTex.anisotropy = maxAnisotropy;
  if (world.props.casuarinas.length > 0) {
    const jhau = buildRealisticJhauTree();
    track(jhau.trunkGeo);
    track(jhau.canopyGeo);
    const trunks = track(
      new THREE.InstancedMesh(
        jhau.trunkGeo,
        track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94 })),
        world.props.casuarinas.length,
      ),
    );
    trunks.castShadow = true;
    applyInstances(trunks, world.props.casuarinas, [0x6e5947, 0x5c4939]);
    group.add(trunks);

    const jhauLeafMat = track(
      applyWindSway(
        new THREE.MeshStandardMaterial({ map: casuarinaTex, alphaTest: 0.28, side: THREE.DoubleSide, roughness: 0.8 }),
        wind,
        { heightRef: 11.5, amplitude: 0.24, speed: 1.75, key: 'coxs-jhau-wind-v1' },
      ),
    );
    const crowns = track(new THREE.InstancedMesh(jhau.canopyGeo, jhauLeafMat, world.props.casuarinas.length));
    applyInstances(crowns, world.props.casuarinas, [0xffffff, 0xd1ebd0, 0xddf2da]);
    group.add(crowns);
  }

  // Iconic Banyan, Bamboo, Keya & dense tropical jungle trees.
  // Banyan crowns now use visible branch networks, aerial roots and individual elliptic leaves,
  // replacing the former smooth multi-lobe blob canopy.
  if (world.props.banyans.length > 0) {
    const banyan = buildDetailedBanyanTree();
    const trunks = track(new THREE.InstancedMesh(
      track(banyan.trunkGeo),
      track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93 })),
      world.props.banyans.length,
    ));
    trunks.castShadow = true;
    trunks.receiveShadow = true;
    applyInstances(trunks, world.props.banyans, [0x6c5a46, 0x5b4a39]);
    group.add(trunks);
    const leaves = track(new THREE.InstancedMesh(
      track(banyan.canopyGeo),
      track(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.86 })),
      world.props.banyans.length,
    ));
    leaves.castShadow = true;
    applyInstances(leaves, world.props.banyans, [0xffffff, 0xe1edcf, 0xd2e6c2]);
    group.add(leaves);
  }

  // Bamboo is rendered as separate segmented culms with node rings, fine branchlets and
  // narrow lanceolate leaf sprays; no generic spherical foliage puffs.
  if (world.props.bamboo.length > 0) {
    const bamboo = buildDetailedBambooTree();
    const culms = track(new THREE.InstancedMesh(
      track(bamboo.culmGeo),
      track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })),
      world.props.bamboo.length,
    ));
    culms.castShadow = true;
    applyInstances(culms, world.props.bamboo, [0x798f46, 0x899f50, 0x6a7e3d]);
    group.add(culms);
    const foliage = track(new THREE.InstancedMesh(
      track(bamboo.leafGeo),
      track(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.82 })),
      world.props.bamboo.length,
    ));
    foliage.castShadow = true;
    applyInstances(foliage, world.props.bamboo, [0xffffff, 0xdcebc6, 0xc9dfa9]);
    group.add(foliage);
  }

  if (world.props.keya.length > 0) {
    const keya = track(
      new THREE.InstancedMesh(
        track(buildKeyaGeometry()),
        track(new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.78 })),
        world.props.keya.length,
      ),
    );
    applyInstances(keya, world.props.keya, [0x568d3e, 0x659a47, 0x487933]);
    group.add(keya);
  }

  if (world.props.broadleaf.length > 0) {
    // Five distinct Bangladesh broadleaf species use a stable five-way placement cycle.
    // Mango and Jackfruit retain their fruit-tree builders; Rain Tree, Koroi and Arjun
    // receive their own branch-led leaf structures rather than generic rounded blobs.
    const bySpecies = {
      mango: world.props.broadleaf.filter((_, i) => i % 5 === 0),
      jackfruit: world.props.broadleaf.filter((_, i) => i % 5 === 1),
      rainTree: world.props.broadleaf.filter((_, i) => i % 5 === 2),
      koroi: world.props.broadleaf.filter((_, i) => i % 5 === 3),
      arjun: world.props.broadleaf.filter((_, i) => i % 5 === 4),
    };
    const addFruitTree = (kind: 'mango' | 'jackfruit', placements: readonly PropPlacement[]) => {
      if (placements.length === 0) return;
      const geo = buildDetailedFruitTreeGeometry(kind);
      const trunkMat = track(new THREE.MeshStandardMaterial({ color: kind === 'mango' ? 0x73563c : 0x684d36, roughness: 0.94 }));
      const leafMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.86 }));
      const fruitMat = track(new THREE.MeshStandardMaterial({ color: kind === 'mango' ? 0xc5a33c : 0x668d32, roughness: 0.72 }));
      const trunks = track(new THREE.InstancedMesh(track(geo.trunkGeo), trunkMat, placements.length));
      const leaves = track(new THREE.InstancedMesh(track(geo.leafGeo), leafMat, placements.length));
      const fruits = track(new THREE.InstancedMesh(track(geo.fruitGeo), fruitMat, placements.length));
      trunks.castShadow = true;
      leaves.castShadow = true;
      applyInstances(trunks, placements, []);
      applyInstances(leaves, placements, kind === 'mango' ? [0xffffff, 0xe3f0d4, 0xd4e8c6] : [0xffffff, 0xe5f0d7, 0xcfe4c2]);
      applyInstances(fruits, placements, kind === 'mango' ? [0xffffff, 0xe9d28a, 0xd5e4a0] : [0xffffff, 0xd6e7a0, 0xb9d17b]);
      group.add(trunks, leaves, fruits);
    };
    const addCanopyTree = (kind: 'rainTree' | 'koroi' | 'arjun', placements: readonly PropPlacement[]) => {
      if (placements.length === 0) return;
      const geo = buildDetailedCanopyTree(kind);
      const trunkMat = track(new THREE.MeshStandardMaterial({
        color: kind === 'arjun' ? 0x877b6c : kind === 'rainTree' ? 0x5e4937 : 0x6e5845,
        roughness: 0.94,
      }));
      const leafMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.86 }));
      const trunks = track(new THREE.InstancedMesh(track(geo.trunkGeo), trunkMat, placements.length));
      const leaves = track(new THREE.InstancedMesh(track(geo.leafGeo), leafMat, placements.length));
      trunks.castShadow = true;
      leaves.castShadow = true;
      applyInstances(trunks, placements, []);
      applyInstances(leaves, placements, [0xffffff, 0xe1edcf, 0xd2e6c2]);
      group.add(trunks, leaves);
    };
    addFruitTree('mango', bySpecies.mango);
    addFruitTree('jackfruit', bySpecies.jackfruit);
    addCanopyTree('rainTree', bySpecies.rainTree);
    addCanopyTree('koroi', bySpecies.koroi);
    addCanopyTree('arjun', bySpecies.arjun);
  }

  // 4 Distinct weathered multi-octave eroded boulder geometries with normal/roughness PBR maps
  // + dynamic intertidal wetness band synchronized with shorelineInteraction!
  const rockTexSet = track(createCoastalRockPBRTextures(maxAnisotropy, 2));
  const wetRockMat = track(createWetCoastalRockMaterial(shoreline, rockTexSet, weatherSurface));
  const dryRockMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rockTexSet.map,
      normalMap: rockTexSet.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: rockTexSet.roughnessMap,
      roughness: 0.96,
      metalness: 0.04,
    }),
  );
  const rockGeos = [
    track(buildErodedCoastalRock(1.7, 1.28, 0.76, 1.08)),
    track(buildErodedCoastalRock(4.3, 0.92, 0.92, 1.25)),
    track(buildErodedCoastalRock(9.1, 1.48, 0.58, 0.94)),
    track(buildErodedCoastalRock(13.5, 0.72, 0.54, 0.82)),
  ];

  for (const [gi, groupList] of splitByThird(world.props.rocks).entries()) {
    if (groupList.length === 0) continue;
    const m = track(new THREE.InstancedMesh(rockGeos[gi], dryRockMat, groupList.length));
    m.castShadow = true;
    m.receiveShadow = true;
    applyInstances(m, groupList, [0x827e75, 0x6f6b63, 0x918c81, 0x605d56], 0.28);
    group.add(m);
  }

  // Coastal & intertidal wet beach rocks (darken dynamically as waves wash over them!).
  for (const [gi, groupList] of splitByThird(world.props.beachRocks).entries()) {
    if (groupList.length === 0) continue;
    const m = track(new THREE.InstancedMesh(rockGeos[(gi + 1) % rockGeos.length], wetRockMat, groupList.length));
    m.castShadow = true;
    m.receiveShadow = true;
    applyInstances(m, groupList, [0x7c766c, 0x656159, 0x898276, 0x54514b], 0.22);
    group.add(m);
  }

  if (world.props.riverStones.length > 0) {
    const stones = track(new THREE.InstancedMesh(rockGeos[3], wetRockMat, world.props.riverStones.length));
    applyInstances(stones, world.props.riverStones, [0x7c7b72, 0x6b675c, 0x8d887a], 0.04);
    group.add(stones);
  }

  if (world.props.bushes.length > 0) {
    // Four species-like shrub silhouettes with individual curved leaves; no two-blob placeholder bushes.
    for (let variant = 0; variant < 4; variant++) {
      const placements = world.props.bushes.filter((_, i) => i % 4 === variant);
      if (placements.length === 0) continue;
      const bushGeo = track(buildDetailedShrubGeometry(variant));
      const bushMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }));
      const bushes = track(new THREE.InstancedMesh(bushGeo, bushMat, placements.length));
      applyInstances(bushes, placements, [0xffffff, 0xe1edcf, 0xd2e6c2], 0.04);
      bushes.castShadow = true;
      group.add(bushes);
    }
  }

  // 6 Genuinely distinct 3D ground vegetation species geometries with GPU vertex wind sway!
  const speciesGeos = createGroundSpeciesGeometries();
  (Object.keys(speciesGeos) as VegetationForm[]).forEach((k) => track(speciesGeos[k]));
  const grassWindMat = track(
    applyWindSway(
      new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.82 }),
      wind,
      { heightRef: 1.05, amplitude: 0.14, speed: 2.35, key: 'coxs-grass-wind-v1' },
    ),
  );

  const vegByForm = new Map<VegetationForm, typeof world.props.vegetation>();
  for (const v of world.props.vegetation) {
    const arr = vegByForm.get(v.form);
    if (arr) arr.push(v);
    else vegByForm.set(v.form, [v]);
  }

  const vegMeshes: Array<{ mesh: THREE.InstancedMesh; total: number }> = [];
  const dummy = new THREE.Object3D();
  const vColor = new THREE.Color();
  for (const [form, list] of vegByForm.entries()) {
    if (list.length === 0) continue;
    const mesh = track(new THREE.InstancedMesh(speciesGeos[form], grassWindMat, list.length));
    for (let i = 0; i < list.length; i++) {
      const v = list[i];
      dummy.position.set(v.x, v.y, v.z);
      dummy.rotation.set(v.leanX * 0.5, v.yaw, v.leanZ * 0.5);
      dummy.scale.set(v.width, v.height, v.width);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      vColor.setHex(v.colorHex);
      vColor.offsetHSL((v.tint - 0.5) * 0.035, (v.tint - 0.5) * 0.06, (v.tint - 0.5) * 0.09);
      mesh.setColorAt(i, vColor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
    vegMeshes.push({ mesh, total: list.length });
  }

  if (world.props.reeds.length > 0) {
    const reedMat = track(
      applyWindSway(
        new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }),
        wind,
        { heightRef: 1.5, amplitude: 0.18, speed: 1.95, key: 'coxs-reed-wind-v1' },
      ),
    );
    const reeds = track(new THREE.InstancedMesh(speciesGeos.sedge, reedMat, world.props.reeds.length));
    applyInstances(reeds, world.props.reeds, [0x6e8c45, 0x86a352, 0x5c7a3a]);
    group.add(reeds);
  }

  scene.add(group);
  let previousWeatherTime = 0;

  return {
    setVehicleStates(states: readonly VehicleSceneState[]): void {
      for (const state of states) {
        const vehicle = vehicleVisuals.get(state.id);
        if (!vehicle) continue;
        let sideIndex = 0;
        const addBreakShards = (pane: THREE.Mesh): void => {
          if (pane.userData.shardsSpawned) return;
          pane.userData.shardsSpawned = true;
          const parent = pane.parent ?? vehicle;
          const { width = 0.7, height = 0.7 } = (pane.geometry as THREE.BoxGeometry).parameters;
          for (let shardIndex = 0; shardIndex < 5; shardIndex++) {
            const shard = new THREE.Mesh(glassShardGeometry, glassShardMaterial);
            const a = (shardIndex / 5) * Math.PI * 2;
            shard.position.set(
              pane.position.x + Math.cos(a) * width * 0.22,
              pane.position.y + Math.sin(a) * height * 0.22,
              pane.position.z + 0.045 + shardIndex * 0.006,
            );
            shard.rotation.set(a * 0.7, a, a * 0.35);
            shard.scale.set(0.65 + shardIndex * 0.08, 0.7, 0.22);
            shard.castShadow = false;
            shard.name = 'vehicle-glass-shard';
            parent.add(shard);
          }
        };
        vehicle.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          if (object.name === 'vehicle-side-glass') {
            const broken = sideIndex < state.sideWindowsBroken;
            if (broken) addBreakShards(object);
            object.visible = !broken;
            sideIndex += 1;
          } else if (object.name === 'vehicle-windshield') {
            if (state.windshieldBroken) addBreakShards(object);
            object.visible = !state.windshieldBroken;
          } else if (object.name === 'vehicle-door') {
            object.rotation.y = state.doorOpen ? -0.92 : 0;
          }
        });
      }
    },
    setQuality(profile: QualityProfile): void {
      ocean.setWaveDetail(profile.waveDetail);
      for (const entry of vegMeshes) {
        entry.mesh.count = Math.max(12, Math.floor(entry.total * profile.vegetationScale));
      }
    },
    update(timeSec: number, lighting: LightingSnapshot, playerPos?: { x: number; z: number }, guards?: readonly GuardVisualState[]): void {
      sky.updateColors(lighting.skyZenith, lighting.skyHorizon);
      const sd = lighting.sunDirection;
      sunDisc.visible = lighting.sunVisible;
      sunHalo.visible = lighting.sunVisible;
      if (lighting.sunVisible) {
        sunDisc.position.set(sd.x * 780, sd.y * 780, sd.z * 780);
        sunDisc.material.color.setHex(lighting.sunColor);
        sunHalo.position.copy(sunDisc.position);
        sunHaloMat.color.setHex(lighting.sunColor);
      }

      // Sync shared shoreline swash + GPU wind uniforms every frame (zero CPU vertex updates!).
      const weatherDt = previousWeatherTime > 0 ? THREE.MathUtils.clamp(timeSec - previousWeatherTime, 0, 0.12) : 1 / 60;
      previousWeatherTime = timeSec;
      weatherSurface.update(lighting.rainIntensity, lighting.windStrength, timeSec, weatherDt);
      shoreline.update(timeSec, lighting.windStrength);
      roadSurface.updateWeather(lighting.rainIntensity, timeSec);
      wind.uWindTime.value = timeSec;
      wind.uWindPower.value = lighting.windStrength;
      wind.uFoliageWetness.value = Math.max(weatherSurface.uniforms.uRainWetness.value, weatherSurface.uniforms.uGroundSaturation.value * 0.72);

      clouds.update(timeSec, lighting);
      mountainLandmarks.update(timeSec);
      // Civilian airliner flyover: keep the complete aircraft over the island's visible world bounds.
      const flightProgress = (timeSec / 120) % 1;
      civilianFlyoverAircraft.position.set(
        -520 + flightProgress * 1040,
        168 + Math.sin(timeSec * 0.075) * 1.2,
        -42,
      );
      civilianFlyoverAircraft.rotation.y = Math.PI * 0.5;
      civilianFlyoverAircraft.rotation.z = Math.sin(timeSec * 0.075) * 0.006;
      wildlife.update(timeSec);
      rain.update(timeSec, lighting.rainIntensity);
      if (playerPos) rain.points.position.set(playerPos.x, 0, playerPos.z);
      rainImpacts.update(timeSec, playerPos, lighting.rainIntensity);
      if (playerPos) rainImpacts.group.position.set(playerPos.x, 0, playerPos.z);
      wetFootsteps.update(timeSec, playerPos, Math.max(weatherSurface.uniforms.uRainWetness.value, weatherSurface.uniforms.uGroundSaturation.value));

      river.texture.offset.y = -timeSec * 0.24;
      ocean.update(timeSec, lighting);

      // Smoothly slide Army Camp main steel gate matching logical gate state.
      const gateOpen = world.isGateOpen(world.structures.armyGate.id);
      const targetSlide = gateOpen ? 1 : 0;
      gateSlide += (targetSlide - gateSlide) * 0.08;
      armyPerimeter.gateMesh.position.x = gateClosedX + gateSlide * (world.structures.armyGate.width + 0.8);

      // Sync armed military guard rigs.
      if (guards) {
        for (const gs of guards) {
          const entry = guardRigs.get(gs.id);
          if (!entry) continue;
          entry.rig.group.visible = gs.alive;
          if (!gs.alive) continue;
          entry.rig.group.position.set(gs.x, gs.y, gs.z);
          entry.rig.group.rotation.y = gs.yaw;
          if (gs.dying && gs.deathDirection) {
            entry.rig.setDeathPose(
              gs.deathDirection,
              gs.yaw,
              gs.deathElapsedSeconds ?? 0,
              gs.deathDurationSeconds ?? 0.9,
              gs.deathStyle ?? 'genericFall',
            );
          } else {
            entry.rig.setStride(timeSec, gs.speedNorm, gs.alerted);
            entry.rig.setHitReaction(gs.hitReaction ?? null, gs.hitReactionElapsedSeconds ?? 0);
          }
          entry.rig.setMuzzleFlash(gs.firing);
        }
      }
    },
    dispose(): void {
      scene.remove(group);
      wildlife.dispose();
      for (const entry of guardRigs.values()) entry.rig.dispose();
      guardRigs.clear();
      for (const d of disposables) d.dispose();
      glassShardGeometry.dispose();
      glassShardMaterial.dispose();
      civilianFlyoverAircraft.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) material.dispose();
        }
      });
    },
  };
}
