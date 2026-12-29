import type { AudioEventKey } from './audioRegistry.ts';
import type { WeaponDef } from '../systems/gameplay/weaponCatalog.ts';

export type WeaponReloadStyle = 'magazine' | 'boltAction' | 'shellByShell' | 'breakAction' | 'boxBelt' | 'crossbow' | 'none';
export type WeaponAudioProfile = {
  readonly fireEvent: AudioEventKey | null;
  readonly reloadStyle: WeaponReloadStyle;
  readonly reloadEvents: readonly AudioEventKey[];
  readonly reloadDurationSec: number;
  readonly casingEject: boolean;
  readonly profileLabel: string;
};

const MAGAZINE_RELOAD = [
  'combat.reloadMagazineOut',
  'combat.reloadMagazineIn',
  'combat.reloadChamber',
] as const satisfies readonly AudioEventKey[];
const BOLT_RELOAD = [
  'combat.reloadShellInsert',
  'combat.reloadChamber',
] as const satisfies readonly AudioEventKey[];
const SHELL_RELOAD = [
  'combat.reloadShellInsert',
  'combat.reloadShellInsert',
  'combat.reloadShellInsert',
  'combat.reloadChamber',
] as const satisfies readonly AudioEventKey[];
const BREAK_ACTION_RELOAD = [
  'combat.reloadActionOpen',
  'combat.reloadShellInsert',
  'combat.reloadShellInsert',
  'combat.reloadActionClose',
] as const satisfies readonly AudioEventKey[];
const BOX_RELOAD = [
  'combat.reloadMagazineOut',
  'combat.reloadMagazineIn',
  'combat.reloadChamber',
] as const satisfies readonly AudioEventKey[];

export function getWeaponAudioProfile(weapon: WeaponDef): WeaponAudioProfile {
  const id = weapon.id;
  if (weapon.weaponClass === 'pistol') {
    return {
      fireEvent: id === 'wpn-p4' ? 'combat.smgFire' : 'combat.pistolFire',
      reloadStyle: 'magazine',
      reloadEvents: MAGAZINE_RELOAD,
      reloadDurationSec: weapon.reloadSec,
      casingEject: true,
      profileLabel: id === 'wpn-p1' ? 'heavy-pistol' : id === 'wpn-p3' || id === 'wpn-p7' ? 'slow-pistol' : 'service-pistol',
    };
  }
  if (weapon.weaponClass === 'rifle') {
    return {
      fireEvent: 'combat.rifleFire',
      reloadStyle: 'magazine',
      reloadEvents: MAGAZINE_RELOAD,
      reloadDurationSec: weapon.reloadSec,
      casingEject: true,
      profileLabel: id === 'wpn-r2' || id === 'wpn-r8' ? 'deep-heavy-rifle' : 'balanced-rifle',
    };
  }
  if (weapon.weaponClass === 'sniper') {
    const boltAction = id === 'wpn-s2' || id === 'wpn-s3' || id === 'wpn-s4';
    return {
      fireEvent: boltAction ? 'combat.sniperFire' : 'combat.dmrFire',
      reloadStyle: boltAction ? 'boltAction' : 'magazine',
      reloadEvents: boltAction ? BOLT_RELOAD : MAGAZINE_RELOAD,
      reloadDurationSec: weapon.reloadSec,
      casingEject: true,
      profileLabel: boltAction ? 'bolt-action-precision' : 'semi-auto-marksman',
    };
  }
  if (weapon.weaponClass === 'shotgun') {
    const detachableMagazine = id === 'wpn-sg2' || id === 'wpn-sg3';
    const doubleBarrel = id === 'wpn-sg5';
    return {
      fireEvent: 'combat.shotgunFire',
      reloadStyle: detachableMagazine ? 'magazine' : doubleBarrel ? 'breakAction' : 'shellByShell',
      reloadEvents: detachableMagazine ? MAGAZINE_RELOAD : doubleBarrel ? BREAK_ACTION_RELOAD : SHELL_RELOAD,
      reloadDurationSec: weapon.reloadSec,
      casingEject: false,
      profileLabel: id === 'wpn-sg5' ? 'double-barrel-shotgun' : 'pump-or-magazine-shotgun',
    };
  }
  if (weapon.weaponClass === 'closeRange') {
    const isSmg = ['wpn-c4', 'wpn-c5', 'wpn-c6', 'wpn-c7', 'wpn-c8', 'wpn-c9'].includes(id);
    return {
      fireEvent: isSmg ? 'combat.smgFire' : null,
      reloadStyle: isSmg ? 'magazine' : 'none',
      reloadEvents: isSmg ? MAGAZINE_RELOAD : [],
      reloadDurationSec: weapon.reloadSec,
      casingEject: isSmg,
      profileLabel: isSmg ? 'compact-smg' : 'melee-tool',
    };
  }
  if (id === 'wpn-sp1') {
    return {
      fireEvent: 'combat.crossbowRelease',
      reloadStyle: 'crossbow',
      reloadEvents: ['combat.reloadChamber'],
      reloadDurationSec: weapon.reloadSec,
      casingEject: false,
      profileLabel: 'crossbow',
    };
  }
  return {
    fireEvent: 'combat.lmgFire',
    reloadStyle: 'boxBelt',
    reloadEvents: BOX_RELOAD,
    reloadDurationSec: weapon.reloadSec,
    casingEject: true,
    profileLabel: 'support-lmg',
  };
}

