// Centralized runtime audio event registry mapped to expected public/audio/ folders.
// Every entry is honestly marked 'missing' until a real WAV is placed in public/audio/ and verified.
// Some planned clips come from the original Part_1..Part_4 archives; the new combat/medical pack is generated separately.
// Pure TypeScript only: no Three.js, React, or DOM.
import type { SoundBus } from '../core/contracts.ts';

export type AudioFolder =
  | 'player'
  | 'footsteps'
  | 'water'
  | 'combat'
  | 'explosions'
  | 'vehicles'
  | 'environment'
  | 'medical';

export type SurfaceAudioType =
  | 'grass'
  | 'drySand'
  | 'wetSand'
  | 'mud'
  | 'gravel'
  | 'road'
  | 'rock'
  | 'water';

export type AudioEventKey =
  // Player & movement
  | 'player.walk'
  | 'player.run'
  | 'player.crouch'
  | 'player.prone'
  | 'player.bodyMove'
  | 'player.jump'
  | 'player.land'
  | 'player.standUp'
  // Surface footsteps
  | 'footstep.grass'
  | 'footstep.drySand'
  | 'footstep.wetSand'
  | 'footstep.mud'
  | 'footstep.gravel'
  | 'footstep.road'
  | 'footstep.rock'
  | 'footstep.water'
  // Water & environment
  | 'water.riverFlow'
  | 'water.strongCurrent'
  | 'water.smallStream'
  | 'water.overStones'
  | 'water.oceanWaves'
  | 'water.beachWaves'
  | 'water.swim'
  | 'water.underwater'
  | 'water.enter'
  | 'water.exit'
  | 'env.jungleAmbience'
  | 'env.birdsInsects'
  | 'env.dayNight'
  | 'env.rainStorm'
  | 'env.campfire'
  // Combat & explosions
  | 'combat.rifleFire'
  | 'combat.rifleBurst'
  | 'combat.smgFire'
  | 'combat.dmrFire'
  | 'combat.sniperFire'
  | 'combat.lmgFire'
  | 'combat.crossbowRelease'
  | 'combat.pistolFire'
  | 'combat.shotgunFire'
  | 'combat.reload'
  | 'combat.reloadMagazineOut'
  | 'combat.reloadMagazineIn'
  | 'combat.reloadChamber'
  | 'combat.reloadActionOpen'
  | 'combat.reloadActionClose'
  | 'combat.reloadShellInsert'
  | 'combat.shellEject'
  | 'combat.shellImpact'
  | 'combat.hitFlesh'
  | 'combat.hitArmor'
  | 'combat.hitHelmet'
  | 'combat.hitWood'
  | 'combat.hitMetal'
  | 'combat.hitConcrete'
  | 'combat.hitGlass'
  | 'combat.hitShield'
  | 'combat.shieldDeploy'
  | 'combat.shieldBreak'
  | 'combat.bombThrow'
  | 'combat.emptyClick'
  | 'combat.punch'
  | 'combat.knifeSwing'
  | 'combat.grenadeThrow'
  | 'explosion.default'
  | 'explosion.bomb'
  | 'explosion.bombFuse'
  // Medical item handling and use
  | 'medical.bottleHandle'
  | 'medical.syringeUncap'
  | 'medical.syringeWithdraw'
  | 'medical.stopperOpen'
  | 'medical.syringePierceStopper'
  | 'medical.drawMedicine'
  | 'medical.injection'
  | 'medical.normalUse'
  | 'medical.superMediUse'
  // Vehicles
  | 'vehicle.jeep'
  | 'vehicle.car'
  | 'vehicle.truck'
  | 'vehicle.motorcycle'
  | 'vehicle.bicycle'
  // Music & UI
  | 'music.menu'
  | 'music.match'
  | 'music.victory'
  | 'music.defeat'
  | 'interact.loot';

export type AudioRegistryEntry = {
  readonly key: AudioEventKey;
  readonly folder: AudioFolder;
  readonly bus: SoundBus;
  readonly loop: boolean;
  readonly positional: boolean;
  readonly maxDistance: number;
  readonly cooldownMs: number;
  readonly status: 'missing' | 'loaded';
  readonly expectedDir: string;
};

