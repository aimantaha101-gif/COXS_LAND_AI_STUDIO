// Orchestrates match timer, 50/50 day/night cycle, team victory, survival vitals,
// weapon switching/firing/reload, context tool interactions, and Army Camp raid.
import type { GameSystem, Vec3 } from '../../core/contracts.ts';
import { MatchClock, type LightingSnapshot } from '../match/matchClock.ts';
import { evaluateTeamVictory, type MatchOutcome, type TeamStandingInput } from '../match/teamVictory.ts';
import { ArmyCampRaidSystem } from './armyCampRaid.ts';
import { SurvivalToolsSystem } from './survivalTools.ts';
import { createWeaponState, findWeapon, type WeaponDef, type WeaponInstanceState } from './weaponCatalog.ts';
import { selectMatchWeaponPool } from './matchWeaponPool.ts';
import { VehicleInteractionSystem, type VehicleVisualState } from './vehicleInteraction.ts';
import type { AbandonedVehicleDef } from '../world/worldStructures.ts';
import { addItem, createInventory, getItemCount, removeItem, equipItem as equipInventoryItem, type InventoryState } from './survivalInventory.ts';
import { ammoFamilyForWeaponClass, ammoItemId, reloadWeaponFromInventory } from './ammunitionSystem.ts';
import { dropWeaponFromLoadout, pickupWorldWeapon, type WorldWeaponDrop } from './weaponLootSystem.ts';
import { createArmorLoadout, createArmorPiece, resolveArmorDamage, type ArmorZone } from './armorSystem.ts';
import { useSurvivalConsumable, type SurvivalStatusEffects } from './survivalConsumables.ts';
import { createStandardLootBox, openLootBox, type LootBox } from './worldLootSystem.ts';


export type LocalVitals = {
  health: number; // 0..100
  hunger: number; // 0..100
  thirst: number; // 0..100
  stamina: number; // 0..100
  ep: number; // 0..100 energy reserve
};

export type WorldEnvQuery = {
  isWater: (x: number, z: number) => boolean;
  isRiverWater: (x: number, z: number) => boolean;
  isRoad: (x: number, z: number) => boolean;
  fishingZoneAt: (x: number, z: number) => 'nearShore' | 'reef' | 'deepSea' | 'islet' | null;
  armyCampCenter: { x: number; z: number };
  vehicles?: readonly AbandonedVehicleDef[];
};

export class GameplayManager implements GameSystem {
  readonly id = 'gameplay.core';
  readonly clock: MatchClock;
  readonly tools: SurvivalToolsSystem;
  readonly armyCamp: ArmyCampRaidSystem;
  readonly vehicles: VehicleInteractionSystem;
  readonly vehicleLoot: Array<{ id: string; count: number }> = [];
  readonly vitals: LocalVitals = { health: 100, hunger: 100, thirst: 100, stamina: 100, ep: 0 };
  /** Survival protection and status state are owned by gameplay, not by the renderer. */
  readonly armor = createArmorLoadout();
  readonly statusEffects: SurvivalStatusEffects = { poisoned:false, infected:false, bleeding:false };
  get syringeInjectionCount(): number { return getItemCount(this.inventory,'medical.syringe'); }
  get antidoteBottleCount(): number { return getItemCount(this.inventory,'medical.antidote'); }
  /** Backward-compatible alias used by the existing HUD. */
  get epInjectionCount(): number { return this.antidoteBottleCount; }
  get medkitCount(): number { return getItemCount(this.inventory,'medical.medkit'); }
  get helmetLevel(): 1|2|3|null { const id=this.inventory.equipment.head; const m=id?.match(/^helmet\.level([123])$/); return m ? Number(m[1]) as 1|2|3 : null; }
  get vestLevel(): 1|2|3|null { const id=this.inventory.equipment.torso; const m=id?.match(/^vest\.level([123])$/); return m ? Number(m[1]) as 1|2|3 : null; }
  get backpackLevel(): 1|2|3|null { const id=this.inventory.equipment.back; const m=id?.match(/^backpack\.level([123])$/); return m ? Number(m[1]) as 1|2|3 : null; }
  private epRecoveryAccumulator = 0;
  static readonly SYRINGE_HP_RESTORE = 25;
  static readonly ANTIDOTE_EP_RESTORE = 40;
  static readonly SUPER_MEDI_HP_RESTORE = 100;
  static readonly SUPER_MEDI_EP_RESTORE = 100;
  static readonly EP_RECOVERY_INTERVAL_SECONDS = 2;

