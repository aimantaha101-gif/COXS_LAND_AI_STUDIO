import * as THREE from 'three';

/**
 * COX'S LAND medical loot visuals.
 * These are stylized game props, not real medical-device models or instructions.
 * Gameplay healing and inventory consumption live in medicalItems.ts.
 */

function mat(color: number, roughness: number, metalness = 0): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addMesh(
  root: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  root.add(mesh);
  return mesh;
}

/**
 * Transparent syringe silhouette with visible coloured fluid, plunger,
 * finger wings, grip ribs, a small metal needle and protective hub.
 * Local +Y is the long axis. The needle is a visual prop, not functional.
 */
export function createSyringeInjectionVisual(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'COXSLAND_Medical_Syringe_Injection';

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xdce9e7,
    roughness: 0.12,
    metalness: 0,
    transmission: 0.72,
    transparent: true,
    opacity: 0.48,
    thickness: 0.025,
    ior: 1.45,
    depthWrite: false,
  });
  const barrelRim = mat(0xc7d5d1, 0.25, 0.18);
  const fluid = mat(0x69b8a2, 0.22, 0.02);
  const rubber = mat(0x273532, 0.86);
  const scaleInk = mat(0x34413e, 0.78);
  const capMat = mat(0xe8e2d4, 0.62);
  const needleMat = mat(0xaeb9b7, 0.24, 0.82);
  const plungerMat = mat(0xb7c5c0, 0.32, 0.28);

  // Main transparent barrel and inner medicine column.
  addMesh(root, new THREE.CylinderGeometry(0.031, 0.031, 0.27, 20, 1, true), glass, [0, 0.015, 0]);
  addMesh(root, new THREE.CylinderGeometry(0.024, 0.024, 0.105, 16), fluid, [0, -0.065, 0]);
  addMesh(root, new THREE.CylinderGeometry(0.034, 0.034, 0.012, 20), barrelRim, [0, 0.151, 0]);
  addMesh(root, new THREE.CylinderGeometry(0.034, 0.034, 0.012, 20), barrelRim, [0, -0.121, 0]);

  // Graduated markings on the visible front face.
  for (let i = 0; i < 6; i++) {
    const y = 0.105 - i * 0.038;
    addMesh(root, new THREE.BoxGeometry(i % 2 === 0 ? 0.025 : 0.015, 0.003, 0.002), scaleInk, [0.018, y, -0.029]);
  }

  // Plunger rod, thumb pad and dark rubber stopper.
  addMesh(root, new THREE.CylinderGeometry(0.009, 0.009, 0.095, 10), plungerMat, [0, 0.205, 0]);
  addMesh(root, new THREE.CylinderGeometry(0.028, 0.028, 0.012, 16), rubber, [0, 0.155, 0]);
  addMesh(root, new THREE.BoxGeometry(0.095, 0.014, 0.045), plungerMat, [0, 0.258, 0]);

  // Finger wings and grip ribs.
  for (const side of [-1, 1]) {
    addMesh(root, new THREE.BoxGeometry(0.04, 0.012, 0.045), barrelRim, [side * 0.045, 0.125, 0]);
  }
  for (let i = 0; i < 4; i++) {
    addMesh(root, new THREE.TorusGeometry(0.031, 0.0025, 5, 20), barrelRim, [0, -0.07 + i * 0.026, 0]);
  }

  // Narrow metal needle and molded hub complete the recognizable syringe silhouette.
  addMesh(root, new THREE.CylinderGeometry(0.012, 0.012, 0.035, 12), capMat, [0, -0.158, 0]);
  addMesh(root, new THREE.CylinderGeometry(0.0022, 0.0022, 0.052, 8), needleMat, [0, -0.201, 0]);
  addMesh(root, new THREE.SphereGeometry(0.0022, 8, 6), needleMat, [0, -0.228, 0]);

  root.userData.assetRole = 'medical-healing-syringe-visual';
  return root;
}

/**
 * Separate small glass antidote bottle with visible amber medicine,
 * stopper, neck ring and a readable high-contrast label.
 */
export function createAntidoteBottleVisual(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'COXSLAND_Antidote_Glass_Bottle';

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xdce9df,
    roughness: 0.1,
    metalness: 0,
    transmission: 0.78,
    transparent: true,
    opacity: 0.42,
    thickness: 0.035,
    ior: 1.46,
    depthWrite: false,
  });
  const liquid = mat(0xc58b42, 0.2, 0.02);
  const stopper = mat(0x4b3529, 0.88);
  const neckRing = mat(0xb9c1b7, 0.32, 0.32);
  const label = mat(0xe9e4d5, 0.92);
  const redMark = mat(0xb72d32, 0.78);
  const darkInk = mat(0x293a34, 0.82);

  // Rounded bottle body and shoulder.
  addMesh(root, new THREE.CylinderGeometry(0.062, 0.068, 0.16, 20), glass, [0, -0.025, 0]);
  addMesh(root, new THREE.SphereGeometry(0.064, 20, 12), glass, [0, -0.09, 0]);
  addMesh(root, new THREE.CylinderGeometry(0.037, 0.055, 0.045, 18), glass, [0, 0.075, 0]);

  // Medicine visible through the front-facing bottle wall.
  addMesh(root, new THREE.CylinderGeometry(0.052, 0.057, 0.105, 18), liquid, [0, -0.055, 0]);

  // Neck ring and sealed stopper.
  addMesh(root, new THREE.CylinderGeometry(0.039, 0.039, 0.012, 18), neckRing, [0, 0.103, 0]);
  addMesh(root, new THREE.CylinderGeometry(0.031, 0.034, 0.038, 16), stopper, [0, 0.127, 0]);
  addMesh(root, new THREE.CylinderGeometry(0.036, 0.036, 0.009, 16), stopper, [0, 0.149, 0]);

  // Front label panel with a red medical cross-like abstract mark.
  addMesh(root, new THREE.BoxGeometry(0.105, 0.075, 0.006), label, [0, -0.02, -0.064]);
  addMesh(root, new THREE.BoxGeometry(0.012, 0.042, 0.004), redMark, [0, -0.02, -0.069]);
  addMesh(root, new THREE.BoxGeometry(0.034, 0.012, 0.004), redMark, [0, -0.02, -0.07]);
  addMesh(root, new THREE.BoxGeometry(0.052, 0.004, 0.004), darkInk, [0, -0.047, -0.07]);

  root.userData.assetRole = 'antidote-ep-bottle-visual';
  return root;
}

/** Compact loot pairing for side-by-side inventory or ground pickup previews. */
export function createMedicalLootPair(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'COXSLAND_Medical_Loot_Pair';
  const syringe = createSyringeInjectionVisual();
  syringe.position.set(-0.12, 0, 0);
  syringe.rotation.z = -0.18;
  syringe.scale.setScalar(0.82);
  root.add(syringe);

  const bottle = createAntidoteBottleVisual();
  bottle.position.set(0.12, -0.015, 0);
  bottle.scale.setScalar(0.88);
  root.add(bottle);
  return root;
}
