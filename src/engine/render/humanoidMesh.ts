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
  setStance: (stance: 'stand' | 'crouch' | 'prone' | 'getUp', progress?: number) => void;
  setActionPose: (action: 'none' | 'aim' | 'reload', progress?: number) => void;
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
  const skin = material(opts.skinHex, 0.88);
  skin.color.multiplyScalar(0.96);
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
  const foldShade = material(0x3d4939, 0.94);
  const stitchThread = material(0xb2ad91, 0.88);

  // Small deterministic tileable micro-surface maps add restrained skin grain and woven cloth variation.
  // These are procedural detail maps, not a substitute for authored 2K/4K scanned PBR textures.
  const makeMicroTexture = (base: [number, number, number], amplitude: number, seed: number): THREE.DataTexture => {
    const size = 96;
    const data = new Uint8Array(size * size * 4);
    let state = seed >>> 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        const grain = ((state >>> 24) / 255 - 0.5) * amplitude;
        const index = (y * size + x) * 4;
        data[index] = THREE.MathUtils.clamp(base[0] + grain, 0, 255);
        data[index + 1] = THREE.MathUtils.clamp(base[1] + grain, 0, 255);
        data[index + 2] = THREE.MathUtils.clamp(base[2] + grain, 0, 255);
        data[index + 3] = 255;
      }
    }
    const texture = own(new THREE.DataTexture(data, size, size, THREE.RGBAFormat));
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
  };
  const skinGrain = makeMicroTexture([224, 205, 190], 11, 0x51a17);
  skinGrain.colorSpace = THREE.SRGBColorSpace;
  skin.map = skinGrain;
  skin.roughnessMap = makeMicroTexture([224, 224, 224], 34, 0x7b21);
  suit.map = makeMicroTexture([118, 132, 108], 22, 0x5eed);
  suit.roughnessMap = makeMicroTexture([218, 218, 218], 18, 0x5ee1);
  vest.map = makeMicroTexture([91, 101, 78], 28, 0xade1);
  vest.roughnessMap = makeMicroTexture([224, 224, 224], 14, 0xade2);
  suit.map.colorSpace = THREE.SRGBColorSpace;
  vest.map.colorSpace = THREE.SRGBColorSpace;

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
    const m = mesh(p, new THREE.SphereGeometry(radius, 28, 20), mat, at);
    m.scale.set(sx, sy, sz);
    return m;
  };
  const capsule = (p: THREE.Object3D, radius: number, length: number, mat: THREE.Material, at: [number, number, number]) =>
    mesh(p, new THREE.CapsuleGeometry(radius, length, 8, 16), mat, at);

  const tube = (p: THREE.Object3D, points: THREE.Vector3[], radius: number, mat: THREE.Material, segments = 8) => {
    const curve = new THREE.CatmullRomCurve3(points);
    return mesh(p, new THREE.TubeGeometry(curve, Math.max(segments, points.length * 3), radius, 5, false), mat, [0, 0, 0]);
  };
  const line = (p: THREE.Object3D, a: [number, number, number], b: [number, number, number], radius: number, mat: THREE.Material) =>
    tube(p, [new THREE.Vector3(...a), new THREE.Vector3(...b)], radius, mat, 6);

  // A shallow parametric cloth ribbon creates real raised/valley folds in the mesh,
  // rather than drawing wrinkle-like lines on top of a smooth sleeve or trouser.
  const clothFold = (
    parent: THREE.Object3D,
    points: THREE.Vector3[],
    width: number,
    depth: number,
    material: THREE.Material,
    widthAxis = new THREE.Vector3(1, 0, 0),
    normalAxis = new THREE.Vector3(0, 0, -1),
    phase = 0,
  ): THREE.Mesh => {
    const curve = new THREE.CatmullRomCurve3(points);
    const along = Math.max(18, points.length * 10);
    const across = 10;
    const vertices: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= along; i++) {
      const t = i / along;
      const center = curve.getPoint(t);
      for (let j = 0; j <= across; j++) {
        const u = j / across;
        const envelope = Math.sin(Math.PI * u);
        const wave = Math.sin(u * Math.PI * 5 + t * 5.5 + phase);
        const ridge = depth * envelope * wave;
        const lateral = (u - 0.5) * width;
        const v = center.clone()
          .addScaledVector(widthAxis, lateral)
          .addScaledVector(normalAxis, ridge);
        vertices.push(v.x, v.y, v.z);
        if (i < along && j < across) {
          const a = i * (across + 1) + j;
          const b = a + across + 1;
          indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    }
    const geometry = own(new THREE.BufferGeometry());
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const foldMesh = mesh(parent, geometry, material, [0, 0, 0]);
    foldMesh.name = 'raisedClothFold';
    return foldMesh;
  };

  // Individual short thread segments follow a curved seam. They remain actual
  // geometry and catch light at close range, unlike a single continuous stripe.
  const stitchLine = (
    parent: THREE.Object3D,
    points: THREE.Vector3[],
    material: THREE.Material,
    spacing = 0.014,
    dashLength = 0.005,
  ): void => {
    const curve = new THREE.CatmullRomCurve3(points);
    const divisions = Math.max(2, Math.ceil(curve.getLength() / spacing));
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < divisions; i++) {
      const t = (i + 0.5) / divisions;
      const point = curve.getPoint(t);
      const tangent = curve.getTangent(t).normalize();
      const stitch = mesh(parent, new THREE.BoxGeometry(0.0018, dashLength, 0.0015), material, point);
      stitch.quaternion.setFromUnitVectors(up, tangent);
      stitch.name = 'individualThreadStitch';
    }
  };

  // Anatomical tapered torso: broad rib cage, narrower waist and natural shoulder transition.
  // Lathe profiles avoid the rectangular, block-like silhouette of a toy/avatar body.
  const torsoProfile = [
    new THREE.Vector2(0.105, 0.91), new THREE.Vector2(0.145, 0.94),
    new THREE.Vector2(0.158, 1.02), new THREE.Vector2(0.174, 1.13),
    new THREE.Vector2(0.198, 1.27), new THREE.Vector2(0.205, 1.35),
    new THREE.Vector2(0.178, 1.405), new THREE.Vector2(0.115, 1.43),
  ];
  const torsoMesh = mesh(group, new THREE.LatheGeometry(torsoProfile, 32), suit, [0, 0, 0]);
  torsoMesh.scale.z = 0.76;
  torsoMesh.name = 'anatomicalTorso';
  // Softly contoured plate carrier follows the torso rather than forming a square chest box.
  const vestProfile = [
    new THREE.Vector2(0.112, -0.245), new THREE.Vector2(0.151, -0.205),
    new THREE.Vector2(0.163, -0.09), new THREE.Vector2(0.174, 0.055),
    new THREE.Vector2(0.18, 0.145), new THREE.Vector2(0.148, 0.205),
    new THREE.Vector2(0.105, 0.225),
  ];
  const defaultVestShell = mesh(group, new THREE.LatheGeometry(vestProfile, 32), vest, [0, 1.19, -0.012]);
  defaultVestShell.scale.z = 0.79;
  defaultVestShell.name = 'defaultVestShell';
  // Anatomical pelvis/hip transition under the belt; avoids a square avatar waist.
  const pelvisProfile = [
    new THREE.Vector2(0.105, 0.78), new THREE.Vector2(0.145, 0.81),
    new THREE.Vector2(0.158, 0.87), new THREE.Vector2(0.15, 0.94),
    new THREE.Vector2(0.125, 0.985),
  ];
  const pelvis = mesh(group, new THREE.LatheGeometry(pelvisProfile, 28), suit, [0, 0, 0]);
  pelvis.scale.z = 0.78;
  pelvis.name = 'anatomicalPelvis';
  // Soft hip contours beneath the belt.
  for (const side of [-1, 1]) {
    sphere(group, 0.095, suit, [side * 0.115, 0.855, 0.002], 0.88, 0.72, 0.76);
  }
  // Natural trapezius and clavicle transition beneath the collar/straps.
  for (const side of [-1, 1]) {
    tube(group, [
      new THREE.Vector3(0, 1.405, -0.108),
      new THREE.Vector3(side * 0.09, 1.39, -0.115),
      new THREE.Vector3(side * 0.19, 1.365, -0.075),
    ], 0.012, suit, 9);
  }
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
  // Fine plate-carrier seams, zipper teeth, bartacks and pocket flap stitching.
  line(group, [-0.205, 1.37, -0.17], [0.205, 1.37, -0.17], 0.0022, seam);
  line(group, [0, 1.39, -0.174], [0, 1.02, -0.174], 0.002, metal);
  for (let tooth = 0; tooth < 12; tooth++) {
    const yy = 1.36 - tooth * 0.027;
    box(group, [0.006, 0.008, 0.003], highlight, [0.008, yy, -0.177]);
  }
  for (const side of [-1, 1]) {
    for (let stitch = 0; stitch < 5; stitch++) {
      box(group, [0.008, 0.0025, 0.002], highlight, [side * 0.115, 1.12 + stitch * 0.018, -0.198]);
    }
    line(group, [side * 0.22, 1.04, -0.12], [side * 0.22, 1.29, -0.12], 0.002, seam);
  }
  if (opts.withBackpack) {
    const defaultBackpack = new THREE.Group();
    defaultBackpack.name = 'defaultBackpack';
    group.add(defaultBackpack);
    box(defaultBackpack, [0.32, 0.38, 0.15], vest, [0, 1.22, 0.19]);
    box(defaultBackpack, [0.24, 0.08, 0.17], boot, [0, 1.05, 0.2]);
    for (const side of [-1, 1]) capsule(defaultBackpack, 0.025, 0.23, boot, [side * 0.12, 1.34, 0.24]);
    // Sewn perimeter and panel seams on the canvas backpack.
    stitchLine(defaultBackpack, [
      new THREE.Vector3(-0.145, 1.39, 0.115),
      new THREE.Vector3(-0.16, 1.22, 0.115),
      new THREE.Vector3(-0.14, 1.045, 0.115),
    ], stitchThread, 0.016, 0.005);
    stitchLine(defaultBackpack, [
      new THREE.Vector3(0.145, 1.39, 0.115),
      new THREE.Vector3(0.16, 1.22, 0.115),
      new THREE.Vector3(0.14, 1.045, 0.115),
    ], stitchThread, 0.016, 0.005);
  }

  // Independent head/neck pivot allows a readable hit flinch without rotating the whole body.
  const headPivot = new THREE.Group();
  headPivot.name = 'headHitReactionPivot';
  headPivot.position.set(0, 1.48, 0);
  group.add(headPivot);
  // Anatomical facial forms: brow ridge, orbital sockets, eyeballs, iris, pupils,
  // eyelids/lashes, nose bridge/tip/nostrils, lips, cheek planes and ear anatomy.
  const hair = material(0x24201b, 0.94);
  const hairHighlight = material(0x3a3028, 0.92);
  const eyeWhite = material(0xe5dfd2, 0.32);
  const iris = material(0x76563a, 0.28);
  const pupil = material(0x090d10, 0.12);
  const lash = material(0x211b18, 0.78);
  const lip = material(0x875b52, 0.72);
  const lipShadow = material(0x5e3935, 0.82);
  const nostril = material(0x342723, 0.92);
  const skinShade = material(0x9b6c53, 0.88);
  // Sculpt a single continuous facial cranium instead of a featureless sphere.
  // Front of the character faces -Z. Vertex shaping gives a tapered jaw, cheek planes,
  // brow shelf, chin projection and a subtle integrated nasal bridge.
  const faceGeometry = new THREE.SphereGeometry(0.132, 64, 48);
  const facePosition = faceGeometry.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < facePosition.count; i++) {
    let x = facePosition.getX(i);
    let y = facePosition.getY(i);
    let z = facePosition.getZ(i);
    const yn = y / 0.132;
    const front = THREE.MathUtils.clamp(-z / 0.132, 0, 1);
    const jawTaper = 1 - 0.19 * THREE.MathUtils.smoothstep(-yn, 0.05, 0.82);
    x *= jawTaper;
    // Slightly fuller cheekbones and a narrower lower jaw.
    const cheekBand = Math.exp(-Math.pow((yn + 0.12) / 0.22, 2));
    x *= 1 + 0.055 * cheekBand;
    // Brow ridge and chin are sculpted into the underlying surface.
    const browBand = Math.exp(-Math.pow((yn - 0.42) / 0.12, 2));
    const chinBand = Math.exp(-Math.pow((yn + 0.72) / 0.16, 2));
    z -= 0.008 * browBand * front;
    z -= 0.006 * chinBand * front;
    // A restrained central nasal bridge transition; nose tip/alar cartilage are separate forms.
    const noseBand = Math.exp(-Math.pow(x / 0.027, 2)) * Math.exp(-Math.pow((yn - 0.02) / 0.36, 2));
    z -= 0.014 * noseBand * front;
    facePosition.setXYZ(i, x, y, z);
  }
  faceGeometry.computeVertexNormals();
  const head = mesh(headPivot, faceGeometry, skin, [0, 0.14, 0]);
  head.name = 'faceBase';
  // Fine bump response uses the same deterministic skin grain at a restrained physical scale.
  skin.bumpMap = skin.roughnessMap ?? null;
  skin.bumpScale = 0.0022;
  skin.roughness = 0.91;
  // Neck tendons and a soft raised collar at the base of the neck.
  capsule(headPivot, 0.066, 0.09, skin, [0, -0.006, 0.002]);
  for (const side of [-1, 1]) {
    capsule(headPivot, 0.009, 0.105, skinShade, [side * 0.032, -0.015, -0.052]);
    sphere(headPivot, 0.034, skin, [side * 0.119, 0.13, -0.002], 0.48, 0.82, 0.65);
    sphere(headPivot, 0.017, skinShade, [side * 0.126, 0.13, -0.026], 0.45, 0.72, 0.35);
    sphere(headPivot, 0.008, nostril, [side * 0.021, 0.104, -0.132], 0.8, 0.55, 0.45);
    // Cheek and jaw definition.
    sphere(headPivot, 0.047, skin, [side * 0.073, 0.09, -0.077], 0.88, 0.7, 0.46);
    // Brow ridge and shaped eyebrow, following the eye socket arc.
    sphere(headPivot, 0.025, skinShade, [side * 0.047, 0.193, -0.105], 1.2, 0.48, 0.55);
    tube(headPivot, [
      new THREE.Vector3(side * 0.018, 0.207, -0.119),
      new THREE.Vector3(side * 0.043, 0.214, -0.122),
      new THREE.Vector3(side * 0.069, 0.208, -0.113),
    ], 0.0065, hair, 7);
    // Eyeball with iris, dark pupil and a tiny catchlight.
    sphere(headPivot, 0.021, eyeWhite, [side * 0.047, 0.166, -0.112], 1.0, 0.76, 0.55);
    sphere(headPivot, 0.011, iris, [side * 0.047, 0.166, -0.129], 1.0, 1.0, 0.55);
    sphere(headPivot, 0.0055, pupil, [side * 0.047, 0.166, -0.135], 1.0, 1.0, 0.5);
    sphere(headPivot, 0.0028, eyeWhite, [side * 0.043, 0.171, -0.138], 1.0, 1.0, 0.5);
    // Upper/lower eyelid rims and fine upper lashes.
    tube(headPivot, [
      new THREE.Vector3(side * 0.018, 0.166, -0.119),
      new THREE.Vector3(side * 0.033, 0.181, -0.121),
      new THREE.Vector3(side * 0.051, 0.184, -0.119),
      new THREE.Vector3(side * 0.073, 0.169, -0.112),
    ], 0.0038, skinShade, 8);
    tube(headPivot, [
      new THREE.Vector3(side * 0.019, 0.158, -0.118),
      new THREE.Vector3(side * 0.047, 0.151, -0.121),
      new THREE.Vector3(side * 0.071, 0.159, -0.113),
    ], 0.0027, skinShade, 7);
    for (let lashIndex = 0; lashIndex < 3; lashIndex++) {
      const lx = side * (0.031 + lashIndex * 0.011);
      line(headPivot, [lx, 0.181, -0.12], [lx + side * 0.003, 0.187, -0.117], 0.0017, lash);
    }
    // Fine ear helix and dark ear canal.
    tube(headPivot, [
      new THREE.Vector3(side * 0.128, 0.105, -0.018),
      new THREE.Vector3(side * 0.143, 0.13, -0.018),
      new THREE.Vector3(side * 0.137, 0.16, -0.015),
      new THREE.Vector3(side * 0.124, 0.15, -0.022),
    ], 0.0038, skinShade, 7);
    sphere(headPivot, 0.006, nostril, [side * 0.132, 0.13, -0.027], 0.6, 1.0, 0.55);
  }
  // Subtle beard shadow and individual short stubble along jaw/chin.
  for (let stubble = 0; stubble < 22; stubble++) {
    const angle = (stubble / 22) * Math.PI;
    const x = Math.cos(angle) * 0.078;
    const y = 0.035 + Math.sin(angle) * 0.026;
    sphere(headPivot, 0.0022, hairHighlight, [x, y, -0.092 - Math.sin(angle) * 0.006], 1, 1, 0.6);
  }
  // Subtle skin pores/freckle variation across cheeks; intentionally tiny at game scale.
  for (const side of [-1, 1]) {
    for (let pore = 0; pore < 8; pore++) {
      const px = side * (0.055 + (pore % 4) * 0.008);
      const py = 0.082 + Math.floor(pore / 4) * 0.012;
      sphere(headPivot, 0.0017, skinShade, [px, py, -0.112], 1, 1, 0.45);
    }
  }
  // Nose bridge, tip, alae and philtrum.
  capsule(headPivot, 0.012, 0.045, skin, [0, 0.137, -0.119]);
  sphere(headPivot, 0.019, skin, [0, 0.112, -0.133], 1.0, 0.72, 0.72);
  sphere(headPivot, 0.011, skin, [-0.014, 0.108, -0.127], 0.9, 0.7, 0.7);
  sphere(headPivot, 0.011, skin, [0.014, 0.108, -0.127], 0.9, 0.7, 0.7);
  capsule(headPivot, 0.003, 0.018, skinShade, [0, 0.087, -0.119]);
  // Upper/lower lip volumes with a defined mouth line.
  sphere(headPivot, 0.019, lip, [0, 0.066, -0.113], 1.55, 0.42, 0.42);
  sphere(headPivot, 0.018, lip, [0, 0.057, -0.112], 1.42, 0.34, 0.4);
  line(headPivot, [-0.025, 0.062, -0.12], [0.025, 0.062, -0.12], 0.0018, lipShadow);
  // Hairline, short textured crop, sideburns and nape strands remain visible under helmet.
  sphere(headPivot, 0.126, hair, [0, 0.205, 0.018], 0.91, 0.48, 0.9);
  for (const side of [-1, 1]) {
    capsule(headPivot, 0.018, 0.075, hair, [side * 0.105, 0.095, 0.018]);
    for (let strand = 0; strand < 5; strand++) {
      const x = side * (0.083 + strand * 0.008);
      line(headPivot, [x, 0.13, 0.075], [x * 0.98, 0.09, 0.078], 0.0018, hairHighlight);
    }
  }
  for (let strand = 0; strand < 7; strand++) {
    const x = (strand - 3) * 0.022;
    line(headPivot, [x, 0.11, 0.106], [x * 0.94, 0.075, 0.108], 0.0017, hairHighlight);
  }
  const defaultHelmetShell = sphere(headPivot, 0.151, helmet, [0, 0.185, 0.012], 1.02, 0.62, 0.98);
  defaultHelmetShell.name = 'defaultHelmetShell';
  box(headPivot, [0.22, 0.018, 0.065], visorMat, [0, 0.222, -0.078]);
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
    sphere(palm, 0.071, skin, [0, -0.047, -0.014], 0.82, 1.02, 0.43);
    // Fine palm creases and raised knuckle pads.
    for (let knuckle = 0; knuckle < 4; knuckle++) {
      sphere(palm, 0.013, skin, [-0.033 + knuckle * 0.022, -0.105, -0.025], 1.0, 0.8, 0.65);
    }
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
      capsule(root, 0.012, len, skin, [0, -len * 0.5, 0]);
      const middle = new THREE.Group();
      middle.position.y = -len;
      root.add(middle);
      capsule(middle, 0.0105, len * 0.72, skin, [0, -len * 0.36, 0]);
      const distal = new THREE.Group();
      distal.position.y = -len * 0.72;
      middle.add(distal);
      capsule(distal, 0.009, len * 0.48, skin, [0, -len * 0.24, 0]);
      sphere(distal, 0.0095, skin, [0, -len * 0.46, 0]);
      box(distal, [0.012, 0.014, 0.004], nail, [0, -len * 0.39, -0.009]);
      fingerChains.push({ root, middle, distal, thumb: false });
    });

    const thumb = new THREE.Group();
    thumb.position.set(side * 0.057, -0.018, -0.012);
    thumb.rotation.z = side * -0.62;
    palm.add(thumb);
    capsule(thumb, 0.014, 0.06, skin, [side * 0.014, -0.03, 0]);
    const thumbTip = new THREE.Group();
    thumbTip.position.set(side * 0.028, -0.058, 0);
    thumb.add(thumbTip);
    capsule(thumbTip, 0.012, 0.045, skin, [side * 0.006, -0.022, 0]);
    box(thumbTip, [0.014, 0.016, 0.004], nail, [side * 0.006, -0.031, -0.01]);
    fingerChains.push({ root: thumb, middle: thumbTip, distal: thumbTip, thumb: true });
  };

  const makeLeg = (side: number): THREE.Group => {
    const hip = new THREE.Group();
    hip.name = side < 0 ? 'leftHip' : 'rightHip';
    hip.position.set(side * 0.12, 0.88, 0);
    group.add(hip);
    // Rounded thigh volume with a shaped outer quadriceps/hamstring silhouette.
    capsule(hip, 0.083, 0.29, suit, [0, -0.19, 0]);
    sphere(hip, 0.071, suit, [side * 0.022, -0.205, -0.012], 0.92, 1.42, 0.9);
    // Broad, low-amplitude cloth folds deform the trouser surface around the thigh.
    for (let fold = 0; fold < 3; fold++) {
      const y = -0.105 - fold * 0.075;
      clothFold(hip, [
        new THREE.Vector3(-0.018, y + 0.035, -0.055),
        new THREE.Vector3(0, y, -0.064),
        new THREE.Vector3(0.018, y - 0.035, -0.055),
      ], 0.105, 0.0048, foldShade, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), fold * 1.2 + side);
    }
    stitchLine(hip, [
      new THREE.Vector3(-0.064, -0.12, -0.045),
      new THREE.Vector3(0, -0.145, -0.067),
      new THREE.Vector3(0.064, -0.12, -0.045),
    ], stitchThread, 0.013, 0.0045);
    // Fabric tension folds around the upper thigh and hip seam.
    line(hip, [-0.052, -0.11, -0.061], [-0.032, -0.16, -0.066], 0.002, highlight);
    line(hip, [0.052, -0.11, -0.061], [0.032, -0.16, -0.066], 0.002, highlight);
    const knee = new THREE.Group();
    knee.position.set(0, -0.39, 0);
    hip.add(knee);
    sphere(knee, 0.067, suit, [0, -0.005, 0]);
    // Contoured low-profile knee pad, not a square block.
    sphere(knee, 0.055, vest, [0, -0.018, -0.046], 1.08, 0.78, 0.38);
    // Compression folds above and below the knee pad, where trousers bunch naturally.
    clothFold(knee, [
      new THREE.Vector3(-0.052, 0.035, -0.035),
      new THREE.Vector3(0, 0.018, -0.062),
      new THREE.Vector3(0.052, 0.035, -0.035),
    ], 0.105, 0.0045, foldShade, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), side * 0.6);
    clothFold(knee, [
      new THREE.Vector3(-0.048, -0.075, -0.034),
      new THREE.Vector3(0, -0.06, -0.058),
      new THREE.Vector3(0.048, -0.075, -0.034),
    ], 0.096, 0.0038, foldShade, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), 1.4 + side);
    stitchLine(knee, [
      new THREE.Vector3(-0.052, -0.018, -0.056),
      new THREE.Vector3(0, -0.029, -0.067),
      new THREE.Vector3(0.052, -0.018, -0.056),
    ], stitchThread, 0.012, 0.004);
    // Natural calf taper and shin volume.
    capsule(knee, 0.061, 0.30, suit, [0, -0.19, 0.012]);
    sphere(knee, 0.047, suit, [side * 0.006, -0.205, 0.016], 0.94, 1.34, 0.94);
    capsule(knee, 0.043, 0.25, boot, [0, -0.205, -0.045]);
    line(knee, [-0.035, -0.09, -0.051], [-0.029, -0.25, -0.052], 0.0018, highlight);
    line(knee, [0.035, -0.09, -0.051], [0.029, -0.25, -0.052], 0.0018, highlight);
    const ankle = new THREE.Group();
    ankle.position.set(0, -0.385, 0.005);
    knee.add(ankle);
    capsule(ankle, 0.048, 0.08, boot, [0, -0.045, 0]);
    capsule(ankle, 0.057, 0.105, boot, [0, -0.095, -0.035]);
    sphere(ankle, 0.058, boot, [0, -0.12, -0.105], 0.98, 0.72, 1.55);
    box(ankle, [0.11, 0.035, 0.13], rubber, [0, -0.163, -0.07]);
    // Boot tongue, lace bars and reinforced toe cap.
    box(ankle, [0.052, 0.065, 0.018], canvas, [0, -0.055, -0.145]);
    for (let lace = 0; lace < 4; lace++) {
      const ly = -0.058 - lace * 0.019;
      box(ankle, [0.052, 0.006, 0.008], highlight, [0, ly, -0.157]);
      sphere(ankle, 0.004, metal, [-0.027, ly, -0.15], 1, 1, 0.7);
      sphere(ankle, 0.004, metal, [0.027, ly, -0.15], 1, 1, 0.7);
    }
    for (let tread = 0; tread < 4; tread++) {
      box(ankle, [0.07, 0.008, 0.018], rubber, [0, -0.178, -0.115 + tread * 0.035]);
    }
    line(ankle, [-0.048, -0.09, -0.11], [-0.048, -0.16, -0.11], 0.002, seam);
    line(ankle, [0.048, -0.09, -0.11], [0.048, -0.16, -0.11], 0.002, seam);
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
    // Rounded deltoid and bicep volume beneath a fitted sleeve.
    sphere(shoulder, 0.061, suit, [side * 0.012, -0.095, 0.004], 1.0, 1.48, 1.0);
    capsule(shoulder, 0.059, 0.20, suit, [0, -0.145, 0]);
    line(shoulder, [-0.039, -0.075, -0.045], [-0.034, -0.205, -0.047], 0.002, highlight);
    line(shoulder, [0.039, -0.075, -0.045], [0.034, -0.205, -0.047], 0.002, highlight);
    // Three-dimensional sleeve compression folds radiate from the elbow and cuff.
    for (let fold = 0; fold < 3; fold++) {
      const y = -0.075 - fold * 0.047;
      clothFold(shoulder, [
        new THREE.Vector3(-0.006, y + 0.026, -0.048),
        new THREE.Vector3(0.004, y, -0.054),
        new THREE.Vector3(0.012, y - 0.027, -0.049),
      ], 0.078, 0.0042, foldShade, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), fold * 1.7);
    }
    stitchLine(shoulder, [
      new THREE.Vector3(-0.047, -0.235, -0.045),
      new THREE.Vector3(0, -0.242, -0.055),
      new THREE.Vector3(0.047, -0.235, -0.045),
    ], stitchThread, 0.012, 0.0045);
    // Reinforced sleeve cuff and forearm guard.
    capsule(shoulder, 0.064, 0.045, canvas, [0, -0.245, -0.006]);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0);
    shoulder.add(elbow);
    sphere(elbow, 0.05, suit, [0, 0, 0]);
    capsule(elbow, 0.047, 0.20, suit, [0, -0.13, -0.012]);
    sphere(elbow, 0.043, suit, [side * 0.006, -0.13, -0.012], 0.96, 1.55, 0.96);
    line(elbow, [-0.025, -0.045, -0.047], [-0.018, -0.19, -0.047], 0.0025, highlight);
    line(elbow, [0.025, -0.045, -0.047], [0.018, -0.19, -0.047], 0.0025, highlight);
    // Soft fabric creases on the forearm bend, with a separate raised mesh surface.
    clothFold(elbow, [
      new THREE.Vector3(-0.012, -0.035, -0.044),
      new THREE.Vector3(0, -0.105, -0.052),
      new THREE.Vector3(0.012, -0.17, -0.043),
    ], 0.066, 0.0035, foldShade, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), side * 0.8);
    stitchLine(elbow, [
      new THREE.Vector3(-0.032, -0.205, -0.04),
      new THREE.Vector3(0, -0.212, -0.05),
      new THREE.Vector3(0.032, -0.205, -0.04),
    ], stitchThread, 0.011, 0.004);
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
    mesh(gun, new THREE.CylinderGeometry(0.016, 0.016, 0.46, 16), metal, [0, 0.012, -0.42], [Math.PI / 2, 0, 0]);
    box(gun, [0.05, 0.14, 0.075], boot, [0, -0.085, -0.015]);
    box(gun, [0.055, 0.08, 0.18], boot, [0, 0.005, 0.19]);
    box(gun, [0.095, 0.035, 0.11], rubber, [0, -0.005, -0.13]);
    muzzleFlash.position.set(0, 0.01, -0.68);
    gun.add(muzzleFlash);
    rightArm.add(gun);
  }

  // A dedicated pose root separates locomotion/stance transforms from world placement,
  // yaw, hit reactions and death motion owned by the renderer.
  const poseRoot = new THREE.Group();
  poseRoot.name = 'humanoidPoseRoot';
  for (const child of [...group.children]) {
    group.remove(child);
    poseRoot.add(child);
  }
  group.add(poseRoot);
  let stanceYOffset = 0;
  const leftElbow = leftArm.userData.elbow as THREE.Group | undefined;
  const rightElbow = rightArm.userData.elbow as THREE.Group | undefined;
  const leftWrist = leftArm.userData.wrist as THREE.Group | undefined;
  const rightWrist = rightArm.userData.wrist as THREE.Group | undefined;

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
      const running = speed > 0.68;
      const frequency = running ? 10.8 : 7.0;
      const phase = timeSec * frequency;
      const stride = speed * (running ? 0.58 : 0.43);
      const l = Math.sin(phase) * stride;
      const r = Math.sin(phase + Math.PI) * stride;
      const leftKnee = leftLeg.userData.knee as THREE.Group | undefined;
      const rightKnee = rightLeg.userData.knee as THREE.Group | undefined;
      const leftAnkle = leftLeg.userData.ankle as THREE.Group | undefined;
      const rightAnkle = rightLeg.userData.ankle as THREE.Group | undefined;
      // Idle breathing and a restrained weight shift; walk/run use heel-to-toe leg timing.
      const breath = Math.sin(timeSec * 1.65) * (moving ? 0.003 : 0.006);
      const weightShift = moving ? Math.sin(phase * 0.5) * 0.012 * speed : Math.sin(timeSec * 0.7) * 0.008;
      leftLeg.rotation.x = l;
      rightLeg.rotation.x = r;
      if (leftKnee) leftKnee.rotation.x = Math.max(0, -l) * (running ? 1.0 : 0.82);
      if (rightKnee) rightKnee.rotation.x = Math.max(0, -r) * (running ? 1.0 : 0.82);
      if (leftAnkle) leftAnkle.rotation.x = -l * 0.42 + Math.max(0, l) * 0.12;
      if (rightAnkle) rightAnkle.rotation.x = -r * 0.42 + Math.max(0, r) * 0.12;
      leftArm.rotation.x = aimRaised ? 0.92 : -l * (running ? 0.62 : 0.5) - breath;
      rightArm.rotation.x = aimRaised ? 1.18 : (opts.withRifle ? 0.48 : -r * 0.5) - breath;
      leftArm.rotation.z = aimRaised ? -0.24 : -weightShift * 1.8;
      rightArm.rotation.z = aimRaised ? 0.10 : -weightShift * 1.2;
      if (leftElbow) leftElbow.rotation.x = moving ? Math.max(0, -l) * 0.34 : 0.025;
      if (rightElbow) rightElbow.rotation.x = moving ? Math.max(0, -r) * 0.26 : 0.04;
      headPivot.rotation.x = moving ? -Math.abs(Math.sin(phase)) * 0.018 * speed : Math.sin(timeSec * 1.1) * 0.008;
      headPivot.rotation.z = moving ? Math.sin(phase * 0.5) * 0.012 * speed : Math.sin(timeSec * 0.55) * 0.006;
      // Finger curl gives a relaxed grip at rest and closes slightly while running.
      for (const f of fingerChains) {
        const curl = f.thumb ? 0.10 + speed * 0.13 : 0.13 + speed * (running ? 0.25 : 0.17);
        f.root.rotation.x = curl;
        f.middle.rotation.x = f.thumb ? 0.14 : 0.18 + speed * 0.12;
        if (!f.thumb) f.distal.rotation.x = 0.10 + speed * 0.05;
      }
      const gaitBounce = moving ? Math.abs(Math.sin(phase * 2)) * (running ? 0.035 : 0.018) : breath;
      poseRoot.position.y = stanceYOffset + gaitBounce;
      poseRoot.rotation.z = moving ? Math.sin(phase) * 0.014 * speed : weightShift;
      poseRoot.rotation.y = moving ? Math.sin(phase * 0.5) * 0.012 * speed : 0;
    },
    setStance(stance: 'stand' | 'crouch' | 'prone' | 'getUp', progress = 1): void {
      const t = THREE.MathUtils.clamp(progress, 0, 1);
      const eased = t * t * (3 - 2 * t);
      const crouch = stance === 'crouch' ? eased : 0;
      const prone = stance === 'prone' ? eased : stance === 'getUp' ? 1 - eased : 0;
      const crouchOnly = crouch * (1 - prone);
      stanceYOffset = -0.19 * crouchOnly + 0.13 * prone;
      poseRoot.position.y = stanceYOffset;
      poseRoot.position.z = -0.07 * prone;
      poseRoot.rotation.x = -Math.PI * 0.5 * prone;
      poseRoot.scale.set(1, 1 - 0.19 * crouchOnly, 1);
      const lk = leftLeg.userData.knee as THREE.Group | undefined;
      const rk = rightLeg.userData.knee as THREE.Group | undefined;
      const la = leftLeg.userData.ankle as THREE.Group | undefined;
      const ra = rightLeg.userData.ankle as THREE.Group | undefined;
      leftLeg.rotation.x = -0.78 * crouchOnly - 0.18 * prone;
      rightLeg.rotation.x = -0.78 * crouchOnly - 0.18 * prone;
      if (lk) lk.rotation.x = 1.42 * crouchOnly + 0.72 * prone;
      if (rk) rk.rotation.x = 1.42 * crouchOnly + 0.72 * prone;
      if (la) la.rotation.x = -0.48 * crouchOnly - 0.2 * prone;
      if (ra) ra.rotation.x = -0.48 * crouchOnly - 0.2 * prone;
      leftArm.rotation.x = 0.22 * crouchOnly + 0.34 * prone;
      rightArm.rotation.x = 0.28 * crouchOnly + 0.30 * prone;
      leftArm.rotation.z = -0.12 * crouchOnly - 0.06 * prone;
      rightArm.rotation.z = 0.12 * crouchOnly + 0.06 * prone;
      if (leftElbow) leftElbow.rotation.x = 0.35 * crouchOnly + 0.18 * prone;
      if (rightElbow) rightElbow.rotation.x = 0.35 * crouchOnly + 0.18 * prone;
      headPivot.rotation.x = -0.08 * crouchOnly - 0.12 * prone;
    },
    setActionPose(action: 'none' | 'aim' | 'reload', progress = 1): void {
      const t = THREE.MathUtils.clamp(progress, 0, 1);
      if (action === 'none') return;
      if (action === 'aim') {
        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0.92, t);
        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 1.18, t);
        leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, -0.24, t);
        rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, 0.10, t);
        if (leftElbow) leftElbow.rotation.x = THREE.MathUtils.lerp(leftElbow.rotation.x, 0.22, t);
        if (rightElbow) rightElbow.rotation.x = THREE.MathUtils.lerp(rightElbow.rotation.x, 0.18, t);
        if (leftWrist) leftWrist.rotation.x = THREE.MathUtils.lerp(leftWrist.rotation.x, -0.08, t);
        if (rightWrist) rightWrist.rotation.x = THREE.MathUtils.lerp(rightWrist.rotation.x, -0.05, t);
        poseRoot.rotation.x = THREE.MathUtils.lerp(poseRoot.rotation.x, -0.035, t);
        return;
      }
      // Reload: support hand stays on the rifle while the dominant hand reaches down,
      // works the magazine, then returns to the grip. Progress is a normalized 0..1 timeline.
      const reach = Math.sin(Math.PI * t);
      const returnBlend = t < 0.78 ? 0 : THREE.MathUtils.smoothstep(t, 0.78, 1);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0.86, 0.72);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0.72 + reach * 0.38, 0.82);
      rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.20 + reach * 0.16, 0.82);
      if (rightElbow) rightElbow.rotation.x = THREE.MathUtils.lerp(rightElbow.rotation.x, -0.42 + reach * 0.92, 0.82);
      if (rightWrist) rightWrist.rotation.x = THREE.MathUtils.lerp(rightWrist.rotation.x, -0.25 + returnBlend * 0.25, 0.8);
      if (leftElbow) leftElbow.rotation.x = THREE.MathUtils.lerp(leftElbow.rotation.x, 0.20, 0.65);
      if (leftWrist) leftWrist.rotation.x = THREE.MathUtils.lerp(leftWrist.rotation.x, -0.06, 0.65);
      headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, -0.16 - reach * 0.08, 0.45);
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