const mk = (
  key: AudioEventKey,
  folder: AudioFolder,
  bus: SoundBus,
  loop: boolean,
  positional: boolean,
  maxDistance: number,
  cooldownMs: number,
): AudioRegistryEntry => ({
  key,
  folder,
  bus,
  loop,
  positional,
  maxDistance,
  cooldownMs,
  status: 'missing',
  expectedDir: `public/audio/${folder}/`,
});

export const AUDIO_REGISTRY: readonly AudioRegistryEntry[] = [
  // Player movement (loop flags match Audio Direction List)
  mk('player.walk', 'player', 'sfx', true, false, 18, 360),
  mk('player.run', 'player', 'sfx', true, false, 24, 240),
  mk('player.crouch', 'player', 'sfx', true, false, 10, 420),
  mk('player.prone', 'player', 'sfx', true, false, 8, 520),
  mk('player.bodyMove', 'player', 'sfx', false, false, 10, 350),
  mk('player.jump', 'player', 'sfx', false, true, 22, 220),
  mk('player.land', 'player', 'sfx', false, true, 26, 200),
  mk('player.standUp', 'player', 'sfx', false, false, 12, 300),

  // Surface footsteps (Loop: Yes for cataloged surfaces)
  mk('footstep.grass', 'footsteps', 'sfx', true, true, 22, 240),
  mk('footstep.drySand', 'footsteps', 'sfx', true, true, 20, 240),
  mk('footstep.wetSand', 'footsteps', 'sfx', true, true, 22, 240),
  mk('footstep.mud', 'footsteps', 'sfx', true, true, 22, 260),
  mk('footstep.gravel', 'footsteps', 'sfx', true, true, 24, 240),
  mk('footstep.road', 'footsteps', 'sfx', false, true, 24, 240),
  mk('footstep.rock', 'footsteps', 'sfx', false, true, 24, 240),
  mk('footstep.water', 'footsteps', 'sfx', false, true, 26, 280),

  // Water & environment
  mk('water.riverFlow', 'water', 'ambience', true, true, 68, 800),
  mk('water.strongCurrent', 'water', 'ambience', true, true, 54, 800),
  mk('water.smallStream', 'water', 'ambience', true, true, 36, 800),
  mk('water.overStones', 'water', 'ambience', true, true, 42, 800),
  mk('water.oceanWaves', 'water', 'ambience', true, true, 125, 800),
  mk('water.beachWaves', 'water', 'ambience', true, true, 88, 800),
  mk('water.swim', 'water', 'sfx', false, true, 28, 420),
  mk('water.underwater', 'water', 'ambience', true, false, 0, 500),
  mk('water.enter', 'water', 'sfx', false, true, 32, 350),
  mk('water.exit', 'water', 'sfx', false, true, 28, 350),
  mk('env.jungleAmbience', 'environment', 'ambience', true, false, 0, 1000),
  mk('env.birdsInsects', 'environment', 'ambience', true, false, 0, 1000),
  mk('env.dayNight', 'environment', 'ambience', true, false, 0, 1000),
  mk('env.rainStorm', 'environment', 'ambience', true, false, 0, 800),
  mk('env.campfire', 'environment', 'ambience', true, true, 24, 600),

  // Combat & explosions
  mk('combat.rifleFire', 'combat', 'sfx', false, true, 110, 75),
  mk('combat.rifleBurst', 'combat', 'sfx', false, true, 115, 160),
  mk('combat.pistolFire', 'combat', 'sfx', false, true, 85, 95),
  mk('combat.shotgunFire', 'combat', 'sfx', false, true, 105, 320),
  mk('combat.reload', 'combat', 'sfx', false, true, 18, 400),
  mk('combat.emptyClick', 'combat', 'sfx', false, true, 14, 180),
  mk('combat.punch', 'combat', 'sfx', false, true, 16, 220),
  mk('combat.knifeSwing', 'combat', 'sfx', false, true, 18, 220),
  mk('combat.grenadeThrow', 'combat', 'sfx', false, true, 28, 450),
  mk('explosion.default', 'explosions', 'sfx', false, true, 160, 250),

  // Detailed combat Foley, weapon classes, impacts and equipment
  mk('combat.smgFire', 'combat', 'sfx', false, true, 105, 65),
  mk('combat.dmrFire', 'combat', 'sfx', false, true, 140, 180),
  mk('combat.sniperFire', 'combat', 'sfx', false, true, 175, 260),
  mk('combat.lmgFire', 'combat', 'sfx', false, true, 135, 80),
  mk('combat.crossbowRelease', 'combat', 'sfx', false, true, 75, 300),
  mk('combat.reloadMagazineOut', 'combat', 'sfx', false, true, 16, 120),
  mk('combat.reloadMagazineIn', 'combat', 'sfx', false, true, 16, 120),
  mk('combat.reloadChamber', 'combat', 'sfx', false, true, 16, 120),
  mk('combat.reloadActionOpen', 'combat', 'sfx', false, true, 16, 150),
  mk('combat.reloadActionClose', 'combat', 'sfx', false, true, 16, 150),
  mk('combat.reloadShellInsert', 'combat', 'sfx', false, true, 16, 180),
  mk('combat.shellEject', 'combat', 'sfx', false, true, 22, 55),
  mk('combat.shellImpact', 'combat', 'sfx', false, true, 12, 55),
  mk('combat.hitFlesh', 'combat', 'sfx', false, true, 32, 65),
  mk('combat.hitArmor', 'combat', 'sfx', false, true, 42, 75),
  mk('combat.hitHelmet', 'combat', 'sfx', false, true, 48, 90),
  mk('combat.hitWood', 'combat', 'sfx', false, true, 42, 70),
  mk('combat.hitMetal', 'combat', 'sfx', false, true, 52, 75),
  mk('combat.hitConcrete', 'combat', 'sfx', false, true, 48, 75),
  mk('combat.hitGlass', 'combat', 'sfx', false, true, 44, 100),
  mk('combat.hitShield', 'combat', 'sfx', false, true, 60, 80),
  mk('combat.shieldDeploy', 'combat', 'sfx', false, true, 28, 450),
  mk('combat.shieldBreak', 'combat', 'sfx', false, true, 48, 500),
  mk('combat.bombThrow', 'combat', 'sfx', false, true, 34, 320),
  mk('explosion.bomb', 'explosions', 'sfx', false, true, 180, 250),
  mk('explosion.bombFuse', 'explosions', 'sfx', false, true, 45, 800),
  mk('medical.bottleHandle', 'medical', 'sfx', false, false, 5, 120),
  mk('medical.syringeUncap', 'medical', 'sfx', false, false, 4, 140),
  mk('medical.syringeWithdraw', 'medical', 'sfx', false, false, 4, 140),
  mk('medical.stopperOpen', 'medical', 'sfx', false, false, 5, 160),
  mk('medical.syringePierceStopper', 'medical', 'sfx', false, false, 4, 120),
  mk('medical.drawMedicine', 'medical', 'sfx', false, false, 4, 120),
  mk('medical.injection', 'medical', 'sfx', false, false, 4, 180),
  mk('medical.normalUse', 'medical', 'sfx', false, false, 0, 500),
  mk('medical.superMediUse', 'medical', 'sfx', false, false, 0, 700),


  // Vehicles
  mk('vehicle.jeep', 'vehicles', 'sfx', true, true, 72, 400),
  mk('vehicle.car', 'vehicles', 'sfx', true, true, 64, 400),
  mk('vehicle.truck', 'vehicles', 'sfx', true, true, 86, 400),
  mk('vehicle.motorcycle', 'vehicles', 'sfx', true, true, 76, 400),
  mk('vehicle.bicycle', 'vehicles', 'sfx', true, true, 24, 300),

  // Music & interaction
  mk('music.menu', 'environment', 'music', true, false, 0, 500),
  mk('music.match', 'environment', 'music', true, false, 0, 500),
  mk('music.victory', 'environment', 'music', false, false, 0, 500),
  mk('music.defeat', 'environment', 'music', false, false, 0, 500),
  mk('interact.loot', 'player', 'sfx', false, true, 16, 140),
];

export function getAudioRegistryEntry(key: AudioEventKey): AudioRegistryEntry | undefined {
  return AUDIO_REGISTRY.find((e) => e.key === key);
}

export function footstepKeyForSurface(surface: SurfaceAudioType): AudioEventKey {
  switch (surface) {
    case 'drySand':
      return 'footstep.drySand';
    case 'wetSand':
      return 'footstep.wetSand';
    case 'mud':
      return 'footstep.mud';
    case 'gravel':
      return 'footstep.gravel';
    case 'road':
      return 'footstep.road';
    case 'rock':
      return 'footstep.rock';
    case 'water':
      return 'footstep.water';
    default:
      return 'footstep.grass';
  }
}
