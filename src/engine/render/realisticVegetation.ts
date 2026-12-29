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
  uPlayerXZ: { value: THREE.Vector2 };
  uPlayerStrength: { value: number };
};

export function createWindUniforms(): WindUniforms {
  return {
    uWindTime: { value: 0 },
    uWindPower: { value: 0.5 },
    uFoliageWetness: { value: 0 },
    uPlayerXZ: { value: new THREE.Vector2(100000, 100000) },
    uPlayerStrength: { value: 0 },
  };
}

/**
 * Injects smooth world-space desynchronized wind sway into any MeshStandardMaterial.
 * Root stays pinned at height 0; upper blades/fronds bend quadratically with wind gusts.
 */
export function applyWindSway(
  material: THREE.MeshStandardMaterial,
  wind: WindUniforms,
  opts: { heightRef: number; amplitude: number; speed: number; key: string; playerInteraction?: boolean },
): THREE.MeshStandardMaterial {
  material.customProgramCacheKey = () => opts.key;
  const playerInteractionCode = opts.playerInteraction ? `
           vec2 playerDelta = wSeed.xz - uPlayerXZ;
           float playerDistance = length(playerDelta);
           float playerFalloff = 1.0 - smoothstep(0.22, 1.35, playerDistance);
           vec2 pushDir = playerDelta / max(0.001, playerDistance);
           transformed.xz += pushDir * playerFalloff * uPlayerStrength * bend * 0.48;
` : '';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = wind.uWindTime;
    shader.uniforms.uWindPower = wind.uWindPower;
    shader.uniforms.uWindHRef = { value: opts.heightRef };
    shader.uniforms.uWindAmp = { value: opts.amplitude };
    shader.uniforms.uWindSpeed = { value: opts.speed };
    shader.uniforms.uFoliageWetness = wind.uFoliageWetness;
    shader.uniforms.uPlayerXZ = wind.uPlayerXZ;
    shader.uniforms.uPlayerStrength = wind.uPlayerStrength;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uWindTime;
         uniform float uWindPower;
         uniform float uWindHRef;
         uniform float uWindAmp;
         uniform float uWindSpeed;
         uniform vec2 uPlayerXZ;
         uniform float uPlayerStrength;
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

${playerInteractionCode}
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
  const geo = new THREE.PlaneGeometry(width, height, 4, Math.max(segsY, 5));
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
    const edgeCurl = xNorm * xNorm * 0.012 * Math.sin(t * Math.PI);
    // Fine longitudinal ribs and restrained edge waviness catch highlights like a real blade.
    // Keep amplitudes microscopic so the silhouette remains botanical rather than serrated/cartoonish.
    const ribPhase = (lx / Math.max(0.001, width) + 0.5) * Math.PI * 4.0;
    const microRib = Math.cos(ribPhase) * keelDepth * 0.085 * (1 - t * 0.45);
    const edgeWave = Math.sin(t * 18.0 + twist * 2.0) * xNorm * 0.0025;
    const archZ = t * t * bend + keelZ + edgeCurl + microRib + edgeWave;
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

  // 1. tuft — dense micro-tuft with individually curved, irregularly spaced blades (18 blades)
  const tuftParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 18; i++) {
    const h = 0.48 + ((i * 29) % 11) * 0.055;
    const w = 0.031 + (i % 4) * 0.009;
    const bend = 0.14 + ((i * 17) % 8) * 0.043;
    const b = buildCurvedBlade(w, h, bend, ((i % 2 === 0 ? 1 : -1) * 0.28), 0.014, darkRoot, warmTip, 5);
    // Golden-angle spacing avoids the artificial daisy/radial pattern of evenly spaced blades.
    const a = i * 2.399963229728653 + ((i * 13) % 5) * 0.11;
    const r = 0.018 + ((i * 7) % 6) * 0.024;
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

  // 3. clump — dense multi-layer micro-clump with staggered inner and outer blades (16 blades)
  const clumpParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 16; i++) {
    const inner = i < 6;
    const h = inner ? 0.78 + (i % 4) * 0.12 : 0.56 + (i % 5) * 0.11;
    const w = inner ? 0.064 + (i % 3) * 0.008 : 0.078 + (i % 4) * 0.009;
    const bend = inner ? 0.22 : 0.38;
    const b = buildCurvedBlade(w, h, bend, (i % 2 === 0 ? 1 : -1) * 0.24, 0.022, darkRoot, midGreen, 5);
    const a = i * 2.399963229728653 + (inner ? 0.17 : 0.53);
    const r = inner ? 0.025 + (i % 3) * 0.018 : 0.085 + (i % 4) * 0.022;
    b.rotateX(inner ? 0.08 : 0.28);
    b.rotateY(a);
    b.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    clumpParts.push(b);
  }

  // 4. tallGrass — tall slender wild grass (Saccharum/Imperata) with drooping graceful plumes
  const tallParts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 11; i++) {
    const h = 0.92 + ((i * 31) % 8) * 0.085;
    const w = 0.036 + (i % 2) * 0.012;
    const bend = 0.28 + ((i * 13) % 6) * 0.065;
    const b = buildCurvedBlade(w, h, bend, (i % 2 === 0 ? 1 : -1) * 0.35, 0.014, darkRoot, warmTip, 5);
    const a = (i / 11) * Math.PI * 2;
    const r = (i % 3) * 0.055;
    b.rotateX(0.06 + (i % 2) * 0.08);
    b.rotateY(a);
    b.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    tallParts.push(b);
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
 * Small natural flower and grass seed-head accents. These are separate shared geometries
 * instanced only on placements selected by the ecological probability field.
 */
export function createGrassAccentGeometries(): { flower: THREE.BufferGeometry; seedHead: THREE.BufferGeometry } {
  const flowerParts: THREE.BufferGeometry[] = [];
  const stem = buildCurvedBlade(0.018, 0.42, 0.035, 0.02, 0.004,
    new THREE.Color(0x426b32), new THREE.Color(0x6f9447), 5);
  stem.translate(0, 0, 0);
  flowerParts.push(stem);

  const petalBase = new THREE.Color(0xe9dfb5);
  const petalTip = new THREE.Color(0xf5edcf);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + 0.16;
    const petal = buildCurvedBlade(0.052, 0.14, 0.018, 0.08, 0.004, petalBase, petalTip, 4);
    petal.rotateX(-0.88);
    petal.rotateY(angle);
    petal.translate(Math.cos(angle) * 0.045, 0.405, Math.sin(angle) * 0.045);
    flowerParts.push(petal);
  }
  const flowerCenter = new THREE.SphereGeometry(0.038, 7, 6);
  const centerColors = new Float32Array(flowerCenter.attributes.position.count * 3);
  for (let i = 0; i < flowerCenter.attributes.position.count; i++) {
    centerColors[i * 3] = 0.95;
    centerColors[i * 3 + 1] = 0.68;
    centerColors[i * 3 + 2] = 0.24;
  }
  flowerCenter.setAttribute('color', new THREE.BufferAttribute(centerColors, 3));
  flowerCenter.translate(0, 0.42, 0);
  flowerParts.push(flowerCenter);

  const seedParts: THREE.BufferGeometry[] = [];
  seedParts.push(buildCurvedBlade(0.014, 0.72, 0.055, 0.015, 0.003,
    new THREE.Color(0x536b37), new THREE.Color(0x9a8b5c), 6));
  const awnBase = new THREE.Color(0x8b8052);
  const awnTip = new THREE.Color(0xb4a477);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + 0.23;
    const awn = buildCurvedBlade(0.018, 0.24 + (i % 3) * 0.035, 0.075, 0.06, 0.003,
      awnBase, awnTip, 4);
    awn.rotateX(-0.22);
    awn.rotateY(angle);
    awn.translate(Math.cos(angle) * 0.045, 0.62 + (i % 2) * 0.025, Math.sin(angle) * 0.045);
    seedParts.push(awn);
    const grain = new THREE.SphereGeometry(0.024 + (i % 2) * 0.006, 5, 4);
    const grainColors = new Float32Array(grain.attributes.position.count * 3);
    for (let v = 0; v < grain.attributes.position.count; v++) {
      grainColors[v * 3] = 0.62;
      grainColors[v * 3 + 1] = 0.54;
      grainColors[v * 3 + 2] = 0.34;
    }
    grain.setAttribute('color', new THREE.BufferAttribute(grainColors, 3));
    grain.translate(Math.cos(angle) * 0.12, 0.68 + (i % 3) * 0.025, Math.sin(angle) * 0.12);
    seedParts.push(grain);
  }

  return {
    flower: mergeSimple(flowerParts, false, true),
    seedHead: mergeSimple(seedParts, false, true),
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
  const total = 14;
  for (let i = 0; i < total; i++) {
    const tier = i < 4 ? 0 : i < 9 ? 1 : 2;
    const angle =
      (i / total) * Math.PI * 2 +
      Math.sin(i * 2.1 + variant) * 0.24 +
      tier * 0.31;
    const len = tier === 0 ? 3.2 : tier === 1 ? 4.35 : 4.65;
    const width = tier === 0 ? 1.05 : 1.38;
    const droop = tier === 0 ? 0.38 : tier === 1 ? 1.05 : 1.72;
    const lift = tier === 0 ? 1.85 : tier === 1 ? 1.25 : 0.72;

    const geo = new THREE.PlaneGeometry(width, len, 2, 6);
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const lx = pos.getX(v);
      const ly = pos.getY(v) + len * 0.5;
      const t = ly / len;
      const archY = Math.sin(t * Math.PI * 0.82) * lift - t * t * droop * 1.35;
      const leafletFold = Math.abs(lx) * 0.24 + t * Math.abs(lx) * 0.12;
      pos.setXYZ(v, lx, archY - leafletFold, ly);
    }
    geo.rotateY(angle);
    geo.translate(crownTip.x, crownTip.y - 0.12, crownTip.z);
    geo.computeVertexNormals();
    parts.push(geo);
  }
  return mergeSimple(parts, true, false);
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
    trunkGeo: mergeSimple(trunkParts),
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
  const height = kind === 'mango' ? 5.8 : 5.4;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.08, 0),
    new THREE.Vector3(0.08, 1.7, 0.02),
    new THREE.Vector3(-0.12, 3.5, -0.04),
    new THREE.Vector3(0.04, height, 0.03),
  ]);
  trunkParts.push(new THREE.TubeGeometry(trunkCurve, 22, kind === 'mango' ? 0.22 : 0.25, 8, false));

  // Real branching structure supports the crown; foliage is built from individual tapered leaves.
  for (let b = 0; b < 9; b++) {
    const t = 0.34 + (b % 4) * 0.13;
    const base = trunkCurve.getPointAt(t);
    const yaw = (b / 9) * Math.PI * 2 + (b % 3) * 0.24;
    const reach = kind === 'mango' ? 1.7 + (b % 3) * 0.18 : 1.5 + (b % 4) * 0.16;
    const tip = base.clone().add(new THREE.Vector3(Math.cos(yaw) * reach, 0.75 + (b % 3) * 0.18, Math.sin(yaw) * reach));
    const mid = base.clone().lerp(tip, 0.52);
    mid.y += 0.16;
    trunkParts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([base, mid, tip]), 8, 0.055, 5, false));
  }

  const leafCount = kind === 'mango' ? 180 : 155;
  for (let i = 0; i < leafCount; i++) {
    const a = i * 2.399963;
    const ring = Math.sqrt((i + 0.5) / leafCount);
    const crownRadius = kind === 'mango' ? 2.25 : 2.05;
    const x = Math.cos(a) * ring * crownRadius;
    const z = Math.sin(a) * ring * crownRadius;
    const y = (kind === 'mango' ? 4.9 : 4.65) + Math.sin(a * 2.7) * 0.48 - ring * 0.35;
    const leaf = buildCurvedBlade(
      kind === 'mango' ? 0.075 : 0.105,
      kind === 'mango' ? 0.34 : 0.27,
      kind === 'mango' ? 0.10 : 0.075,
      Math.sin(a * 1.7) * 0.24,
      0.012,
      new THREE.Color(kind === 'mango' ? 0x24552b : 0x285b2d),
      new THREE.Color(kind === 'mango' ? 0x6f9c43 : 0x75a34b),
      4,
    );
    leaf.rotateX(0.45 + Math.sin(a * 2) * 0.35);
    leaf.rotateY(a);
    leaf.rotateZ(Math.cos(a * 3) * 0.22);
    leaf.translate(x, y, z);
    leafParts.push(leaf);
  }

  const fruitCount = kind === 'mango' ? 8 : 6;
  for (let i = 0; i < fruitCount; i++) {
    const a = i * 2.399963 + 0.4;
    const x = Math.cos(a) * (1.25 + (i % 3) * 0.2);
    const z = Math.sin(a) * (1.25 + (i % 3) * 0.2);
    const y = (kind === 'mango' ? 4.05 : 4.0) + (i % 3) * 0.32;
    if (kind === 'mango') {
      const fruit = new THREE.SphereGeometry(0.19, 10, 8);
      fruit.scale(0.78, 1.35, 0.72);
      fruit.rotateZ(-0.22 + (i % 3) * 0.2);
      fruit.translate(x, y, z);
      fruitParts.push(fruit);
    } else {
      const fruit = new THREE.IcosahedronGeometry(0.34, 2);
      const pos = fruit.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const p = new THREE.Vector3(pos.getX(v), pos.getY(v), pos.getZ(v)).normalize();
        const spike = 1 + 0.055 * Math.sin(p.x * 31 + p.y * 19 + p.z * 23);
        pos.setXYZ(v, p.x * spike * 0.72, p.y * spike * 1.35, p.z * spike * 0.68);
      }
      fruit.computeVertexNormals();
      fruit.translate(x, y, z);
      fruitParts.push(fruit);
    }
  }

  return {
    trunkGeo: mergeSimple(trunkParts),
    leafGeo: mergeSimple(leafParts, false, true),
    fruitGeo: mergeSimple(fruitParts),
  };
}

