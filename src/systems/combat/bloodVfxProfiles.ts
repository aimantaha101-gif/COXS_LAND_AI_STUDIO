import type { CombatBodyPart } from '../../core/combatContracts.ts';
export type BloodWoundSeverity = 'light' | 'moderate' | 'heavy' | 'critical';
export type BloodVfxProfile = { id:string; bodyPart:CombatBodyPart; burstParticles:number; spraySpeed:number; sprayConeRadians:number; dripRatePerSecond:number; bleedDurationSeconds:number; groundMarkBudget:number; dropletScale:number };
type BaseProfile = BloodVfxProfile;
const BASE:Record<CombatBodyPart,BaseProfile> = {
head:{id:'blood-head-v1',bodyPart:'head',burstParticles:2,spraySpeed:0.72,sprayConeRadians:0.46,dripRatePerSecond:0.12,bleedDurationSeconds:2.2,groundMarkBudget:2,dropletScale:0.72},
neck:{id:'blood-neck-v1',bodyPart:'neck',burstParticles:3,spraySpeed:0.82,sprayConeRadians:0.52,dripRatePerSecond:0.42,bleedDurationSeconds:3.4,groundMarkBudget:5,dropletScale:0.82},
chest:{id:'blood-chest-v1',bodyPart:'chest',burstParticles:4,spraySpeed:0.9,sprayConeRadians:0.58,dripRatePerSecond:0.48,bleedDurationSeconds:4.2,groundMarkBudget:6,dropletScale:0.9},
abdomen:{id:'blood-abdomen-v1',bodyPart:'abdomen',burstParticles:4,spraySpeed:0.82,sprayConeRadians:0.56,dripRatePerSecond:0.42,bleedDurationSeconds:4,groundMarkBudget:6,dropletScale:0.88},
pelvis:{id:'blood-pelvis-v1',bodyPart:'pelvis',burstParticles:3,spraySpeed:0.72,sprayConeRadians:0.58,dripRatePerSecond:0.32,bleedDurationSeconds:3.5,groundMarkBudget:5,dropletScale:0.82},
leftUpperArm:{id:'blood-upper-arm-v1',bodyPart:'leftUpperArm',burstParticles:2,spraySpeed:0.68,sprayConeRadians:0.62,dripRatePerSecond:0.22,bleedDurationSeconds:3,groundMarkBudget:4,dropletScale:0.72},
leftLowerArm:{id:'blood-lower-arm-v1',bodyPart:'leftLowerArm',burstParticles:2,spraySpeed:0.62,sprayConeRadians:0.62,dripRatePerSecond:0.2,bleedDurationSeconds:2.8,groundMarkBudget:4,dropletScale:0.68},
leftHand:{id:'blood-hand-v1',bodyPart:'leftHand',burstParticles:1,spraySpeed:0.48,sprayConeRadians:0.68,dripRatePerSecond:0.1,bleedDurationSeconds:1.8,groundMarkBudget:2,dropletScale:0.55},
rightUpperArm:{id:'blood-upper-arm-v1',bodyPart:'rightUpperArm',burstParticles:2,spraySpeed:0.68,sprayConeRadians:0.62,dripRatePerSecond:0.22,bleedDurationSeconds:3,groundMarkBudget:4,dropletScale:0.72},
rightLowerArm:{id:'blood-lower-arm-v1',bodyPart:'rightLowerArm',burstParticles:2,spraySpeed:0.62,sprayConeRadians:0.62,dripRatePerSecond:0.2,bleedDurationSeconds:2.8,groundMarkBudget:4,dropletScale:0.68},
rightHand:{id:'blood-hand-v1',bodyPart:'rightHand',burstParticles:1,spraySpeed:0.48,sprayConeRadians:0.68,dripRatePerSecond:0.1,bleedDurationSeconds:1.8,groundMarkBudget:2,dropletScale:0.55},
leftThigh:{id:'blood-thigh-v1',bodyPart:'leftThigh',burstParticles:3,spraySpeed:0.72,sprayConeRadians:0.62,dripRatePerSecond:0.3,bleedDurationSeconds:3.6,groundMarkBudget:5,dropletScale:0.8},
leftCalf:{id:'blood-calf-v1',bodyPart:'leftCalf',burstParticles:2,spraySpeed:0.62,sprayConeRadians:0.64,dripRatePerSecond:0.24,bleedDurationSeconds:3.1,groundMarkBudget:4,dropletScale:0.72},
leftFoot:{id:'blood-foot-v1',bodyPart:'leftFoot',burstParticles:1,spraySpeed:0.42,sprayConeRadians:0.72,dripRatePerSecond:0.08,bleedDurationSeconds:1.6,groundMarkBudget:2,dropletScale:0.5},
rightThigh:{id:'blood-thigh-v1',bodyPart:'rightThigh',burstParticles:3,spraySpeed:0.72,sprayConeRadians:0.62,dripRatePerSecond:0.3,bleedDurationSeconds:3.6,groundMarkBudget:5,dropletScale:0.8},
rightCalf:{id:'blood-calf-v1',bodyPart:'rightCalf',burstParticles:2,spraySpeed:0.62,sprayConeRadians:0.64,dripRatePerSecond:0.24,bleedDurationSeconds:3.1,groundMarkBudget:4,dropletScale:0.72},
rightFoot:{id:'blood-foot-v1',bodyPart:'rightFoot',burstParticles:1,spraySpeed:0.42,sprayConeRadians:0.72,dripRatePerSecond:0.08,bleedDurationSeconds:1.6,groundMarkBudget:2,dropletScale:0.5},
unknown:{id:'blood-generic-v1',bodyPart:'unknown',burstParticles:1,spraySpeed:0.4,sprayConeRadians:0.7,dripRatePerSecond:0.06,bleedDurationSeconds:1.4,groundMarkBudget:1,dropletScale:0.48},
};
export function classifyBloodWoundSeverity(d:number):BloodWoundSeverity { if(!Number.isFinite(d)||d<=10)return 'light'; if(d<=24)return 'moderate'; if(d<=45)return 'heavy'; return 'critical'; }
/** Visual-only wound presentation; never changes health, damage or survival state. */
export function getBloodVfxProfile(bodyPart:CombatBodyPart,damageApplied:number,lethal:boolean):BloodVfxProfile {
 const base=BASE[bodyPart]??BASE.unknown; const severity=classifyBloodWoundSeverity(damageApplied);
 const scale=severity==='light'?0.72:severity==='moderate'?1:severity==='heavy'?1.18:1.32; const durationScale=lethal?0.9:1;
 return Object.freeze({...base,burstParticles:Math.min(8,Math.max(1,Math.round(base.burstParticles*scale))),dripRatePerSecond:Number(Math.min(1.25,base.dripRatePerSecond*scale).toFixed(3)),bleedDurationSeconds:Number(Math.min(5,base.bleedDurationSeconds*durationScale*(severity==='critical'?1.08:1)).toFixed(2)),groundMarkBudget:Math.min(8,Math.max(1,Math.round(base.groundMarkBudget*scale))),dropletScale:Number(Math.min(1.1,base.dropletScale*(severity==='critical'?1.08:1)).toFixed(3))});
}
