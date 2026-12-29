export type PerformanceTier = 'low' | 'medium' | 'high' | 'ultra';
export type PerformanceSample = { fps: number; worstMs: number; drawCalls: number; triangles: number };
export type PerformanceDecision = { tier: PerformanceTier; reason: string; changed: boolean };
const ORDER: PerformanceTier[] = ['low','medium','high','ultra'];
export function choosePerformanceTier(current: PerformanceTier, sample: PerformanceSample): PerformanceDecision {
  const index = ORDER.indexOf(current);
  if (sample.fps > 0 && (sample.fps < 22 || sample.worstMs > 55 || sample.drawCalls > 950 || sample.triangles > 850000)) {
    const tier = ORDER[Math.max(0, index - 1)];
    return { tier, reason: 'Sustained frame-time or render-load pressure', changed: tier !== current };
  }
  if (sample.fps >= 56 && sample.worstMs < 24 && sample.drawCalls < 420 && sample.triangles < 360000) {
    const tier = ORDER[Math.min(ORDER.length - 1, index + 1)];
    return { tier, reason: 'Stable frame time and render headroom', changed: tier !== current };
  }
  return { tier: current, reason: 'Keep current quality; sample is within target band', changed: false };
}
