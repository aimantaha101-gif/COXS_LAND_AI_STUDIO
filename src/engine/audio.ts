// Extended single game audio manager: supports Master/Music/SFX/Ambience volumes & toggles,
// cooldown deduplication, distance attenuation, active voice cap, asset URL loading,
// lightweight original Web Audio cues for interactive feedback, and proper disposal.
import type { AudioApi, SoundBus } from '../core/contracts.ts';
import type { ErrorReporter } from '../core/events.ts';
import {
  getAudioRegistryEntry,
  type AudioEventKey,
} from '../data/audioRegistry.ts';
import {
  AUDIO_CATEGORIES,
  DEFAULT_AUDIO_SETTINGS,
  type AudioCategoryId,
  type AudioSettings,
} from '../systems/settings/gameSettings.ts';

export type SpatialAudioOptions = {
  distanceMeters?: number;
  pan?: number; // -1 (left) .. +1 (right)
  surfaceFallback?: 'water' | 'sand' | 'wetSand' | 'mud' | 'grass' | 'rock' | 'road';
  allowSynthFallback?: boolean;
  /** Schedule a one-shot relative to the current AudioContext clock. */
  delaySeconds?: number;
};

type ProceduralLoopHandle = {
  source: AudioBufferSourceNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  panner: StereoPannerNode | null;
};

type AmbientProfile = 'ocean' | 'wind' | 'rain' | 'waterfall' | 'leaves' | 'jungle';

type ActiveLoopHandle = {
  source: AudioBufferSourceNode;
  gain: GainNode;
  panner: StereoPannerNode | null;
};

const MAX_ACTIVE_VOICES = 10;

export class AudioManager implements AudioApi {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private gains = new Map<SoundBus, GainNode>();
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private volumes: Record<SoundBus, number> = {
    music: DEFAULT_AUDIO_SETTINGS.musicVolume,
    sfx: DEFAULT_AUDIO_SETTINGS.sfxVolume,
    ambience: DEFAULT_AUDIO_SETTINGS.ambienceVolume,
  };
  private enabled: Record<SoundBus, boolean> = {
    music: DEFAULT_AUDIO_SETTINGS.musicEnabled,
    sfx: DEFAULT_AUDIO_SETTINGS.sfxEnabled,
    ambience: DEFAULT_AUDIO_SETTINGS.ambienceEnabled,
  };
  private masterVolume = DEFAULT_AUDIO_SETTINGS.masterVolume;
  private lastPlayedAt = new Map<string, number>();
  private activeLoops = new Map<string, ActiveLoopHandle>();
  private proceduralLoops = new Map<string, ProceduralLoopHandle>();
  private noiseBuffer: AudioBuffer | null = null;
  private lastBirdCallAt = 0;
  private failedUrls = new Set<string>();
  private loadedIds = new Set<string>();
  private activeVoices = 0;
  private urlFor: (soundId: string) => string | undefined;
  private report: ErrorReporter;

  constructor(urlFor: (soundId: string) => string | undefined, report: ErrorReporter) {
    this.urlFor = urlFor;
    this.report = report;
  }

