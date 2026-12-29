import * as THREE from 'three';

/**
 * COX'S LAND procedural equipment and inventory props.
 *
 * These functions create visual meshes only. They do not grant armor,
 * change damage, implement inventory, or make a throwable item functional.
 * Keep gameplay stats in authoritative systems, not in this render module.
 */

export type EquipmentTier = 1 | 2 | 3;

export interface EquipmentVisualOptions {
  tier?: EquipmentTier;
  primaryColor?: number;
  accentColor?: number;
  showWear?: boolean;
}

type MeshParent = THREE.Group | THREE.Object3D;

function standard(color: number, roughness = 0.72, metalness = 0.18): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addBox(
  parent: MeshParent,
  size: [number, number, number],
  material: THREE.Material,
  position: [number, number, number],
  bevel = false,
): THREE.Mesh {
  const geometry = bevel
    ? new THREE.BoxGeometry(size[0], size[1], size[2], 1, 1, 1)
    : new THREE.BoxGeometry(...size);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addSphere(
  parent: MeshParent,
  radius: number,
  material: THREE.Material,
  position: [number, number, number],
  scale: [number, number, number] = [1, 1, 1],
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addStrap(
  parent: MeshParent,
  start: THREE.Vector3,
  end: THREE.Vector3,
  width: number,
  depth: number,
  material: THREE.Material,
): THREE.Mesh {
  const delta = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, delta.length(), depth),
    material,
  );
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addStitchLine(
  parent: MeshParent,
  from: [number, number, number],
  to: [number, number, number],
  material: THREE.Material,
  radius = 0.002,
): THREE.Mesh {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const direction = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, direction.length(), 6),
    material,
  );
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  parent.add(mesh);
  return mesh;
}

/**
 * Builds a torso-worn ballistic vest visual.
 * Local origin is the centre of the torso; front faces -Z.
 * Approximate attachment envelope: 0.48 W x 0.52 H x 0.30 D metres.
 */
