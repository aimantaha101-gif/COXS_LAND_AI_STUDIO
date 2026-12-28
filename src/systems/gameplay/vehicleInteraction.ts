import type { AbandonedVehicleDef } from '../world/worldStructures.ts';

export type VehicleVisualState = {
  id: string;
  doorOpen: boolean;
  windshieldBroken: boolean;
  sideWindowsBroken: number;
  entered: boolean;
};

type VehicleRuntime = VehicleVisualState & {
  searched: boolean;
  loot: Array<{ id: string; count: number }>;
};

export type VehicleActionResult = {
  handled: boolean;
  message: string;
  state?: VehicleVisualState;
  loot?: Array<{ id: string; count: number }>;
};

const LOOT_TABLE = [
  [{ id: 'bandage', count: 2 }, { id: '9mm-ammo', count: 18 }],
  [{ id: 'water-bottle', count: 1 }, { id: 'rifle-ammo', count: 24 }],
  [{ id: 'energy-drink', count: 1 }, { id: 'shotgun-shell', count: 8 }],
  [{ id: 'med-injector', count: 1 }, { id: '5.56-ammo', count: 20 }],
] as const;

/**
 * Local vehicle interaction state: door latch, breakable glazing and one-time cabin loot.
 * World coordinates are shared with the vehicle renderer; no network or DOM dependency.
 */
export class VehicleInteractionSystem {
  private readonly vehicles: AbandonedVehicleDef[];
  private readonly runtime = new Map<string, VehicleRuntime>();
  private currentVehicleId: string | null = null;
  private pendingExitAnchor: { x: number; y: number; z: number } | null = null;

  constructor(vehicles: readonly AbandonedVehicleDef[]) {
    this.vehicles = [...vehicles].filter((v) => v.kind !== 'boat' && v.kind !== 'tank');
    this.vehicles.forEach((v, index) => {
      this.runtime.set(v.id, {
        id: v.id,
        doorOpen: false,
        windshieldBroken: false,
        sideWindowsBroken: 0,
        entered: false,
        searched: false,
        loot: [...LOOT_TABLE[index % LOOT_TABLE.length]],
      });
    });
  }

  private nearest(x: number, z: number, radius: number): AbandonedVehicleDef | null {
    let found: AbandonedVehicleDef | null = null;
    let best = radius;
    for (const vehicle of this.vehicles) {
      const distance = Math.hypot(vehicle.cx - x, vehicle.cz - z);
      if (distance < best) { best = distance; found = vehicle; }
    }
    return found;
  }

  interact(x: number, z: number): VehicleActionResult {
    if (this.currentVehicleId) {
      const currentDef = this.vehicles.find((vehicle) => vehicle.id === this.currentVehicleId);
      if (currentDef && Math.hypot(currentDef.cx - x, currentDef.cz - z) > 8.5) this.currentVehicleId = null;
    }
    if (this.currentVehicleId) {
      const state = this.runtime.get(this.currentVehicleId);
      if (!state) { this.currentVehicleId = null; return { handled: false, message: '' }; }
      if (state.entered && !state.searched) {
        state.searched = true;
        return { handled: true, message: 'Cabin searched. Supplies collected. Press Use to exit.', state: { ...state }, loot: state.loot.map((item) => ({ ...item })) };
      }
      if (state.entered) {
        state.entered = false;
        const vehicle = this.vehicles.find((item) => item.id === state.id);
        if (vehicle) this.pendingExitAnchor = { x: vehicle.cx + 3.1, y: vehicle.baseY, z: vehicle.cz + 0.8 };
        this.currentVehicleId = null;
        return { handled: true, message: 'You exited the vehicle.', state: { ...state } };
      }
      if (state.doorOpen && !state.entered) {
        state.entered = true;
        return { handled: true, message: 'Entered vehicle cabin. Press Use to search or exit.', state: { ...state } };
      }
    }

    const vehicle = this.nearest(x, z, 7.5);
    if (!vehicle) return { handled: false, message: '' };
    const state = this.runtime.get(vehicle.id)!;
    if (!state.doorOpen) {
      state.doorOpen = true;
      this.currentVehicleId = vehicle.id;
      return { handled: true, message: 'Vehicle door unlocked and opened. Press Use again to enter/search.', state: { ...state } };
    }
    if (!state.entered && !state.searched) {
      state.entered = true;
      this.currentVehicleId = vehicle.id;
      return { handled: true, message: 'Entered vehicle cabin. Press Use to exit.', state: { ...state } };
    }
    if (!state.searched) {
      state.searched = true;
      return { handled: true, message: 'Cabin searched. Supplies collected.', state: { ...state }, loot: state.loot.map((item) => ({ ...item })) };
    }
    state.entered = true;
    this.currentVehicleId = vehicle.id;
    return { handled: true, message: 'Entered vehicle cabin. Press Use to exit.', state: { ...state } };
  }

  damageNearestWindow(x: number, z: number, forwardX: number, forwardZ: number): VehicleActionResult {
    let target: AbandonedVehicleDef | null = null;
    let best = 18;
    for (const vehicle of this.vehicles) {
      const dx = vehicle.cx - x;
      const dz = vehicle.cz - z;
      const distance = Math.hypot(dx, dz);
      if (distance < 1 || distance > best) continue;
      const facing = (dx / distance) * forwardX + (dz / distance) * forwardZ;
      if (facing > 0.88) { best = distance; target = vehicle; }
    }
    if (!target) return { handled: false, message: '' };
    const state = this.runtime.get(target.id)!;
    if (!state.windshieldBroken) {
      state.windshieldBroken = true;
      return { handled: true, message: 'Vehicle windshield shattered.', state: { ...state } };
    }
    if (state.sideWindowsBroken < 8) {
      state.sideWindowsBroken += 1;
      return { handled: true, message: 'Vehicle side window shattered.', state: { ...state } };
    }
    return { handled: true, message: 'All exposed vehicle windows are already broken.', state: { ...state } };
  }

  isInsideVehicle(): boolean {
    return this.currentVehicleId !== null && this.runtime.get(this.currentVehicleId)?.entered === true;
  }

  consumePlayerAnchor(): { x: number; y: number; z: number } | null {
    if (this.pendingExitAnchor) {
      const anchor = this.pendingExitAnchor;
      this.pendingExitAnchor = null;
      return anchor;
    }
    if (!this.isInsideVehicle() || !this.currentVehicleId) return null;
    const vehicle = this.vehicles.find((item) => item.id === this.currentVehicleId);
    return vehicle ? { x: vehicle.cx, y: vehicle.baseY + 0.72, z: vehicle.cz - 0.15 } : null;
  }

  visualStates(): VehicleVisualState[] {
    return [...this.runtime.values()].map(({ id, doorOpen, windshieldBroken, sideWindowsBroken, entered }) => ({
      id, doorOpen, windshieldBroken, sideWindowsBroken, entered,
    }));
  }
}
