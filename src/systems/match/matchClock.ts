// Match-tied ~72% day / ~28% night solar cycle (10-20 min selectable, default 15).
// For a 20-minute match: ~14.4 min daylight, ~5.6 min night (night never exceeds day).
// Starts at golden morning sunrise so the island opens bright and clear instead of dark night.
export const MATCH_DURATION = {
  minMinutes: 10,
  maxMinutes: 20,
  defaultMinutes: 15,
} as const;

export const DAY_FRACTION = 0.72; // 72% day (14.4 min on 20m match), 28% night (5.6 min on 20m match).
export const NIGHT_FRACTION = 1 - DAY_FRACTION;

export type DayPhase = 'night' | 'sunrise' | 'day' | 'sunset';
export type WeatherState = 'clear' | 'cloudy' | 'rain';

export type LightingSnapshot = {
  progress: number; // 0..1 across match duration
  dayRatio: number; // 0 = full night, 1 = full bright day
  phase: DayPhase;
  weather: WeatherState;
  cloudCoverage: number; // 0.35..0.92
  cloudColor: number;
  cloudShadowColor: number;
  cloudOpacity: number;
  rainIntensity: number; // 0..1
  windStrength: number; // 0.2..1
  sunDirection: { x: number; y: number; z: number };
  sunVisible: boolean;
  sunIntensity: number;
  ambientIntensity: number;
  hemiGroundColor: number;
  skyZenith: number;
  skyHorizon: number;
  sunColor: number;
  fogColor: number;
  lavaGlow: number;
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerpHex(a: number, b: number, t: number): number {
  const k = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return (r << 16) | (g << 8) | bl;
}

export class MatchClock {
  readonly durationSeconds: number;
  elapsedSeconds = 0;

  constructor(durationMinutes: number = MATCH_DURATION.defaultMinutes) {
    const clamped = Math.min(MATCH_DURATION.maxMinutes, Math.max(MATCH_DURATION.minMinutes, durationMinutes));
    this.durationSeconds = Math.round(clamped * 60);
  }

  advance(dtSeconds: number): void {
    if (!(dtSeconds > 0)) return;
    this.elapsedSeconds = Math.min(this.durationSeconds, this.elapsedSeconds + dtSeconds);
  }

  reset(): void {
    this.elapsedSeconds = 0;
  }

  remainingSeconds(): number {
    return Math.max(0, this.durationSeconds - this.elapsedSeconds);
  }

  progress(): number {
    return clamp01(this.elapsedSeconds / this.durationSeconds);
  }

  isTimeUp(): boolean {
    return this.elapsedSeconds >= this.durationSeconds;
  }

  /**
   * Exact 72% day / 28% night timeline driven directly by match elapsed progress:
   * - 0.00 .. 0.09 : Warm sunrise (sun climbs smoothly from horizon)
   * - 0.09 .. 0.62 : Bright tropical daylight (clear / brief passing cloudy / rain window)
   * - 0.62 .. 0.72 : Warm sunset descending smoothly to dusk
   * - 0.72 .. 1.00 : Cool blue night (28% of match — 5.6 min on 20-min match)
   */
  getLighting(): LightingSnapshot {
    const p = this.progress();
    let sunY: number;
    let sunX: number;
    const sunZ = 0.24;

    if (p <= DAY_FRACTION) {
      // Daytime arc: angle 0.06*PI at opening sunrise (already glowing above horizon) -> PI at sunset.
      const dayT = p / DAY_FRACTION;
      const angle = (0.05 + dayT * 0.95) * Math.PI;
      sunY = Math.sin(angle);
      sunX = -Math.cos(angle);
    } else {
      // Night arc below horizon: 0..PI mapped to negative sin.
      const nightT = (p - DAY_FRACTION) / NIGHT_FRACTION;
      const angle = nightT * Math.PI;
      sunY = -Math.sin(angle);
      sunX = Math.cos(angle);
    }
    const norm = Math.hypot(sunX, sunY, sunZ) || 1;

    // Smooth daylight factor (never snapping abruptly).
    const dayRatio = clamp01((sunY + 0.08) / 0.34);
    const sunriseBand = p < 0.11 ? 1 - Math.abs(p - 0.03) / 0.11 : 0;
    const sunsetBand = p > 0.59 && p < 0.75 ? 1 - Math.abs(p - 0.675) / 0.085 : 0;
    const twilight = clamp01(Math.max(sunriseBand, sunsetBand));

    let phase: DayPhase;
    if (p < 0.09) phase = 'sunrise';
    else if (p < 0.62) phase = 'day';
    else if (p < DAY_FRACTION) phase = 'sunset';
    else phase = 'night';

    // Distinct deterministic weather states tied to the match clock.
    let weather: WeatherState = 'clear';
    let cloudCoverage = 0.48;
    let rainIntensity = 0;
    let windStrength = 0.38;

    if (p >= 0.31 && p < 0.41) {
      weather = 'cloudy';
      cloudCoverage = 0.78;
      windStrength = 0.62;
    } else if (p >= 0.41 && p < 0.48) {
      weather = 'rain';
      cloudCoverage = 0.92;
      rainIntensity = Math.sin(((p - 0.41) / 0.07) * Math.PI);
      windStrength = 0.85;
    } else if (p >= 0.48 && p < 0.54) {
      // Post-rain monsoon atmosphere: clouds linger while saturated ground slowly drains and dries.
      weather = 'cloudy';
      cloudCoverage = 0.74 - ((p - 0.48) / 0.06) * 0.16;
      windStrength = 0.58;
    } else if (phase === 'night') {
      cloudCoverage = 0.42;
      windStrength = 0.32;
    }

    const overcast = weather === 'rain' ? 0.55 * rainIntensity + 0.2 : weather === 'cloudy' ? 0.32 : 0;

    // Sky gradient palettes.
    const nightZenith = 0x0d1b38;
    const nightHorizon = 0x20355a;
    const dayZenith = 0x2f88d6;
    const dayHorizon = 0xc5e7f7;
    const sunriseZenith = 0x7b6ea8;
    const sunriseHorizon = 0xf4a27b;
    const sunsetZenith = 0x5c4f7a;
    const sunsetHorizon = 0xf08646;

    let skyZenith = lerpHex(nightZenith, dayZenith, dayRatio);
    let skyHorizon = lerpHex(nightHorizon, dayHorizon, dayRatio);
    if (sunriseBand > 0.01) {
      skyZenith = lerpHex(skyZenith, sunriseZenith, sunriseBand * 0.52);
      skyHorizon = lerpHex(skyHorizon, sunriseHorizon, sunriseBand * 0.86);
    }
    if (sunsetBand > 0.01) {
      skyZenith = lerpHex(skyZenith, sunsetZenith, sunsetBand * 0.62);
      skyHorizon = lerpHex(skyHorizon, sunsetHorizon, sunsetBand * 0.92);
    }
    if (overcast > 0.01) {
      skyZenith = lerpHex(skyZenith, 0x6c8094, overcast * 0.65);
      skyHorizon = lerpHex(skyHorizon, 0x9fb0bf, overcast * 0.72);
    }

    // Cloud colors react naturally to sun angle & weather.
    let cloudColor = lerpHex(0x2d3f5e, 0xfafcff, dayRatio);
    let cloudShadowColor = lerpHex(0x162136, 0x9ab0c4, dayRatio);
    if (twilight > 0.01) {
      cloudColor = lerpHex(cloudColor, 0xffc093, twilight * 0.85);
      cloudShadowColor = lerpHex(cloudShadowColor, 0xb06b6a, twilight * 0.6);
    }
    if (overcast > 0.01) {
      cloudColor = lerpHex(cloudColor, 0x9aa8b6, overcast * 0.75);
      cloudShadowColor = lerpHex(cloudShadowColor, 0x596673, overcast * 0.7);
    }
    const cloudOpacity = phase === 'night' ? 0.34 : 0.72 + overcast * 0.2;

    let sunColor = lerpHex(0xff8e4a, 0xfff5dc, clamp01(sunY * 2.1));
    if (overcast > 0.01) sunColor = lerpHex(sunColor, 0xd8e1ea, overcast * 0.45);

    const sunIntensity = (0.28 + dayRatio * 1.55) * (1 - overcast * 0.38);
    const ambientIntensity = (0.48 + dayRatio * 1.05) * (1 - overcast * 0.16);
    const hemiGroundColor = lerpHex(0x213245, 0x7b7256, dayRatio);
    const lavaGlow = 1 - dayRatio;

    return {
      progress: p,
      dayRatio,
      phase,
      weather,
      cloudCoverage,
      cloudColor,
      cloudShadowColor,
      cloudOpacity,
      rainIntensity,
      windStrength,
      sunDirection: { x: sunX / norm, y: sunY / norm, z: sunZ / norm },
      sunVisible: sunY > -0.06,
      sunIntensity,
      ambientIntensity,
      hemiGroundColor,
      skyZenith,
      skyHorizon,
      sunColor,
      fogColor: skyHorizon,
      lavaGlow,
    };
  }
}

export function formatMatchTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
