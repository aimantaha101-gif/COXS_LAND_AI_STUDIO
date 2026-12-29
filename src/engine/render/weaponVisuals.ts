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

/**
 * Detailed, low-poly weapon-class proxy with consistent world-space dimensions.
 * Final per-firearm GLB assets replace this proxy through the same factory API.
 */
export function createWeaponVisual(def: WeaponDef): WeaponVisual {
  const dark = mat(0x202629, 0.42, 0.48);
  const steel = mat(0x626d70, 0.86, 0.3);
  const polymer = mat(0x303a35, 0.08, 0.78);
  const rubber = mat(0x171d1b, 0.02, 0.92);
  const wood = mat(0x62452f, 0.02, 0.84);
  const sight = mat(0x111819, 0.18, 0.22);
  const accent = mat(0x8b9691, 0.72, 0.38);
  const root = new THREE.Group() as WeaponVisual;
  root.name = `COXSLAND_Weapon_${def.id}`;

  const isPistol = def.weaponClass === 'pistol';
  const isShotgun = def.weaponClass === 'shotgun';
  const isSniper = def.weaponClass === 'sniper';
  const isSupport = def.weaponClass === 'support';
  const isMelee = def.weaponClass === 'closeRange' && def.magazineSize === 0;
  const isCrossbow = def.id === 'wpn-sp1';
  const bodyLength = isPistol ? 0.235 : isShotgun ? 0.39 : isSniper ? 0.46 : isSupport ? 0.48 : 0.39;
  const bodyWidth = isPistol ? 0.052 : isSupport ? 0.09 : 0.072;
  const bodyHeight = isPistol ? 0.052 : 0.074;
  const barrelLength = isPistol ? 0.19 : isShotgun ? 0.54 : isSniper ? 0.72 : isSupport ? 0.55 : 0.43;
  const barrelRadius = isShotgun ? 0.021 : isPistol ? 0.012 : 0.016;
  const muzzleZ = -(bodyLength * 0.5 + barrelLength);
  const forwardZ = -1;

  if (isMelee) {
    const bladeLength = def.id === 'wpn-c2' ? 0.58 : def.id === 'wpn-c1' ? 0.28 : 0.38;
    part(root, new THREE.CylinderGeometry(0.018, 0.024, bladeLength, 8), wood, [0, 0, 0.12], [Math.PI / 2, 0, 0]);
    part(root, new THREE.BoxGeometry(0.035, 0.11, 0.035), rubber, [0, 0, 0.32]);
    part(root, new THREE.ConeGeometry(0.026, bladeLength * 0.35, 8), steel, [0, 0.005, -0.18], [Math.PI / 2, 0, 0]);
  } else if (isCrossbow) {
    part(root, new THREE.BoxGeometry(0.07, 0.065, 0.46), wood, [0, 0, 0.02]);
    part(root, new THREE.BoxGeometry(0.62, 0.035, 0.045), dark, [0, 0.075, -0.08]);
    part(root, new THREE.BoxGeometry(0.42, 0.018, 0.035), steel, [0, 0.1, -0.08]);
    part(root, new THREE.BoxGeometry(0.018, 0.025, 0.34), accent, [0, 0.13, -0.08]);
    part(root, new THREE.BoxGeometry(0.045, 0.14, 0.06), rubber, [0, -0.09, 0.12]);
  } else {
    // Receiver and upper cover: separate pieces keep the silhouette readable at mobile distance.
    part(root, new THREE.BoxGeometry(bodyWidth, bodyHeight, bodyLength), polymer, [0, 0, 0]);
    part(root, new THREE.BoxGeometry(bodyWidth * 0.88, 0.018, bodyLength * 0.72), dark, [0, bodyHeight * 0.57, -bodyLength * 0.02]);
    part(root, new THREE.BoxGeometry(bodyWidth * 0.34, 0.012, bodyLength * 0.42), steel, [0, bodyHeight * 0.79, -bodyLength * 0.02]);

    // Barrel, muzzle crown and front collar share the same forward axis (-Z).
    part(root, new THREE.CylinderGeometry(barrelRadius, barrelRadius * 1.04, barrelLength, 12), steel, [0, 0.006, muzzleZ * 0.5], [Math.PI / 2, 0, 0]);
    part(root, new THREE.CylinderGeometry(barrelRadius * 1.42, barrelRadius * 1.42, 0.045, 12), dark, [0, 0.006, muzzleZ + 0.035], [Math.PI / 2, 0, 0]);
    part(root, new THREE.CylinderGeometry(barrelRadius * 1.08, barrelRadius * 1.08, 0.026, 12), accent, [0, 0.006, muzzleZ + 0.012], [Math.PI / 2, 0, 0]);

    if (isPistol) {
      // Compact slide, front/rear sights, trigger housing and a full-length grip.
      part(root, new THREE.BoxGeometry(bodyWidth * 1.08, 0.026, bodyLength * 0.84), dark, [0, 0.045, -0.008]);
      part(root, new THREE.BoxGeometry(bodyWidth * 0.72, 0.12, 0.065), rubber, [0, -0.078, 0.055], [0.16, 0, 0]);
      part(root, new THREE.BoxGeometry(0.014, 0.018, 0.038), steel, [0, -0.02, 0.035]);
      part(root, new THREE.BoxGeometry(0.018, 0.028, 0.025), accent, [0, 0.07, -bodyLength * 0.31]);
      part(root, new THREE.BoxGeometry(0.02, 0.026, 0.025), accent, [0, 0.071, bodyLength * 0.31]);
      // Visible magazine base and floorplate; it remains a separate moving/replaceable part.
      part(root, new THREE.BoxGeometry(0.034, 0.085, 0.048), dark, [0, -0.115, 0.055]);
      part(root, new THREE.BoxGeometry(0.04, 0.012, 0.052), steel, [0, -0.16, 0.055]);
      // Slide serrations and control pins are subtle, not oversized decorative blocks.
      for (let i = 0; i < 4; i++) {
        const z = 0.035 + i * 0.012;
        part(root, new THREE.BoxGeometry(bodyWidth * 0.72, 0.003, 0.004), accent, [0, 0.061, z]);
      }
      part(root, new THREE.CylinderGeometry(0.006, 0.006, 0.012, 8), steel, [bodyWidth * 0.55, -0.012, 0.06], [0, 0, Math.PI / 2]);
    } else {
      // Handguard and fore-end.
      const handguardLength = isShotgun ? 0.25 : isSupport ? 0.29 : 0.24;
      part(root, new THREE.BoxGeometry(bodyWidth * 0.94, bodyHeight * 0.86, handguardLength), isShotgun ? wood : polymer, [0, -0.002, -bodyLength * 0.5 - handguardLength * 0.5 + 0.035]);
      for (let i = 0; i < 5; i++) {
        const z = -bodyLength * 0.5 - 0.025 - i * (handguardLength / 5.5);
        part(root, new THREE.BoxGeometry(bodyWidth * 0.62, 0.004, 0.012), dark, [0, 0.034, z]);
      }

      // Grip and stock are separate pieces with proportions matched to class.
      part(root, new THREE.BoxGeometry(bodyWidth * 0.68, 0.14, 0.075), rubber, [0, -0.09, bodyLength * 0.18], [0.18, 0, 0]);
      if (!isShotgun || def.id !== 'wpn-sg1') {
        const stockLength = isSniper ? 0.34 : isSupport ? 0.27 : 0.24;
        part(root, new THREE.BoxGeometry(bodyWidth * 0.78, 0.105, stockLength), isSniper ? wood : polymer, [0, -0.002, bodyLength * 0.5 + stockLength * 0.42]);
        part(root, new THREE.BoxGeometry(bodyWidth * 0.9, 0.12, 0.035), rubber, [0, -0.002, bodyLength * 0.5 + stockLength * 0.84]);
      }

      // Detachable magazine and visible floorplate; SMG/LMG profiles get larger silhouettes.
      const magWidth = isSupport ? 0.072 : 0.052;
      const magLength = isSupport ? 0.19 : isShotgun ? 0.13 : 0.15;
      const magZ = isSupport ? 0.015 : -0.015;
      part(root, new THREE.BoxGeometry(magWidth, magLength, 0.075), dark, [0, -0.115, magZ], [isSupport ? -0.12 : 0.04, 0, 0]);
      part(root, new THREE.BoxGeometry(magWidth * 1.08, 0.012, 0.08), steel, [0, -0.115 - magLength * 0.5, magZ]);

      // Top rail and independent front/rear sight blocks.
      part(root, new THREE.BoxGeometry(bodyWidth * 0.72, 0.012, bodyLength * 0.72), dark, [0, 0.052, -0.015]);
      part(root, new THREE.BoxGeometry(0.026, 0.032, 0.022), sight, [0, 0.078, -bodyLength * 0.28]);
      part(root, new THREE.BoxGeometry(0.032, 0.04, 0.025), sight, [0, 0.082, bodyLength * 0.31]);
      for (let i = 0; i < 7; i++) {
        part(root, new THREE.BoxGeometry(bodyWidth * 0.42, 0.004, 0.012), accent, [0, 0.061, -bodyLength * 0.32 + i * bodyLength * 0.105]);
      }

      if (isShotgun) {
        // Distinct tubular fore-end/magazine under the barrel.
        part(root, new THREE.CylinderGeometry(0.021, 0.021, barrelLength * 0.62, 10), dark, [0.045, -0.043, -0.22], [Math.PI / 2, 0, 0]);
        part(root, new THREE.CylinderGeometry(0.026, 0.026, 0.035, 10), steel, [0.045, -0.043, -0.42], [Math.PI / 2, 0, 0]);
      }
      if (isSniper) {
        // Scope tube, objective bell, ocular bell and two mount rings.
        part(root, new THREE.CylinderGeometry(0.022, 0.022, 0.25, 12), dark, [0, 0.112, -0.02], [Math.PI / 2, 0, 0]);
        part(root, new THREE.CylinderGeometry(0.038, 0.038, 0.065, 12), steel, [0, 0.112, -0.135], [Math.PI / 2, 0, 0]);
        part(root, new THREE.CylinderGeometry(0.032, 0.032, 0.05, 12), steel, [0, 0.112, 0.095], [Math.PI / 2, 0, 0]);
        for (const z of [-0.075, 0.055]) part(root, new THREE.BoxGeometry(0.07, 0.026, 0.025), dark, [0, 0.078, z]);
      }
      if (isSupport) {
        // Support-class proxy gets a broad feed cover and restrained bipod legs.
        part(root, new THREE.BoxGeometry(bodyWidth * 1.18, 0.032, bodyLength * 0.42), dark, [0, 0.062, -0.035]);
        for (const x of [-0.035, 0.035]) {
          part(root, new THREE.CylinderGeometry(0.006, 0.008, 0.22, 8), steel, [x, -0.12, -0.23], [0.18, 0, 0]);
        }
      }
      // Receiver fasteners, ejection-port panel and charging detail.
      part(root, new THREE.BoxGeometry(0.008, 0.025, 0.075), steel, [bodyWidth * 0.54, 0.012, -0.015]);
      for (const z of [-0.12, 0.12]) {
        part(root, new THREE.CylinderGeometry(0.006, 0.006, 0.006, 8), accent, [bodyWidth * 0.55, 0.01, z], [0, 0, Math.PI / 2]);
      }
    }
  }

  const movingBolt = part(root, new THREE.BoxGeometry(0.026, 0.012, 0.075), steel, [0, 0.058, -0.04]);
  const muzzleFlash = part(root, new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd166 }), [0, 0.008, muzzleZ - 0.045]);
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
  const scale = isPistol ? 0.86 : isSniper ? 1.08 : isShotgun ? 1.04 : isSupport ? 1.02 : 1;
  root.scale.setScalar(scale);
  root.userData.dimensions = {
    receiverLength: bodyLength * scale,
    barrelLength: barrelLength * scale,
    class: def.weaponClass,
  };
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
