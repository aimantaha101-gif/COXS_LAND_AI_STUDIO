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
export function createSurvivalMaterial(key: SurvivalMaterialKey, quality: 'low' | 'medium' | 'high' | 'ultra' = 'medium'): THREE.MeshStandardMaterial {
  const spec = MATERIALS[key];
  return new THREE.MeshStandardMaterial({
    color: spec.color,
    roughness: spec.roughness,
    metalness: spec.metalness,
    flatShading: quality === 'low',
  });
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
  Object.values(set).forEach((material) => material.dispose());
}
