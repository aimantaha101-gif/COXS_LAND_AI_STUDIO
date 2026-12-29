import * as THREE from 'three';

export type HumanoidAssetReport = {
  usable: boolean;
  skinnedMeshCount: number;
  boneCount: number;
  vertexCount: number;
  weightedVertexCount: number;
  invalidSkinWeightVertexCount: number;
  triangleCount: number;
  materialCount: number;
  textureCount: number;
  clipNames: string[];
  anchors: { rightHand: boolean; leftHand: boolean; head: boolean; hips: boolean };
  missingCommonAnimations: string[];
  warnings: string[];
  errors: string[];
};

const BONE_ALIASES = {
  rightHand: ['righthand', 'hand_r', 'handright', 'mixamorigrighthand'],
  leftHand: ['lefthand', 'hand_l', 'handleft', 'mixamoriglefthand'],
  head: ['head', 'mixamorighead'],
  hips: ['hips', 'pelvis', 'mixamorighips'],
} as const;

const COMMON_ANIMATION_ALIASES: Record<string, string[]> = {
  idle: ['idle', 'standing', 'breathing'],
  walk: ['walk', 'walking'],
  run: ['run', 'running', 'sprint'],
  crouch: ['crouch', 'crouched'],
  prone: ['prone', 'crawl', 'crawling'],
  aim: ['aim', 'rifleaim', 'aiming'],
  reload: ['reload', 'reloading'],
  death: ['death', 'die', 'dying'],
  hit: ['hit', 'hitreaction', 'takehit'],
};

const normalize = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, '');

function hasAlias(names: Set<string>, aliases: readonly string[]): boolean {
  return aliases.some((alias) => names.has(normalize(alias)));
}

/**
 * Inspects a loaded GLB scene before it can replace COX'S LAND's live player.
 * This is deliberately read-only: it never mutates the source hierarchy or materials.
 */
export function inspectHumanoidAsset(
  root: THREE.Object3D,
  clips: readonly THREE.AnimationClip[],
): HumanoidAssetReport {
  let skinnedMeshCount = 0;
  let vertexCount = 0;
  let triangleCount = 0;
  let weightedVertexCount = 0;
  let invalidSkinWeightVertexCount = 0;
  let materialCount = 0;
  let textureCount = 0;
  const bones = new Map<string, THREE.Bone>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((node) => {
    if (node instanceof THREE.SkinnedMesh) {
      skinnedMeshCount += 1;
      for (const bone of node.skeleton.bones) bones.set(bone.uuid, bone);
      const skinIndex = node.geometry.getAttribute('skinIndex');
      const skinWeight = node.geometry.getAttribute('skinWeight');
      const positions = node.geometry.getAttribute('position');
      if (!skinIndex || !skinWeight || !positions || skinIndex.count !== positions.count || skinWeight.count !== positions.count || skinIndex.itemSize < 4 || skinWeight.itemSize < 4) {
        invalidSkinWeightVertexCount += positions?.count ?? 1;
      } else {
        for (let i = 0; i < positions.count; i++) {
          let totalWeight = 0;
          let validBoneReferences = true;
          for (let influence = 0; influence < 4; influence++) {
            const weight = skinWeight.getComponent(i, influence);
            const boneIndex = skinIndex.getComponent(i, influence);
            if (!Number.isFinite(weight) || weight < 0) validBoneReferences = false;
            if (weight > 0 && (!Number.isInteger(boneIndex) || boneIndex < 0 || boneIndex >= node.skeleton.bones.length)) validBoneReferences = false;
            totalWeight += weight;
          }
          if (validBoneReferences && totalWeight > 0.0001 && Math.abs(totalWeight - 1) < 0.05) weightedVertexCount++;
          else invalidSkinWeightVertexCount++;
        }
      }
    }
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry;
    vertexCount += geometry.getAttribute('position')?.count ?? 0;
    triangleCount += geometry.index
      ? geometry.index.count / 3
      : (geometry.getAttribute('position')?.count ?? 0) / 3;
    const meshMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of meshMaterials) {
      if (!material) continue;
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) textures.add(value);
      }
    }
  });

  materialCount = materials.size;
  textureCount = textures.size;
  const boneNames = new Set([...bones.values()].map((bone) => normalize(bone.name)));
  const clipNames = clips.map((clip) => clip.name).filter(Boolean);
  const normalizedClips = new Set(clipNames.map(normalize));
  const missingCommonAnimations = Object.entries(COMMON_ANIMATION_ALIASES)
    .filter(([, aliases]) => !aliases.some((alias) => normalizedClips.has(normalize(alias))))
    .map(([name]) => name);

  const anchors = {
    rightHand: hasAlias(boneNames, BONE_ALIASES.rightHand),
    leftHand: hasAlias(boneNames, BONE_ALIASES.leftHand),
    head: hasAlias(boneNames, BONE_ALIASES.head),
    hips: hasAlias(boneNames, BONE_ALIASES.hips),
  };

  const warnings: string[] = [];
  const errors: string[] = [];
  if (skinnedMeshCount === 0) errors.push('No SkinnedMesh found; this is not a weighted skeletal character.');
  if (bones.size < 25) errors.push(`Only ${bones.size} skeleton bones found; expected at least 25 for a full humanoid rig.`);
  if (vertexCount === 0) errors.push('No renderable mesh vertices found.');
  if (weightedVertexCount === 0) errors.push('No vertices have valid normalized skin weights referencing the loaded skeleton.');
  if (invalidSkinWeightVertexCount > 0) warnings.push(`${invalidSkinWeightVertexCount} vertices have missing, invalid, or non-normalized skin weights.`);
  if (!anchors.rightHand || !anchors.leftHand || !anchors.head || !anchors.hips) {
    warnings.push('One or more standard equipment/animation bone anchors are missing or use unsupported names.');
  }
  if (clips.length === 0) warnings.push('No embedded animation clips; animations must be supplied separately or retargeted.');
  if (triangleCount > 100_000) warnings.push('Over 100k triangles; optimize before targeting 3–5 GB RAM phones.');
  if (materialCount > 8) warnings.push('More than 8 materials; consider atlasing to reduce draw calls.');
  if (textureCount > 0 && textures.size > 8) warnings.push('More than 8 texture maps are referenced; inspect memory use and texture dimensions.');
  if (missingCommonAnimations.length > 0) {
    warnings.push(`Common animation clips missing: ${missingCommonAnimations.join(', ')}.`);
  }

  return {
    usable: errors.length === 0,
    skinnedMeshCount,
    boneCount: bones.size,
    vertexCount,
    weightedVertexCount,
    invalidSkinWeightVertexCount,
    triangleCount,
    materialCount,
    textureCount,
    clipNames,
    anchors,
    missingCommonAnimations,
    warnings,
    errors,
  };
}
