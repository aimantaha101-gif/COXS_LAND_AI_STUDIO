// High-detail Procedural PBR Material & Layered Beach Sand Library for COX'S LAND:
// - Fine-grain sand albedo, linear tangent-space normalMap (with wind ripples!), & roughnessMap
// - Dynamic wet-sand shoreline shader (onBeforeCompile) strictly synchronized with waterSurface.ts
//   via shorelineInteraction.ts:
//     * Dry sand: warm golden beige, granular quartz sparkle, rough (0.93)
//     * Damp sand: darker compact sand receding behind waves, semi-smooth (0.42)
//     * Wet sand: dark brownish-beige thin water film, smooth & reflective (0.14) + Fresnel sheen
// - Weathered coastal rock PBR textures with dynamic intertidal wetness band
// Zero external/unlicensed assets — 100% procedural, offline, and mobile-optimized.
// Only src/engine/render imports Three.js.
import * as THREE from 'three';
import { SHORELINE_GLSL_HELPERS, type ShorelineSystem } from './shorelineInteraction.ts';

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function tileableNoise(x: number, y: number, period: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((yi % period) + period) % period;
  const y1 = (y0 + 1) % period;
  const a = hash2(x0, y0);
  const b = hash2(x1, y0);
  const c = hash2(x0, y1);
  const d = hash2(x1, y1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function buildNormalFromHeight(height: Float32Array, size: number, strength: number): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (height[y * size + xp] - height[y * size + xm]) * strength;
      const dy = (height[yp * size + x] - height[ym * size + x]) * strength;
      const invLen = 1 / Math.hypot(dx, dy, 1);
      const nx = -dx * invLen;
      const ny = -dy * invLen;
      const nz = invLen;
      const i = (y * size + x) * 4;
      out[i] = Math.round((nx * 0.5 + 0.5) * 255);
      out[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out[i + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out[i + 3] = 255;
    }
  }
  return out;
}

export type PBRTextureSet = {
  map: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  dispose: () => void;
};

/**
 * Generates seamless tileable beach sand & coastal terrain micro-detail PBR maps:
 * fine quartz grain, wind-swept sand ripples, subtle tonal patches, normal & roughness maps.
 */
export function createBeachSandPBRTextures(maxAnisotropy: number, repeat = 48): PBRTextureSet {
  const size = 256;
  const height = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);
  const rough = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Subtle wind-formed ripples (seamless periodic sine warped by low-freq noise).
      const warp = tileableNoise(u * 6, v * 6, 6) * 0.9;
      const ripple = Math.sin((u * 10 + v * 3 + warp) * Math.PI * 2) * 0.5 + 0.5;
      const fine = hash2(x * 1.13, y * 1.71);
      const med = tileableNoise(u * 18, v * 18, 18);
      const quartz = fine > 0.955 ? 0.14 : 0;

      const h = ripple * 0.36 + med * 0.34 + fine * 0.3;
      height[y * size + x] = h;

      // Subtle warm neutral multiplicative micro-albedo so terrain vertex colors stay accurate.
      const lum = Math.min(255, Math.max(0, Math.round((0.8 + med * 0.12 + fine * 0.08 + ripple * 0.05 + quartz) * 255)));
      const i = (y * size + x) * 4;
      albedo[i] = lum;
      albedo[i + 1] = Math.min(255, Math.round(lum * 0.985));
      albedo[i + 2] = Math.min(255, Math.round(lum * 0.95));
      albedo[i + 3] = 255;

      // Slightly smoother on ripple crests & bright quartz grains; rougher in troughs.
      const rVal = Math.min(255, Math.max(0, Math.round((0.94 - ripple * 0.09 - quartz * 0.55 - (fine - 0.5) * 0.06) * 255)));
      rough[i] = rVal;
      rough[i + 1] = rVal;
      rough[i + 2] = rVal;
      rough[i + 3] = 255;
    }
  }

  const normalBytes = buildNormalFromHeight(height, size, 2.35);

  const setup = (tex: THREE.DataTexture, isSrgb: boolean) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = maxAnisotropy;
    tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const map = setup(new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat), true);
  const normalMap = setup(new THREE.DataTexture(normalBytes, size, size, THREE.RGBAFormat), false);
  const roughnessMap = setup(new THREE.DataTexture(rough, size, size, THREE.RGBAFormat), false);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose(): void {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Fine, tileable terrain micro-relief shared by soil, grass, rock and sand.
 * Kept separate from the beach ripple normal so inland ground does not inherit
 * oversized wave-like surface patterns. A small bump amplitude adds close-range
 * light response without increasing terrain polygon count.
 */
export function createTerrainMicroBumpTexture(maxAnisotropy: number, repeat = 360): THREE.DataTexture {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const broad = tileableNoise(u * 4, v * 4, 4);
      const medium = tileableNoise(u * 18, v * 18, 18);
      const fine = tileableNoise(u * 72, v * 72, 72);
      const grain = tileableNoise(u * 144, v * 144, 144);
      const height = THREE.MathUtils.clamp(
        0.5 + (broad - 0.5) * 0.28 + (medium - 0.5) * 0.22
          + (fine - 0.5) * 0.16 + (grain - 0.5) * 0.10,
        0,
        1,
      );
      const value = Math.round(height * 255);
      const index = (y * size + x) * 4;
      pixels[index] = value;
      pixels[index + 1] = value;
      pixels[index + 2] = value;
      pixels[index + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = maxAnisotropy;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Seamless weathered coastal rock PBR texture set (mineral grain, stratified cracks, roughness).
 */
export function createCoastalRockPBRTextures(maxAnisotropy: number, repeat = 2): PBRTextureSet {
  const size = 256;
  const height = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);
  const rough = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = tileableNoise(u * 8, v * 8, 8);
      const n2 = tileableNoise(u * 20, v * 20, 20);
      const strata = Math.sin((v * 7 + n1 * 0.65) * Math.PI * 2) * 0.5 + 0.5;
      const pit = hash2(x * 0.77, y * 1.13);
      const crack = Math.abs(n1 - 0.5) < 0.045 ? -0.22 : 0;

      const h = Math.max(0, Math.min(1, n1 * 0.4 + n2 * 0.28 + strata * 0.24 + pit * 0.12 + crack));
      height[y * size + x] = h;

      const base = Math.round(Math.max(0.32, Math.min(0.98, 0.58 + h * 0.34 + crack * 0.5)) * 255);
      const i = (y * size + x) * 4;
      albedo[i] = base;
      albedo[i + 1] = Math.min(255, Math.round(base * 0.98));
      albedo[i + 2] = Math.min(255, Math.round(base * 0.92));
      albedo[i + 3] = 255;

      const rv = Math.round(Math.max(0.55, Math.min(0.98, 0.92 - strata * 0.12 + crack * 0.2)) * 255);
      rough[i] = rv;
      rough[i + 1] = rv;
      rough[i + 2] = rv;
      rough[i + 3] = 255;
    }
  }

  const normalBytes = buildNormalFromHeight(height, size, 3.6);
  const setup = (tex: THREE.DataTexture, isSrgb: boolean) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = maxAnisotropy;
    tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const map = setup(new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat), true);
  const normalMap = setup(new THREE.DataTexture(normalBytes, size, size, THREE.RGBAFormat), false);
  const roughnessMap = setup(new THREE.DataTexture(rough, size, size, THREE.RGBAFormat), false);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose(): void {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Builds the terrain MeshStandardMaterial with layered sand detail + dynamic wave-driven
 * wet/damp/dry shoreline transition strictly synchronized with waterSurface.ts.
 */
export function createTerrainWetSandMaterial(
  shoreline: ShorelineSystem,
  sandTextures: PBRTextureSet,
  weather: { uniforms: { uRainWetness: { value: number }; uGroundSaturation: { value: number }; uWeatherTime: { value: number }; uWeatherWind: { value: number } } },
  microBump?: THREE.DataTexture,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: sandTextures.map,
    normalMap: sandTextures.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    bumpMap: microBump,
    bumpScale: microBump ? 0.045 : 0,
    roughnessMap: sandTextures.roughnessMap,
    roughness: 1.0,
    metalness: 0.02,
  });

  mat.customProgramCacheKey = () => 'coxs-terrain-wetsand-rain-v2';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRainWetness = weather.uniforms.uRainWetness;
    shader.uniforms.uGroundSaturation = weather.uniforms.uGroundSaturation;
    shader.uniforms.uWeatherTime = weather.uniforms.uWeatherTime;
    shader.uniforms.uWeatherWind = weather.uniforms.uWeatherWind;
    shader.uniforms.uShoreTime = shoreline.uniforms.uShoreTime;
    shader.uniforms.uShoreHeightMap = shoreline.uniforms.uShoreHeightMap;
    shader.uniforms.uShoreWorldSize = shoreline.uniforms.uShoreWorldSize;
    shader.uniforms.uSwashStrength = shoreline.uniforms.uSwashStrength;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vTerrainWorldPos;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vTerrainWorldPos;
         uniform float uRainWetness;
         uniform float uGroundSaturation;
         uniform float uWeatherTime;
         uniform float uWeatherWind;
         ${SHORELINE_GLSL_HELPERS}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         {
           vec3 swInfo = evalShoreSwash(vTerrainWorldPos.xz);
           float grainMask = slNoise(vTerrainWorldPos.xz * 0.45);
           float elev = vTerrainWorldPos.y;
           // Dynamic wet front follows the advancing wave pulse!
           float activeWet = smoothstep(swInfo.x + 0.14, swInfo.x - 0.12, elev);
           // Lingering damp sand dries gradually behind the retreating wave.
           float dampBand = smoothstep(swInfo.y + 0.28, swInfo.x - 0.08, elev) * swInfo.z;
           float wetAmt = clamp(max(activeWet, dampBand * 0.72), 0.0, 1.0);
           float isBeachZone = smoothstep(1.9, 0.3, elev);
           float finalWet = wetAmt * isBeachZone;
           // Dry/damp/wet sand tonal zones: warm golden beige -> compact damp -> dark glossy brown-beige.
           vec3 dryShift = mix(vec3(1.03, 0.99, 0.93), vec3(0.95, 0.91, 0.84), grainMask * 0.45);
           vec3 wetTint = mix(vec3(0.68, 0.61, 0.52), vec3(0.46, 0.40, 0.34), activeWet);
           diffuseColor.rgb *= mix(dryShift, wetTint, finalWet);
           {
             float rainWet = clamp(uRainWetness, 0.0, 1.0);
             float soilSat = clamp(uGroundSaturation, 0.0, 1.0);
             float groundNoise = slNoise(vTerrainWorldPos.xz * 0.19) * 0.58 + slNoise(vTerrainWorldPos.xz * 0.047) * 0.42;
             float lowGround = 1.0 - smoothstep(3.0, 13.0, vTerrainWorldPos.y);
             float mudMask = smoothstep(0.42, 0.76, groundNoise + lowGround * 0.12) * lowGround;
             float puddleMask = smoothstep(0.68, 0.86, slNoise(vTerrainWorldPos.xz * 0.105 + vec2(8.2, 3.4))) * lowGround;
             float groundWet = clamp(rainWet * 0.72 + soilSat * 0.62, 0.0, 1.0);
             vec3 dampEarth = vec3(0.43, 0.34, 0.24);
             vec3 wetMud = vec3(0.27, 0.22, 0.16);
             diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * dampEarth * 1.65, groundWet * (0.22 + mudMask * 0.34));
             diffuseColor.rgb = mix(diffuseColor.rgb, wetMud, groundWet * mudMask * 0.42);

             // World-space exposed earth patches break the continuous green-carpet look.
             // Fragment detail remains crisp despite the intentionally coarse mobile terrain mesh.
             float soilBroad = slNoise(vTerrainWorldPos.xz * 0.072);
             float soilFine = slNoise(vTerrainWorldPos.xz * 0.235 + vec2(4.7, 9.1));
             float soilGrain = slNoise(vTerrainWorldPos.xz * 1.85 + vec2(13.2, 2.6));
             float greenGround = smoothstep(0.045, 0.19, diffuseColor.g - diffuseColor.r);
             float lowlandGrass = smoothstep(0.85, 2.2, elev) * (1.0 - smoothstep(15.0, 23.0, elev));
             float bareSoil = smoothstep(0.57, 0.78, soilBroad * 0.62 + soilFine * 0.38)
                            * greenGround * lowlandGrass * 0.48;
             vec3 exposedEarth = vec3(0.49, 0.37, 0.25) * (0.91 + soilGrain * 0.18);
             diffuseColor.rgb = mix(diffuseColor.rgb, exposedEarth, bareSoil);
             diffuseColor.rgb *= 1.0 + (soilGrain - 0.5) * bareSoil * 0.12;

             float glint = 0.985 + 0.015 * sin(vTerrainWorldPos.x * 1.7 + vTerrainWorldPos.z * 2.1 + uWeatherTime * (1.1 + uWeatherWind));
             diffuseColor.rgb *= mix(1.0, glint, puddleMask * groundWet * 0.72);
           }
         }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         {
           vec3 swR = evalShoreSwash(vTerrainWorldPos.xz);
           float elevR = vTerrainWorldPos.y;
           float activeWetR = smoothstep(swR.x + 0.14, swR.x - 0.12, elevR);
           float dampBandR = smoothstep(swR.y + 0.28, swR.x - 0.08, elevR) * swR.z;
           float beachR = smoothstep(1.9, 0.3, elevR);
           float targetRough = mix(0.46, 0.14, activeWetR);
           roughnessFactor = mix(roughnessFactor, targetRough, clamp(max(activeWetR, dampBandR * 0.78), 0.0, 1.0) * beachR);
           {
             float rainWet = clamp(uRainWetness, 0.0, 1.0);
             float soilSat = clamp(uGroundSaturation, 0.0, 1.0);
             float n = slNoise(vTerrainWorldPos.xz * 0.19);
             float lowGround = 1.0 - smoothstep(3.0, 13.0, vTerrainWorldPos.y);
             float puddle = smoothstep(0.68, 0.86, slNoise(vTerrainWorldPos.xz * 0.105 + vec2(8.2, 3.4))) * lowGround;
             float mud = smoothstep(0.42, 0.76, n + lowGround * 0.12) * lowGround;
             float wet = clamp(rainWet * 0.72 + soilSat * 0.62, 0.0, 1.0);
             roughnessFactor = mix(roughnessFactor, mix(0.48, 0.31, mud), wet * mud * 0.78);
             roughnessFactor = mix(roughnessFactor, mix(0.24, 0.13, puddle), wet * puddle * 0.82);
             float soilNoise = slNoise(vTerrainWorldPos.xz * 0.072) * 0.62
                             + slNoise(vTerrainWorldPos.xz * 0.235 + vec2(4.7, 9.1)) * 0.38;
             float greenSoilMask = smoothstep(0.045, 0.19, diffuseColor.g - diffuseColor.r)
                                 * smoothstep(0.85, 2.2, elevR) * (1.0 - smoothstep(15.0, 23.0, elevR));
             float exposedSoilRough = smoothstep(0.57, 0.78, soilNoise) * greenSoilMask * 0.48;
             roughnessFactor = mix(roughnessFactor, 0.96, exposedSoilRough);
           }
         }`,
      );
  };

  return mat;
}

/**
 * Builds weathered coastal/intertidal rock material with PBR normal map and dynamic shoreline wetness.
 */
export function createWetCoastalRockMaterial(
  shoreline: ShorelineSystem,
  rockTextures: PBRTextureSet,
  weather: { uniforms: { uRainWetness: { value: number }; uGroundSaturation: { value: number } } },
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: rockTextures.map,
    normalMap: rockTextures.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: rockTextures.roughnessMap,
    roughness: 0.95,
    metalness: 0.06,
  });

  mat.customProgramCacheKey = () => 'coxs-wet-rock-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRainWetness = weather.uniforms.uRainWetness;
    shader.uniforms.uGroundSaturation = weather.uniforms.uGroundSaturation;
    shader.uniforms.uShoreTime = shoreline.uniforms.uShoreTime;
    shader.uniforms.uShoreHeightMap = shoreline.uniforms.uShoreHeightMap;
    shader.uniforms.uShoreWorldSize = shoreline.uniforms.uShoreWorldSize;
    shader.uniforms.uSwashStrength = shoreline.uniforms.uSwashStrength;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vRockWorldPos;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vec4 rw = vec4(transformed, 1.0);
         #ifdef USE_INSTANCING
           rw = instanceMatrix * rw;
         #endif
         vRockWorldPos = (modelMatrix * rw).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vRockWorldPos;
         uniform float uRainWetness;
         uniform float uGroundSaturation;
         ${SHORELINE_GLSL_HELPERS}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         {
           vec3 swRock = evalShoreSwash(vRockWorldPos.xz);
           float rockWet = smoothstep(swRock.y + 0.55, swRock.x - 0.15, vRockWorldPos.y);
           float rainWet = clamp(max(uRainWetness, uGroundSaturation * 0.7), 0.0, 1.0);
           diffuseColor.rgb *= mix(1.0, 0.52, rockWet);
           diffuseColor.rgb *= mix(1.0, 0.68, rainWet * 0.58);
         }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         {
           vec3 swRockR = evalShoreSwash(vRockWorldPos.xz);
           float rockWetR = smoothstep(swRockR.y + 0.55, swRockR.x - 0.15, vRockWorldPos.y);
           float rainWetR = clamp(max(uRainWetness, uGroundSaturation * 0.7), 0.0, 1.0);
           roughnessFactor = mix(roughnessFactor, 0.22, rockWetR);
           roughnessFactor = mix(roughnessFactor, 0.36, rainWetR * 0.58);
         }`,
      );
  };

  return mat;
}
