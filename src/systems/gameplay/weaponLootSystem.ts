import type { Vec3 } from '../../core/contracts.ts';
import { createWeaponState, findWeapon, type WeaponInstanceState } from './weaponCatalog.ts';

export type WorldWeaponDrop = {
  id: string;
  state: WeaponInstanceState;
  position: Vec3;
  collected: boolean;
};

export type WeaponLoadoutResult = {
  ok: boolean;
  reason: string;
  drop?: WorldWeaponDrop;
};

/** Drop one loadout slot into the world while preserving its magazine and reserve state. */
export function dropWeaponFromLoadout(
  loadout: WeaponInstanceState[],
  slot: number,
  position: Vec3,
  createId: () => string,
): WeaponLoadoutResult {
  if (!Number.isInteger(slot) || slot < 0 || slot >= loadout.length) return { ok: false, reason: 'Invalid weapon slot.' };
  if (loadout.length <= 1) return { ok: false, reason: 'Keep at least one weapon equipped.' };
  const [state] = loadout.splice(slot, 1);
  if (!state) return { ok: false, reason: 'Weapon slot is empty.' };
  const drop: WorldWeaponDrop = {
    id: createId(),
    state: { ...state },
    position: { ...position },
    collected: false,
  };
  return { ok: true, reason: 'Weapon dropped.', drop };
}

/** Pick up a world weapon if it is still present and the loadout has a free slot. */
export function pickupWorldWeapon(loadout: WeaponInstanceState[], drop: WorldWeaponDrop, maxSlots = 2): WeaponLoadoutResult {
  if (drop.collected) return { ok: false, reason: 'Weapon was already collected.' };
  if (!findWeapon(drop.state.defId)) return { ok: false, reason: 'Unknown weapon definition.' };
  if (!Number.isInteger(maxSlots) || maxSlots < 1 || loadout.length >= maxSlots) {
    return { ok: false, reason: 'Weapon loadout is full.' };
  }
  loadout.push({ ...drop.state });
  drop.collected = true;
  return { ok: true, reason: 'Weapon picked up.' };
}

/** Create a pristine world weapon using the canonical catalog definition. */
export function createWorldWeaponDrop(id: string, weaponId: string, position: Vec3): WorldWeaponDrop | null {
  const def = findWeapon(weaponId);
  if (!def) return null;
  return { id, state: createWeaponState(def), position: { ...position }, collected: false };
}
