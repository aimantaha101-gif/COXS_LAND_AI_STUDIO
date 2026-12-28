// Lightweight procedural weather audio for browser/mobile builds.
// No external sound files: rain ambience and wet-ground footstep squelches are synthesized locally.
export type WeatherAudioSystem = {
  updateRain: (intensity: number, wind: number) => void;
  playWetFootstep: (intensity: number) => void;
  dispose: () => void;
};

export function createWeatherAudioSystem(): WeatherAudioSystem {
  let context: AudioContext | null = null;
  let rainGain: GainNode | null = null;
  let rainFilter: BiquadFilterNode | null = null;
  let rainSource: AudioBufferSourceNode | null = null;
  let noiseBuffer: AudioBuffer | null = null;
  let rainTarget = 0;

  const ensureAudio = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      if (!context) {
        const Ctor = window.AudioContext;
        if (!Ctor) return null;
        context = new Ctor();
        const length = Math.max(1, Math.floor(context.sampleRate * 2.5));
        noiseBuffer = context.createBuffer(1, length, context.sampleRate);
        const channel = noiseBuffer.getChannelData(0);
        let smooth = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          smooth = smooth * 0.72 + white * 0.28;
          channel[i] = smooth * 0.72 + white * 0.28;
        }
        rainSource = context.createBufferSource();
        rainSource.buffer = noiseBuffer;
        rainSource.loop = true;
        rainFilter = context.createBiquadFilter();
        rainFilter.type = 'lowpass';
        rainFilter.frequency.value = 1850;
        rainGain = context.createGain();
        rainGain.gain.value = 0;
        rainSource.connect(rainFilter);
        rainFilter.connect(rainGain);
        rainGain.connect(context.destination);
        rainSource.start();
      }
      if (context.state === 'suspended') void context.resume().catch(() => {});
      return context;
    } catch {
      return null;
    }
  };

  return {
    updateRain(intensity, wind): void {
      rainTarget = Math.max(0, Math.min(1, intensity));
      const ctx = context;
      if (!ctx) return;
      const t = ctx.currentTime;
      if (rainGain) rainGain.gain.setTargetAtTime(rainTarget * 0.052, t, 0.45);
      if (rainFilter) rainFilter.frequency.setTargetAtTime(1450 + Math.max(0, Math.min(1, wind)) * 900, t, 0.8);
    },
    playWetFootstep(intensity): void {
      const ctx = ensureAudio();
      if (!ctx) return;
      if (rainGain) rainGain.gain.setTargetAtTime(rainTarget * 0.052, ctx.currentTime, 0.4);
      const level = Math.max(0, Math.min(1, intensity));
      try {
        const duration = 0.19;
        const length = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          const t = i / length;
          const envelope = Math.pow(1 - t, 2.2) * Math.min(1, t * 24);
          data[i] = (Math.random() * 2 - 1) * envelope;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 620 + level * 540;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.045 + level * 0.055, ctx.currentTime + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start();
        source.stop(ctx.currentTime + duration + 0.01);
      } catch {
        // Audio is an optional enhancement; visual weather continues if the device blocks audio.
      }
    },
    dispose(): void {
      try {
        rainSource?.stop();
        void context?.close();
      } catch {
        // Ignore teardown races during scene replacement.
      }
      context = null;
      rainSource = null;
      rainGain = null;
      rainFilter = null;
      noiseBuffer = null;
    },
  };
}
