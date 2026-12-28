// Deterministic client-side replication primitives for a future authoritative server.
// No socket is opened here: a real authenticated transport/server adapter is still required.
import type { MoveState, Vec3 } from '../../core/contracts.ts';

export type PlayerSnapshot = {
  playerId: string;
  sequence: number;
  serverTimeMs: number;
  position: Vec3;
  yaw: number;
  moveState: MoveState;
};
export type InterpolatedPlayer = Omit<PlayerSnapshot, 'sequence' | 'serverTimeMs'> & { extrapolated: boolean };
export type InputFrame = {
  sequence: number;
  clientTimeMs: number;
  moveX: number;
  moveZ: number;
  run: boolean;
};
export interface RealtimeTransport {
  connect(): Promise<void>;
  send(payload: string): void;
  subscribe(listener: (payload: string) => void): () => void;
  close(): void;
}

const MAX_SNAPSHOTS = 32;
const MAX_PREDICTION_MS = 100;
const finite = (n: number): boolean => Number.isFinite(n);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

function validSnapshot(s: PlayerSnapshot): boolean {
  return !!s.playerId && s.playerId.length <= 96 &&
    Number.isSafeInteger(s.sequence) && s.sequence >= 0 &&
    finite(s.serverTimeMs) && finite(s.position.x) && finite(s.position.y) &&
    finite(s.position.z) && finite(s.yaw);
}
function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
function lerpAngle(a: number, b: number, t: number): number {
  let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * t;
}

export class SnapshotBuffer {
  private readonly buffers = new Map<string, PlayerSnapshot[]>();
  push(snapshot: PlayerSnapshot): boolean {
    if (!validSnapshot(snapshot)) return false;
    const list = this.buffers.get(snapshot.playerId) ?? [];
    const last = list[list.length - 1];
    if (last && snapshot.sequence <= last.sequence) return false;
    if (last && snapshot.serverTimeMs < last.serverTimeMs) return false;
    list.push({
      ...snapshot,
      position: { ...snapshot.position },
      yaw: ((snapshot.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2),
    });
    if (list.length > MAX_SNAPSHOTS) list.splice(0, list.length - MAX_SNAPSHOTS);
    this.buffers.set(snapshot.playerId, list);
    return true;
  }

  sample(playerId: string, renderTimeMs: number, interpolationDelayMs = 100): InterpolatedPlayer | null {
    const list = this.buffers.get(playerId);
    if (!list?.length || !finite(renderTimeMs)) return null;
    const target = renderTimeMs - clamp(interpolationDelayMs, 0, 500);
    if (list.length === 1 || target <= list[0].serverTimeMs) {
      const s = list[0];
      return { playerId, position: { ...s.position }, yaw: s.yaw, moveState: s.moveState, extrapolated: false };
    }
    for (let i = 1; i < list.length; i++) {
      const b = list[i];
      if (target <= b.serverTimeMs) {
        const a = list[i - 1];
        const span = Math.max(1, b.serverTimeMs - a.serverTimeMs);
        const t = clamp((target - a.serverTimeMs) / span, 0, 1);
        return {
          playerId,
          position: {
            x: lerp(a.position.x, b.position.x, t),
            y: lerp(a.position.y, b.position.y, t),
            z: lerp(a.position.z, b.position.z, t),
          },
          yaw: lerpAngle(a.yaw, b.yaw, t),
          moveState: t < 0.5 ? a.moveState : b.moveState,
          extrapolated: false,
        };
      }
    }
    const last = list[list.length - 1];
    const prev = list[list.length - 2];
    if (!prev) return { playerId, position: { ...last.position }, yaw: last.yaw, moveState: last.moveState, extrapolated: false };
    const sampleSpan = Math.max(1, last.serverTimeMs - prev.serverTimeMs);
    const extra = clamp(target - last.serverTimeMs, 0, MAX_PREDICTION_MS);
    const scale = extra / sampleSpan;
    return {
      playerId,
      position: {
        x: last.position.x + (last.position.x - prev.position.x) * scale,
        y: last.position.y + (last.position.y - prev.position.y) * scale,
        z: last.position.z + (last.position.z - prev.position.z) * scale,
      },
      yaw: last.yaw,
      moveState: last.moveState,
      extrapolated: extra > 0,
    };
  }

  remove(playerId: string): void { this.buffers.delete(playerId); }
  clear(): void { this.buffers.clear(); }
}

export class InputPredictionQueue {
  private nextSequence = 1;
  private frames: InputFrame[] = [];
  create(moveX: number, moveZ: number, run: boolean, clientTimeMs = Date.now()): InputFrame {
    const length = Math.hypot(moveX, moveZ);
    const scale = length > 1 ? 1 / length : 1;
    const frame: InputFrame = {
      sequence: this.nextSequence++,
      clientTimeMs,
      moveX: clamp(finite(moveX) ? moveX * scale : 0, -1, 1),
      moveZ: clamp(finite(moveZ) ? moveZ * scale : 0, -1, 1),
      run: Boolean(run),
    };
    this.frames.push(frame);
    if (this.frames.length > 120) this.frames.shift();
    return { ...frame };
  }
  acknowledge(sequence: number): void {
    if (!Number.isSafeInteger(sequence) || sequence < 0) return;
    this.frames = this.frames.filter((frame) => frame.sequence > sequence);
  }
  pending(): InputFrame[] { return this.frames.map((frame) => ({ ...frame })); }
  reset(): void { this.frames = []; this.nextSequence = 1; }
}
