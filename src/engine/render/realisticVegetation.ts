// Realistic Procedural Tropical Vegetation & Coastal Rock Builders for COX'S LAND:
// - GPU vertex-shader wind sway (onBeforeCompile) with per-instance world-space phase
//   so tips bend naturally while roots stay anchored firmly in the ground.
// - 6 genuinely distinct 3D ground plant geometries mapped to all 54 Bangladesh species:
//     1. coastalGrass (short V-folded curved blades)
//     2. duneRunner   (creeping beach vines & dune grass runners)
//     3. roadsideTuft (asymmetric twisted multi-height tufts)
//     4. tallReed     (tall slender arching reeds / wild grass / sedge)
//     5. fern         (sculpted pinnate radial fern fronds)
//     6. jungleClump  (layered broad curving understory blades)
// - Natural Coconut Palms (3 trunk/crown variants with root flare, irregular rings,
//   asymmetrical 14-frond 3-tier feathered crowns, drooping tips & coconut clusters)
// - Separate Realistic Jhau (Casuarina) Trees (slender forked limbs & needle sprays)
// - 4 distinct multi-octave eroded coastal boulder geometries + scattered pebble clusters
// Only src/engine/render imports Three.js.
import * as THREE from 'three';
import type { VegetationForm } from '../../systems/world/bangladeshGroundVegetation.ts';

export type WindUniforms = {
  uWindTime: { value: number };
  uWindPower: { value: number };
  uFoliageWetness: { value: number };
};

export function createWindUniforms(): WindUniforms {
  return {
    uWindTime: { value: 0 },
    uWindPower: { value: 0.5 },
    uFoliageWetness: { value: 0 },
  };
}

/**
 * Injects smooth world-space desynchronized wind sway into any MeshStandardMaterial.
 * Root stays pinned at height 0; upper blades/fronds bend quadratically with wind gusts.
 */
export function applyWindSway(
  material: THREE.MeshStandardMaterial,
  wind: WindUniforms,
  opts: { heightRef: number; amplitude: number; speed: number; key: string },
): THREE.MeshStandardMaterial {
  material.customProgramCacheKey = () => opts.key;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = wind.uWindTime;
    shader.uniforms.uWindPower = wind.uWindPower;
    shader.uniforms.uWindHRef = { value: opts.heightRef };
    shader.uniforms.uWindAmp = { value: opts.amplitude };
    shader.uniforms.uWindSpeed = { value: opts.speed };
    shader.uniforms.uFoliageWetness = wind.uFoliageWetness;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uWindTime;
         uniform float uWindPower;
         uniform float uWindHRef;
         uniform float uWindAmp;
         uniform float uWindSpeed;
         varying vec3 vWindWorldPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         {
           vec3 wSeed = vec3(0.0);
           #ifdef USE_INSTANCING
             wSeed = instanceMatrix[3].xyz;
           #endif
           float hFlex = clamp(transformed.y / max(0.05, uWindHRef), 0.0, 1.35);
           float bend = hFlex * hFlex;
           float phase = dot(wSeed.xz, vec2(0.19, 0.23)) + dot(transformed.xz, vec2(0.65, 0.45));
           float gust = sin(uWindTime * uWindSpeed + phase)
                      + 0.42 * sin(uWindTime * (uWindSpeed * 1.93) + phase * 1.7);
           transformed.x += gust * bend * uWindAmp * (0.45 + uWindPower * 0.9);
           transformed.z += cos(uWindTime * (uWindSpeed * 0.87) + phase * 1.3) * bend * uWindAmp * 0.55 * (0.45 + uWindPower * 0.9);
         }`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vWindWorldPos = worldPosition.xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uFoliageWetness;
         varying vec3 vWindWorldPos;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         {
           float wet = clamp(uFoliageWetness, 0.0, 1.0);
           float leafVariation = fract(sin(dot(floor(vWindWorldPos.xz * 1.7), vec2(127.1, 311.7))) * 43758.5453);
           float leafSheen = smoothstep(0.72, 0.96, leafVariation) * wet;
           diffuseColor.rgb *= mix(1.0, 0.82, wet * 0.42);
           diffuseColor.rgb *= 1.0 + leafSheen * 0.055;
         }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         roughnessFactor = mix(roughnessFactor, 0.42, clamp(uFoliageWetness, 0.0, 1.0) * 0.34);`,
      );
  };
  return material;
}

