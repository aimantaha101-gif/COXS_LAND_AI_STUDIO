import type { ItemCategory } from '../systems/gameplay/itemCatalog.ts';
import { getItemPresentation } from '../systems/gameplay/itemPresentation.ts';

export type InventoryRow = { itemId: string; name: string; category: ItemCategory; quantity: number; weight: number; rarity: string; equipped: boolean };
type Props = {
  items: InventoryRow[];
  weight: number;
  capacity: number;
  onClose: () => void;
  onEquip: (itemId: string) => void;
  onUse: (itemId: string) => void;
};
export function InventoryPanel({ items, weight, capacity, onClose, onEquip, onUse }: Props) {
  const equipment = items.filter((item) => item.equipped);
  const carried = items.filter((item) => !item.equipped);
  return <div className="inventory-backdrop" role="presentation" onClick={onClose}>
    <section className="inventory-panel" role="dialog" aria-modal="true" aria-label="Survival inventory" onClick={(event) => event.stopPropagation()}>
      <header className="inventory-header"><div><small>COX'S LAND · SURVIVAL KIT</small><h2>INVENTORY</h2></div><button type="button" onClick={onClose} aria-label="Close inventory">✕</button></header>
      <div className="inventory-capacity"><span>CARRY WEIGHT</span><strong>{weight.toFixed(1)} / {capacity} KG</strong><i><b style={{ width: `${Math.min(100, capacity > 0 ? weight / capacity * 100 : 0)}%` }} /></i></div>
      <div className="inventory-section"><h3>EQUIPPED</h3><div className="inventory-grid">
        {equipment.length ? equipment.map((item) => <article className="inventory-item equipped" key={item.itemId}><span className="inventory-icon">{getItemPresentation(item.itemId,item.category).icon}</span><div><strong>{item.name}</strong><small>{item.itemId}</small></div><em>ON</em></article>) : <p className="inventory-empty">No equipment equipped.</p>}
      </div></div>
      <div className="inventory-section inventory-carried"><h3>BACKPACK CONTENTS <span>{carried.length} STACKS</span></h3><div className="inventory-list">
        {carried.length ? carried.map((item) => { const presentation = getItemPresentation(item.itemId,item.category); const canEquip = ['helmet','vest','backpack','clothing'].includes(item.category); const canUse = item.category === 'medical'; return <article className="inventory-item" key={item.itemId}>
          <span className="inventory-icon" style={{ borderColor: presentation.accent }}>{presentation.icon}</span><div className="inventory-item-copy"><strong>{item.name}</strong><small>{item.rarity.toUpperCase()} · {item.weight.toFixed(2)} KG EA.</small></div><b className="inventory-quantity">×{item.quantity}</b>
          {canEquip && <button type="button" onClick={() => onEquip(item.itemId)}>EQUIP</button>}
          {canUse && <button type="button" onClick={() => onUse(item.itemId)}>USE</button>}
        </article>; }) : <p className="inventory-empty">Your backpack is empty. Search nearby loot.</p>}
      </div></div>
      <footer className="inventory-footer">Items that exceed your carry limit remain in the loot container.</footer>
    </section>
  </div>;
}
