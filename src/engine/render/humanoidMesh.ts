// COX'S LAND articulated procedural humanoid rig.
// Preserves the public API consumed by renderer.ts and islandScene.ts.
// This is a game-ready procedural proxy; replace with a weighted GLB for close-up realism.
import * as THREE from 'three';
import { sampleHitReactionEnvelope, type HitReactionProfile } from '../../systems/combat/hitReactionProfiles.ts';
import type { CombatDeathStyle, CombatVector3 } from '../../core/combatContracts.ts';

export type HumanoidRig = {
  group: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  visorMat: THREE.MeshStandardMaterial;
  muzzleFlash: THREE.Mesh;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headPivot: THREE.Group;
  setHitReaction: (profile: HitReactionProfile | null, elapsedSeconds: number) => void;
  setDeathPose: (direction: CombatVector3, yaw: number, elapsedSeconds: number, durationSeconds: number, style: CombatDeathStyle) => void;
  setStride: (timeSec: number, speedNorm: number, aimRaised?: boolean) => void;
  setMuzzleFlash: (visible: boolean) => void;
  dispose: () => void;
};

type Disposable = { dispose: () => void };

export function createHumanoidRig(opts: {
  suitHex: number;
  vestHex: number;
  skinHex: number;
  helmetHex: number;
  visorHex: number;
  withRifle: boolean;
  withBackpack: boolean;
}): HumanoidRig {
  const resources: Disposable[] = [];
  const own = <T extends Disposable>(v: T): T => (resources.push(v), v);
  const group = new THREE.Group();
  group.name = 'COXSLAND_ArticulatedHumanoid';
  // The first-pass survivor is intentionally larger in the third-person view.
  // Collision and movement remain owned by PlayerSystem and are not scaled.
  group.scale.setScalar(1.2);

  const material = (color: number, roughness: number, metalness = 0) =>
    own(new THREE.MeshStandardMaterial({ color, roughness, metalness }));
  const suit = material(opts.suitHex, 0.82, 0.04);
  const vest = material(opts.vestHex, 0.7, 0.12);
  const skin = material(opts.skinHex, 0.76);
  const boot = material(0x24272b, 0.84, 0.08);
  const rubber = material(0x171a1d, 0.92);
  const helmet = material(opts.helmetHex, 0.58, 0.2);
  const visorMat = material(opts.visorHex, 0.2, 0.66);
  const metal = material(0x343a40, 0.38, 0.76);
  const clothDark = material(0x202a27, 0.9);
  const nail = material(0xc7a995, 0.48);
  const seam = material(0x151b1b, 0.9);
  const canvas = material(0x59634b, 0.9);
  const webbing = material(0x252e28, 0.88);
  const highlight = material(0x879078, 0.82);
  const eyeMat = material(0x171b1a, 0.38);
  const mouthMat = material(0x49342b, 0.86);

  const mesh = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    mat: THREE.Material,
    position: THREE.Vector3 | [number, number, number],
    rotation?: [number, number, number],
  ): THREE.Mesh => {
    const m = new THREE.Mesh(own(geometry), mat);
    if (position instanceof THREE.Vector3) m.position.copy(position);
    else m.position.set(position[0], position[1], position[2]);
    if (rotation) m.rotation.set(rotation[0], rotation[1], rotation[2]);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (p: THREE.Object3D, size: [number, number, number], mat: THREE.Material, at: [number, number, number], rotation?: [number, number, number]) =>
    mesh(p, new THREE.BoxGeometry(...size), mat, at, rotation);
  const sphere = (p: THREE.Object3D, radius: number, mat: THREE.Material, at: [number, number, number], sx = 1, sy = 1, sz = 1) => {
    const m = mesh(p, new THREE.SphereGeometry(radius, 12, 9), mat, at);
    m.scale.set(sx, sy, sz);
    return m;
  };
  const capsule = (p: THREE.Object3D, radius: number, length: number, mat: THREE.Material, at: [number, number, number]) =>
    mesh(p, new THREE.CapsuleGeometry(radius, length, 4, 8), mat, at);

  // Torso silhouette: rounded cloth volume under a layered tactical carrier.
  capsule(group, 0.18, 0.29, suit, [0, 1.18, 0]);
  box(group, [0.39, 0.17, 0.25], vest, [0, 0.91, 0]);
  box(group, [0.43, 0.48, 0.25], suit, [0, 1.19, 0]);
  const defaultVestShell = box(group, [0.455, 0.36, 0.285], vest, [0, 1.19, -0.012]);
  defaultVestShell.name = 'defaultVestShell';
  box(group, [0.25, 0.07, 0.28], clothDark, [0, 1.0, -0.012]);
  // Plate panels, stitching strips, radio and magazine pouches.
  for (const side of [-1, 1]) {
    // MOLLE-style front pouches with flap seams and retention tabs.
    box(group, [0.105, 0.12, 0.052], boot, [side * 0.115, 1.13, -0.165]);
    box(group, [0.105, 0.12, 0.052], boot, [side * 0.115, 1.29, -0.165]);
    box(group, [0.014, 0.31, 0.012], seam, [side * 0.19, 1.2, -0.164]);
    box(group, [0.065, 0.105, 0.055], metal, [side * 0.205, 1.04, -0.12]);
    box(group, [0.075, 0.012, 0.008], highlight, [side * 0.115, 1.34, -0.194]);
    box(group, [0.022, 0.024, 0.009], webbing, [side * 0.115, 1.255, -0.196]);
    // Shoulder webbing runs from collar to the lower plate carrier.
    box(group, [0.045, 0.34, 0.035], webbing, [side * 0.135, 1.2, -0.145], [0, 0, side * -0.12]);
    const pad = sphere(group, 0.085, vest, [side * 0.255, 1.37, 0.002], 1.08, 0.62, 1.0);
    pad.name = side < 0 ? 'leftShoulderPad' : 'rightShoulderPad';
  }
  box(group, [0.09, 0.12, 0.07], metal, [-0.245, 1.32, 0.005]);
  // Chest radio, antenna, utility belt and compact field pouch.
  box(group, [0.075, 0.13, 0.055], canvas, [-0.205, 1.43, -0.095]);
  box(group, [0.012, 0.12, 0.012], metal, [-0.205, 1.52, -0.1]);
  box(group, [0.42, 0.055, 0.29], webbing, [0, 0.955, -0.012]);
  box(group, [0.075, 0.075, 0.035], metal, [0, 0.955, -0.165]);
  box(group, [0.11, 0.13, 0.08], canvas, [0.255, 0.99, 0.015]);
  if (opts.withBackpack) {
    const defaultBackpack = new THREE.Group();
    defaultBackpack.name = 'defaultBackpack';
    group.add(defaultBackpack);
    box(defaultBackpack, [0.32, 0.38, 0.15], vest, [0, 1.22, 0.19]);
    box(defaultBackpack, [0.24, 0.08, 0.17], boot, [0, 1.05, 0.2]);
    for (const side of [-1, 1]) capsule(defaultBackpack, 0.025, 0.23, boot, [side * 0.12, 1.34, 0.24]);
  }

  // Independent head/neck pivot allows a readable hit flinch without rotating the whole body.
  const headPivot = new THREE.Group();
  headPivot.name = 'headHitReactionPivot';
  headPivot.position.set(0, 1.48, 0);
  group.add(headPivot);
  capsule(headPivot, 0.065, 0.075, skin, [0, 0, 0]);
  sphere(headPivot, 0.132, skin, [0, 0.14, 0], 0.9, 1.08, 0.88);
  // Readable human face under the helmet: eyes, brows, nose, mouth and ears.
  for (const side of [-1, 1]) {
    sphere(headPivot, 0.012, eyeMat, [side * 0.047, 0.158, -0.113], 1.0, 0.78, 0.55);
    box(headPivot, [0.032, 0.008, 0.012], mouthMat, [side * 0.047, 0.181, -0.108], [0, 0, side * -0.08]);
    sphere(headPivot, 0.034, skin, [side * 0.119, 0.13, -0.002], 0.48, 0.82, 0.65);
  }
  capsule(headPivot, 0.012, 0.035, skin, [0, 0.11, -0.126]);
  box(headPivot, [0.045, 0.009, 0.008], mouthMat, [0, 0.065, -0.116]);
  const defaultHelmetShell = sphere(headPivot, 0.151, helmet, [0, 0.185, 0.012], 1.02, 0.62, 0.98);
  defaultHelmetShell.name = 'defaultHelmetShell';
  box(headPivot, [0.235, 0.068, 0.105], visorMat, [0, 0.14, -0.112]);
  box(headPivot, [0.15, 0.025, 0.035], boot, [0, 0.055, -0.118]);
  // Chin strap and side-mounted ear protection make the helmet sit naturally.
  box(headPivot, [0.025, 0.17, 0.018], webbing, [-0.112, 0.045, -0.018], [0.22, 0, -0.12]);
  box(headPivot, [0.025, 0.17, 0.018], webbing, [0.112, 0.045, -0.018], [0.22, 0, 0.12]);
  box(headPivot, [0.17, 0.018, 0.02], webbing, [0, -0.005, -0.105]);
  for (const side of [-1, 1]) {
    const defaultHelmetEar = sphere(headPivot, 0.04, helmet, [side * 0.14, 0.13, 0.005], 0.72, 1.1, 0.8);
    defaultHelmetEar.name = 'defaultHelmetEar';
  }

  // Hands: palm, then five independent finger chains with three phalanges and nail plates.
  type FingerChain = { root: THREE.Group; middle: THREE.Group; distal: THREE.Group; thumb: boolean };
  const fingerChains: FingerChain[] = [];
  const makeHand = (wrist: THREE.Group, side: number): void => {
    const palm = new THREE.Group();
    palm.position.set(0, -0.285, -0.005);
    wrist.add(palm);
    box(palm, [0.115, 0.145, 0.052], rubber, [0, -0.045, -0.012]);
    // Palm crease accents remain subtle at gameplay camera distance.
    box(palm, [0.078, 0.006, 0.004], seam, [0, -0.035, -0.041]);
    box(palm, [0.058, 0.005, 0.004], seam, [0.006, -0.067, -0.041]);

    // Keep distant Army Camp guards light; the local player receives the full finger rig.
    if (!opts.withBackpack) {
      box(palm, [0.105, 0.105, 0.045], boot, [0, -0.045, -0.01]);
      capsule(palm, 0.014, 0.055, boot, [side * 0.055, -0.035, -0.01]);
      return;
    }

    const fingerXs = [-0.043, -0.022, 0, 0.022, 0.043];
    const lengths = [0.064, 0.078, 0.073, 0.063];
    fingerXs.forEach((fx, index) => {
      const root = new THREE.Group();
      root.position.set(fx, -0.105, -0.018);
      palm.add(root);
      const len = lengths[index];
      capsule(root, 0.012, len, rubber, [0, -len * 0.5, 0]);
      const middle = new THREE.Group();
      middle.position.y = -len;
      root.add(middle);
      capsule(middle, 0.0105, len * 0.72, rubber, [0, -len * 0.36, 0]);
      const distal = new THREE.Group();
      distal.position.y = -len * 0.72;
      middle.add(distal);
      capsule(distal, 0.009, len * 0.48, rubber, [0, -len * 0.24, 0]);
      sphere(distal, 0.0095, rubber, [0, -len * 0.46, 0]);
      box(distal, [0.012, 0.014, 0.004], nail, [0, -len * 0.39, -0.009]);
      fingerChains.push({ root, middle, distal, thumb: false });
    });

    const thumb = new THREE.Group();
    thumb.position.set(side * 0.057, -0.018, -0.012);
    thumb.rotation.z = side * -0.62;
    palm.add(thumb);
    capsule(thumb, 0.014, 0.06, rubber, [side * 0.014, -0.03, 0]);
    const thumbTip = new THREE.Group();
    thumbTip.position.set(side * 0.028, -0.058, 0);
    thumb.add(thumbTip);
    capsule(thumbTip, 0.012, 0.045, rubber, [side * 0.006, -0.022, 0]);
    box(thumbTip, [0.014, 0.016, 0.004], nail, [side * 0.006, -0.031, -0.01]);
    fingerChains.push({ root: thumb, middle: thumbTip, distal: thumbTip, thumb: true });
  };

  const makeLeg = (side: number): THREE.Group => {
    const hip = new THREE.Group();
    hip.name = side < 0 ? 'leftHip' : 'rightHip';
    hip.position.set(side * 0.12, 0.88, 0);
    group.add(hip);
    // Upper leg volume and layered knee articulation.
    capsule(hip, 0.083, 0.29, suit, [0, -0.19, 0]);
    sphere(hip, 0.079, vest, [0, -0.365, -0.004], 1.02, 0.76, 1.0);
    box(hip, [0.12, 0.11, 0.045], boot, [0, -0.37, -0.045]);
    const knee = new THREE.Group();
    knee.position.set(0, -0.39, 0);
    hip.add(knee);
    sphere(knee, 0.067, suit, [0, -0.005, 0]);
    box(knee, [0.105, 0.085, 0.05], vest, [0, -0.012, -0.046]);
    // Calf muscle + shin guard + boot cuff.
    capsule(knee, 0.061, 0.30, suit, [0, -0.19, 0.012]);
    capsule(knee, 0.043, 0.25, boot, [0, -0.205, -0.045]);
    const ankle = new THREE.Group();
    ankle.position.set(0, -0.385, 0.005);
    knee.add(ankle);
    capsule(ankle, 0.048, 0.08, boot, [0, -0.045, 0]);
    box(ankle, [0.105, 0.11, 0.205], boot, [0, -0.105, -0.045]);
    box(ankle, [0.11, 0.035, 0.13], rubber, [0, -0.163, -0.07]);
    // Boot tongue, lace bars and reinforced toe cap.
    box(ankle, [0.052, 0.065, 0.018], canvas, [0, -0.055, -0.145]);
    for (let lace = 0; lace < 3; lace++) {
      box(ankle, [0.052, 0.006, 0.008], highlight, [0, -0.065 - lace * 0.018, -0.157]);
    }
    // Five toe bones/nail plates are reserved for the close local-player rig.
    if (opts.withBackpack) {
      const toeFan = new THREE.Group();
      toeFan.position.set(0, -0.11, -0.13);
      ankle.add(toeFan);
      for (let i = 0; i < 5; i++) {
        const spread = (i - 2) * 0.019;
        const toe = new THREE.Group();
        toe.position.set(spread, -0.012, -0.035);
        toe.rotation.y = spread * 2.0;
        toeFan.add(toe);
        capsule(toe, 0.009, 0.035, boot, [0, -0.008, -0.025]);
        box(toe, [0.012, 0.008, 0.012], nail, [0, -0.004, -0.046]);
      }
    }
    return hip;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const makeArm = (side: number): THREE.Group => {
    const shoulder = new THREE.Group();
    shoulder.name = side < 0 ? 'leftShoulder' : 'rightShoulder';
    shoulder.position.set(side * 0.255, 1.38, 0);
    group.add(shoulder);
    sphere(shoulder, 0.078, vest, [0, 0, 0], 1.0, 1.0, 1.05);
    capsule(shoulder, 0.059, 0.20, suit, [0, -0.145, 0]);
    // Reinforced sleeve cuff and forearm guard.
    capsule(shoulder, 0.064, 0.045, canvas, [0, -0.245, -0.006]);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0);
    shoulder.add(elbow);
    sphere(elbow, 0.05, suit, [0, 0, 0]);
    capsule(elbow, 0.047, 0.20, suit, [0, -0.13, -0.012]);
    const wrist = new THREE.Group();
    wrist.position.set(0, -0.255, -0.012);
    elbow.add(wrist);
    capsule(wrist, 0.035, 0.07, skin, [0, -0.035, 0]);
    makeHand(wrist, side);
    // Expose elbow and wrist pivots for internal animation tooling.
    (shoulder as THREE.Group & { userData: { elbow: THREE.Group; wrist: THREE.Group } }).userData = { elbow, wrist };
    return shoulder;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Rifle remains a child of the right arm; two-hand pose is a visual approximation, not IK.
  const muzzleFlash = new THREE.Mesh(
    own(new THREE.OctahedronGeometry(0.105, 1)),
    own(new THREE.MeshBasicMaterial({ color: 0xffd166 })),
  );
  muzzleFlash.visible = false;
  if (opts.withRifle) {
    const gun = new THREE.Group();
    gun.name = 'proceduralRifle';
    gun.position.set(0.018, -0.37, -0.16);
    box(gun, [0.07, 0.085, 0.39], metal, [0, 0, -0.07]);
    mesh(gun, new THREE.CylinderGeometry(0.016, 0.016, 0.46, 8), metal, [0, 0.012, -0.42], [Math.PI / 2, 0, 0]);
    box(gun, [0.05, 0.14, 0.075], boot, [0, -0.085, -0.015]);
    box(gun, [0.055, 0.08, 0.18], boot, [0, 0.005, 0.19]);
    box(gun, [0.095, 0.035, 0.11], rubber, [0, -0.005, -0.13]);
    muzzleFlash.position.set(0, 0.01, -0.68);
    gun.add(muzzleFlash);
    rightArm.add(gun);
  }

  const rig: HumanoidRig = {
    group, bodyMat: suit, visorMat, muzzleFlash, leftLeg, rightLeg, leftArm, rightArm, headPivot,
    setHitReaction(profile: HitReactionProfile | null, elapsedSeconds: number): void {
      const envelope = profile ? sampleHitReactionEnvelope(profile, elapsedSeconds) : 0;
      const weight = envelope;
      headPivot.rotation.x = profile ? profile.headPitch * weight : 0;
      headPivot.rotation.y = profile ? profile.headYaw * weight : 0;
      leftArm.rotation.x += profile ? profile.leftArmPitch * weight : 0;
      rightArm.rotation.x += profile ? profile.rightArmPitch * weight : 0;
      leftArm.rotation.z += profile ? profile.leftArmRoll * weight : 0;
      rightArm.rotation.z += profile ? profile.rightArmRoll * weight : 0;
      leftLeg.rotation.x += profile ? profile.leftLegPitch * weight : 0;
      rightLeg.rotation.x += profile ? profile.rightLegPitch * weight : 0;
      group.rotation.x = profile ? profile.torsoPitch * weight : 0;
      group.rotation.z += profile ? profile.torsoRoll * weight : 0;
    },
    setDeathPose(direction: CombatVector3, yaw: number, elapsedSeconds: number, durationSeconds: number, style: CombatDeathStyle): void {
      const horizontal = Math.hypot(direction.x, direction.z);
      const worldX = horizontal > 1e-6 ? direction.x / horizontal : 0;
      const worldZ = horizontal > 1e-6 ? direction.z / horizontal : -1;
      const localX = worldX * Math.cos(yaw) - worldZ * Math.sin(yaw);
      const localZ = worldX * Math.sin(yaw) + worldZ * Math.cos(yaw);
      const t = THREE.MathUtils.clamp(elapsedSeconds / Math.max(0.1, durationSeconds), 0, 1);
      const eased = t * t * (3 - 2 * t);
      const maxAngle = style === 'headshotFall' ? 1.48 : style === 'heavyCollapse' ? 1.2 : 1.36;
      const angle = maxAngle * eased;
      group.rotation.x = localZ * angle;
      group.rotation.z = -localX * angle;
      group.position.y -= Math.sin(eased * Math.PI * 0.5) * 0.16;
      headPivot.rotation.x = 0.12 * eased;
    },
    setStride(timeSec: number, speedNorm: number, aimRaised = false): void {
      const speed = THREE.MathUtils.clamp(speedNorm, 0, 1);
      const moving = speed > 0.035;
      const frequency = speed > 0.68 ? 11.5 : 7.2;
      const phase = timeSec * frequency;
      const amp = speed * 0.48;
      const l = Math.sin(phase) * amp;
      const r = Math.sin(phase + Math.PI) * amp;
      const leftKnee = leftLeg.userData.knee as THREE.Group | undefined;
      const rightKnee = rightLeg.userData.knee as THREE.Group | undefined;
      const leftAnkle = leftLeg.userData.ankle as THREE.Group | undefined;
      const rightAnkle = rightLeg.userData.ankle as THREE.Group | undefined;
      leftLeg.rotation.x = l;
      rightLeg.rotation.x = r;
      if (leftKnee) leftKnee.rotation.x = Math.max(0, -l) * 0.72;
      if (rightKnee) rightKnee.rotation.x = Math.max(0, -r) * 0.72;
      if (leftAnkle) leftAnkle.rotation.x = -l * 0.35;
      if (rightAnkle) rightAnkle.rotation.x = -r * 0.35;
      leftArm.rotation.x = aimRaised ? 0.9 : -l * 0.58;
      rightArm.rotation.x = aimRaised ? 1.22 : (opts.withRifle ? 0.52 : -r * 0.58);
      leftArm.rotation.z = aimRaised ? -0.28 : 0;
      rightArm.rotation.z = aimRaised ? 0.12 : 0;
      // Finger curl gives a relaxed grip at rest and closes slightly while running.
      for (const f of fingerChains) {
        const curl = f.thumb ? 0.12 + speed * 0.1 : 0.18 + speed * 0.16;
        f.root.rotation.x = curl;
        f.middle.rotation.x = f.thumb ? 0.16 : 0.22 + speed * 0.08;
        if (!f.thumb) f.distal.rotation.x = 0.12;
      }
      group.position.y = moving ? Math.abs(Math.sin(phase * 2)) * 0.025 : 0;
      group.rotation.z = moving ? Math.sin(phase) * 0.018 : 0;
    },
    setMuzzleFlash(visible: boolean): void { muzzleFlash.visible = visible; },
    dispose(): void {
      for (const resource of resources) resource.dispose();
      group.clear();
    },
  };

  // Keep explicit pivot references on the leg roots for gait code and future animation blending.
  (leftLeg as THREE.Group & { userData: Record<string, unknown> }).userData = {
    knee: leftLeg.children.find((c) => c instanceof THREE.Group),
  };
  (rightLeg as THREE.Group & { userData: Record<string, unknown> }).userData = {
    knee: rightLeg.children.find((c) => c instanceof THREE.Group),
  };
  const findAnkle = (root: THREE.Group): THREE.Group | undefined => {
    const knee = root.userData.knee as THREE.Group | undefined;
    return knee?.children.find((c) => c instanceof THREE.Group) as THREE.Group | undefined;
  };
  leftLeg.userData.ankle = findAnkle(leftLeg);
  rightLeg.userData.ankle = findAnkle(rightLeg);
  return rig;
}