  loadout: WeaponInstanceState[] = [];
  readonly inventory: InventoryState = createInventory(80);
  readonly worldWeaponDrops: WorldWeaponDrop[] = [];
  readonly worldLootBoxes: LootBox[] = [];
  private weaponDropSequence = 0;
  /** Seeded match-specific firearm selection; loot systems must spawn only from this pool. */
  readonly matchWeaponPool: readonly WeaponDef[];
  activeSlot = 0;
  outcome: MatchOutcome | null = null;
  lastFeedback = '';
  feedbackTimer = 0;

  private env: WorldEnvQuery;
  private getTeamStandings: () => TeamStandingInput[];
  private getPlayerInfo: () => { pos: Vec3; moveState: string } | null;

  constructor(
    env: WorldEnvQuery,
    durationMinutes: number,
    getTeamStandings: () => TeamStandingInput[],
    getPlayerInfo: () => { pos: Vec3; moveState: string } | null,
    matchSeed: string | number = Date.now(),
  ) {
    this.env = env;
    this.worldLootBoxes.push(
      createStandardLootBox('island-supply-crate-a', { x: env.armyCampCenter.x + 7, y: 0, z: env.armyCampCenter.z + 6 }, Number(matchSeed) || 17),
      createStandardLootBox('island-supply-crate-b', { x: env.armyCampCenter.x - 8, y: 0, z: env.armyCampCenter.z + 4 }, (Number(matchSeed) || 17) + 1),
      createStandardLootBox('island-supply-crate-c', { x: env.armyCampCenter.x + 2, y: 0, z: env.armyCampCenter.z - 9 }, (Number(matchSeed) || 17) + 2),
    );
    this.clock = new MatchClock(durationMinutes);
    this.tools = new SurvivalToolsSystem();
    this.armyCamp = new ArmyCampRaidSystem(env.armyCampCenter);
    this.vehicles = new VehicleInteractionSystem(env.vehicles ?? []);
    this.getTeamStandings = getTeamStandings;
    this.getPlayerInfo = getPlayerInfo;
    this.matchWeaponPool = selectMatchWeaponPool(matchSeed);
    addItem(this.inventory,'helmet.level1',1); addItem(this.inventory,'vest.level1',1); addItem(this.inventory,'backpack.level1',1);
    addItem(this.inventory,'medical.syringe',1); addItem(this.inventory,'medical.antidote',1); addItem(this.inventory,'medical.medkit',1);
    equipInventoryItem(this.inventory,'helmet.level1'); equipInventoryItem(this.inventory,'vest.level1'); equipInventoryItem(this.inventory,'backpack.level1');
    this.armor.helmet=createArmorPiece(1,'helmet'); this.armor.vest=createArmorPiece(1,'vest');

    // Starter loadout uses firearm classes guaranteed to exist in this match's selected pool.
    const starterPistol = this.matchWeaponPool.find((weapon) => weapon.weaponClass === 'pistol');
    const starterRifle = this.matchWeaponPool.find((weapon) => weapon.weaponClass === 'rifle');
    if (starterPistol) {
      this.loadout.push(createWeaponState(starterPistol));
      const family = ammoFamilyForWeaponClass(starterPistol.weaponClass);
      if (family) addItem(this.inventory, ammoItemId(family), starterPistol.reserveStart);
    }
    if (starterRifle) {
      this.loadout.push(createWeaponState(starterRifle));
      const family = ammoFamilyForWeaponClass(starterRifle.weaponClass);
      if (family) addItem(this.inventory, ammoItemId(family), starterRifle.reserveStart);
    }
    // Reserve ammunition lives only in inventory stacks. WeaponInstanceState.reserve
    // remains a compatibility cache and is never used as the authoritative HUD value.
    for (const weapon of this.loadout) {
      const definition = findWeapon(weapon.defId);
      const family = definition ? ammoFamilyForWeaponClass(definition.weaponClass) : null;
      weapon.reserve = family ? getItemCount(this.inventory, ammoItemId(family)) : 0;
    }
    this.tools.hyenas.push(
      { id: 'hyena-1', x: 60, z: -25, state: 'hidden', targetRemainsId: null },
      { id: 'hyena-2', x: -55, z: -40, state: 'hidden', targetRemainsId: null },
    );
  }

