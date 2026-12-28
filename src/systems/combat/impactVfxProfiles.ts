import type { BulletImpactProfile, ExplosionVfxProfile, ImpactSurfaceFamily, ImpactVfxProfile } from '../../core/combatContracts.ts';
const BULLET_PROFILES: Record<ImpactSurfaceFamily, BulletImpactProfile> = {
 flesh:{surface:'flesh',effect:'soft-hit',particleBudget:8,lifetimeSeconds:0.32,decalAllowed:false,lightFlash:false},
 cloth:{surface:'cloth',effect:'soft-hit',particleBudget:5,lifetimeSeconds:0.24,decalAllowed:false,lightFlash:false},
 metal:{surface:'metal',effect:'spark',particleBudget:14,lifetimeSeconds:0.42,decalAllowed:true,lightFlash:true},
 wood:{surface:'wood',effect:'splinter',particleBudget:12,lifetimeSeconds:0.48,decalAllowed:true,lightFlash:false},
 stone:{surface:'stone',effect:'stone-dust',particleBudget:10,lifetimeSeconds:0.56,decalAllowed:true,lightFlash:false},
 sand:{surface:'sand',effect:'sand-puff',particleBudget:9,lifetimeSeconds:0.62,decalAllowed:true,lightFlash:false},
 soil:{surface:'soil',effect:'sand-puff',particleBudget:9,lifetimeSeconds:0.58,decalAllowed:true,lightFlash:false},
 water:{surface:'water',effect:'water-splash',particleBudget:16,lifetimeSeconds:0.7,decalAllowed:false,lightFlash:false},
 vegetation:{surface:'vegetation',effect:'leaf-burst',particleBudget:11,lifetimeSeconds:0.5,decalAllowed:false,lightFlash:false},
 glass:{surface:'glass',effect:'glass-shatter',particleBudget:18,lifetimeSeconds:0.8,decalAllowed:false,lightFlash:true},
 concrete:{surface:'concrete',effect:'concrete-chip',particleBudget:12,lifetimeSeconds:0.58,decalAllowed:true,lightFlash:false},
 unknown:{surface:'unknown',effect:'neutral',particleBudget:4,lifetimeSeconds:0.25,decalAllowed:false,lightFlash:false},
};
const IMPACT: ImpactVfxProfile = { id:'bullet-impact-standard', layers:[
 {id:'micro-debris',count:8,lifetimeSeconds:0.28,speedScale:1,sizeScale:0.35,additive:false},
 {id:'dust-or-surface-particles',count:12,lifetimeSeconds:0.55,speedScale:0.72,sizeScale:0.8,additive:false},
 {id:'brief-contact-flash',count:2,lifetimeSeconds:0.08,speedScale:0.1,sizeScale:0.18,additive:true},
],maxConcurrentParticles:160,decalLifetimeSeconds:18,lightFlashSeconds:0.045 };
const EXPLOSION: ExplosionVfxProfile = { id:'grenade-explosion-standard',layers:[
 {id:'initial-flash',count:1,lifetimeSeconds:0.12,speedScale:0,sizeScale:1.2,additive:true},
 {id:'fire-core',count:10,lifetimeSeconds:0.34,speedScale:0.9,sizeScale:1,additive:true},
 {id:'expanding-dust-ring',count:28,lifetimeSeconds:0.82,speedScale:1.1,sizeScale:1.3,additive:false},
 {id:'hot-debris',count:18,lifetimeSeconds:0.7,speedScale:1.25,sizeScale:0.42,additive:false},
 {id:'rolling-smoke',count:16,lifetimeSeconds:3.8,speedScale:0.34,sizeScale:1.8,additive:false},
],maxConcurrentParticles:220,shockwaveDurationSeconds:0.42,flashDurationSeconds:0.12,smokeDurationSeconds:3.8 };
export function getBulletImpactProfile(surface: ImpactSurfaceFamily): BulletImpactProfile { return BULLET_PROFILES[surface] ?? BULLET_PROFILES.unknown; }
export function getStandardImpactVfxProfile(): ImpactVfxProfile { return IMPACT; }
export function getStandardExplosionVfxProfile(): ExplosionVfxProfile { return EXPLOSION; }