function mergeSimple(geos: THREE.BufferGeometry[], includeUv = false, includeColor = false): THREE.BufferGeometry {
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

/**
 * Single curved, tapered, V-folded 3D grass blade (central vein crease gives realistic
 * light catch and avoids flat paper-triangle appearance).
 */
function buildCurvedBlade(
  width: number,
  height: number,
  bend: number,
  twist: number,
  keelDepth: number,
  baseCol: THREE.Color,
  tipCol: THREE.Color,
  segsY = 4,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 2, segsY);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const ly = pos.getY(i) + height * 0.5;
    const t = Math.max(0, Math.min(1, ly / Math.max(0.01, height)));
    const taper = Math.pow(1 - t, 0.85) * 0.94 + 0.06;
    const xNorm = width > 0 ? Math.abs(lx) / (width * 0.5) : 0;
    // Central vein keel crease folds edges slightly back/up for true 3D thickness.
    const keelZ = (1 - xNorm) * keelDepth * (1 - t * 0.7);
    const archZ = t * t * bend + keelZ;
    const archY = ly * (1 - t * t * Math.min(0.32, bend * 0.25));
    const tx = lx * taper;
    const cs = Math.cos(twist * t);
    const sn = Math.sin(twist * t);
    pos.setXYZ(i, tx * cs - archZ * sn, archY, tx * sn + archZ * cs);

    tmp.lerpColors(baseCol, tipCol, Math.pow(t, 0.8));
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Build 6 genuinely distinct 3D ground plant geometries matching Bangladesh vegetation forms. */
export function createGroundSpeciesGeometries(): Record<VegetationForm, THREE.BufferGeometry> {
  const darkRoot = new THREE.Color(0x28401d);
  const midGreen = new THREE.Color(0x63883f);
  const warmTip = new THREE.Color(0x9cb35b);
  const vineRoot = new THREE.Color(0x2f4d24);
  const vineTip = new THREE.Color(0x6f994a);
  const fernRoot = new THREE.Color(0x21441b);
  const fernTip = new THREE.Color(0x5f943c);

  // 1. tuft — asymmetric coastal/roadside grass tuft (15 narrow curved blades)
  const tuftParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 22; i++) {
    const h = 0.55 + ((i * 29) % 13) * 0.055;
    const w = 0.038 + (i % 3) * 0.011;
    const bend = 0.16 + ((i * 17) % 9) * 0.042;
    const b = buildCurvedBlade(w, h, bend, ((i % 2 === 0 ? 1 : -1) * 0.28), 0.012, darkRoot, warmTip, 4);
    const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.19;
    const r = (i % 4) * 0.048;
    b.rotateX(0.08 + (i % 3) * 0.11);
    b.rotateY(a);
    b.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    tuftParts.push(b);
  }

  // 2. runner — creeping beach vines & spreading low dune runners (ground-hugging leaves!)
  const runnerParts: THREE.BufferGeometry[] = [];
  for (let arm = 0; arm < 4; arm++) {
    const armAngle = (arm / 4) * Math.PI * 2 + 0.3;
    const steps = 4;
    for (let s = 0; s < steps; s++) {
      const dist = 0.14 + s * 0.22;
      const side = s % 2 === 0 ? 1 : -1;
      const leaf = buildCurvedBlade(0.14 - s * 0.015, 0.24 - s * 0.02, 0.12, side * 0.22, 0.018, vineRoot, vineTip, 2);
      leaf.rotateX(0.95 + s * 0.08);
      leaf.rotateY(armAngle + side * 0.58);
      leaf.translate(Math.cos(armAngle) * dist, 0.02, Math.sin(armAngle) * dist);
      runnerParts.push(leaf);
    }
  }

  // 3. clump — dense layered jungle understory clump (broad curved arching leaves)
  const clumpParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 18; i++) {
    const inner = i < 7;
    const h = inner ? 0.85 + (i % 3) * 0.14 : 0.62 + (i % 4) * 0.12;
    const w = inner ? 0.075 : 0.095;
    const bend = inner ? 0.24 : 0.42;
    const b = buildCurvedBlade(w, h, bend, (i % 2 === 0 ? 1 : -1) * 0.24, 0.02, darkRoot, midGreen, 4);
    const a = (i / 18) * Math.PI * 2 + (inner ? 0.2 : 0.55);
    const r = inner ? 0.04 : 0.11;
    b.rotateX(inner ? 0.08 : 0.28);
    b.rotateY(a);
    b.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    clumpParts.push(b);
  }

  // 4. tallGrass — tall slender wild grass (Saccharum/Imperata) with drooping graceful plumes
  const tallParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 15; i++) {
    const h = 0.92 + ((i * 31) % 8) * 0.085;
    const w = 0.036 + (i % 2) * 0.012;
    const bend = 0.28 + ((i * 13) % 6) * 0.065;
    const b = buildCurvedBlade(w, h, bend, (i % 2 === 0 ? 1 : -1) * 0.35, 0.014, darkRoot, warmTip, 5);
    const a = (i / 15) * Math.PI * 2;
    const r = (i % 3) * 0.055;
    b.rotateX(0.06 + (i % 2) * 0.08);
    b.rotateY(a);
    b.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    tallParts.push(b);
  }

  // Natural seed heads on a minority of tall stems, with tiny branched spikelets.
  for (let head = 0; head < 7; head++) {
    const a = head * 2.399963;
    const stem = buildCurvedBlade(0.018, 0.34 + (head % 3) * 0.08, 0.04, 0.08, 0.004,
      new THREE.Color(0x526638), new THREE.Color(0x9a965b), 3);
    stem.rotateY(a);
    stem.translate(Math.cos(a) * 0.08, 0.92 + (head % 3) * 0.1, Math.sin(a) * 0.08);
    tallParts.push(stem);
    for (let spike = 0; spike < 5; spike++) {
      const side = spike % 2 === 0 ? -1 : 1;
      const plume = buildCurvedBlade(0.022, 0.12 + (spike % 3) * 0.025, 0.025, side * 0.08, 0.003,
        new THREE.Color(0x8c8950), new THREE.Color(0xb0a46a), 2);
      plume.rotateZ(side * 0.52);
      plume.rotateY(a + spike * 0.22);
      plume.translate(Math.cos(a) * 0.08 + side * 0.04, 1.13 + (head % 3) * 0.1 + spike * 0.018, Math.sin(a) * 0.08);
      tallParts.push(plume);
    }
  }

  // 5. sedge — tight wetland / marsh reed blades growing upright
  const sedgeParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 14; i++) {
    const h = 0.72 + ((i * 23) % 7) * 0.08;
    const b = buildCurvedBlade(0.026, h, 0.14 + (i % 3) * 0.05, 0.18, 0.014, darkRoot, midGreen, 4);
    const a = (i / 14) * Math.PI * 2;
    const r = (i % 3) * 0.04;
    b.rotateY(a);
    b.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    sedgeParts.push(b);
  }

  // 6. fern — sculpted pinnate radial fronds fanning outward with distinct leaflets!
  const fernParts: THREE.BufferGeometry[] = [];
  const frondCount = 7;
  for (let f = 0; f < frondCount; f++) {
    const yaw = (f / frondCount) * Math.PI * 2 + (f % 2) * 0.22;
    const len = 0.72 + (f % 2) * 0.16;
    const rachis = buildCurvedBlade(0.022, len, 0.45, 0, 0.008, fernRoot, fernTip, 3);
    rachis.rotateX(0.55 + (f % 2) * 0.14);
    rachis.rotateY(yaw);
    fernParts.push(rachis);

    for (let pair = 1; pair <= 5; pair++) {
      const t = pair / 5.5;
      const leafletLen = (0.24 - Math.abs(t - 0.42) * 0.22) * (len / 0.8);
      const yPos = t * len * 0.72;
      const zOut = t * len * 0.56;
      for (const side of [-1, 1]) {
        const pin = buildCurvedBlade(0.042, Math.max(0.08, leafletLen), 0.04, 0, 0.006, fernRoot, fernTip, 2);
        pin.rotateZ(-side * 1.15);
        pin.rotateX(0.45);
        pin.translate(0, yPos, zOut);
        pin.rotateY(yaw);
        fernParts.push(pin);
      }
    }
  }

  return {
    tuft: mergeSimple(tuftParts, false, true),
    runner: mergeSimple(runnerParts, false, true),
    clump: mergeSimple(clumpParts, false, true),
    tallGrass: mergeSimple(tallParts, false, true),
    sedge: mergeSimple(sedgeParts, false, true),
    fern: mergeSimple(fernParts, false, true),
  };
}