  damagePlayer(amount: number, zone: ArmorZone = 'other'): number {
    if (!Number.isFinite(amount) || amount <= 0 || this.vitals.health <= 0) return 0;
    const before = this.vitals.health;
    const resolution = resolveArmorDamage(this.armor, zone, amount);
    this.vitals.health = Math.max(0, before - resolution.healthDamage);
    if (this.vitals.health === 0) this.setFeedback('Player down — respawn system required.');
    return before - this.vitals.health;
  }

  healPlayer(amount: number): number {
    if (!Number.isFinite(amount) || amount <= 0 || this.vitals.health <= 0) return 0;
    const before = this.vitals.health;
    this.vitals.health = Math.min(100, before + amount);
    return this.vitals.health - before;
  }

  private consumeMedicalItem(item: 'syringe'|'antidote'|'medkit'|'bandage'): boolean {
    const itemId=item==='syringe'?'medical.syringe':item==='antidote'?'medical.antidote':item==='medkit'?'medical.medkit':'medical.bandage';
    const counts={syringe:getItemCount(this.inventory,'medical.syringe'),antidote:getItemCount(this.inventory,'medical.antidote'),medkit:getItemCount(this.inventory,'medical.medkit'),bandage:getItemCount(this.inventory,'medical.bandage')};
    const result=useSurvivalConsumable({health:this.vitals.health,maxHealth:100,ep:this.vitals.ep,maxEP:100,status:this.statusEffects},counts,item);
    if(!result.used||!removeItem(this.inventory,itemId,1)) return false;
    this.vitals.health=Math.min(100,this.vitals.health+result.healthRestored);
    this.vitals.ep=Math.min(100,this.vitals.ep+result.epRestored);
    this.setFeedback(result.reason); return true;
  }
  useSyringeInjection(): boolean { return this.consumeMedicalItem('syringe'); }
  useAntidote(): boolean { return this.consumeMedicalItem('antidote'); }
  useMedkit(): boolean { return this.consumeMedicalItem('medkit'); }
  useBandage(): boolean { return this.consumeMedicalItem('bandage'); }
  applyStatusEffect(effect:keyof SurvivalStatusEffects): void { this.statusEffects[effect]=true; this.setFeedback(`Status effect: ${effect}`); }
  equipArmorItem(itemId:string): boolean {
    const result=equipInventoryItem(this.inventory,itemId); if(!result.ok){this.setFeedback(result.reason);return false;}
    const match=itemId.match(/^(helmet|vest)\.level([123])$/);
    if(match){const kind=match[1] as 'helmet'|'vest';const level=Number(match[2]) as 1|2|3;this.armor[kind]=createArmorPiece(level,kind);}
    this.setFeedback(`Equipped ${itemId}`);return true;
  }
  equipBackpackItem(level:1|2|3): boolean {
    const result=equipInventoryItem(this.inventory,`backpack.level${level}`);
    if(!result.ok){this.setFeedback(result.reason);return false;}
    this.setFeedback(`Backpack Level ${level} equipped — capacity ${this.inventory.maxWeight} kg`);return true;
  }
  /** Legacy EP bottle behavior retained for older callers. */
  useAntidoteBottle(): boolean {
    if(this.antidoteBottleCount<=0||this.vitals.health<=0||this.vitals.ep>=100)return false;
    const before=this.vitals.ep;if(!removeItem(this.inventory,'medical.antidote',1))return false;
    this.vitals.ep=Math.min(100,before+GameplayManager.ANTIDOTE_EP_RESTORE);
    this.setFeedback(`Antidote Bottle (+${Math.round(this.vitals.ep-before)} EP)`);return true;
  }
  useSuperMedi(): boolean {
    if(this.syringeInjectionCount<=0||this.antidoteBottleCount<=0||this.vitals.health<=0||(this.vitals.health>=100&&this.vitals.ep>=100))return false;
    if(!removeItem(this.inventory,'medical.syringe',1)||!removeItem(this.inventory,'medical.antidote',1))return false;
    const hp=this.vitals.health,ep=this.vitals.ep;this.vitals.health=100;this.vitals.ep=100;
    this.setFeedback(`SUPER MEDI (+${Math.round(this.vitals.health-hp)} HP / +${Math.round(this.vitals.ep-ep)} EP)`);return true;
  }
  useEPInjection(): boolean { return this.useAntidoteBottle(); }

