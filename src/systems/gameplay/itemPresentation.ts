import type { ItemCategory } from './itemCatalog.ts';

export type ItemPresentation = { icon: string; shortLabel: string; accent: string };
const PRESENTATION: Record<string, ItemPresentation> = {
  'ammo.pistol': { icon: '🔸', shortLabel: '9MM', accent: '#c49a55' },
  'ammo.shortRange': { icon: '🟠', shortLabel: 'SHELL', accent: '#c47a42' },
  'ammo.longRange': { icon: '🟩', shortLabel: 'RIFLE', accent: '#72936d' },
  'medical.syringe': { icon: '💉', shortLabel: 'SYRINGE', accent: '#72cbd1' },
  'medical.antidote': { icon: '🧪', shortLabel: 'ANTIDOTE', accent: '#8cbd78' },
  'medical.medkit': { icon: '🩹', shortLabel: 'MEDKIT', accent: '#e47c78' },
  'medical.bandage': { icon: '🩹', shortLabel: 'BANDAGE', accent: '#d9d0b5' },
};
export function getItemPresentation(itemId: string, category: ItemCategory): ItemPresentation {
  const known = PRESENTATION[itemId];
  if (known) return known;
  if (itemId.startsWith('helmet.')) return { icon: '🪖', shortLabel: 'HELMET', accent: '#9ba88d' };
  if (itemId.startsWith('vest.')) return { icon: '🦺', shortLabel: 'VEST', accent: '#8b9b79' };
  if (itemId.startsWith('backpack.')) return { icon: '🎒', shortLabel: 'BAG', accent: '#9b8267' };
  if (itemId.startsWith('clothing.')) return { icon: '👕', shortLabel: 'CLOTHING', accent: '#a9b6c3' };
  if (category === 'weapon') return { icon: '🔫', shortLabel: 'WEAPON', accent: '#b2a58b' };
  return { icon: '📦', shortLabel: 'ITEM', accent: '#a9b6c3' };
}