export function createVestVisual(options: EquipmentVisualOptions = {}): THREE.Group {
  const tier = options.tier ?? 1;
  const root = new THREE.Group();
  root.name = `COXSLAND_Vest_L${tier}`;

  const fabric = standard(options.primaryColor ?? (tier === 1 ? 0x46513b : tier === 2 ? 0x354a3b : 0x293d37), 0.9, 0.04);
  const plate = standard(tier === 3 ? 0x343d3d : 0x424b47, 0.48, 0.48);
  const dark = standard(0x1d2927, 0.88, 0.08);
  const trim = standard(options.accentColor ?? 0x9b9b80, 0.76, 0.12);
  const buckle = standard(0x777f7b, 0.38, 0.78);
  const patch = standard(0x294b38, 0.92, 0.02);

  // Soft carrier shell and separate front/back plate envelopes.
  addBox(root, [0.43, 0.48, 0.245], fabric, [0, 0, 0], true);
  addBox(root, [0.335, 0.355, 0.035], plate, [0, 0.015, -0.137], true);
  addBox(root, [0.31, 0.32, 0.028], fabric, [0, 0.015, -0.158], true);
  addBox(root, [0.335, 0.355, 0.035], plate, [0, 0.015, 0.137], true);

  // Tier-specific reinforced collar and shoulder coverage.
  const collarHeight = tier === 1 ? 0.055 : tier === 2 ? 0.075 : 0.095;
  addBox(root, [0.235, collarHeight, 0.24], dark, [0, 0.245, 0]);
  for (const side of [-1, 1]) {
    const shoulder = addBox(
      root,
      [tier === 3 ? 0.105 : 0.085, 0.075 + tier * 0.008, 0.245],
      fabric,
      [side * 0.205, 0.205, 0],
    );
    shoulder.rotation.z = side * -0.12;

    // Side cummerbund and visible adjustable strap.
    addBox(root, [0.075, 0.27, 0.245], dark, [side * 0.205, -0.01, 0]);
    addBox(root, [0.025, 0.23, 0.014], trim, [side * 0.213, -0.01, -0.132]);
    addBox(root, [0.035, 0.045, 0.025], buckle, [side * 0.215, -0.005, -0.15]);
  }

  // Tier-specific front protection plate profile.
  const plateScale = tier === 1 ? 0.94 : tier === 2 ? 1.0 : 1.06;
  const chestPlate = addBox(
    root,
    [0.255 * plateScale, 0.245 * plateScale, 0.018],
    plate,
    [0, 0.035, -0.18],
  );
  chestPlate.rotation.z = 0.015;

  // Segmented magazine / utility pouches; not functional storage.
  const pouchCount = tier === 1 ? 3 : tier === 2 ? 4 : 5;
  for (let i = 0; i < pouchCount; i++) {
    const x = (i - (pouchCount - 1) / 2) * 0.067;
    const pouchWidth = tier === 3 ? 0.052 : 0.058;
    addBox(root, [pouchWidth, 0.095, 0.055], dark, [x, -0.17, -0.17]);
    addBox(root, [pouchWidth * 0.82, 0.012, 0.008], trim, [x, -0.132, -0.201]);
    addBox(root, [0.012, 0.012, 0.012], buckle, [x, -0.115, -0.205]);
  }

  // Upper chest identity patch and restrained seam lines.
  addBox(root, [0.095, 0.052, 0.012], patch, [-0.105, 0.155, -0.183]);
  addStitchLine(root, [-0.15, 0.18, -0.191], [-0.06, 0.18, -0.191], trim);
  addStitchLine(root, [-0.15, 0.13, -0.191], [-0.06, 0.13, -0.191], trim);
  for (const side of [-1, 1]) {
    addStitchLine(root, [side * 0.16, 0.17, -0.19], [side * 0.16, -0.08, -0.19], trim, 0.0018);
  }

  // Tier 2/3 gain extra visible reinforcement layers; gameplay protection
  // must be configured separately in the authoritative armor system.
  if (tier >= 2) {
    addBox(root, [0.07, 0.19, 0.035], fabric, [-0.17, 0.015, -0.16]);
    addBox(root, [0.07, 0.19, 0.035], fabric, [0.17, 0.015, -0.16]);
    for (const side of [-1, 1]) {
      addBox(root, [0.025, 0.22, 0.02], buckle, [side * 0.195, 0.01, -0.19]);
    }
  }
  if (tier >= 3) {
    addBox(root, [0.29, 0.045, 0.025], dark, [0, 0.235, -0.16]);
    addBox(root, [0.22, 0.035, 0.018], trim, [0, 0.235, -0.178]);
    // Reinforced lower abdomen flap.
    addBox(root, [0.29, 0.075, 0.035], plate, [0, -0.245, -0.145]);
  }

  if (options.showWear) {
    const wear = standard(0x77766a, 0.98, 0.02);
    for (const [x, y] of [[-0.13, 0.22], [0.12, -0.22], [0.19, 0.08]] as const) {
      addBox(root, [0.035, 0.006, 0.003], wear, [x, y, -0.194]);
    }
  }

  return root;
}

/**
 * Builds a tiered protective helmet visual.
 * Local origin is the head centre; bottom opening faces -Y.
 */