/**
 * Builds a tapered, curved, ringed coconut palm trunk with visible root flare.
 */
export function buildNaturalPalmTrunk(variant: number): { geometry: THREE.BufferGeometry; crownTip: THREE.Vector3 } {
  const height = variant === 0 ? 8.8 : variant === 1 ? 10.4 : 7.8;
  const leanX = variant === 0 ? 1.45 : variant === 1 ? -0.95 : 1.95;
  const leanZ = variant === 0 ? 0.35 : variant === 1 ? 0.75 : -0.5;

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.15, 0),
    new THREE.Vector3(leanX * 0.28, height * 0.24, leanZ * 0.25),
    new THREE.Vector3(leanX * 0.72, height * 0.58, leanZ * 0.65),
    new THREE.Vector3(leanX, height, leanZ),
  ]);

  const rings = 18;
  const radial = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const right = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  const p = new THREE.Vector3();

  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tangent);
    right.crossVectors(tangent, up);
    if (right.lengthSq() < 0.0001) right.set(1, 0, 0);
    right.normalize();
    fwd.crossVectors(right, tangent).normalize();

    // Visible root flare at base + smooth taper + irregular bark ring bulges.
    const rootFlare = Math.pow(1 - t, 4.5) * 0.24;
    const baseRad = 0.26 * (1 - t * 0.44) + rootFlare;
    const ringBulge = Math.sin(t * Math.PI * 22 + variant * 1.4) * 0.018;
    const r = baseRad + ringBulge;

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const vx = p.x + (right.x * Math.cos(a) + fwd.x * Math.sin(a)) * r;
      const vy = p.y + (right.y * Math.cos(a) + fwd.y * Math.sin(a)) * r;
      const vz = p.z + (right.z * Math.cos(a) + fwd.z * Math.sin(a)) * r;
      positions.push(vx, vy, vz);
      uvs.push(j / radial, t * 5.0);
    }
  }

  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geometry: geo, crownTip: new THREE.Vector3(leanX, height, leanZ) };
}

/**
 * Builds an asymmetrical 14-frond 3-tier feathered coconut palm crown pivoted at trunk crown tip.
 */
export function buildNaturalPalmCrown(crownTip: THREE.Vector3, variant: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const frondCount = 14;
  for (let f = 0; f < frondCount; f++) {
    const tier = f < 4 ? 0 : f < 9 ? 1 : 2;
    const yaw = (f / frondCount) * Math.PI * 2 + Math.sin(f * 2.1 + variant) * 0.24 + tier * 0.31;
    const length = tier === 0 ? 3.15 : tier === 1 ? 4.1 : 4.55;
    const droop = tier === 0 ? 0.32 : tier === 1 ? 0.88 : 1.42;
    const lift = tier === 0 ? 1.55 : tier === 1 ? 1.05 : 0.62;
    const start = crownTip.clone().add(new THREE.Vector3(0, -0.12, 0));
    const mid = start.clone().add(new THREE.Vector3(Math.cos(yaw) * length * 0.48, lift - droop * 0.22, Math.sin(yaw) * length * 0.48));
    const end = start.clone().add(new THREE.Vector3(Math.cos(yaw) * length, lift - droop, Math.sin(yaw) * length));
    const rachis = new THREE.CatmullRomCurve3([start, mid, end]);
    parts.push(new THREE.TubeGeometry(rachis, 18, 0.035 - tier * 0.004, 5, false));
    // Individual paired leaflets follow the rachis; alternating length and angle avoid a flat fan/card silhouette.
    for (let j = 0; j < 22; j++) {
      const t = 0.12 + j * 0.036;
      const anchor = rachis.getPointAt(t);
      const tangent = rachis.getTangentAt(t).normalize();
      const lateral = new THREE.Vector3(-Math.sin(yaw), 0, Math.cos(yaw));
      const taper = Math.sin(Math.PI * t) * 0.82 + 0.18;
      for (const side of [-1, 1]) {
        const leafLength = (0.58 + (j % 4) * 0.075) * taper;
        const leafEnd = anchor.clone().addScaledVector(lateral, side * leafLength);
        leafEnd.addScaledVector(tangent, 0.12 + (j % 3) * 0.035);
        leafEnd.y -= 0.12 + t * 0.28;
        const leaf = buildCurvedBlade(
          0.045 + (j % 3) * 0.006,
          leafLength,
          0.12 + (j % 4) * 0.018,
          side * 0.08,
          0.012,
          new THREE.Color(0x285c2e),
          new THREE.Color(j % 3 === 0 ? 0x83ad58 : 0x4f853d),
          4,
        );
        leaf.rotateX(Math.PI * 0.5 + side * 0.12);
        leaf.rotateY(yaw + side * 0.08);
        leaf.translate(anchor.x, anchor.y, anchor.z);
        parts.push(leaf);
      }
    }
  }
  return mergeSimple(parts, true, true);
}