/**
 * Builds an individual pointed tropical shrub leaf with a raised central midrib,
 * gently cupped cross-section and natural taper. Unlike a flat blade/card, its
 * outline narrows to both ends and its center catches light independently.
 */
function buildShrubLeaf(
  width: number,
  length: number,
  arch: number,
  base: THREE.Color,
  tip: THREE.Color,
  seed: number,
): THREE.BufferGeometry {
  const lengthSegments = 5;
  const widthSegments = 2;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const color = new THREE.Color();

  for (let row = 0; row <= lengthSegments; row++) {
    const t = row / lengthSegments;
    const profile = Math.pow(Math.sin(Math.PI * t), 0.78) * (1 - 0.12 * t);
    for (let col = 0; col <= widthSegments; col++) {
      const across = (col / widthSegments) * 2 - 1;
      const edge = Math.abs(across);
      const halfWidth = width * 0.5 * profile;
      const centerRidge = (1 - edge) * width * 0.075 * Math.sin(Math.PI * t);
      const edgeCurl = edge * edge * width * -0.025;
      const z = arch * t * t + centerRidge + edgeCurl;
      positions.push(across * halfWidth, t * length, z);

      const tone = THREE.MathUtils.clamp(t * 0.68 + edge * 0.11 + ((seed % 7) * 0.012), 0, 1);
      color.lerpColors(base, tip, tone);
      if (edge < 0.01) color.offsetHSL(0, 0.015, 0.035);
      colors.push(color.r, color.g, color.b);
    }
  }

  for (let row = 0; row < lengthSegments; row++) {
    for (let col = 0; col < widthSegments; col++) {
      const a = row * (widthSegments + 1) + col;
      const b = a + widthSegments + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Four visibly different natural shrub forms:
 * rounded broadleaf, low-spreading coastal, compact palm/pandanus-like and
 * irregular multi-stem jungle understory. All use individual leaves and branches.
 */
export function buildDetailedShrubGeometry(variant: number): THREE.BufferGeometry {
  const kind = ((Math.floor(variant) % 4) + 4) % 4;
  const palettes: readonly (readonly [number, number, number])[] = [
    [0x263f29, 0x42663d, 0x78945a],
    [0x2d4329, 0x4d7040, 0x82985a],
    [0x244a31, 0x477a45, 0x86a45d],
    [0x263b25, 0x3e6438, 0x718b50],
  ];
  const palette = palettes[kind] ?? palettes[0]!;
  const base = new THREE.Color(palette[0]);
  const mid = new THREE.Color(palette[1]);
  const tip = new THREE.Color(palette[2]);
  const parts: THREE.BufferGeometry[] = [];

  const addWood = (points: THREE.Vector3[], radius: number, seed: number): void => {
    const curve = new THREE.CatmullRomCurve3(points);
    const stem = new THREE.TubeGeometry(curve, 7, radius, 5, false);
    const colors = new Float32Array(stem.attributes.position.count * 3);
    const woodBase = new THREE.Color(0x514331);
    const woodTip = new THREE.Color(0x806247);
    const shade = new THREE.Color();
    for (let i = 0; i < stem.attributes.position.count; i++) {
      shade.lerpColors(woodBase, woodTip, ((i + seed) % 9) / 12);
      colors[i * 3] = shade.r;
      colors[i * 3 + 1] = shade.g;
      colors[i * 3 + 2] = shade.b;
    }
    stem.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    parts.push(stem);
  };

  if (kind === 2) {
    // Compact pandanus/palm-like shrub with a short central base and arching leaves.
    addWood([
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(0.035, 0.28, -0.02),
      new THREE.Vector3(-0.025, 0.62, 0.015),
    ], 0.055, 2);

    for (let i = 0; i < 22; i++) {
      const angle = i * 2.399963 + 0.31;
      const tier = i % 3;
      const length = 0.62 + ((i * 7) % 8) * 0.055 + tier * 0.045;
      const width = 0.075 + (i % 4) * 0.009;
      const leaf = buildShrubLeaf(width, length, 0.13 + (i % 5) * 0.045, base, tip, i);
      const elevation = 0.12 + (i % 5) * 0.055;
      leaf.rotateZ(-Math.PI / 2 + elevation);
      leaf.rotateY(angle);
      leaf.rotateX(Math.sin(angle * 1.7) * 0.12);
      const rootHeight = 0.34 + tier * 0.12 + (i % 2) * 0.045;
      leaf.translate(Math.cos(angle) * 0.035, rootHeight, Math.sin(angle) * 0.035);
      parts.push(leaf);

      if (i % 2 === 0) {
        const inner = buildShrubLeaf(width * 0.72, length * 0.68, 0.08, mid, tip, i + 3);
        inner.rotateZ(-Math.PI / 2 + 0.32);
        inner.rotateY(angle + 0.18);
        inner.translate(Math.cos(angle) * 0.025, rootHeight + 0.04, Math.sin(angle) * 0.025);
        parts.push(inner);
      }
    }
    return mergeSimple(parts, false, true);
  }

  const profile = kind === 0
    ? { branches: 9, leaves: 78, reach: 0.82, height: 1.18, low: 0.25 }
    : kind === 1
      ? { branches: 7, leaves: 66, reach: 1.02, height: 0.72, low: 0.14 }
      : { branches: 11, leaves: 92, reach: 0.88, height: 1.38, low: 0.28 };

  const branchTips: THREE.Vector3[] = [];
  for (let branch = 0; branch < profile.branches; branch++) {
    const angle = (branch / profile.branches) * Math.PI * 2 + kind * 0.37;
    const reach = profile.reach * (0.68 + ((branch * 7) % 5) * 0.075);
    const rise = profile.low + ((branch * 11) % 7) / 7 * profile.height * 0.66;
    const root = new THREE.Vector3(Math.cos(angle) * 0.045, 0.07, Math.sin(angle) * 0.045);
    const midPoint = new THREE.Vector3(Math.cos(angle) * reach * 0.56, rise * 0.62, Math.sin(angle) * reach * 0.56);
    const tipPoint = new THREE.Vector3(Math.cos(angle) * reach, rise, Math.sin(angle) * reach);
    addWood([root, midPoint, tipPoint], 0.018 + (branch % 3) * 0.004, branch);
    branchTips.push(tipPoint);
  }

  // Golden-angle placement breaks up radial/flower-like repetition.
  for (let i = 0; i < profile.leaves; i++) {
    const angle = i * 2.399963 + kind * 0.61;
    const branchTip = branchTips[i % branchTips.length];
    const along = 0.34 + ((i * 13) % 61) / 100;
    const radius = profile.reach * (0.28 + ((i * 17) % 67) / 100);
    const y = profile.low + ((i * 19) % 71) / 100 * profile.height * 0.76;
    const anchor = new THREE.Vector3(
      Math.cos(angle) * radius * 0.78 + branchTip.x * 0.22 * along,
      y * 0.72 + branchTip.y * 0.28 * along,
      Math.sin(angle) * radius * 0.78 + branchTip.z * 0.22 * along,
    );
    const broad = i % 5 !== 0;
    const width = broad ? 0.105 + ((i * 7) % 5) * 0.018 : 0.068 + (i % 3) * 0.012;
    const length = (broad ? 0.27 : 0.34) + ((i * 11) % 7) * (broad ? 0.032 : 0.038);
    const leaf = buildShrubLeaf(width, length, 0.045 + (i % 5) * 0.018, base, tip, i);
    const lift = 0.12 + ((i * 3) % 6) * 0.045;
    leaf.rotateZ(-Math.PI / 2 + lift);
    leaf.rotateY(angle + Math.sin(i * 0.7) * 0.32);
    leaf.rotateX(Math.sin(angle * 1.31) * 0.18);
    leaf.translate(anchor.x, anchor.y, anchor.z);
    parts.push(leaf);

    if (i % 4 === 0) {
      const young = buildShrubLeaf(width * 0.68, length * 0.62, 0.035, mid, tip, i + 5);
      young.rotateZ(-Math.PI / 2 + lift + 0.16);
      young.rotateY(angle + 0.54);
      young.rotateX(Math.cos(angle) * 0.14);
      young.translate(anchor.x * 0.88, anchor.y + 0.035, anchor.z * 0.88);
      parts.push(young);
    }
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