export function createHelmetVisual(options: EquipmentVisualOptions = {}): THREE.Group {
  // Helmet progression is deliberately capped at Level 3; no Level 4+ variant exists.
  const requestedTier = options.tier ?? 1;
  const tier: EquipmentTier = Math.max(1, Math.min(3, Math.floor(requestedTier))) as EquipmentTier;
  const root = new THREE.Group();
  root.name = `COXSLAND_Helmet_L${tier}`;

  const shell = standard(options.primaryColor ?? (tier === 1 ? 0x4c5842 : tier === 2 ? 0x394b3d : 0x293c35), 0.58, 0.22);
  const rim = standard(0x202a27, 0.72, 0.35);
  const trim = standard(options.accentColor ?? 0x8f9a86, 0.55, 0.3);
  const padding = standard(0x171d1b, 0.94, 0.02);
  const visor = standard(0x273b3a, 0.24, 0.72);

  // Main domed shell with tier-dependent coverage.
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.155 + tier * 0.004, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.68),
    shell,
  );
  dome.position.y = 0.025;
  dome.scale.set(1.05, 1.0 + tier * 0.035, 1.02);
  dome.castShadow = true;
  dome.receiveShadow = true;
  root.add(dome);

  // Lower rim and interior comfort band.
  const rimMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.153 + tier * 0.004, 0.012, 8, 32),
    rim,
  );
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = -0.025;
  root.add(rimMesh);

  const innerBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.128, 0.009, 6, 28),
    padding,
  );
  innerBand.rotation.x = Math.PI / 2;
  innerBand.position.y = -0.027;
  root.add(innerBand);

  // Front brow, compact visor and side ear guards.
  addBox(root, [0.205, 0.027, 0.055], rim, [0, -0.005, -0.145]);
  addBox(root, [0.15, 0.025, 0.018], visor, [0, -0.038, -0.151]);
  for (const side of [-1, 1]) {
    const ear = addBox(root, [0.045, 0.09 + tier * 0.008, 0.07], shell, [side * 0.145, -0.055, 0.005]);
    ear.rotation.z = side * -0.08;
    addBox(root, [0.014, 0.052, 0.012], rim, [side * 0.163, -0.055, -0.025]);
    // Chin strap anchor points.
    addSphere(root, 0.012, trim, [side * 0.13, -0.095, -0.035]);
  }

  // Tier 2/3 additional crown ridge and side reinforcement.
  if (tier >= 2) {
    addBox(root, [0.045, 0.018, 0.19], trim, [0, 0.158, 0.005]);
    for (const side of [-1, 1]) {
      const rail = addBox(root, [0.018, 0.018, 0.14], rim, [side * 0.11, 0.105, 0.015]);
      rail.rotation.y = side * 0.18;
    }
  }
  if (tier >= 3) {
    addBox(root, [0.27, 0.035, 0.06], shell, [0, 0.005, 0.105]);
    addBox(root, [0.19, 0.012, 0.012], trim, [0, 0.025, 0.135]);
    // Rear nape guard, kept within head attachment envelope.
    addBox(root, [0.19, 0.055, 0.035], rim, [0, -0.105, 0.095]);

    // Signature Level 3 crown camera/sensor module matching the approved lobby helmet.
    // It is a cosmetic game prop only; it does not provide real surveillance or gameplay vision.
    const sensorHousing = standard(0x1d2927, 0.38, 0.62);
    const sensorLens = new THREE.MeshPhysicalMaterial({
      color: 0x263f49, roughness: 0.16, metalness: 0.58,
      clearcoat: 0.9, clearcoatRoughness: 0.12,
    });
    addBox(root, [0.092, 0.042, 0.065], sensorHousing, [0, 0.192, 0.018]);
    addBox(root, [0.105, 0.009, 0.072], trim, [0, 0.17, 0.018]);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.009, 16), sensorLens);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.193, -0.018);
    root.add(lens);
    addSphere(root, 0.004, standard(0xb7c8c4, 0.2, 0.6), [0.026, 0.194, -0.024]);
  }

  if (options.showWear) {
    const scuff = standard(0x8a8978, 0.98, 0.02);
    addBox(root, [0.035, 0.004, 0.003], scuff, [-0.07, 0.11, -0.125]);
    addBox(root, [0.022, 0.004, 0.003], scuff, [0.08, 0.08, -0.12]);
  }

  return root;
}

/**
 * Stylized fictional utility knife prop for inventory/character rendering.
 * This is a visual game asset only; it contains no construction dimensions
 * or real-world performance guidance.
 */
