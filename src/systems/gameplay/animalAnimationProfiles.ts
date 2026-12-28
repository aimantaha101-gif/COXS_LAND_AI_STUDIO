/** Data-driven animation contracts for COX'S LAND wildlife.
 * These profiles describe the rig and motion required by the future Three.js animator.
 * They are not imported skeletal clips or a claim that animal rigs are already in-game.
 */
export type AnimalSpecies =
  | 'deer' | 'monkey' | 'elephant-adult' | 'elephant-medium' | 'elephant-calf'
  | 'fox' | 'hyena' | 'bear' | 'tiger' | 'tigress'
  | 'parrot' | 'shalik' | 'crow' | 'kite' | 'elai-moyna' | 'horse';

export type GaitName = 'idle' | 'walk' | 'trot' | 'run' | 'gallop' | 'hop' | 'perch' | 'glide' | 'fly' | 'climb' | 'charge';
export type GaitProfile = {
  gait: GaitName;
  cycleSeconds: number;
  strideLengthBodyUnits: number;
  footLiftBodyUnits: number;
  bodyBobBodyUnits: number;
  bodyPitchDegrees: number;
  spineFlexDegrees: number;
  headCounterMotionDegrees: number;
  tailMotionDegrees: number;
  phaseOffsets: readonly number[];
};
export type AnimalRigProfile = {
  species: AnimalSpecies;
  skeleton: readonly string[];
  gaits: readonly GaitProfile[];
  neckLookDegrees: number;
  headLookDegrees: number;
  eyeLookDegrees: number;
  blinkIntervalSeconds: readonly [number, number];
  earMotion: 'independent-alert-pivots' | 'large-ear-flap' | 'none' | 'species-specific';
  footPlacement: 'four-limb-contact' | 'two-leg-contact' | 'wing-and-foot-contact';
  furOrFeatherDetail: string;
  locomotionNotes: readonly string[];
};

const gait = (gaitName: GaitName, cycleSeconds: number, strideLengthBodyUnits: number, footLiftBodyUnits: number, bodyBobBodyUnits: number, bodyPitchDegrees: number, spineFlexDegrees: number, headCounterMotionDegrees: number, tailMotionDegrees: number, phaseOffsets: readonly number[]): GaitProfile => ({
  gait: gaitName, cycleSeconds, strideLengthBodyUnits, footLiftBodyUnits, bodyBobBodyUnits,
  bodyPitchDegrees, spineFlexDegrees, headCounterMotionDegrees, tailMotionDegrees, phaseOffsets,
});

const quadruped = ['root','pelvis','spine_rear','spine_mid','spine_front','neck_base','neck_mid','head','jaw','tail_base','tail_mid','tail_tip','front_left_upper','front_left_lower','front_left_hoof','front_right_upper','front_right_lower','front_right_hoof','rear_left_upper','rear_left_lower','rear_left_hoof','rear_right_upper','rear_right_lower','rear_right_hoof','ear_left','ear_right','eye_left','eye_right'];
const birdRig = ['root','pelvis','spine','neck_base','neck_mid','head','beak_upper','beak_lower','wing_left_shoulder','wing_left_elbow','wing_left_primary','wing_right_shoulder','wing_right_elbow','wing_right_primary','tail_fan','leg_left_upper','leg_left_lower','foot_left','leg_right_upper','leg_right_lower','foot_right','eye_left','eye_right'];
const quad = (species: AnimalSpecies, gaits: GaitProfile[], notes: string[], detail: string, earMotion: AnimalRigProfile['earMotion']='species-specific'): AnimalRigProfile => ({
  species, skeleton: quadruped, gaits, neckLookDegrees: 38, headLookDegrees: 48, eyeLookDegrees: 32,
  blinkIntervalSeconds: [2.4, 7.5], earMotion, footPlacement: 'four-limb-contact', furOrFeatherDetail: detail, locomotionNotes: notes,
});
const walk = (cycle=1.25, stride=0.72) => gait('walk',cycle,stride,0.055,0.025,2,4,8,6,[0,0.5,0.5,0]);
const trot = (cycle=0.72, stride=1.1) => gait('trot',cycle,stride,0.14,0.065,7,9,12,10,[0,0.5,0.5,0]);
const run = (cycle=0.48, stride=1.55) => gait('run',cycle,stride,0.23,0.11,13,15,18,16,[0,0.5,0.5,0]);
const fly = (cycle=0.22) => gait('fly',cycle,0,0,0.018,0,5,4,3,[0,0.5]);