export function buildPalmCoconutCluster(crownTip: THREE.Vector3): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const nut = new THREE.SphereGeometry(0.18 + (i % 2) * 0.03, 7, 6);
    const a = (i / 6) * Math.PI * 2 + 0.2;
    const drop = i < 3 ? -0.34 : -0.52;
    nut.translate(crownTip.x + Math.cos(a) * 0.28, crownTip.y + drop, crownTip.z + Math.sin(a) * 0.28);
    parts.push(nut);
  }
  return mergeSimple(parts);
}

/**
 * Distinct slender branched trunk + irregular feathery needle canopy for Jhau (Casuarina) trees.
 */
export function buildRealisticJhauTree(): { trunkGeo: THREE.BufferGeometry; canopyGeo: THREE.BufferGeometry } {
  const trunkParts: THREE.BufferGeometry[] = [];
  const canopyParts: THREE.BufferGeometry[] = [];
  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.12, 0),
    new THREE.Vector3(0.12, 2.8, 0.04),
    new THREE.Vector3(-0.09, 6.5, -0.04),
    new THREE.Vector3(0.08, 10.8, 0.06),
  ]);
  trunkParts.push(new THREE.TubeGeometry(mainCurve, 28, 0.17, 8, false));

  // Layered whorls of tapered limbs create the recognizable airy, irregular Casuarina silhouette.
  for (let tier = 0; tier < 7; tier++) {
    const t = 0.22 + tier * 0.105;
    const base = mainCurve.getPointAt(t);
    const tierReach = 2.65 * (1 - tier * 0.075);
    for (let arm = 0; arm < 7; arm++) {
      const yaw = (arm / 7) * Math.PI * 2 + tier * 0.47;
      const reach = tierReach * (0.78 + ((arm * 7 + tier * 3) % 5) * 0.075);
      const tip = base.clone().add(new THREE.Vector3(Math.cos(yaw) * reach, 0.55 + (1 - t) * 0.72, Math.sin(yaw) * reach));
      const mid = base.clone().lerp(tip, 0.52);
      mid.y += 0.18;
      const branchCurve = new THREE.CatmullRomCurve3([base, mid, tip]);
      trunkParts.push(new THREE.TubeGeometry(branchCurve, 8, 0.052 * (1 - tier * 0.065), 5, false));

      // Fine secondary sprays and hundreds of narrow needle leaves; no large flat foliage cards.
      for (let spray = 0; spray < 5; spray++) {
        const st = 0.2 + spray * 0.16;
        const twigBase = branchCurve.getPointAt(st);
        const twigYaw = yaw + (spray % 2 === 0 ? 1 : -1) * (0.38 + spray * 0.08);
        const twigLen = 0.48 + (spray % 3) * 0.12;
        const twigTip = twigBase.clone().add(new THREE.Vector3(Math.cos(twigYaw) * twigLen, 0.22 + spray * 0.035, Math.sin(twigYaw) * twigLen));
        const twigMid = twigBase.clone().lerp(twigTip, 0.55);
        canopyParts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([twigBase, twigMid, twigTip]), 4, 0.012, 4, false));

        for (let needle = 0; needle < 9; needle++) {
          const nt = 0.12 + needle * 0.095;
          const anchor = twigBase.clone().lerp(twigTip, nt);
          const around = (needle % 2 === 0 ? 1 : -1) * (0.45 + (needle % 4) * 0.32);
          const blade = buildCurvedBlade(
            0.014 + (needle % 3) * 0.002,
            0.22 + (needle % 4) * 0.045,
            0.035,
            around,
            0.003,
            new THREE.Color(needle % 3 === 0 ? 0x254b2c : 0x315f35),
            new THREE.Color(needle % 3 === 1 ? 0x71975a : 0x547f45),
            3,
          );
          blade.rotateX(1.05 + (needle % 3) * 0.22);
          blade.rotateY(twigYaw + needle * 1.71);
          blade.translate(anchor.x, anchor.y, anchor.z);
          canopyParts.push(blade);
        }
      }
    }
  }

  // A restrained leader crown keeps the tree tall and naturally tapered instead of cone-shaped.
  for (let i = 0; i < 22; i++) {
    const a = i * 2.399963;
    const y = 8.1 + (i % 6) * 0.38;
    const r = 0.18 + (i % 5) * 0.13;
    const blade = buildCurvedBlade(0.016, 0.55 + (i % 4) * 0.08, 0.08, 0.16, 0.003,
      new THREE.Color(0x294f2e), new THREE.Color(0x71975a), 3);
    blade.rotateX(0.95);
    blade.rotateY(a);
    blade.translate(Math.cos(a) * r, y, Math.sin(a) * r);
    canopyParts.push(blade);
  }

  return {
    trunkGeo: mergeSimple(trunkParts, true),
    canopyGeo: mergeSimple(canopyParts, true, true),
  };
}

