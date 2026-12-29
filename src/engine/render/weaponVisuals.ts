import * as THREE from 'three';
import type { WeaponDef } from '../../systems/gameplay/weaponCatalog.ts';

export type WeaponVisual = THREE.Group & {
  userData: THREE.Group['userData'] & {
    weaponId: string;
    assetStatus: 'procedural-fallback';
    updatePose: (dtSeconds: number, state: 'idle' | 'fire' | 'reload') => void;
    setMuzzleFlash: (visible: boolean) => void;
  };
};

const mat = (color: number, metalness = 0, roughness = 0.62) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });

function part(root: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, p: [number, number, number], r?: [number, number, number]): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...p);
  if (r) mesh.rotation.set(...r);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  root.add(mesh);
  return mesh;
}

/** Lightweight class-silhouette firearm proxy. Replace with authored GLB assets without changing its API. */
export function createWeaponVisual(def: WeaponDef): WeaponVisual {
  const dark = mat(0x202629, 0.35, 0.48);
  const steel = mat(0x626d70, 0.82, 0.32);
  const polymer = mat(0x303a35, 0.08, 0.76);
  const wood = mat(0x62452f, 0.02, 0.84);
  const sight = mat(0x111819, 0.2, 0.24);
  const root = new THREE.Group() as WeaponVisual;
  root.name = `COXSLAND_Weapon_${def.id}`;
  const scale = def.weaponClass === 'pistol' ? 0.68 : def.weaponClass === 'sniper' ? 1.28 : def.weaponClass === 'shotgun' ? 1.16 : def.weaponClass === 'support' ? 1.34 : 1;
  const stockLength = def.weaponClass === 'pistol' ? 0.08 : def.weaponClass === 'sniper' ? 0.30 : 0.22;
  const barrelLength = def.weaponClass === 'pistol' ? 0.24 : def.weaponClass === 'shotgun' ? 0.62 : def.weaponClass === 'support' ? 0.58 : 0.48;
  const bodyLength = def.weaponClass === 'pistol' ? 0.24 : 0.42;
  const bodyWidth = def.weaponClass === 'support' ? 0.105 : 0.075;

  part(root, new THREE.BoxGeometry(bodyWidth, 0.075, bodyLength), polymer, [0, 0, 0]);
  part(root, new THREE.CylinderGeometry(0.018, 0.018, barrelLength, 10), steel, [0, 0.012, -(bodyLength * 0.5 + barrelLength * 0.5)], [Math.PI / 2, 0, 0]);
  part(root, new THREE.BoxGeometry(bodyWidth * 0.72, 0.14, 0.075), dark, [0, -0.09, 0.025]);
  part(root, new THREE.BoxGeometry(bodyWidth * 0.72, 0.13, stockLength), def.weaponClass === 'closeRange' ? wood : polymer, [0, 0.005, bodyLength * 0.5 + stockLength * 0.42]);
  part(root, new THREE.BoxGeometry(bodyWidth * 1.25, 0.025, bodyLength * 0.34), dark, [0, 0.052, -0.015]);
  part(root, new THREE.BoxGeometry(0.025, 0.035, 0.035), sight, [0, 0.08, -bodyLength * 0.25]);
  part(root, new THREE.BoxGeometry(0.03, 0.045, 0.035), sight, [0, 0.085, bodyLength * 0.3]);

  if (def.magazineSize > 0 && def.weaponClass !== 'pistol') {
    const magLength = def.weaponClass === 'support' ? 0.18 : 0.12;
    const mag = part(root, new THREE.BoxGeometry(0.055, magLength, 0.09), dark, [0, -0.105, -0.025]);
    if (def.weaponClass === 'support') mag.rotation.x = -0.18;
  }
  if (def.weaponClass === 'shotgun') {
    part(root, new THREE.CylinderGeometry(0.026, 0.026, barrelLength * 0.8, 8), dark, [0.045, -0.04, -0.22], [Math.PI / 2, 0, 0]);
  }
  if (def.weaponClass === 'sniper') {
    part(root, new THREE.CylinderGeometry(0.025, 0.025, 0.22, 12), dark, [0, 0.105, -0.02], [Math.PI / 2, 0, 0]);
    part(root, new THREE.CylinderGeometry(0.038, 0.038, 0.055, 12), steel, [0, 0.105, -0.02], [Math.PI / 2, 0, 0]);
  }
  if (def.weaponClass === 'closeRange' && def.magazineSize === 0) {
    part(root, new THREE.BoxGeometry(0.018, 0.035, 0.42), steel, [0, 0.025, -0.17]);
  }

  const movingBolt = part(root, new THREE.BoxGeometry(0.035, 0.018, 0.11), steel, [0, 0.052, -0.04]);
  const muzzleFlash = part(root, new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd166 }), [0, 0.012, -(bodyLength * 0.5 + barrelLength + 0.035)]);
  muzzleFlash.visible = false;
  const originalBoltZ = movingBolt.position.z;
  let recoil = 0;
  let reload = 0;
  root.userData.weaponId = def.id;
  root.userData.assetStatus = 'procedural-fallback';
  root.userData.setMuzzleFlash = (visible) => { muzzleFlash.visible = visible; };
  root.userData.updatePose = (dtSeconds, state) => {
    const dt = Math.max(0, Math.min(dtSeconds, 0.1));
    recoil = Math.max(0, recoil - dt * 5.5);
    reload = Math.max(0, reload - dt * 1.8);
    if (state === 'fire') recoil = 1;
    muzzleFlash.visible = state === 'fire';
    if (state === 'reload') reload = 1;
    root.position.y = -recoil * 0.018 - reload * 0.035;
    root.rotation.x = recoil * 0.07 + reload * 0.22;
    movingBolt.position.z = originalBoltZ + recoil * 0.025;
  };
  root.scale.setScalar(scale);
  return root;
}

export function disposeWeaponVisual(root: THREE.Object3D): void {
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) material.dispose();
  });
}