export type AudioCueTimeline = {
  readonly durationSec: number;
  readonly events: readonly { event: AudioEventKey; atSec: number }[];
};

export type MedicalAudioSequence = AudioCueTimeline & { readonly durationSec: 2 | 3 };

/** Audio cue timeline is synchronized to the requested item-use animation duration. */
export const NORMAL_MEDI_AUDIO: MedicalAudioSequence = {
  durationSec: 2,
  events: [
    { event: 'medical.syringeUncap', atSec: 0.12 },
    { event: 'medical.injection', atSec: 1.24 },
    { event: 'medical.normalUse', atSec: 1.86 },
  ],
};

export const SUPER_MEDI_AUDIO: MedicalAudioSequence = {
  durationSec: 3,
  events: [
    { event: 'medical.bottleHandle', atSec: 0.0 },
    { event: 'medical.stopperOpen', atSec: 0.24 },
    { event: 'medical.syringePierceStopper', atSec: 0.62 },
    { event: 'medical.drawMedicine', atSec: 0.96 },
    { event: 'medical.syringeWithdraw', atSec: 1.42 },
    { event: 'medical.injection', atSec: 2.05 },
    { event: 'medical.superMediUse', atSec: 2.82 },
  ],
};

/** Spreads reload Foley cues across the weapon's authored reload duration. */
export function getWeaponReloadTimeline(weapon: WeaponDef): AudioCueTimeline {
  const profile = getWeaponAudioProfile(weapon);
  const events = profile.reloadEvents;
  const durationSec = profile.reloadDurationSec;
  if (events.length === 0 || durationSec <= 0) return { durationSec: 2, events: [] };
  const fractionsByStyle: Record<WeaponReloadStyle, readonly number[]> = {
    magazine: [0.14, 0.62, 0.9],
    boltAction: [0.34, 0.86],
    shellByShell: [0.18, 0.42, 0.66, 0.92],
    breakAction: [0.12, 0.42, 0.62, 0.9],
    boxBelt: [0.16, 0.66, 0.91],
    crossbow: [0.55],
    none: [],
  };
  const fractions = fractionsByStyle[profile.reloadStyle];
  return {
    durationSec,
    events: events.map((event, index) => ({
      event,
      atSec: Math.min(durationSec, durationSec * (fractions[index] ?? (index + 1) / (events.length + 1))),
    })),
  };
}