/** Species-specific fruit-tree geometry: fine individual leaves, branching and visible fruit. */
export function buildDetailedFruitTreeGeometry(kind: 'mango' | 'jackfruit'): {
  trunkGeo: THREE.BufferGeometry;
  leafGeo: THREE.BufferGeometry;
  fruitGeo: THREE.BufferGeometry;
} {
  const trunkParts: THREE.BufferGeometry[] = [];
  const leafParts: THREE.BufferGeometry[] = [];
  const fruitParts: THREE.BufferGeometry[] = [];
  const branches: Array<{ base: THREE.Vector3; tip: THREE.Vector3; yaw: number }> = [];
  const height = kind === 'mango' ? 5.8 : 5.4;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.08, 0),
    new THREE.Vector3(0.08, 1.7, 0.02),
    new THREE.Vector3(-0.12, 3.5, -0.04),
    new THREE.Vector3(0.04, height, 0.03),
  ]);
  trunkParts.push(new THREE.TubeGeometry(trunkCurve, 22, kind === 'mango' ? 0.22 : 0.25, 8, false));

  // Build real branch axes first. Leaves and fruit attach to these axes rather than being
  // scattered as a radial flower/rosette over the crown.
  for (let b = 0; b < 9; b++) {
    const t = 0.34 + (b % 4) * 0.13;
    const base = trunkCurve.getPointAt(t);
    const yaw = (b / 9) * Math.PI * 2 + (b % 3) * 0.24;
    const reach = kind === 'mango' ? 1.7 + (b % 3) * 0.18 : 1.5 + (b % 4) * 0.16;
    const tip = base.clone().add(new THREE.Vector3(Math.cos(yaw) * reach, 0.75 + (b % 3) * 0.18, Math.sin(yaw) * reach));
    const mid = base.clone().lerp(tip, 0.52);
    mid.y += 0.16;
    trunkParts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([base, mid, tip]), 8, 0.055, 5, false));
    branches.push({ base, tip, yaw });
  }

  // Alternate leaves along each fine branch. Mango leaves are narrow/lanceolate;
  // jackfruit leaves are broader/elliptic. Both have a raised central keel/midrib.
  for (let b = 0; b < branches.length; b++) {
    const branch = branches[b];
    const leafCount = kind === 'mango' ? 11 : 9;
    for (let j = 0; j < leafCount; j++) {
      const t = 0.18 + (j / Math.max(1, leafCount - 1)) * 0.76;
      const side = j % 2 === 0 ? -1 : 1;
      const anchor = branch.base.clone().lerp(branch.tip, t);
      const lateral = new THREE.Vector3(-Math.sin(branch.yaw), 0, Math.cos(branch.yaw));
      anchor.addScaledVector(lateral, side * (kind === 'mango' ? 0.105 : 0.13));
      anchor.y += Math.sin(j * 1.7 + b) * 0.075;

      const leaf = buildCurvedBlade(
        kind === 'mango' ? 0.125 + (j % 3) * 0.012 : 0.19 + (j % 2) * 0.018,
        kind === 'mango' ? 0.56 + (j % 3) * 0.055 : 0.46 + (j % 3) * 0.045,
        kind === 'mango' ? 0.17 : 0.12,
        side * 0.12,
        kind === 'mango' ? 0.035 : 0.045,
        new THREE.Color(kind === 'mango' ? 0x214f27 : 0x28582d),
        new THREE.Color(kind === 'mango' ? 0x6f9842 : 0x72994a),
        5,
      );
      leaf.rotateX(1.12 + side * 0.12 + Math.sin(j + b) * 0.08);
      leaf.rotateY(branch.yaw + side * 0.56);
      leaf.rotateZ(side * 0.16 + Math.cos(j * 0.8 + b) * 0.12);
      leaf.translate(anchor.x, anchor.y, anchor.z);
      leafParts.push(leaf);
    }
  }

  // Hang fruit from outer branch tips. Mangoes are smaller and tapered with a beak-like end;
  // jackfruits are heavier, elongated and carry fine irregular rind bumps.
  const fruitBranches = kind === 'mango' ? [0, 1, 3, 5, 7, 8] : [0, 3, 6];
  for (let i = 0; i < fruitBranches.length; i++) {
    const branch = branches[fruitBranches[i]];
    const center = branch.tip.clone().add(new THREE.Vector3(
      Math.cos(branch.yaw) * (kind === 'mango' ? 0.16 : 0.22),
      kind === 'mango' ? -0.42 - (i % 3) * 0.07 : -0.62 - (i % 2) * 0.12,
      Math.sin(branch.yaw) * (kind === 'mango' ? 0.16 : 0.22),
    ));
    const stemEnd = center.clone().add(new THREE.Vector3(0, kind === 'mango' ? 0.25 : 0.38, 0));
    const stemCurve = new THREE.CatmullRomCurve3([branch.tip.clone(), branch.tip.clone().lerp(stemEnd, 0.55), stemEnd]);
    fruitParts.push(new THREE.TubeGeometry(stemCurve, 6, kind === 'mango' ? 0.02 : 0.032, 5, false));

    const fruit = new THREE.SphereGeometry(1, 28, 20);
    const pos = fruit.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const skin = new THREE.Color();
    for (let v = 0; v < pos.count; v++) {
      const px = pos.getX(v);
      const py = pos.getY(v);
      const pz = pos.getZ(v);
      const vertical = (py + 1) * 0.5;
      const taper = kind === 'mango'
        ? 0.72 + 0.30 * vertical - 0.08 * Math.pow(Math.max(0, vertical - 0.78) / 0.22, 2)
        : 0.88 + 0.12 * Math.cos(py * Math.PI * 0.5);
      const bump = kind === 'jackfruit'
        ? 1 + 0.026 * Math.sin(px * 31 + py * 19) * Math.cos(pz * 27 - py * 11)
          + 0.012 * Math.sin((px + pz) * 49)
        : 1 + 0.009 * Math.sin(px * 8 + pz * 7);
      const rx = kind === 'mango' ? 0.19 : 0.43;
      const ry = kind === 'mango' ? 0.34 : 0.68;
      const rz = kind === 'mango' ? 0.16 : 0.36;
      const asym = kind === 'mango' ? 1 + Math.max(0, vertical - 0.72) * 0.10 : 1;
      pos.setXYZ(v, px * rx * taper * bump * asym, py * ry, pz * rz * taper * bump);
      if (kind === 'mango') {
        skin.setRGB(0.18 + vertical * 0.52, 0.38 + vertical * 0.25, 0.08 + (1 - vertical) * 0.08);
      } else {
        const mottling = 0.035 * Math.sin(px * 8 + pz * 11);
        skin.setRGB(0.27 + vertical * 0.12 + mottling, 0.43 + vertical * 0.16 + mottling, 0.10 + vertical * 0.04);
      }
      colors[v * 3] = skin.r;
      colors[v * 3 + 1] = skin.g;
      colors[v * 3 + 2] = skin.b;
    }
    fruit.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    fruit.computeVertexNormals();
    fruit.translate(center.x, center.y, center.z);
    fruitParts.push(fruit);
  }

  return {
    trunkGeo: mergeSimple(trunkParts, true),
    leafGeo: mergeSimple(leafParts, false, true),
    fruitGeo: mergeSimple(fruitParts),
  };
}

