import { ITEM_CATALOG, getItemDefinition } from './itemCatalog.ts';
import { addItem, type InventoryState, type InventoryResult } from './survivalInventory.ts';

export type LootBox = {
  id: string;
  x: number;
  y: number;
  z: number;
  contents: Array<{ itemId: string; quantity: number }>;
  opened: boolean;
};
export type WorldLootDrop = { id: string; itemId: string; quantity: number; x: number; y: number; z: number; collected: boolean };

const STARTER_LOOT_IDS = ['ammo.pistol','ammo.shortRange','ammo.longRange','medical.bandage','medical.medkit','medical.syringe','helmet.level1','vest.level1','backpack.level1'] as const;
export function createLootBox(id: string, position: { x: number; y: number; z: number }, contents: LootBox['contents']): LootBox {
  const safeContents = contents.filter((entry) => getItemDefinition(entry.itemId) && Number.isInteger(entry.quantity) && entry.quantity > 0)
    .map((entry) => ({ ...entry }));
  return { id, ...position, contents: safeContents, opened: false };
}
export function createStandardLootBox(id: string, position: { x: number; y: number; z: number }, seed = 1): LootBox {
  let value = Math.abs(Math.trunc(seed)) || 1;
  const pick = (): number => { value = (value * 48271) % 2147483647; return value; };
  const contents = Array.from({ length: 4 }, () => {
    const itemId = STARTER_LOOT_IDS[pick() % STARTER_LOOT_IDS.length];
    return { itemId, quantity: itemId.startsWith('helmet.') || itemId.startsWith('vest.') || itemId.startsWith('backpack.') ? 1 : 2 + (pick() % 5) };
  });
  return createLootBox(id, position, contents);
}
export function openLootBox(box: LootBox, inventory: InventoryState): { opened: boolean; results: Array<{ itemId: string; result: InventoryResult }> } {
  if (box.opened) return { opened: false, results: [] };
  const totals = new Map<string, number>();
  for (const entry of box.contents) totals.set(entry.itemId, (totals.get(entry.itemId) ?? 0) + entry.quantity);
  const results = [...totals.entries()].map(([itemId, quantity]) => ({ itemId, result: addItem(inventory, itemId, quantity) }));
  box.contents = results.filter((entry) => entry.result.remainder > 0)
    .map((entry) => ({ itemId: entry.itemId, quantity: entry.result.remainder }));
  box.opened = box.contents.length === 0;
  return { opened: true, results };
}
export function pickupWorldLoot(inventory: InventoryState, drop: WorldLootDrop): InventoryResult {
  if (drop.collected) return { ok: false, added: 0, remainder: drop.quantity, reason: 'Loot already collected.' };
  const def = getItemDefinition(drop.itemId);
  if (!def) return { ok: false, added: 0, remainder: drop.quantity, reason: 'Unknown loot item.' };
  const result = addItem(inventory, drop.itemId, drop.quantity);
  if (result.added > 0) { drop.quantity = result.remainder; drop.collected = drop.quantity === 0; }
  return result;
}
export function validateLootCatalog(): string[] {
  const errors: string[] = [];
  for (const item of ITEM_CATALOG) if (!item.modelKey || !item.iconKey) errors.push(`Missing presentation key: ${item.id}`);
  return errors;
}