export function createKnifeVisual(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'COXSLAND_UtilityKnife_Visual';

  const bladeMat = standard(0x9aa6a7, 0.3, 0.88);
  const spineMat = standard(0x59676a, 0.34, 0.84);
  const gripMat = standard(0x283b31, 0.9, 0.04);
  const gripInset = standard(0x53604e, 0.88, 0.05);
  const pinMat = standard(0xa9b1a8, 0.32, 0.8);
  const guardMat = standard(0x343e3b, 0.4, 0.75);

  // Rounded, stylized blade silhouette; intentionally non-functional.
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.035, 0.02);
  bladeShape.lineTo(0.035, 0.02);
  bladeShape.lineTo(0.032, 0.19);
  bladeShape.quadraticCurveTo(0.028, 0.235, 0.0, 0.27);
  bladeShape.quadraticCurveTo(-0.028, 0.235, -0.032, 0.19);
  bladeShape.closePath();

  const blade = new THREE.Mesh(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 1,
    }),
    bladeMat,
  );
  blade.position.z = -0.006;
  root.add(blade);

  // Broad decorative centre ridge and non-sharp inset line.
  addBox(root, [0.006, 0.17, 0.004], spineMat, [0, 0.135, 0.013]);
  addStitchLine(root, [-0.018, 0.045, 0.014], [0.018, 0.19, 0.014], pinMat, 0.0015);

  // Guard and textured ergonomic handle.
  addBox(root, [0.105, 0.018, 0.035], guardMat, [0, 0.012, 0]);
  const handle = addBox(root, [0.07, 0.16, 0.045], gripMat, [0, -0.075, 0], true);
  handle.rotation.z = -0.04;
  addBox(root, [0.048, 0.12, 0.008], gripInset, [0, -0.075, -0.026]);
  for (let i = 0; i < 4; i++) {
    addStitchLine(root, [-0.019, -0.035 - i * 0.026, -0.032], [0.019, -0.035 - i * 0.026, -0.032], pinMat, 0.0018);
  }
  for (const y of [-0.045, -0.105]) {
    addSphere(root, 0.006, pinMat, [0, y, -0.034]);
  }

  // Simple protective sheath as a separate child for inventory display.
  const sheath = new THREE.Group();
  sheath.name = 'KnifeSheath';
  addBox(sheath, [0.09, 0.245, 0.035], gripMat, [0, 0.105, 0.035]);
  addBox(sheath, [0.094, 0.025, 0.04], guardMat, [0, -0.005, 0.035]);
  addBox(sheath, [0.11, 0.055, 0.018], gripInset, [0, 0.16, 0.01]);
  root.add(sheath);

  root.userData.assetRole = 'visual-only-inventory-prop';
  return root;
}

/**
 * Fictional non-realistic throwable game bomb prop.
 * Visual silhouette only: no fuse, wiring, chemistry, assembly or activation
 * mechanism is represented. Gameplay explosion behaviour belongs elsewhere.
 */
export function createFictionalBombVisual(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'COXSLAND_FictionalThrowableProp';

  const bodyMat = standard(0x35483e, 0.82, 0.18);
  const rubberMat = standard(0x202825, 0.92, 0.02);
  const markingMat = standard(0xd9d2b9, 0.9, 0.02);
  const accentMat = standard(0xb72d32, 0.78, 0.04);

  // Soft-sided, sealed capsule silhouette with rounded protective end caps.
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.085, 0.16, 6, 16),
    bodyMat,
  );
  body.rotation.z = Math.PI / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // End bumpers and broad decorative bands only.
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.083, 16, 12),
      rubberMat,
    );
    cap.position.x = side * 0.105;
    cap.scale.set(0.34, 1, 1);
    root.add(cap);
  }

  for (const x of [-0.055, 0.055]) {
    addBox(root, [0.018, 0.145, 0.145], rubberMat, [x, 0, 0]);
  }

  // High-contrast abstract inventory marking, not operational controls.
  addBox(root, [0.085, 0.045, 0.006], markingMat, [0, 0.015, -0.083]);
  addBox(root, [0.035, 0.012, 0.008], accentMat, [0, 0.015, -0.089]);
  addSphere(root, 0.012, accentMat, [0, -0.025, -0.09]);

  // Compact carry loop, purely decorative.
  const loop = new THREE.Mesh(
    new THREE.TorusGeometry(0.035, 0.006, 6, 16),
    rubberMat,
  );
  loop.position.set(0, 0.09, 0);
  root.add(loop);

  root.userData.assetRole = 'fictional-visual-only-throwable';
  return root;
}

/** Builds all three armor tiers for a preview gallery or asset registry. */
export function createArmorTierSet(): {
  vests: Record<EquipmentTier, THREE.Group>;
  helmets: Record<EquipmentTier, THREE.Group>;
} {
  return {
    vests: {
      1: createVestVisual({ tier: 1 }),
      2: createVestVisual({ tier: 2 }),
      3: createVestVisual({ tier: 3 }),
    },
    helmets: {
      1: createHelmetVisual({ tier: 1 }),
      2: createHelmetVisual({ tier: 2 }),
      3: createHelmetVisual({ tier: 3 }),
    },
  };
}