/**
 * Distinct non-fruiting Bangladesh broadleaf tree canopies: rain tree (wide layered
 * umbrella), koroi (open spreading crown) and arjun (upright dense oval crown).
 */
export function buildDetailedCanopyTreeGeometry(kind: 'rainTree' | 'koroi' | 'arjun'): {
  trunkGeo: THREE.BufferGeometry;
  leafGeo: THREE.BufferGeometry;
} {
  const trunkParts: THREE.BufferGeometry[] = [];
  const leafParts: THREE.BufferGeometry[] = [];
  const height = kind === 'rainTree' ? 8.8 : kind === 'koroi' ? 8.0 : 9.2;
  const trunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, height * 0.32, -0.04),
    new THREE.Vector3(-0.1, height * 0.72, 0.05),
    new THREE.Vector3(0, height, 0),
  ]);
  trunkParts.push(new THREE.TubeGeometry(trunk, 24, kind === 'arjun' ? 0.32 : 0.38, 9, false));
  const branchCount = kind === 'arjun' ? 7 : 10;
  for (let b = 0; b < branchCount; b++) {
    const yaw = b / branchCount * Math.PI * 2 + (b % 3) * 0.18;
    const t = kind === 'arjun' ? 0.48 + (b % 3) * 0.11 : 0.58 + (b % 3) * 0.07;
    const base = trunk.getPointAt(t);
    const reach = kind === 'rainTree' ? 3.2 + (b % 3) * 0.42 : kind === 'koroi' ? 2.8 + (b % 4) * 0.36 : 2.0 + (b % 3) * 0.28;
    const tip = base.clone().add(new THREE.Vector3(Math.cos(yaw) * reach, kind === 'arjun' ? 1.0 : 0.25 - (b % 2) * 0.12, Math.sin(yaw) * reach));
    const mid = base.clone().lerp(tip, 0.55);
    mid.y += kind === 'arjun' ? 0.5 : 0.16;
    trunkParts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([base, mid, tip]), 9, 0.075, 5, false));
    const leaflets = kind === 'rainTree' ? 14 : kind === 'koroi' ? 9 : 7;
    for (let j = 0; j < leaflets; j++) {
      const tLeaf = 0.14 + j / Math.max(1, leaflets - 1) * 0.78;
      const side = j % 2 === 0 ? -1 : 1;
      const anchor = base.clone().lerp(tip, tLeaf);
      const lateral = new THREE.Vector3(-Math.sin(yaw), 0, Math.cos(yaw));
      anchor.addScaledVector(lateral, side * (kind === 'rainTree' ? 0.13 : 0.18));
      anchor.y += Math.sin(j * 1.4 + b) * 0.09;
      const leaf = buildCurvedBlade(
        kind === 'rainTree' ? 0.075 : kind === 'koroi' ? 0.15 : 0.20,
        kind === 'rainTree' ? 0.28 : kind === 'koroi' ? 0.43 : 0.52,
        kind === 'rainTree' ? 0.12 : 0.16,
        side * 0.1,
        0.025,
        new THREE.Color(kind === 'arjun' ? 0x244d2b : 0x28552b),
        new THREE.Color(kind === 'rainTree' ? 0x83a94e : 0x729a49),
        4,
      );
      leaf.rotateX(kind === 'arjun' ? 1.0 : 1.18 + side * 0.08);
      leaf.rotateY(yaw + side * 0.48);
      leaf.rotateZ(side * 0.12);
      leaf.translate(anchor.x, anchor.y, anchor.z);
      leafParts.push(leaf);
    }
  }
  return { trunkGeo: mergeSimple(trunkParts, true), leafGeo: mergeSimple(leafParts, false, true) };
}

/**
 * Fully branched banyan with buttress roots, aerial roots and individually modelled leaves.
 * The canopy is intentionally not a low-poly cluster of a few ico-spheres.
 */
