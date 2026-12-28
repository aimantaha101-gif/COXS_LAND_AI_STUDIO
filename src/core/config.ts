export type QualityName = 'low' | 'medium' | 'high' | 'ultra';
export type QualityProfile = {
  name: QualityName;
  label: string;
  targetFps: number;
  maxPixelRatio: number;
  drawDistance: number;
  shadows: boolean;
  shadowMapSize: number;
  vegetationScale: number;
  waveDetail: number;
  maxActiveAnimals: number;
};

export const QUALITY: Record<QualityName, QualityProfile> = {
  low: {
    name: 'low',
    label: 'LOW',
    targetFps: 30,
    maxPixelRatio: 0.85,
    drawDistance: 145,
    shadows: false,
    shadowMapSize: 512,
    vegetationScale: 0.48,
    waveDetail: 0.42,
    maxActiveAnimals: 7,
  },
  medium: {
    name: 'medium',
    label: 'MEDIUM',
    targetFps: 40,
    maxPixelRatio: 1.25,
    drawDistance: 210,
    shadows: false,
    shadowMapSize: 1024,
    vegetationScale: 0.72,
    waveDetail: 0.7,
    maxActiveAnimals: 12,
  },
  high: {
    name: 'high',
    label: 'HIGH',
    targetFps: 60,
    maxPixelRatio: 1.65,
    drawDistance: 310,
    shadows: true,
    shadowMapSize: 1024,
    vegetationScale: 0.9,
    waveDetail: 0.9,
    maxActiveAnimals: 14,
  },
  ultra: {
    name: 'ultra',
    label: 'ULTRA',
    targetFps: 60,
    maxPixelRatio: 2.0,
    drawDistance: 420,
    shadows: true,
    shadowMapSize: 2048,
    vegetationScale: 1.0,
    waveDetail: 1.0,
    maxActiveAnimals: 16,
  },
};

/** Conservative default for standard/unknown devices; higher-memory devices can select HIGH/ULTRA in Settings. */
export function defaultQuality(deviceMemoryGb: number | undefined): QualityName {
  if (deviceMemoryGb !== undefined && deviceMemoryGb <= 3) return 'low';
  return deviceMemoryGb !== undefined && deviceMemoryGb >= 6 ? 'high' : 'medium';
}

export const WORLD = { seed: 'coxs-land', chunkSize: 64, islandRadius: 250 } as const;
