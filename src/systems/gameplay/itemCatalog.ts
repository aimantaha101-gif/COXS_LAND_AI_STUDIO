/** Data-driven survival item definitions. Values are game-balance values, not real-world specifications. */
export type ItemCategory = 'ammo' | 'weapon' | 'helmet' | 'vest' | 'backpack' | 'medical' | 'clothing' | 'utility';
export type EquipmentSlot = 'head' | 'torso' | 'back' | 'shirt' | 'pants' | 'shoes' | 'hands' | 'none';
export type AmmoFamily = 'pistol' | 'shortRange' | 'longRange';
export type ItemDefinition = {
  id: string; name: string; category: ItemCategory; rarity: 'common' | 'uncommon' | 'rare' | 'epic';
  stackLimit: number; weight: number; equipmentSlot: EquipmentSlot; modelKey: string; iconKey: string;
  ammoFamily?: AmmoFamily; capacity?: number; durability?: number; protection?: number;
};
export const ITEM_CATALOG: readonly ItemDefinition[] = [
  { id:'ammo.pistol', name:'Pistol Ammo', category:'ammo', rarity:'common', stackLimit:180, weight:0.012, equipmentSlot:'none', modelKey:'ammo-box-pistol', iconKey:'ammo-pistol', ammoFamily:'pistol' },
  { id:'ammo.shortRange', name:'Short-Range Ammo', category:'ammo', rarity:'common', stackLimit:180, weight:0.014, equipmentSlot:'none', modelKey:'ammo-box-short', iconKey:'ammo-short', ammoFamily:'shortRange' },
  { id:'ammo.longRange', name:'Long-Range Ammo', category:'ammo', rarity:'common', stackLimit:180, weight:0.016, equipmentSlot:'none', modelKey:'ammo-box-long', iconKey:'ammo-long', ammoFamily:'longRange' },
  ...([1,2,3] as const).map((level) => ({ id:`helmet.level${level}`, name:`Helmet Level ${level}`, category:'helmet' as const, rarity:(level===3?'epic':level===2?'rare':'uncommon') as ItemDefinition['rarity'], stackLimit:1, weight:level*1.1, equipmentSlot:'head' as const, modelKey:`helmet-l${level}`, iconKey:`helmet-l${level}`, durability:70+level*30, protection:level*0.12 })),
  ...([1,2,3] as const).map((level) => ({ id:`vest.level${level}`, name:`Vest Level ${level}`, category:'vest' as const, rarity:(level===3?'epic':level===2?'rare':'uncommon') as ItemDefinition['rarity'], stackLimit:1, weight:level*1.8, equipmentSlot:'torso' as const, modelKey:`vest-l${level}`, iconKey:`vest-l${level}`, durability:100+level*50, protection:level*0.10 })),
  ...([1,2,3] as const).map((level) => ({ id:`backpack.level${level}`, name:`Backpack Level ${level}`, category:'backpack' as const, rarity:(level===3?'epic':level===2?'rare':'common') as ItemDefinition['rarity'], stackLimit:1, weight:level*0.7, equipmentSlot:'back' as const, modelKey:`backpack-l${level}`, iconKey:`backpack-l${level}`, capacity:level===1?80:level===2?140:220 })),
  { id:'medical.syringe', name:'Health Injection', category:'medical', rarity:'uncommon', stackLimit:5, weight:0.25, equipmentSlot:'none', modelKey:'medical-syringe', iconKey:'medical-syringe' },
  { id:'medical.antidote', name:'Antidote', category:'medical', rarity:'rare', stackLimit:5, weight:0.18, equipmentSlot:'none', modelKey:'medical-antidote', iconKey:'medical-antidote' },
  { id:'medical.medkit', name:'Medical Kit', category:'medical', rarity:'uncommon', stackLimit:3, weight:0.8, equipmentSlot:'none', modelKey:'medical-kit', iconKey:'medical-kit' },
  { id:'medical.bandage', name:'Bandage', category:'medical', rarity:'common', stackLimit:10, weight:0.08, equipmentSlot:'none', modelKey:'medical-bandage', iconKey:'medical-bandage' },
  { id:'clothing.shirt.field', name:'Field Shirt', category:'clothing', rarity:'common', stackLimit:1, weight:0.35, equipmentSlot:'shirt', modelKey:'shirt-field', iconKey:'shirt-field' },
  { id:'clothing.pants.field', name:'Field Trousers', category:'clothing', rarity:'common', stackLimit:1, weight:0.55, equipmentSlot:'pants', modelKey:'pants-field', iconKey:'pants-field' },
  { id:'clothing.shoes.boots', name:'Field Boots', category:'clothing', rarity:'common', stackLimit:1, weight:0.7, equipmentSlot:'shoes', modelKey:'boots-field', iconKey:'boots-field' },
] as const;
const byId = new Map(ITEM_CATALOG.map((item) => [item.id, item]));
export function getItemDefinition(id: string): ItemDefinition | undefined { return byId.get(id); }
export function validateItemCatalog(): string[] {
  const errors: string[] = []; const seen = new Set<string>();
  for (const item of ITEM_CATALOG) {
    if (seen.has(item.id)) errors.push(`duplicate item id: ${item.id}`);
    seen.add(item.id);
    if (!Number.isInteger(item.stackLimit) || item.stackLimit < 1) errors.push(`invalid stack limit: ${item.id}`);
    if (!Number.isFinite(item.weight) || item.weight < 0) errors.push(`invalid weight: ${item.id}`);
  }
  return errors;
}