  /** Call from the first touch: phones block sound before that. */
  unlock(): void {
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.masterGain = this.context.createGain();
        this.masterGain.gain.value = this.masterVolume;
        this.masterGain.connect(this.context.destination);

        for (const bus of ['music', 'sfx', 'ambience'] as SoundBus[]) {
          const gain = this.context.createGain();
          gain.gain.value = this.enabled[bus] ? this.volumes[bus] : 0;
          gain.connect(this.masterGain);
          this.gains.set(bus, gain);
        }
      }
      this.resume();
    } catch (error) {
      this.report('audio unlock', error);
    }
  }

  applySettings(settings: AudioSettings): void {
    this.masterVolume = Math.min(1, Math.max(0, settings.masterVolume));
    this.volumes.music = Math.min(1, Math.max(0, settings.musicVolume));
    this.volumes.sfx = Math.min(1, Math.max(0, settings.sfxVolume));
    this.volumes.ambience = Math.min(1, Math.max(0, settings.ambienceVolume));
    this.enabled.music = settings.musicEnabled;
    this.enabled.sfx = settings.sfxEnabled;
    this.enabled.ambience = settings.ambienceEnabled;

    if (this.masterGain) this.masterGain.gain.value = this.masterVolume;
    for (const bus of ['music', 'sfx', 'ambience'] as SoundBus[]) {
      const gain = this.gains.get(bus);
      if (gain) gain.gain.value = this.enabled[bus] ? this.volumes[bus] : 0;
    }
  }

  setVolume(bus: SoundBus, volume: number): void {
    this.volumes[bus] = Math.min(1, Math.max(0, volume));
    const gain = this.gains.get(bus);
    if (gain) gain.gain.value = this.enabled[bus] ? this.volumes[bus] : 0;
  }

  private canPlay(key: string, cooldownMs: number): boolean {
    if (this.activeVoices >= MAX_ACTIVE_VOICES) return false;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this.lastPlayedAt.get(key) ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayedAt.set(key, now);
    return true;
  }

  play(soundId: string, bus: SoundBus, loop = false, distanceMeters = 0, maxDistance = 0, pan = 0, startAtTime = 0): void {
    if (!this.enabled[bus] || this.masterVolume <= 0.001 || this.volumes[bus] <= 0.001) return;
    if (maxDistance > 0 && distanceMeters >= maxDistance) return;

    const attenuation = maxDistance > 0 ? Math.max(0.05, 1 - distanceMeters / maxDistance) : 1;
    const context = this.context;
    const output = this.gains.get(bus);
    const url = this.urlFor(soundId);
    if (!context || !output || !url) return;

    if (this.failedUrls.has(url)) return;

    const reg = getAudioRegistryEntry(soundId as AudioEventKey);
    const cat = AUDIO_CATEGORIES.find((c) => c.id === soundId);
    if (!this.canPlay(soundId, reg?.cooldownMs ?? cat?.cooldownMs ?? 120)) return;

    let buffer = this.buffers.get(soundId);
    if (!buffer) {
      buffer = this.fetchAndDecode(url, context);
      this.buffers.set(soundId, buffer);
    }
    buffer.then(
      (decoded) => {
        this.loadedIds.add(soundId);
        if (this.context !== context || this.activeVoices >= MAX_ACTIVE_VOICES) return;
        const source = context.createBufferSource();
        source.buffer = decoded;
        source.loop = loop;
        const localGain = context.createGain();
        localGain.gain.value = attenuation;
        const panner = typeof context.createStereoPanner === 'function' ? context.createStereoPanner() : null;
        if (panner) {
          panner.pan.value = Math.max(-1, Math.min(1, pan));
          source.connect(localGain);
          localGain.connect(panner);
          panner.connect(output);
        } else {
          source.connect(localGain);
          localGain.connect(output);
        }
        this.activeVoices += 1;
        source.onended = () => {
          this.activeVoices = Math.max(0, this.activeVoices - 1);
          localGain.disconnect();
          panner?.disconnect();
        };
        source.start(Math.max(context.currentTime, startAtTime));
      },
      (error: unknown) => {
        this.buffers.delete(soundId);
        this.failedUrls.add(url);
        this.report(`sound ${soundId}`, error);
      },
    );
  }

  private fetchAndDecode(url: string, context: AudioContext): Promise<AudioBuffer> {
    return fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
        const ct = r.headers.get('content-type') ?? '';
        // Guard against SPA fallback returning index.html with HTTP 200 for a missing local WAV.
        if (ct.includes('text/html')) throw new Error(`Unexpected HTML response for audio ${url}`);
        return r.arrayBuffer();
      })
      .then((bytes) => context.decodeAudioData(bytes));
  }

  /** Safely preloads essential local audio URLs without blocking startup or repeating failed fetches. */
  async preload(keys: readonly AudioEventKey[]): Promise<void> {
    const context = this.context;
    if (!context) return;
    const unique = Array.from(new Set(keys));
    await Promise.all(
      unique.map(async (key) => {
        const url = this.urlFor(key);
        if (!url || this.failedUrls.has(url) || this.buffers.has(key)) return;
        const promise = this.fetchAndDecode(url, context);
        this.buffers.set(key, promise);
        try {
          await promise;
          this.loadedIds.add(key);
        } catch (error) {
          this.buffers.delete(key);
          this.failedUrls.add(url);
          this.report(`preload ${key}`, error);
        }
      }),
    );
  }

  /** Distinguishes real decoded recordings from synthesized fallback cues. */
  isRealAssetLoaded(key: string): boolean {
    return this.loadedIds.has(key);
  }

  /**
   * Plays an audio category: routes to licensed external asset in ASSET_MANIFEST if present,
   * otherwise uses a clean original Web Audio feedback cue for interactive SFX categories.
   */
  playCategory(categoryId: AudioCategoryId, surfaceOrPitch?: 'water' | 'sand' | 'wetSand' | 'mud' | 'grass' | 'rock' | 'road', distanceMeters = 0): void {
    const cat = AUDIO_CATEGORIES.find((c) => c.id === categoryId);
    if (!cat) return;
    if (!this.enabled[cat.bus] || this.masterVolume <= 0.001 || this.volumes[cat.bus] <= 0.001) return;
    if (cat.maxDistance > 0 && distanceMeters >= cat.maxDistance) return;

    if (this.urlFor(categoryId)) {
      this.play(categoryId, cat.bus, cat.loop, distanceMeters, cat.maxDistance);
      return;
    }

    const ctx = this.context;
    const output = this.gains.get(cat.bus);
    if (!ctx || !output || ctx.state !== 'running') return;
    if (!this.canPlay(categoryId, cat.cooldownMs)) return;

    const att = cat.maxDistance > 0 ? Math.max(0.08, 1 - distanceMeters / cat.maxDistance) : 1;
    const now = ctx.currentTime;

    if (categoryId === 'sfxFootstep') {
      const freq =
        surfaceOrPitch === 'water' ? 210 :
        surfaceOrPitch === 'mud' ? 118 :
        surfaceOrPitch === 'wetSand' ? 158 :
        surfaceOrPitch === 'sand' ? 145 :
        surfaceOrPitch === 'rock' || surfaceOrPitch === 'road' ? 260 : 175;
      if (surfaceOrPitch === 'mud' || surfaceOrPitch === 'wetSand') {
        this.triggerWetFootstep(ctx, output, now, surfaceOrPitch === 'mud' ? 1 : 0.58, 0.14 * att);
      } else {
        this.triggerTone(ctx, output, now, 'triangle', freq, freq * 0.55, 0.065, 0.14 * att);
      }
    } else if (categoryId === 'sfxWeapon') {
      this.triggerGunshot(ctx, output, now, 0.75 * att);
    } else if (categoryId === 'sfxInteractLoot') {
      this.triggerTone(ctx, output, now, 'sine', 520, 740, 0.11, 0.16 * att);
    } else if (categoryId === 'sfxCampfireCook') {
      this.triggerTone(ctx, output, now, 'triangle', 320, 190, 0.08, 0.06 * att);
    } else if (categoryId === 'musicVictory') {
      this.triggerTone(ctx, output, now, 'sine', 440, 660, 0.35, 0.18);
    } else if (categoryId === 'musicDefeat') {
      this.triggerTone(ctx, output, now, 'sine', 280, 165, 0.42, 0.18);
    }
  }

  /** Short filtered mud/saturated-sand squelch with a soft low-frequency shoe impact. */
  private triggerWetFootstep(ctx: AudioContext, output: AudioNode, startTime: number, wetness: number, strength: number): void {
    const duration = wetness > 0.8 ? 0.22 : 0.16;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let low = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const white = Math.random() * 2 - 1;
      low = low * 0.76 + white * 0.24;
      const envelope = Math.pow(1 - t, wetness > 0.8 ? 1.55 : 2.1) * Math.min(1, t * 22);
      data[i] = (low * 0.72 + white * 0.28) * envelope;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = wetness > 0.8 ? 520 : 780;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, strength * (0.72 + wetness * 0.38)), startTime + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(output);
    source.start(startTime);
    source.stop(startTime + duration + 0.01);
    source.onended = () => { filter.disconnect(); gain.disconnect(); };

    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(wetness > 0.8 ? 92 : 132, startTime);
    thump.frequency.exponentialRampToValueAtTime(42, startTime + 0.09);
    thumpGain.gain.setValueAtTime(0.0001, startTime);
    thumpGain.gain.exponentialRampToValueAtTime(strength * 0.42, startTime + 0.012);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
    thump.connect(thumpGain);
    thumpGain.connect(output);
    thump.start(startTime);
    thump.stop(startTime + 0.12);
    thump.onended = () => thumpGain.disconnect();
  }

  /** Broadband crack + low-frequency body for a temporary synthesized gunshot placeholder. */
  private triggerGunshot(ctx: AudioContext, output: AudioNode, startTime: number, strength: number): void {
    if (!this.noiseBuffer) {
      const length = Math.floor(ctx.sampleRate * 3);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        brown = (brown + 0.04 * white) / 1.04;
        data[i] = Math.max(-1, Math.min(1, brown * 5));
      }
      this.noiseBuffer = buffer;
    }
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 520;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(Math.max(0.0001, strength * 0.42), startTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.19);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(output);
    source.start(startTime, Math.random() * 2.4, 0.19);
    source.onended = () => { filter.disconnect(); envelope.disconnect(); };

    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(105, startTime);
    thump.frequency.exponentialRampToValueAtTime(38, startTime + 0.11);
    thumpGain.gain.setValueAtTime(Math.max(0.0001, strength * 0.22), startTime);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.13);
    thump.connect(thumpGain);
    thumpGain.connect(output);
    thump.start(startTime);
    thump.stop(startTime + 0.14);
    thump.onended = () => thumpGain.disconnect();
  }

  private triggerEmptyClick(): void {
    const ctx = this.context;
    const output = this.gains.get('sfx');
    if (!ctx || !output || ctx.state !== 'running') return;
    this.triggerTone(ctx, output, ctx.currentTime, 'square', 720, 190, 0.055, 0.12);
  }

  /** Short original mechanical clicks; authentic reload recordings should replace this placeholder. */
  private triggerMechanicalReload(): void {
    const ctx = this.context;
    const output = this.gains.get('sfx');
    if (!ctx || !output || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    this.triggerTone(ctx, output, now, 'square', 430, 260, 0.045, 0.055);
    this.triggerTone(ctx, output, now + 0.16, 'triangle', 680, 310, 0.07, 0.075);
    this.triggerTone(ctx, output, now + 0.43, 'square', 510, 180, 0.055, 0.06);
  }

  private triggerTone(
    ctx: AudioContext,
    output: AudioNode,
    startTime: number,
    wave: OscillatorType,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    peakGain: number,
  ): void {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + durationSec);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
    osc.connect(env);
    env.connect(output);
    this.activeVoices += 1;
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      env.disconnect();
    };
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  }

  /**
   * Computes left/right stereo pan (-1..+1) from world-space source & listener positions + yaw.
   */
  static computePan(
    sourceX: number,
    sourceZ: number,
    listenerX: number,
    listenerZ: number,
    listenerYaw: number,
  ): number {
    const dx = sourceX - listenerX;
    const dz = sourceZ - listenerZ;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.01) return 0;
    const rightX = Math.cos(listenerYaw);
    const rightZ = -Math.sin(listenerYaw);
    return Math.max(-1, Math.min(1, (dx * rightX + dz * rightZ) / dist));
  }

  /**
   * Centralized playback for all 86 AUDIO_REGISTRY events.
   * Plays licensed asset from ASSET_MANIFEST if loaded; never fakes missing audio tracks.
   */
  playEvent(key: AudioEventKey, options?: SpatialAudioOptions): void {
    const entry = getAudioRegistryEntry(key);
    if (!entry) return;
    if (!this.enabled[entry.bus] || this.masterVolume <= 0.001 || this.volumes[entry.bus] <= 0.001) return;

    const dist = options?.distanceMeters ?? 0;
    if (entry.maxDistance > 0 && dist >= entry.maxDistance) return;

    const url = this.urlFor(key);
    if (url) {
      const delay = Math.max(0, Math.min(8, options?.delaySeconds ?? 0));
      this.play(key, entry.bus, entry.loop, dist, entry.maxDistance, options?.pan ?? 0, (this.context?.currentTime ?? 0) + delay);
      return;
    }

    // Only play subtle synthesized UI/interaction cues when explicitly requested by gameplay.
    if (!options?.allowSynthFallback) return;
    if (key.startsWith('footstep.')) this.playCategory('sfxFootstep', options.surfaceFallback, dist);
    else if (key === 'combat.rifleFire' || key === 'combat.rifleBurst' || key === 'combat.pistolFire' || key === 'combat.shotgunFire') {
      this.playCategory('sfxWeapon', undefined, dist);
    } else if (key === 'combat.reload') {
      this.triggerMechanicalReload();
    } else if (key === 'combat.emptyClick') {
      this.triggerEmptyClick();
    } else if (key === 'interact.loot') {
      this.playCategory('sfxInteractLoot', undefined, dist);
    } else if (key === 'music.victory') this.playCategory('musicVictory');
    else if (key === 'music.defeat') this.playCategory('musicDefeat');
  }


  /** Schedules a sequence of Foley events against the AudioContext clock. */
  playEventSequence(
    cues: readonly { event: AudioEventKey; atSec: number }[],
    options?: Omit<SpatialAudioOptions, 'delaySeconds'>,
  ): void {
    for (const cue of cues) {
      if (!Number.isFinite(cue.atSec) || cue.atSec < 0) continue;
      this.playEvent(cue.event, { ...options, delaySeconds: cue.atSec });
    }
  }

  /**
   * Original procedural ambience for environments that do not yet have recorded WAV assets.
   * These are intentionally subtle texture layers, not replacements for authentic recordings.
   */
  updateProceduralAmbience(key: string, profile: AmbientProfile, targetGain: number, pan = 0): void {
    const ctx = this.context;
    const output = this.gains.get('ambience');
    const enabled = this.enabled.ambience && this.masterVolume > 0.001 && this.volumes.ambience > 0.001;
    const gainValue = enabled ? Math.max(0, Math.min(0.55, targetGain)) : 0;
    const existing = this.proceduralLoops.get(key);
    if (gainValue <= 0.002 || !ctx || !output || ctx.state !== 'running') {
      if (existing) {
        try { existing.source.stop(); } catch { /* already stopped */ }
        existing.source.disconnect();
        existing.filter.disconnect();
        existing.gain.disconnect();
        existing.panner?.disconnect();
        this.proceduralLoops.delete(key);
      }
      return;
    }
    if (existing) {
      existing.gain.gain.setTargetAtTime(gainValue, ctx.currentTime, 0.35);
      if (existing.panner) existing.panner.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime, 0.25);
      return;
    }

    if (!this.noiseBuffer) {
      const length = Math.floor(ctx.sampleRate * 3);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        brown = (brown + 0.025 * white) / 1.025;
        data[i] = Math.max(-1, Math.min(1, brown * 5.5));
      }
      this.noiseBuffer = buffer;
    }

    const settings: Record<AmbientProfile, { type: BiquadFilterType; frequency: number; q: number; volume: number }> = {
      ocean: { type: 'lowpass', frequency: 720, q: 0.55, volume: 0.34 },
      wind: { type: 'bandpass', frequency: 430, q: 0.32, volume: 0.2 },
      rain: { type: 'highpass', frequency: 1250, q: 0.45, volume: 0.16 },
      waterfall: { type: 'bandpass', frequency: 880, q: 0.38, volume: 0.3 },
      leaves: { type: 'highpass', frequency: 2100, q: 0.55, volume: 0.09 },
      jungle: { type: 'bandpass', frequency: 1650, q: 0.7, volume: 0.07 },
    };
    const profileSettings = settings[profile];
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = profileSettings.type;
    filter.frequency.value = profileSettings.frequency;
    filter.Q.value = profileSettings.q;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(gainValue * profileSettings.volume, ctx.currentTime + 0.8);
    const panner = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    source.connect(filter);
    filter.connect(gain);
    if (panner) {
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      gain.connect(panner);
      panner.connect(output);
    } else {
      gain.connect(output);
    }
    source.start();
    this.proceduralLoops.set(key, { source, filter, gain, panner });
  }

  /** Light, intermittent bird chirps; gain is supplied from nearby habitat distance. */
  updateBirdCalls(targetGain: number, pan = 0): void {
    const ctx = this.context;
    const output = this.gains.get('ambience');
    if (!ctx || !output || ctx.state !== 'running' || !this.enabled.ambience || targetGain <= 0.015) return;
    const now = ctx.currentTime;
    if (now - this.lastBirdCallAt < 3.8 + Math.random() * 4.5) return;
    this.lastBirdCallAt = now;
    const base = 2200 + Math.random() * 900;
    const amp = Math.min(0.055, targetGain * 0.07);
    const panner = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    const voice = ctx.createGain();
    voice.gain.setValueAtTime(0.0001, now);
    voice.gain.linearRampToValueAtTime(amp, now + 0.025);
    voice.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.075);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.19);
    osc.connect(voice);
    if (panner) {
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      voice.connect(panner);
      panner.connect(output);
    } else voice.connect(output);
    osc.start(now);
    osc.stop(now + 0.24);
    osc.onended = () => { voice.disconnect(); panner?.disconnect(); };
  }

  /** Starts, attenuates, pans, or cleanly stops a continuous looping ambient/engine asset. */
  updateLoop(key: AudioEventKey, targetGain: number, pan = 0): void {
    const entry = getAudioRegistryEntry(key);
    if (!entry) return;
    const enabled = this.enabled[entry.bus] && this.masterVolume > 0.001 && this.volumes[entry.bus] > 0.001;
    const clampedGain = enabled ? Math.max(0, Math.min(1, targetGain)) : 0;

    const existing = this.activeLoops.get(key);
    if (clampedGain <= 0.01) {
      if (existing) this.stopLoop(key);
      return;
    }
    if (existing) {
      existing.gain.gain.value = clampedGain;
      if (existing.panner) existing.panner.pan.value = Math.max(-1, Math.min(1, pan));
      return;
    }

    const url = this.urlFor(key);
    const ctx = this.context;
    const output = this.gains.get(entry.bus);
    if (!url || this.failedUrls.has(url) || !ctx || !output || ctx.state !== 'running') return;

    let buffer = this.buffers.get(key);
    if (!buffer) {
      buffer = this.fetchAndDecode(url, ctx);
      this.buffers.set(key, buffer);
    }
    buffer.then(
      (decoded) => {
        this.loadedIds.add(key);
        if (this.context !== ctx || this.activeLoops.has(key)) return;
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.loop = true;
        const gain = this.context.createGain();
        gain.gain.value = clampedGain;
        const panner = typeof this.context.createStereoPanner === 'function'
          ? this.context.createStereoPanner()
          : null;
        if (panner) {
          panner.pan.value = Math.max(-1, Math.min(1, pan));
          source.connect(gain);
          gain.connect(panner);
          panner.connect(output);
        } else {
          source.connect(gain);
          gain.connect(output);
        }
        source.start();
        this.activeLoops.set(key, { source, gain, panner });
      },
      (error: unknown) => {
        this.buffers.delete(key);
        this.failedUrls.add(url);
        this.report(`loop ${key}`, error);
      },
    );
  }

  stopLoop(key: string): void {
    const handle = this.activeLoops.get(key);
    if (!handle) return;
    try {
      handle.source.stop();
    } catch {
      // Already stopped.
    }
    handle.source.disconnect();
    handle.gain.disconnect();
    handle.panner?.disconnect();
    this.activeLoops.delete(key);
  }

  suspend(): void {
    this.context?.suspend().catch((e: unknown) => this.report('audio suspend', e));
  }

  resume(): void {
    this.context?.resume().catch((e: unknown) => this.report('audio resume', e));
  }

  dispose(): void {
    for (const key of Array.from(this.activeLoops.keys())) {
      this.stopLoop(key);
    }
    // Procedural ambience owns independent Web Audio nodes; release them explicitly too.
    for (const loop of this.proceduralLoops.values()) {
      try { loop.source.stop(); } catch { /* already stopped */ }
      loop.source.disconnect();
      loop.filter.disconnect();
      loop.gain.disconnect();
      loop.panner?.disconnect();
    }
    this.proceduralLoops.clear();
    this.buffers.clear();
    this.lastPlayedAt.clear();
    this.failedUrls.clear();
    this.loadedIds.clear();
    this.gains.clear();
    this.masterGain = null;
    if (this.context) {
      this.context.close().catch(() => {});
      this.context = null;
    }
    this.activeVoices = 0;
  }
}
