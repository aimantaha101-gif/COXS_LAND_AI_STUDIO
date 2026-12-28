// Client-side network telemetry primitives. These measure a real transport probe;
// they do NOT create an online multiplayer server or claim that the game is connected.
export type NetworkState = 'offline' | 'connecting' | 'online' | 'degraded';
export type NetworkSnapshot = {
  state: NetworkState;
  rttMs: number | null;
  jitterMs: number | null;
  packetLossPct: number;
  samples: number;
  updatedAt: number;
};
export type ProbeResult = { ok: boolean; rttMs?: number };

const MAX_SAMPLES = 20;
const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

export class NetworkDiagnostics {
  private samples: number[] = [];
  private failures = 0;
  private attempts = 0;
  private snapshot: NetworkSnapshot = {
    state: 'offline', rttMs: null, jitterMs: null, packetLossPct: 0, samples: 0, updatedAt: 0,
  };

  begin(): NetworkSnapshot {
    this.snapshot = { ...this.snapshot, state: 'connecting', updatedAt: Date.now() };
    return this.read();
  }

  record(result: ProbeResult, now = Date.now()): NetworkSnapshot {
    this.attempts += 1;
    if (!result.ok || !Number.isFinite(result.rttMs) || (result.rttMs ?? -1) < 0) {
      this.failures += 1;
    } else {
      this.samples.push(clamp(result.rttMs as number, 0, 120000));
      if (this.samples.length > MAX_SAMPLES) this.samples.shift();
    }
    const loss = this.attempts ? (this.failures / this.attempts) * 100 : 0;
    const rtt = this.samples.length
      ? this.samples.reduce((sum, n) => sum + n, 0) / this.samples.length
      : null;
    const deltas = this.samples.slice(1).map((n, i) => Math.abs(n - this.samples[i]));
    const jitter = deltas.length ? deltas.reduce((sum, n) => sum + n, 0) / deltas.length : null;
    const state: NetworkState = this.samples.length === 0
      ? 'offline'
      : loss >= 15 || (rtt !== null && rtt >= 250) || (jitter !== null && jitter >= 80)
        ? 'degraded'
        : 'online';
    this.snapshot = {
      state,
      rttMs: rtt === null ? null : Math.round(rtt),
      jitterMs: jitter === null ? null : Math.round(jitter),
      packetLossPct: Math.round(loss * 10) / 10,
      samples: this.samples.length,
      updatedAt: now,
    };
    return this.read();
  }

  read(): NetworkSnapshot {
    return { ...this.snapshot };
  }

  reset(): void {
    this.samples = [];
    this.failures = 0;
    this.attempts = 0;
    this.snapshot = {
      state: 'offline', rttMs: null, jitterMs: null, packetLossPct: 0, samples: 0, updatedAt: Date.now(),
    };
  }
}

/** Measures a same-origin health endpoint. Caller must supply a real server endpoint. */
export async function probeEndpoint(url: string, timeoutMs = 4000): Promise<ProbeResult> {
  if (typeof fetch !== 'function' || typeof AbortController === 'undefined') return { ok: false };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), clamp(timeoutMs, 250, 15000));
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      cache: 'no-store',
      credentials: 'omit',
      signal: controller.signal,
    });
    const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return { ok: response.ok, rttMs: Math.max(0, end - start) };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timeout);
  }
}
