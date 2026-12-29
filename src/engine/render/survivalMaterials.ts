import * as THREE from 'three';

export type SurvivalMaterialKey = 'fieldFabric' | 'reinforcedFabric' | 'mattePolymer' | 'brushedMetal' | 'medicalWhite' | 'medicalRed';
const MATERIALS: Record<SurvivalMaterialKey, { color: number; roughness: number; metalness: number }> = {
  fieldFabric: { color: 0x435344, roughness: 0.94, metalness: 0.02 },
  reinforcedFabric: { color: 0x303b35, roughness: 0.88, metalness: 0.04 },
  mattePolymer: { color: 0x303b3c, roughness: 0.62, metalness: 0.08 },
  brushedMetal: { color: 0x78817d, roughness: 0.38, metalness: 0.72 },
  medicalWhite: { color: 0xe4e8df, roughness: 0.82, metalness: 0 },
  medicalRed: { color: 0xa8443e, roughness: 0.76, metalness: 0 },
};
function createMicroSurfaceTexture(seed: number, quality: 'low' | 'medium' | 'high' | 'ultra'): THREE.DataTexture {
  const size = quality === 'low' ? 8 : 16;
  const data = new Uint8Array(size * size * 4);
  let value = seed >>> 0;
  for (let i = 0; i < size * size; i++) {
    value = (value * 1664525 + 1013904223) >>> 0;
    const grain = 218 + (value % 30);
    data[i * 4] = grain;
    data[i * 4 + 1] = grain;
    data[i * 4 + 2] = grain;
    data[i * 4 + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.repeat.set(3, 3);
  texture.needsUpdate = true;
  return texture;
}
export function createSurvivalMaterial(key: SurvivalMaterialKey, quality: 'low' | 'medium' | 'high' | 'ultra' = 'medium'): THREE.MeshStandardMaterial {
  const spec = MATERIALS[key];
  const material = new THREE.MeshStandardMaterial({
    color: spec.color,
    roughness: spec.roughness,
    metalness: spec.metalness,
    flatShading: quality === 'low',
  });
  if (key === 'fieldFabric' || key === 'reinforcedFabric') {
    material.map = createMicroSurfaceTexture(key === 'fieldFabric' ? 19 : 37, quality);
  }
  return material;
}
export function createSurvivalMaterialSet(quality: 'low' | 'medium' | 'high' | 'ultra' = 'medium'): Record<SurvivalMaterialKey, THREE.MeshStandardMaterial> {
  return {
    fieldFabric: createSurvivalMaterial('fieldFabric', quality),
    reinforcedFabric: createSurvivalMaterial('reinforcedFabric', quality),
    mattePolymer: createSurvivalMaterial('mattePolymer', quality),
    brushedMetal: createSurvivalMaterial('brushedMetal', quality),
    medicalWhite: createSurvivalMaterial('medicalWhite', quality),
    medicalRed: createSurvivalMaterial('medicalRed', quality),
  };
}
export function disposeSurvivalMaterialSet(set: Record<SurvivalMaterialKey, THREE.MeshStandardMaterial>): void {
  Object.values(set).forEach((material) => { material.map?.dispose(); material.dispose(); });
}
