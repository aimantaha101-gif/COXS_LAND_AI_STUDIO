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
import { addItem, createInventory, getItemCount, type InventoryState } from './survivalInventory.ts';
import { ammoFamilyForWeaponClass, ammoItemId, reloadWeaponFromInventory } from './ammunitionSystem.ts';
import { dropWeaponFromLoadout, pickupWorldWeapon, type WorldWeaponDrop } from './weaponLootSystem.ts';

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
  /** Separate starter medical loot; loot/crafting can replenish each stack. */
  syringeInjectionCount = 1;
  antidoteBottleCount = 1;
  /** Backward-compatible alias: the old EP injection is now the antidote bottle. */
  get epInjectionCount(): number { return this.antidoteBottleCount; }
  private epRecoveryAccumulator = 0;
  static readonly SYRINGE_HP_RESTORE = 25;
  static readonly ANTIDOTE_EP_RESTORE = 40;
  static readonly SUPER_MEDI_HP_RESTORE = 100;
  static readonly SUPER_MEDI_EP_RESTORE = 100;
  static readonly EP_RECOVERY_INTERVAL_SECONDS = 2;

  loadout: WeaponInstanceState[] = [];
  readonly inventory: InventoryState = createInventory(80);
  readonly worldWeaponDrops: WorldWeaponDrop[] = [];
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
    this.clock = new MatchClock(durationMinutes);
    this.tools = new SurvivalToolsSystem();
    this.armyCamp = new ArmyCampRaidSystem(env.armyCampCenter);
    this.vehicles = new VehicleInteractionSystem(env.vehicles ?? []);
    this.getTeamStandings = getTeamStandings;
    this.getPlayerInfo = getPlayerInfo;
    this.matchWeaponPool = selectMatchWeaponPool(matchSeed);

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
    this.tools.hyenas.push(
      { id: 'hyena-1', x: 60, z: -25, state: 'hidden', targetRemainsId: null },
      { id: 'hyena-2', x: -55, z: -40, state: 'hidden', targetRemainsId: null },
    );
  }

  damagePlayer(amount: number): number {
    if (!Number.isFinite(amount) || amount <= 0 || this.vitals.health <= 0) return 0;
    const before = this.vitals.health;
    this.vitals.health = Math.max(0, before - amount);
    if (this.vitals.health === 0) this.setFeedback('Player down — respawn system required.');
    return before - this.vitals.health;
  }

  healPlayer(amount: number): number {
    if (!Number.isFinite(amount) || amount <= 0 || this.vitals.health <= 0) return 0;
    const before = this.vitals.health;
    this.vitals.health = Math.min(100, before + amount);
    return this.vitals.health - before;
  }

  /** Use a standalone medical syringe for a small immediate HP restore. */
  useSyringeInjection(): boolean {
    if (this.syringeInjectionCount <= 0 || this.vitals.health <= 0 || this.vitals.health >= 100) return false;
    const before = this.vitals.health;
    this.vitals.health = Math.min(100, before + GameplayManager.SYRINGE_HP_RESTORE);
    this.syringeInjectionCount -= 1;
    this.setFeedback(`Syringe Injection (+${Math.round(this.vitals.health - before)} HP)`);
    return true;
  }

  /** Use a standalone glass antidote bottle to restore EP, not HP directly. */
  useAntidoteBottle(): boolean {
    if (this.antidoteBottleCount <= 0 || this.vitals.health <= 0 || this.vitals.ep >= 100) return false;
    const before = this.vitals.ep;
    this.vitals.ep = Math.min(100, before + GameplayManager.ANTIDOTE_EP_RESTORE);
    this.antidoteBottleCount -= 1;
    this.setFeedback(`Antidote Bottle (+${Math.round(this.vitals.ep - before)} EP)`);
    return true;
  }

  /** Consume one of each item for a full HP + EP Super Medi restoration. */
  useSuperMedi(): boolean {
    if (
      this.syringeInjectionCount <= 0 ||
      this.antidoteBottleCount <= 0 ||
      this.vitals.health <= 0 ||
      (this.vitals.health >= 100 && this.vitals.ep >= 100)
    ) return false;
    const hpBefore = this.vitals.health;
    const epBefore = this.vitals.ep;
    this.vitals.health = 100;
    this.vitals.ep = 100;
    this.syringeInjectionCount -= 1;
    this.antidoteBottleCount -= 1;
    this.setFeedback(`SUPER MEDI (+${Math.round(this.vitals.health - hpBefore)} HP / +${Math.round(this.vitals.ep - epBefore)} EP)`);
    return true;
  }

  /** Backward-compatible method: legacy EP injection now means antidote bottle. */
  useEPInjection(): boolean {
    return this.useAntidoteBottle();
  }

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

  getActiveWeapon(): { state: WeaponInstanceState; name: string } | null {
    const state = this.loadout[this.activeSlot];
    if (!state) return null;
    const def = findWeapon(state.defId);
    return { state, name: def?.name ?? state.defId };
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