  /** Add EP from a future approved gameplay source; clamps to the 0..100 range. */
  addEP(amount: number): number {
    if (!Number.isFinite(amount) || amount <= 0 || this.vitals.health <= 0) return 0;
    const before = this.vitals.ep;
    this.vitals.ep = Math.min(100, before + amount);
    return this.vitals.ep - before;
  }

  /** True only when a firearm belongs to this match's seeded loot selection. */
  isWeaponAvailableInMatch(defId: string): boolean {
    return this.matchWeaponPool.some((weapon) => weapon.id === defId);
  }

  getActiveWeapon(): { state: WeaponInstanceState; name: string; reserve: number } | null {
    const state = this.loadout[this.activeSlot];
    if (!state) return null;
    const def = findWeapon(state.defId);
    const family = def ? ammoFamilyForWeaponClass(def.weaponClass) : null;
    const reserve = family ? getItemCount(this.inventory, ammoItemId(family)) : 0;
    // Keep the legacy field synchronized for world-drop serialization, while reads
    // always derive from the authoritative inventory stack.
    state.reserve = reserve;
    return { state, name: def?.name ?? state.defId, reserve };
  }

  cycleWeapon(): void {
    if (this.loadout.length <= 1) return;
    this.activeSlot = (this.activeSlot + 1) % this.loadout.length;
    const active = this.getActiveWeapon();
    if (active) this.setFeedback(`Equipped ${active.name}`);
  }

  fireActiveWeapon(): boolean {
    const item = this.loadout[this.activeSlot];
    if (!item) return false;
    const def = findWeapon(item.defId);
    if (!def || item.cooldownSec > 0 || item.reloadingSec > 0) return false;
    if (def.magazineSize > 0) {
      if (item.magazine <= 0) {
        this.reloadActiveWeapon();
        return false;
      }
      item.magazine -= 1;
    }
    item.cooldownSec = 1 / Math.max(0.2, def.fireRatePerSec);
    this.setFeedback(`${def.name} fired`);
    return true;
  }

  reloadActiveWeapon(): boolean {
    const item = this.loadout[this.activeSlot];
    if (!item || item.reloadingSec > 0) return false;
    const def = findWeapon(item.defId);
    if (!def || def.magazineSize <= 0 || item.magazine >= def.magazineSize) return false;
    const family = ammoFamilyForWeaponClass(def.weaponClass);
    if (!family || getItemCount(this.inventory, ammoItemId(family)) <= 0) return false;
    item.reserve = getItemCount(this.inventory, ammoItemId(family));
    item.reloadingSec = def.reloadSec;
    this.setFeedback(`Reloading ${def.name}…`);
    return true;
  }

  addAmmo(family: 'pistol' | 'shortRange' | 'longRange', quantity: number): number { return addItem(this.inventory, ammoItemId(family), quantity).added; }