export function buildDetailedBanyanGeometry(): { trunkGeo: THREE.BufferGeometry; leafGeo: THREE.BufferGeometry } {
  const wood: THREE.BufferGeometry[] = [];
  const foliage: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.12, 2.1, -0.05),
    new THREE.Vector3(-0.08, 4.8, 0.04), new THREE.Vector3(0.04, 7.0, 0),
  ]);
  wood.push(new THREE.TubeGeometry(trunk, 32, 0.72, 12, false));
  for (let root = 0; root < 9; root++) {
    const a = root * Math.PI * 2 / 9 + 0.17;
    const base = new THREE.Vector3(Math.cos(a) * 2.25, 0.08, Math.sin(a) * 2.25);
    const mid = new THREE.Vector3(Math.cos(a) * 0.72, 1.25, Math.sin(a) * 0.72);
    const top = new THREE.Vector3(Math.cos(a) * 0.22, 3.1 + (root % 3) * 0.3, Math.sin(a) * 0.22);
    wood.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([base, mid, top]), 14, 0.12, 7, false));
  }
  for (let b = 0; b < 12; b++) {
    const yaw = b / 12 * Math.PI * 2 + (b % 3) * 0.19;
    const level = 0.48 + (b % 4) * 0.105;
    const base = trunk.getPointAt(level);
    const reach = 3.1 + (b % 4) * 0.42;
    const tip = base.clone().add(new THREE.Vector3(Math.cos(yaw) * reach, 0.8 + (b % 3) * 0.18, Math.sin(yaw) * reach));
    const mid = base.clone().lerp(tip, 0.56); mid.y += 0.2;
    const branch = new THREE.CatmullRomCurve3([base, mid, tip]);
    wood.push(new THREE.TubeGeometry(branch, 12, 0.105, 6, false));
    // Banyan aerial roots hang from mature horizontal branches.
    for (let r = 0; r < 4; r++) {
      const p = branch.getPointAt(0.38 + r * 0.13);
      const rootTip = p.clone().add(new THREE.Vector3(Math.cos(yaw) * 0.12, -1.5 - (r % 2) * 0.55, Math.sin(yaw) * 0.12));
      wood.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, p.clone().lerp(rootTip, 0.55), rootTip]), 8, 0.025, 4, false));
    }
    for (let j = 0; j < 18; j++) {
      const t = 0.12 + j * 0.044;
      const anchor = branch.getPointAt(t);
      const side = j % 2 === 0 ? -1 : 1;
      const lateral = new THREE.Vector3(-Math.sin(yaw), 0, Math.cos(yaw));
      anchor.addScaledVector(lateral, side * (0.16 + (j % 3) * 0.04));
      anchor.y += Math.sin(j * 1.7 + b) * 0.11;
      const leaf = buildCurvedBlade(0.095 + (j % 3) * 0.012, 0.48 + (j % 4) * 0.055, 0.12, side * 0.08, 0.028,
        new THREE.Color(0x244e27), new THREE.Color(j % 4 === 0 ? 0x8aaa54 : 0x56813b), 5);
      leaf.rotateX(1.05 + side * 0.12); leaf.rotateY(yaw + side * 0.48); leaf.rotateZ(side * 0.13);
      leaf.translate(anchor.x, anchor.y, anchor.z); foliage.push(leaf);
    }
  }
  return { trunkGeo: mergeSimple(wood, true), leafGeo: mergeSimple(foliage, false, true) };
}

/** Natural bamboo clump with individually segmented culms, raised nodes and compound leafy branches. */
export function buildDetailedBambooGeometry(): { culmGeo: THREE.BufferGeometry; leafGeo: THREE.BufferGeometry } {
  const culms: THREE.BufferGeometry[] = [];
  const foliage: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399963;
    const radius = Math.sqrt((i + 0.5) / 26) * 0.92;
    const h = 6.2 + ((i * 17) % 11) * 0.34;
    const lean = Math.sin(i * 1.71) * 0.13;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius),
      new THREE.Vector3(Math.cos(a) * radius + lean * 0.35, h * 0.38, Math.sin(a) * radius),
      new THREE.Vector3(Math.cos(a) * radius + lean, h, Math.sin(a) * radius),
    ]);
    culms.push(new THREE.TubeGeometry(curve, 22, 0.055 + (i % 3) * 0.008, 7, false));
    for (let n = 1; n <= 6; n++) {
      const p = curve.getPointAt(n / 7);
      const tangent = curve.getTangentAt(n / 7);
      const ring = new THREE.TorusGeometry(0.064 + (i % 3) * 0.006, 0.014, 5, 10);
      ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent));
      ring.translate(p.x, p.y, p.z); culms.push(ring);
    }
    for (let branch = 0; branch < 3; branch++) {
      const p = curve.getPointAt(0.7 + branch * 0.07);
      const yaw = a + (branch - 1) * 0.72;
      const tip = p.clone().add(new THREE.Vector3(Math.cos(yaw) * 0.72, 0.42 + branch * 0.08, Math.sin(yaw) * 0.72));
      foliage.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, p.clone().lerp(tip, 0.5), tip]), 6, 0.018, 4, false));
      for (let leafIndex = 0; leafIndex < 5; leafIndex++) {
        const t = 0.18 + leafIndex * 0.16;
        const anchor = p.clone().lerp(tip, t);
        const side = leafIndex % 2 === 0 ? -1 : 1;
        const leaf = buildCurvedBlade(0.045, 0.48 + (leafIndex % 3) * 0.1, 0.15, side * 0.1, 0.012,
          new THREE.Color(0x315a2d), new THREE.Color(0x88a84c), 4);
        leaf.rotateX(1.0 + side * 0.12); leaf.rotateY(yaw + side * 0.5);
        leaf.translate(anchor.x, anchor.y, anchor.z); foliage.push(leaf);
      }
    }
  }
  return { culmGeo: mergeSimple(culms, true), leafGeo: mergeSimple(foliage, false, true) };
}

/** Pandanus/keya with a woody stem, exposed prop roots and long individually curved strap leaves. */
export function buildDetailedKeyaGeometry(): { trunkGeo: THREE.BufferGeometry; leafGeo: THREE.BufferGeometry } {
  const wood: THREE.BufferGeometry[] = [];
  const leaves: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.14, 0.22, 1.35, 9);
  trunk.translate(0, 0.68, 0); wood.push(trunk);
  for (let r = 0; r < 7; r++) {
    const a = r * Math.PI * 2 / 7;
    const root = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.72, 0.02, Math.sin(a) * 0.72),
      new THREE.Vector3(Math.cos(a) * 0.38, 0.42, Math.sin(a) * 0.38),
      new THREE.Vector3(0, 0.9, 0),
    ]);
    wood.push(new THREE.TubeGeometry(root, 8, 0.035, 5, false));
  }
  for (let i = 0; i < 18; i++) {
    const yaw = i * Math.PI * 2 / 18 + (i % 3) * 0.08;
    const length = 1.75 + (i % 5) * 0.2;
    const leaf = buildCurvedBlade(0.105 + (i % 3) * 0.012, length, 0.52 + (i % 4) * 0.08, 0.12, 0.025,
      new THREE.Color(0x315d2b), new THREE.Color(i % 4 === 0 ? 0x9cb85b : 0x648e3d), 7);
    leaf.rotateX(0.16 + (i % 4) * 0.12); leaf.rotateY(yaw); leaf.translate(0, 0.92, 0);
    leaves.push(leaf);
  }
  return { trunkGeo: mergeSimple(wood, true), leafGeo: mergeSimple(leaves, false, true) };
}

