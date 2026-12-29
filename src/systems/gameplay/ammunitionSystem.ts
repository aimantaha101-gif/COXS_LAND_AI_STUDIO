import type { WeaponClass, WeaponDef, WeaponInstanceState } from './weaponCatalog.ts';
import type { AmmoFamily } from './itemCatalog.ts';
import { getItemCount, removeItem, type InventoryState } from './survivalInventory.ts';

export function ammoFamilyForWeaponClass(weaponClass: WeaponClass): AmmoFamily | null {
  if (weaponClass === 'pistol') return 'pistol';
  if (weaponClass === 'shotgun' || weaponClass === 'closeRange') return 'shortRange';
  if (weaponClass === 'rifle' || weaponClass === 'sniper' || weaponClass === 'support') return 'longRange';
  return null;
}
export function ammoItemId(family: AmmoFamily): string {
  return family === 'shortRange' ? 'ammo.shortRange' : family === 'longRange' ? 'ammo.longRange' : 'ammo.pistol';
}
export type MagazineState = { capacity: number; loaded: number };
export type ReloadResult = { ok: boolean; loaded: number; remaining: number; reason: string };

export function reloadFromInventory(inventory: InventoryState, magazine: MagazineState, family: AmmoFamily): ReloadResult {
  if (!Number.isInteger(magazine.capacity) || magazine.capacity < 1 || !Number.isInteger(magazine.loaded) || magazine.loaded < 0 || magazine.loaded > magazine.capacity) {
    return { ok: false, loaded: 0, remaining: 0, reason: 'Invalid magazine state.' };
  }
  const need = magazine.capacity - magazine.loaded;
  if (need === 0) return { ok: false, loaded: 0, remaining: 0, reason: 'Magazine already full.' };
  const itemId = ammoItemId(family);
  const available = getItemCount(inventory, itemId);
  const amount = Math.min(need, available);
  if (amount <= 0) return { ok: false, loaded: 0, remaining: available, reason: 'No compatible ammunition.' };
  if (!removeItem(inventory, itemId, amount)) return { ok: false, loaded: 0, remaining: available, reason: 'Ammunition changed during reload.' };
  magazine.loaded += amount;
  return { ok: true, loaded: amount, remaining: getItemCount(inventory, itemId), reason: 'Reloaded.' };
}

/** Reload a real weapon state from carried inventory; melee tools are intentionally rejected. */
export function reloadWeaponFromInventory(
  inventory: InventoryState,
  weapon: WeaponDef,
  state: WeaponInstanceState,
): ReloadResult {
  const family = ammoFamilyForWeaponClass(weapon.weaponClass);
  if (!family || weapon.magazineSize <= 0) return { ok: false, loaded: 0, remaining: 0, reason: 'Weapon does not use ammunition.' };
  if (state.defId !== weapon.id || state.magazine < 0 || state.magazine > weapon.magazineSize) {
    return { ok: false, loaded: 0, remaining: 0, reason: 'Weapon state does not match its definition.' };
  }
  const magazine = { capacity: weapon.magazineSize, loaded: state.magazine };
  const result = reloadFromInventory(inventory, magazine, family);
  if (result.ok) {
    state.magazine = magazine.loaded;
    state.reserve = result.remaining;
  }
  return result;
}