  dropActiveWeapon(position: Vec3): WorldWeaponDrop | null {
    const result = dropWeaponFromLoadout(this.loadout, this.activeSlot, position, () => `weapon-drop-${++this.weaponDropSequence}`);
    if (!result.ok || !result.drop) return null; this.worldWeaponDrops.push(result.drop); this.activeSlot = Math.min(this.activeSlot, this.loadout.length - 1); return result.drop;
  }

  pickupWeaponDrop(drop: WorldWeaponDrop): boolean { if (!this.isWeaponAvailableInMatch(drop.state.defId)) return false; return pickupWorldWeapon(this.loadout, drop, 2).ok; }

  getVehicleVisualStates(): VehicleVisualState[] {
    return this.vehicles.visualStates();
  }

  getVehicleLootSummary(): string {
    return this.vehicleLoot.map((item) => `${item.id} ×${item.count}`).join(' · ');
  }

  isInsideVehicle(): boolean {
    return this.vehicles.isInsideVehicle();
  }

  consumeVehiclePlayerAnchor(): { x: number; y: number; z: number } | null {
    return this.vehicles.consumePlayerAnchor();
  }

  damageVehicleWindow(x: number, z: number, forwardX: number, forwardZ: number): boolean {
    const result = this.vehicles.damageNearestWindow(x, z, forwardX, forwardZ);
    if (!result.handled) return false;
    this.setFeedback(result.message);
    return true;
  }

  /** Single context action: vehicle door/cabin first, then Army Camp, fishing or digging. */
  performContextAction(): void {
    const info = this.getPlayerInfo();
    if (!info) return;
    const { x, z } = info.pos;

    const nearbyLootBox = this.worldLootBoxes
      .filter((box) => !box.opened)
      .map((box) => ({ box, distance: Math.hypot(box.x - x, box.z - z) }))
      .filter((entry) => entry.distance <= 3.4)
      .sort((a, b) => a.distance - b.distance)[0]?.box;
    if (nearbyLootBox) {
      const result = openLootBox(nearbyLootBox, this.inventory);
      const accepted = result.results.reduce((sum, entry) => sum + entry.result.added, 0);
      const remaining = nearbyLootBox.contents.reduce((sum, entry) => sum + entry.quantity, 0);
      this.setFeedback(accepted > 0 ? `Supply crate: collected ${accepted} item(s)${remaining ? ' — some loot remains' : ''}.` : 'Backpack full — crate contents remain.');
      return;
    }

    const vehicleAction = this.vehicles.interact(x, z);
    if (vehicleAction.handled) {
      if (vehicleAction.loot) this.vehicleLoot.push(...vehicleAction.loot);
      this.setFeedback(vehicleAction.message);
      return;
    }

    // 1. Army camp checkpoint & interior objectives.
    const distCamp = Math.hypot(x - this.armyCamp.center.x, z - this.armyCamp.center.z);
    if (distCamp < 48) {
      if (!this.armyCamp.alarmDisabled) {
        this.armyCamp.disableAlarm();
        this.setFeedback('Gate unlocked & Army Camp alarm disabled!');
        return;
      }
      const nextCrate = this.armyCamp.crates.find((c) => !c.looted && !c.locked);
      if (nextCrate) {
        this.armyCamp.lootCrate(nextCrate.id);
        if (nextCrate.facility === 'foodDepot') {
          this.vitals.hunger = Math.min(100, this.vitals.hunger + 35);
          this.vitals.thirst = Math.min(100, this.vitals.thirst + 35);
        }
        this.setFeedback(`Looted: ${nextCrate.rewardSummary}`);
        return;
      }
      if (this.armyCamp.completeExtraction(x, z)) {
        this.setFeedback('Army Camp supplies extracted!');
        return;
      }
    }

    // 2. Fishing near ocean/river/islet.
    const zone = this.env.fishingZoneAt(x, z);
    if (zone || this.env.isRiverWater(x, z)) {
      const lighting = this.clock.getLighting();
      const caught = this.tools.catchFish(zone ?? 'nearShore', lighting.phase === 'night');
      this.vitals.hunger = Math.min(100, this.vitals.hunger + caught.foodValue);
      this.setFeedback(`Caught ${caught.name} (+${caught.foodValue} food)`);
      return;
    }

    // 3. Dig bounded hole with shovel.
    const res = this.tools.digHole(x, z, {
      isWater: this.env.isWater(x, z),
      isRoad: this.env.isRoad(x, z),
      isProtected: distCamp < 36,
    });
    this.setFeedback(res.reason);
  }