export const ANIMAL_RIG_PROFILES: readonly AnimalRigProfile[] = [
  quad('deer',[walk(1.1,0.85),trot(0.62,1.35),run(0.42,1.95)],['Elastic hind-leg push-off; forelegs fold and extend cleanly during bound','Neck counterbalances torso; ears swivel independently toward sound','Alert freeze, head raise, then coordinated herd flee turn'],'Short layered coat with directional clumping, muzzle/eyelid geometry and separate ear interiors'),
  { ...quad('monkey',[walk(0.9,0.55),gait('run',0.42,1.1,0.2,0.09,10,18,15,20,[0,0.5,0.5,0])],['Long-arm reach and hand grasp; shoulder-led climbing; tail balances turns','Hand/foot IK must attach to branch contact points when climbing','Ground quadrupedal scramble distinct from upright idle'],'Fine short fur with face/ear/hand material separation'), skeleton:['root','pelvis','spine_low','spine_high','neck','head','jaw','tail_root','tail_mid','tail_tip','shoulder_L','elbow_L','wrist_L','hand_L','shoulder_R','elbow_R','wrist_R','hand_R','hip_L','knee_L','ankle_L','foot_L','hip_R','knee_R','ankle_R','foot_R','eye_L','eye_R'], neckLookDegrees:55,headLookDegrees:65,eyeLookDegrees:42,blinkIntervalSeconds:[2,6],earMotion:'species-specific',footPlacement:'four-limb-contact',furOrFeatherDetail:'Short layered fur with readable face, fingers, toes and tail silhouette',locomotionNotes:['Branch-grip hand IK and tail counterbalance','Climb, hang, leap and land states must blend without snapping'] },
  quad('elephant-adult',[walk(2.1,0.48),gait('run',1.0,0.92,0.08,0.045,5,3,8,12,[0,0.5,0.5,0])],['Heavy low-frequency body sway; feet plant with weight and minimal lift','Trunk has multiple flexible segments and independent curl/sway','Ear flaps, tail swish and head inertia; calf-protection turn'],'Sparse coarse hair plus high-resolution wrinkled skin, folds, toenails and trunk rings','large-ear-flap'),
  quad('elephant-medium',[walk(1.7,0.52),gait('run',0.84,1.0,0.09,0.05,6,4,9,12,[0,0.5,0.5,0])],['Subadult proportions and quicker cadence than adults','Trunk reach and ear flap scaled to body'],'Short sparse hair and fine skin creases','large-ear-flap'),
  quad('elephant-calf',[walk(1.25,0.48),gait('run',0.62,0.88,0.1,0.06,8,5,10,15,[0,0.5,0.5,0])],['Shorter unsteady steps that mature into stable gait','Stay close to adult herd; playful trunk and ear motion'],'Soft fine baby hair and gentle skin folds','large-ear-flap'),
  quad('fox',[walk(0.95,0.75),trot(0.56,1.2),run(0.38,1.7)],['Quiet digitigrade foot placement; flexible spine and low head sniff','Tail counterbalances fast turns; alert ear and pupil tracking'],'Fine guard hairs, undercoat breakup, whisker pads and separate tail tip'),
  quad('hyena',[walk(1.2,0.65),trot(0.72,1.0),run(0.5,1.45)],['Sloping back silhouette and powerful shoulder rhythm','Head bob restrained; jaw pant/snarl states separate from locomotion','Pack members avoid identical synchronized gait phase'],'Coarse spotted coat with individual rosette/spot breakup, mane ridge and muzzle detail'),
  quad('bear',[walk(1.5,0.55),gait('run',0.72,1.05,0.13,0.08,9,8,10,12,[0,0.5,0.5,0])],['Plantigrade broad paw contact and shoulder roll','Heavy inertia when turning; brief upright threat pose uses separate state'],'Dense layered double coat, guard-hair clumps, paw pads and claws'),
  quad('tiger',[walk(1.1,0.8),trot(0.62,1.25),run(0.4,1.8)],['Low stealth stalk with shoulder blades sliding beneath skin','Long spine compression and extension during sprint; silent paw roll'],'Short dense coat with individually readable stripe flow, whiskers and facial ruff'),
  quad('tigress',[walk(1.05,0.82),trot(0.6,1.28),run(0.39,1.82)],['Same species locomotion with independently tuned body proportions','Low stalking posture, precise head lock and tail steering'],'Short dense coat with unique stripe map and fine facial whiskers'),
  {species:'parrot',skeleton:birdRig,gaits:[gait('perch',2,0,0,0,0,0,4,2,[0,0.5]),gait('hop',0.42,0.22,0.09,0.03,3,2,5,4,[0,0.5]),fly(0.19)],neckLookDegrees:55,headLookDegrees:65,eyeLookDegrees:38,blinkIntervalSeconds:[2,8],earMotion:'none',footPlacement:'wing-and-foot-contact',furOrFeatherDetail:'Layered contour feathers, separate primaries/secondaries, tail feathers, feather barbs suggested by fine normal detail; high-contrast eye ring and hooked beak',locomotionNotes:['Wing shoulder/elbow/wrist feather fan with asymmetric downstroke/upstroke','Zygodactyl toe grip and perch balance; beak and pupil micro-motion']},
  {species:'shalik',skeleton:birdRig,gaits:[gait('perch',1.8,0,0,0,0,0,5,2,[0,0.5]),gait('hop',0.32,0.25,0.1,0.035,4,2,6,3,[0,0.5]),fly(0.2)],neckLookDegrees:48,headLookDegrees:58,eyeLookDegrees:35,blinkIntervalSeconds:[2,7],earMotion:'none',footPlacement:'wing-and-foot-contact',furOrFeatherDetail:'Small-scale iridescent dark feather layering, pale eye patch, yellow bill and feet; feather edge breakup',locomotionNotes:['Quick head-bob while walking; alternating short hops','Ground peck animation with neck compression and beak contact']},
  {species:'crow',skeleton:birdRig,gaits:[gait('perch',2,0,0,0,0,0,4,2,[0,0.5]),gait('hop',0.38,0.24,0.08,0.03,2,2,5,3,[0,0.5]),fly(0.23)],neckLookDegrees:50,headLookDegrees:60,eyeLookDegrees:36,blinkIntervalSeconds:[2.5,8],earMotion:'none',footPlacement:'wing-and-foot-contact',furOrFeatherDetail:'Black feather layers with subtle blue-violet iridescence, distinct flight feathers and tail fan',locomotionNotes:['Ground pecking, short hops, wing flick and head cock','Wingbeat should vary with takeoff, cruise and landing']},
  {species:'kite',skeleton:birdRig,gaits:[gait('glide',4,0,0,0.01,0,2,3,3,[0,0.5]),fly(0.3)],neckLookDegrees:35,headLookDegrees:45,eyeLookDegrees:25,blinkIntervalSeconds:[3,10],earMotion:'none',footPlacement:'wing-and-foot-contact',furOrFeatherDetail:'Long fingered primaries, layered secondaries, forked/angled tail control and readable underside feather pattern',locomotionNotes:['Thermal circling with bank angle and changing radius','Glide most of flight; flap bursts only to gain height or accelerate']},
  {species:'elai-moyna',skeleton:birdRig,gaits:[gait('perch',1.9,0,0,0,0,0,4,2,[0,0.5]),gait('hop',0.36,0.22,0.08,0.03,3,2,5,3,[0,0.5]),fly(0.2)],neckLookDegrees:48,headLookDegrees:58,eyeLookDegrees:34,blinkIntervalSeconds:[2,7],earMotion:'none',footPlacement:'wing-and-foot-contact',furOrFeatherDetail:'Fine layered plumage, clear beak/eye/leg silhouette and small-bird face markings; final species identity to be confirmed',locomotionNotes:['Perch, hop, short burst flight and flock turn']},
  {species:'horse',skeleton:quadruped,gaits:[walk(1.45,0.8),trot(0.78,1.25),gait('run',0.52,1.7,0.22,0.1,12,13,15,18,[0,0.5,0.5,0]),gait('gallop',0.39,2.25,0.32,0.15,17,20,22,24,[0,0.25,0.5,0.75])],neckLookDegrees:52,headLookDegrees:58,eyeLookDegrees:38,blinkIntervalSeconds:[2.2,7],earMotion:'independent-alert-pivots',footPlacement:'four-limb-contact',furOrFeatherDetail:'Layered short coat with groomed strand clumps, mane and forelock made of separate tapered locks, tail strands with anisotropic sheen, muzzle whiskers and fine skin/fur transition',locomotionNotes:['Four-beat walk, diagonal two-beat trot and suspension gallop are distinct gait cycles','Foreleg reach and hindquarter drive must be phase-correct; hoof roll from heel/edge to toe','Neck/head counterbalance, mane/tail secondary motion and ear direction follow attention','Rider mode requires saddle/seat sockets, mount/dismount transitions and rider pelvis/leg IK']},
];

export function getAnimalRigProfile(species: AnimalSpecies): AnimalRigProfile | undefined {
  return ANIMAL_RIG_PROFILES.find((profile) => profile.species === species);
}

export function validateAnimalRigCoverage(): string[] {
  const required: AnimalSpecies[] = ['deer','monkey','elephant-adult','elephant-medium','elephant-calf','fox','hyena','bear','tiger','tigress','parrot','shalik','crow','kite','elai-moyna','horse'];
  const available = new Set(ANIMAL_RIG_PROFILES.map((profile) => profile.species));
  return required.filter((species) => !available.has(species));
}
