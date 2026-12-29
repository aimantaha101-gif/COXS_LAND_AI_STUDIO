/**
 * Reusable GLB humanoid runtime for COX'S LAND.
 *
 * This module deliberately does not replace the current procedural player rig.
 * It provides a safe import/animation layer for a reviewed, game-ready character GLB.
 * Keep the procedural rig as fallback until the asset is present and visually verified.
 */
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type CharacterAnimationRole = 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'land' | 'swim' | 'death';

const ROLE_ALIASES: Record<CharacterAnimationRole, readonly string[]> = {
  idle: ['idle', 'breathing', 'stand', 'standing'],
  walk: ['walk', 'walking', 'locomotionwalk'],
  run: ['run', 'running', 'sprint', 'locomotionrun'],
  jump: ['jump', 'jumpstart', 'takeoff'],
  fall: ['fall', 'falling', 'freefall'],
  land: ['land', 'landing', 'impact'],
  swim: ['swim', 'swimming'],
  death: ['death', 'die', 'dead', 'deathfall'],
};

const BONE_ALIASES: Record<string, readonly string[]> = {
  hips: ['hips', 'pelvis', 'mixamorig:hips', 'armature_hips'],
  spine: ['spine', 'spine1', 'mixamorig:spine', 'mixamorig:spine1'],
  chest: ['chest', 'spine2', 'mixamorig:spine2', 'upperchest'],
  neck: ['neck', 'mixamorig:neck'],
  head: ['head', 'mixamorig:head'],
  leftUpperArm: ['leftarm', 'leftupperarm', 'mixamorig:leftarm'],
  rightUpperArm: ['rightarm', 'rightupperarm', 'mixamorig:rightarm'],
  leftHand: ['lefthand', 'mixamorig:lefthand'],
  rightHand: ['righthand', 'mixamorig:righthand'],
  leftUpperLeg: ['leftupleg', 'leftthigh', 'mixamorig:leftupleg'],
  rightUpperLeg: ['rightupleg', 'rightthigh', 'mixamorig:rightupleg'],
  leftFoot: ['leftfoot', 'mixamorig:leftfoot'],
  rightFoot: ['rightfoot', 'mixamorig:rightfoot'],
};

export function normalizeCharacterName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function resolveCharacterAnimationClips(
  clips: readonly THREE.AnimationClip[],
): Partial<Record<CharacterAnimationRole, THREE.AnimationClip>> {
  const resolved: Partial<Record<CharacterAnimationRole, THREE.AnimationClip>> = {};
  for (const role of Object.keys(ROLE_ALIASES) as CharacterAnimationRole[]) {
    const aliases = ROLE_ALIASES[role].map(normalizeCharacterName);
    const exact = clips.find((clip) => aliases.includes(normalizeCharacterName(clip.name)));
    const partial = exact ?? clips.find((clip) => {
      const name = normalizeCharacterName(clip.name);
      return aliases.some((alias) => name.includes(alias) || alias.includes(name));
    });
    if (partial) resolved[role] = partial;
  }
  return resolved;
}

export function inspectHumanoidBones(root: THREE.Object3D): {
  found: Record<string, THREE.Bone>;
  missing: string[];
} {
  const nodes = new Map<string, THREE.Bone>();
  root.traverse((node) => {
    if ((node as THREE.Bone).isBone) nodes.set(normalizeCharacterName(node.name), node as THREE.Bone);
  });

  const found: Record<string, THREE.Bone> = {};
  const missing: string[] = [];
  for (const [role, aliases] of Object.entries(BONE_ALIASES)) {
    const match = aliases
      .map(normalizeCharacterName)
      .map((alias) => nodes.get(alias))
      .find((bone): bone is THREE.Bone => Boolean(bone));
    if (match) found[role] = match;
    else missing.push(role);
  }
  return { found, missing };
}

export type CharacterAssetRuntime = {
  readonly root: THREE.Object3D;
  readonly mixer: THREE.AnimationMixer;
  readonly availableAnimations: readonly CharacterAnimationRole[];
  readonly missingBones: readonly string[];
  play: (role: CharacterAnimationRole, fadeSeconds?: number, loop?: boolean) => boolean;
  update: (deltaSeconds: number) => void;
  setPlaybackRate: (rate: number) => void;
  setVisible: (visible: boolean) => void;
  dispose: () => void;
};

export function createCharacterAssetRuntime(
  gltf: GLTF,
  options: { clone?: boolean; initialAnimation?: CharacterAnimationRole } = {},
): CharacterAssetRuntime {
  const root = options.clone === false ? gltf.scene : cloneSkeleton(gltf.scene);
  root.name = root.name || 'COXSLAND_ImportedHumanoid';
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = true;
  });

  const mixer = new THREE.AnimationMixer(root);
  const clips = resolveCharacterAnimationClips(gltf.animations);
  const availableAnimations = Object.keys(clips) as CharacterAnimationRole[];
  const bones = inspectHumanoidBones(root);
  let activeRole: CharacterAnimationRole | null = null;
  let playbackRate = 1;

  const play = (role: CharacterAnimationRole, fadeSeconds = 0.18, loop = true): boolean => {
    const clip = clips[role];
    if (!clip) return false;
    if (activeRole === role) return true;

    const next = mixer.clipAction(clip);
    next.reset();
    next.enabled = true;
    next.setEffectiveTimeScale(playbackRate);
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    if (!loop) next.clampWhenFinished = true;
    next.fadeIn(Math.max(0, fadeSeconds));
    next.play();

    if (activeRole) {
      const previous = clips[activeRole];
      if (previous) mixer.existingAction(previous)?.fadeOut(Math.max(0, fadeSeconds));
    }
    activeRole = role;
    return true;
  };

  if (options.initialAnimation) play(options.initialAnimation, 0);

  return {
    root,
    mixer,
    availableAnimations,
    missingBones: bones.missing,
    play,
    update(deltaSeconds): void {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
      mixer.update(Math.min(deltaSeconds, 0.1));
    },
    setPlaybackRate(rate): void {
      if (!Number.isFinite(rate)) return;
      playbackRate = THREE.MathUtils.clamp(rate, 0.1, 2.5);
      mixer.timeScale = playbackRate;
    },
    setVisible(visible): void {
      root.visible = visible;
    },
    dispose(): void {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      root.removeFromParent();
      // Geometry/material disposal is intentionally owned by the GLTF asset cache.
    },
  };
}

export async function loadCharacterGltf(
  url: string,
  loader: GLTFLoader = new GLTFLoader(),
): Promise<GLTF> {
  if (!url.trim()) throw new Error('Character GLB URL must not be empty.');
  return loader.loadAsync(url);
}