  getLighting(): LightingSnapshot {
    return this.clock.getLighting();
  }

  private setFeedback(msg: string): void {
    this.lastFeedback = msg;
    this.feedbackTimer = 2.8;
  }

  update(dtSeconds: number): void {
    if (!(dtSeconds > 0)) return;
    if (this.outcome?.ended) return;

    this.clock.advance(dtSeconds);
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dtSeconds);
      if (this.feedbackTimer === 0) this.lastFeedback = '';
    }

    // Update weapon cooldowns & reloads.
    for (const item of this.loadout) {
      if (item.cooldownSec > 0) item.cooldownSec = Math.max(0, item.cooldownSec - dtSeconds);
      if (item.reloadingSec > 0) {
        item.reloadingSec = Math.max(0, item.reloadingSec - dtSeconds);
        if (item.reloadingSec === 0) {
          const def = findWeapon(item.defId);
          if (def) {
            reloadWeaponFromInventory(this.inventory, def, item);
          }
        }
      }
    }

    const info = this.getPlayerInfo();
    if (info) {
      // EP is a finite reserve: 1 EP restores exactly 1 HP every 2 seconds.
      // Carry fractional time across frames; never run multiple timers.
      if (this.vitals.health < 100 && this.vitals.ep > 0) {
        this.epRecoveryAccumulator += dtSeconds;
        while (this.epRecoveryAccumulator >= GameplayManager.EP_RECOVERY_INTERVAL_SECONDS && this.vitals.health < 100 && this.vitals.ep > 0) {
          this.epRecoveryAccumulator -= GameplayManager.EP_RECOVERY_INTERVAL_SECONDS;
          this.vitals.ep = Math.max(0, this.vitals.ep - 1);
          this.vitals.health = Math.min(100, this.vitals.health + 1);
        }
        // Do not bank recovery time after running out of EP or reaching full HP.
        if (this.vitals.ep <= 0 || this.vitals.health >= 100) this.epRecoveryAccumulator = 0;
      } else {
        this.epRecoveryAccumulator = 0;
      }
      // Gentle survival hunger/thirst progression (~100 -> 0 over ~18 min if ignored).
      this.vitals.hunger = Math.max(0, this.vitals.hunger - dtSeconds * 0.09);
      this.vitals.thirst = Math.max(0, this.vitals.thirst - dtSeconds * 0.11);
      if (this.vitals.hunger <= 0 || this.vitals.thirst <= 0) this.damagePlayer(dtSeconds * 1.5);

      // Stamina drains while swimming or running, recovers when idle/walking.
      if (info.moveState === 'swim') {
        this.vitals.stamina = Math.max(0, this.vitals.stamina - dtSeconds * 5.2);
      } else if (info.moveState === 'run') {
        this.vitals.stamina = Math.max(0, this.vitals.stamina - dtSeconds * 2.8);
      } else {
        this.vitals.stamina = Math.min(100, this.vitals.stamina + dtSeconds * 8.5);
      }

      const lighting = this.clock.getLighting();
      this.tools.update(dtSeconds, lighting.phase === 'night', { x: info.pos.x, z: info.pos.z });
      this.armyCamp.update(dtSeconds, info.pos.x, info.pos.z);
    }

    // Check Last Team Standing rules (minute-10 floor + tiebreakers).
    const evalResult = evaluateTeamVictory(
      this.getTeamStandings(),
      this.clock.elapsedSeconds,
      this.clock.durationSeconds,
    );
    if (evalResult.ended) {
      this.outcome = evalResult;
    }
  }
}
