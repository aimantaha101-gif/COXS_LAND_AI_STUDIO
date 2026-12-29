import * as THREE from 'three';
import { createHelmetLootVisual, disposeSurvivalItemVisual } from './survivalItemProps.ts';
import { createWeaponVisual, disposeWeaponVisual } from './weaponVisuals.ts';
import { findWeapon } from '../../systems/gameplay/weaponCatalog.ts';

export type EquipmentAttachment = {
  root: THREE.Group;
  dispose: () => void;
};

/** Attach the selected helmet proxy to the humanoid head pivot (not the world root). */
export function attachHelmetToHead(headPivot: THREE.Object3D, level: 1 | 2 | 3): EquipmentAttachment {
  const hiddenDefaults: THREE.Object3D[] = [];\n  headPivot.traverse((node) => {\n    if (node.name === 'defaultHelmetShell' || node.name === 'defaultHelmetEar') { node.visible = false; hiddenDefaults.push(node); }\n  });\n  const helmet = createHelmetLootVisual(level);
  helmet.name = `EquippedHelmet_L${level}`;
  helmet.position.set(0, 0.205, 0.005);
  helmet.rotation.y = Math.PI;
  headPivot.add(helmet);
  return {
    root: helmet,
    dispose: () => {
      helmet.removeFromParent();
      disposeSurvivalItemVisual(helmet);\n      for (const node of hiddenDefaults) node.visible = true;
    },
  };
}

/** Attach a procedural firearm to an explicit hand/grip anchor supplied by the humanoid rig. */
export function attachWeaponToHand(handAnchor: THREE.Object3D, weaponId: string): EquipmentAttachment | null {
  const def = findWeapon(weaponId);
  if (!def || def.magazineSize <= 0) return null;
  const weapon = createWeaponVisual(def);
  weapon.name = `Equipped_${def.id}`;
  weapon.position.set(0.015, -0.035, -0.16);
  weapon.rotation.set(0, Math.PI, 0);
  handAnchor.add(weapon);
  return {
    root: weapon,
    dispose: () => {
      weapon.removeFromParent();
      disposeWeaponVisual(weapon);
    },
  };
}

export function updateAttachedWeapon(attachment: EquipmentAttachment | null, dtSeconds: number, state: 'idle' | 'fire' | 'reload'): void {
  if (!attachment) return;
  const updater = attachment.root.userData.updatePose;
  if (typeof updater === 'function') updater(dtSeconds, state);
}