/**
 * Two naturally aged, downward-hanging coconut fronds. Render on a subset of mature palms
 * so dead material reads as occasional old fronds, never as brown spikes on every tree.
 */
export function buildNaturalPalmDeadFronds(
  crownTip: { x: number; y: number; z: number },
  variant: number,
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const crown = new THREE.Vector3(crownTip.x, crownTip.y - 0.18, crownTip.z);
  const frondCount = 1 + (variant % 3);
  for (let f = 0; f < frondCount; f++) {
    const angle = (f * Math.PI * 2 / frondCount) + 0.55 + variant * 0.31;
    const length = 2.55 + f * 0.34 + variant * 0.08;
    const start = crown.clone().add(new THREE.Vector3(Math.cos(angle) * 0.18, 0, Math.sin(angle) * 0.18));
    const middle = start.clone().add(new THREE.Vector3(Math.cos(angle) * length * 0.48, -0.62, Math.sin(angle) * length * 0.48));
    const end = start.clone().add(new THREE.Vector3(Math.cos(angle) * length, -1.55 - f * 0.18, Math.sin(angle) * length));
    const rachis = new THREE.CatmullRomCurve3([start, middle, end]);
    parts.push(new THREE.TubeGeometry(rachis, 12, 0.035, 5, false));

    for (let j = 0; j < 13; j++) {
      const t = 0.12 + j * 0.061;
      const anchor = rachis.getPoint(t);
      for (const side of [-1, 1]) {
        const leaflet = buildCurvedBlade(
          0.075 + (j % 3) * 0.008,
          0.34 + (j % 4) * 0.045,
          0.12,
          side * 0.08,
          0.018,
          new THREE.Color(0x765438),
          new THREE.Color(j % 3 === 0 ? 0xc09a63 : 0xa77c4d),
          3,
        );
        leaflet.rotateX(1.22 + t * 0.18);
        leaflet.rotateY(angle + side * 0.58);
        leaflet.rotateZ(side * 0.12);
        leaflet.translate(anchor.x, anchor.y, anchor.z);
        parts.push(leaflet);
      }
    }
  }
  return mergeSimple(parts);
}

/** Four distinct natural shrub silhouettes made from individual curved leaves, not ellipsoid blobs. */
export function buildDetailedShrubGeometry(variant: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const count = 76 + (variant % 4) * 14;
  const baseColor = [0x254d24, 0x315c28, 0x294f2a, 0x3b632c][variant % 4];
  const tipColor = [0x6f9845, 0x83a94f, 0x71984b, 0x9aaa55][variant % 4];
  // Fine woody stems and outward branches give each shrub a readable internal structure.
  for (let stem = 0; stem < 7; stem++) {
    const a = stem * 2.399963 + variant * 0.4;
    const h = 0.62 + (stem % 3) * 0.19;
    const branch = buildCurvedBlade(0.035 + (stem % 2) * 0.012, h, 0.06, Math.sin(a) * 0.14, 0.008,
      new THREE.Color(0x493a27), new THREE.Color(0x806443), 3);
    branch.rotateY(a);
    branch.translate(Math.cos(a) * 0.12, 0.02, Math.sin(a) * 0.12);
    parts.push(branch);
  }
  // Low outward roots keep the plant visually seated in soil instead of floating as a ball.
  for (let root = 0; root < 5; root++) {
    const a = root * Math.PI * 2 / 5;
    const rootBlade = buildCurvedBlade(0.026, 0.36, 0.04, 0.08, 0.006,
      new THREE.Color(0x3c3525), new THREE.Color(0x66513a), 2);
    rootBlade.rotateX(1.36);
    rootBlade.rotateY(a);
    rootBlade.translate(Math.cos(a) * 0.22, 0.015, Math.sin(a) * 0.22);
    parts.push(rootBlade);
  }
  for (let i = 0; i < count; i++) {
    const a = i * 2.399963 + variant * 0.73;
    const ring = 0.18 + ((i * 17) % 13) / 13 * 0.58;
    const y = 0.22 + ((i * 11) % 17) / 17 * (0.65 + (variant % 2) * 0.24);
    const width = 0.075 + ((i * 7) % 5) * 0.014;
    const length = 0.18 + ((i * 13) % 7) * 0.045;
    const leaf = buildCurvedBlade(width, length, 0.08 + (i % 4) * 0.045, Math.sin(a) * 0.3, 0.012,
      new THREE.Color(baseColor), new THREE.Color(tipColor), 3);
    leaf.rotateX(0.35 + (i % 5) * 0.18);
    leaf.rotateY(a);
    leaf.rotateZ(Math.cos(a * 1.3) * 0.3);
    leaf.translate(Math.cos(a) * ring, y, Math.sin(a) * ring);
    parts.push(leaf);
  }
  return mergeSimple(parts, false, true);
}

/**
 * Multi-octave weathered coastal boulder geometry (irregular eroded strata, grounded bottom).
 */
export function buildErodedCoastalRock(seed: number, sx: number, sy: number, sz: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 2.9 + seed) * Math.cos(y * 2.4 - seed * 0.7) * Math.sin(z * 2.7 + seed * 1.1);
    const n2 = Math.cos(x * 5.8 - y * 4.5 + seed * 1.9) * 0.13;
    const strata = Math.sin(y * 6.5 + n1 * 1.4) * 0.055;
    const flatten = y < -0.2 ? 0.56 : 1.0;
    const r = 0.82 + n1 * 0.22 + n2 + strata;
    pos.setXYZ(i, x * r * sx, y * r * sy * flatten, z * r * sz);
  }
  geo.computeVertexNormals();
  return geo;
}
