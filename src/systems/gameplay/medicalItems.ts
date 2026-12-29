/**
 * COX'S LAND medical item rules — pure gameplay logic.
 *
 * HP is immediate health. EP is an energy reserve which existing gameplay
 * may convert into recovery over time. Inventory is authoritative here.
 * A combined Super Medi consumes one syringe and one antidote bottle.
 */
export type MedicalVitals = {
  health: number;
  ep: number;
};

export type MedicalInventory = {
  syringeInjection: number;
  antidoteBottle: number;
};

export type MedicalUseResult = {
  used: boolean;
  item: 'syringe' | 'antidote' | 'superMedi' | null;
  healthRestored: number;
  epRestored: number;
  feedback: string;
};

export const MEDICAL_ITEM_RULES = {
  maxHealth: 100,
  maxEP: 100,
  syringeHealthRestore: 20,
  antidoteEPRestore: 40,
  superMediHealthRestore: 60,
  superMediEPRestore: 60,
} as const;

const noUse = (feedback: string): MedicalUseResult => ({
  used: false,
  item: null,
  healthRestored: 0,
  epRestored: 0,
  feedback,
});

function clampVitals(vitals: MedicalVitals): void {
  vitals.health = Math.max(0, Math.min(MEDICAL_ITEM_RULES.maxHealth, vitals.health));
  vitals.ep = Math.max(0, Math.min(MEDICAL_ITEM_RULES.maxEP, vitals.ep));
}

function validCount(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

/**
 * Uses both items together as a Super Medi when requested and available.
 * If not requested, the selected single item is used independently.
 * Items are not consumed when the corresponding vitals are already full.
 */
export function useMedicalItem(
  vitals: MedicalVitals,
  inventory: MedicalInventory,
  selection: 'syringe' | 'antidote',
  combineForSuperMedi = false,
): MedicalUseResult {
  if (
    !validCount(inventory.syringeInjection) ||
    !validCount(inventory.antidoteBottle) ||
    !Number.isFinite(vitals.health) ||
    !Number.isFinite(vitals.ep)
  ) {
    return noUse('Medical inventory or vitals are invalid.');
  }

  clampVitals(vitals);
  if (vitals.health <= 0) {
    return noUse('A downed player needs the teammate revive interaction.');
  }

  if (combineForSuperMedi) {
    if (inventory.syringeInjection <= 0 || inventory.antidoteBottle <= 0) {
      return noUse('Super Medi requires one syringe and one antidote bottle.');
    }
    if (vitals.health >= 100 && vitals.ep >= 100) {
      return noUse('Health and EP are already full.');
    }

    const beforeHealth = vitals.health;
    const beforeEP = vitals.ep;
    vitals.health = Math.min(100, beforeHealth + MEDICAL_ITEM_RULES.superMediHealthRestore);
    vitals.ep = Math.min(100, beforeEP + MEDICAL_ITEM_RULES.superMediEPRestore);
    inventory.syringeInjection -= 1;
    inventory.antidoteBottle -= 1;

    return {
      used: true,
      item: 'superMedi',
      healthRestored: vitals.health - beforeHealth,
      epRestored: vitals.ep - beforeEP,
      feedback: 'SUPER MEDI used',
    };
  }

  if (selection === 'syringe') {
    if (inventory.syringeInjection <= 0) return noUse('No syringe injection available.');
    if (vitals.health >= 100) return noUse('Health is already full.');

    const before = vitals.health;
    vitals.health = Math.min(100, before + MEDICAL_ITEM_RULES.syringeHealthRestore);
    inventory.syringeInjection -= 1;
    return {
      used: true,
      item: 'syringe',
      healthRestored: vitals.health - before,
      epRestored: 0,
      feedback: `Syringe used (+${Math.round(vitals.health - before)} HP)`,
    };
  }

  if (inventory.antidoteBottle <= 0) return noUse('No antidote bottle available.');
  if (vitals.ep >= 100) return noUse('EP is already full.');

  const before = vitals.ep;
  vitals.ep = Math.min(100, before + MEDICAL_ITEM_RULES.antidoteEPRestore);
  inventory.antidoteBottle -= 1;
  return {
    used: true,
    item: 'antidote',
    healthRestored: 0,
    epRestored: vitals.ep - before,
    feedback: `Antidote used (+${Math.round(vitals.ep - before)} EP)`,
  };
}
