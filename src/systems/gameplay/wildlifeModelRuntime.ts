import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinnedModel } from 'three/addons/utils/SkeletonUtils.js';

export type WildlifeMotion =
  | 'idle' | 'walk' | 'run' | 'trot' | 'eat' | 'attack' | 'hit'
  | 'call' | 'jump' | 'die' | 'look-around' | 'swim' | 'fly';

export interface WildlifeModelInstance {
  readonly root: THREE.Object3D;
  readonly mixer: THREE.AnimationMixer;
  readonly clipNames: readonly string[];
  setMotion(motion: WildlifeMotion, fadeSeconds?: number): boolean;
  update(deltaSeconds: number): void;
  dispose(): void;
}

export interface WildlifeModelOptions {
  scale?: number;
  position?: THREE.Vector3;
  rotationY?: number;
  initialMotion?: WildlifeMotion;
  /** Optional explicit clip aliases for models whose exported names differ. */
  clipAliases?: Partial<Record<WildlifeMotion, string>>;
  /** Keep model shadows off by default for low-end Android devices. */
  castShadow?: boolean;
  receiveShadow?: boolean;
}

const MOTION_PATTERNS: Record<WildlifeMotion, RegExp[]> = {
  idle: [/^idle$/, /stand/, /rest/],
  walk: [/walk/, /crawl/, /scuttle/],
  run: [/run/, /sprint/, /gallop/],
  trot: [/trot/],
  eat: [/eat/, /feed/, /graze/],
  attack: [/attack/, /bite/, /pounce/],
  hit: [/hit/, /hurt/, /damage/],
  call: [/call/, /roar/, /cry/, /scream/],
  jump: [/jump/, /leap/],
  die: [/die/, /death/],
  'look-around': [/look/, /alert/, /turn.?head/],
  swim: [/swim/, /paddle/],
  fly: [/fly/, /flight/, /glide/],
};

function normalizedName(value: string): string {
  return value.toLowerCase().replace(/[ _]+/g, '-').replace(/[^a-z0-9-]/g, '');
}

/**
 * Loads a verified local GLB/GLTF animal asset and creates an independently
 * animated instance. Geometry remains shared by Three.js's parsed asset;
 * cloned materials prevent per-animal tint/opacity edits leaking to siblings.
 *
 * This is a runtime loader, not an asset downloader or AI brain. The referenced
 * file must exist under public/assets/wildlife before calling this function.
 */
export async function loadWildlifeModel(
  url: string,
  parent: THREE.Object3D,
  options: WildlifeModelOptions = {},
): Promise<WildlifeModelInstance> {
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = cloneSkinnedModel(gltf.scene);
  const ownedMaterials: THREE.Material[] = [];
  const ownedGeometries = new Set<THREE.BufferGeometry>();

  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    ownedGeometries.add(mesh.geometry);
    mesh.castShadow = options.castShadow ?? false;
    mesh.receiveShadow = options.receiveShadow ?? false;
    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map((material) => {
        const copy = material.clone();
        ownedMaterials.push(copy);
        return copy;
      });
    } else {
      const copy = mesh.material.clone();
      ownedMaterials.push(copy);
      mesh.material = copy;
    }
  });

  root.scale.setScalar(options.scale ?? 1);
  if (options.position) root.position.copy(options.position);
  if (options.rotationY !== undefined) root.rotation.y = options.rotationY;
  parent.add(root);

  const mixer = new THREE.AnimationMixer(root);
  const clips = gltf.animations ?? [];
  const actions = new Map<WildlifeMotion, THREE.AnimationAction>();
  const clipNames = clips.map((clip) => clip.name);
  let activeMotion: WildlifeMotion | null = null;

  const findClip = (motion: WildlifeMotion): THREE.AnimationClip | undefined => {
    const alias = options.clipAliases?.[motion];
    if (alias) {
      const exact = clips.find((clip) => normalizedName(clip.name) === normalizedName(alias));
      if (exact) return exact;
    }
    const patterns = MOTION_PATTERNS[motion];
    return clips.find((clip) => patterns.some((pattern) => pattern.test(normalizedName(clip.name))));
  };

  const setMotion = (motion: WildlifeMotion, fadeSeconds = 0.22): boolean => {
    if (activeMotion === motion) return true;
    const clip = findClip(motion);
    if (!clip) return false;
    let next = actions.get(motion);
    if (!next) {
      next = mixer.clipAction(clip);
      actions.set(motion, next);
    }
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (activeMotion) {
      const previous = actions.get(activeMotion);
      if (previous) previous.crossFadeTo(next, Math.max(0, fadeSeconds), true);
    }
    activeMotion = motion;
    return true;
  };

  const preferred = options.initialMotion ?? 'idle';
  if (!setMotion(preferred)) setMotion('walk') || setMotion('run');

  let disposed = false;
  return {
    root,
    mixer,
    clipNames,
    setMotion,
    update(deltaSeconds: number): void {
      if (!disposed && Number.isFinite(deltaSeconds) && deltaSeconds > 0) {
        mixer.update(Math.min(deltaSeconds, 0.1));
      }
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      parent.remove(root);
      root.traverse((object) => {
        if (object instanceof THREE.SkinnedMesh) object.skeleton.dispose();
      });
      ownedMaterials.forEach((material) => material.dispose());
      ownedGeometries.forEach((geometry) => geometry.dispose());
    },
  };
}
