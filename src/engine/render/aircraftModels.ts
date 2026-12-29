import * as THREE from 'three';

export type AircraftFinish = {
  bodyColor?: number;
  accentColor?: number;
  windowColor?: number;
  scale?: number;
  /** Hide landing gear for aircraft configured in flight. */
  landingGearVisible?: boolean;
};

/**
 * Procedural commercial airliner exterior for airport stands.
 * Local forward axis is +Z; origin is at the aircraft's ground-contact plane.
 * Geometry is intentionally assembled from tapered sections and separate parts,
 * not a single primitive box, so airport placement can be tuned without changing the model.
 */
export function createCommercialAircraft(finish: AircraftFinish = {}): THREE.Group {
  const root = new THREE.Group();
  root.name = 'coxs-commercial-aircraft';
  const scale = finish.scale ?? 1;
  root.scale.setScalar(scale);
  const body = new THREE.MeshStandardMaterial({ color: finish.bodyColor ?? 0xe7e9e8, roughness: 0.38, metalness: 0.24, side: THREE.DoubleSide });
  const accent = new THREE.MeshStandardMaterial({ color: finish.accentColor ?? 0x17466c, roughness: 0.42, metalness: 0.22, side: THREE.DoubleSide });
  const glass = new THREE.MeshPhysicalMaterial({ color: finish.windowColor ?? 0x17364b, roughness: 0.14, metalness: 0.08, clearcoat: 0.8, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: 0x20262b, roughness: 0.86 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x9ba5ad, roughness: 0.3, metalness: 0.82 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x111315, roughness: 0.98 });
  const light = new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffd38a, emissiveIntensity: 0.65 });
  const add = <T extends THREE.Object3D>(mesh: T, x: number, y: number, z: number): T => {
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };

  // Pressurized fuselage with tapered nose and tail fairing.
  add(new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 28, 32, 1, false), body), 0, 4.65, -0.2).rotation.x = Math.PI / 2;
  add(new THREE.Mesh(new THREE.ConeGeometry(1.42, 5.2, 32), body), 0, 4.65, 16.45).rotation.x = -Math.PI / 2;
  add(new THREE.Mesh(new THREE.ConeGeometry(1.18, 4.4, 28), body), 0, 4.65, -16.35).rotation.x = Math.PI / 2;
  // Underside keel and belly fairing.
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.95, 19, 20), accent), 0, 3.72, -0.6).rotation.x = Math.PI / 2;

  // Swept wings: layered tapered surfaces with engine pylons and two high-bypass turbofans.
  for (const side of [-1, 1]) {
    const wing = new THREE.Shape();
    wing.moveTo(side * 2.0, 1.0);
    wing.lineTo(side * 18.2, -4.0);
    wing.lineTo(side * 18.8, -5.4);
    wing.lineTo(side * 4.8, 4.0);
    wing.lineTo(side * 2.0, 4.0);
    wing.closePath();
    const wingMesh = new THREE.Mesh(new THREE.ShapeGeometry(wing), body);
    wingMesh.rotation.x = -Math.PI / 2;
    add(wingMesh, 0, 5.15, -0.6);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.12, 0.65), accent);
    add(flap, side * 8.8, 5.02, -3.15);
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 1.02, 4.0, 28), accent);
    engine.rotation.x = Math.PI / 2;
    add(engine, side * 7.0, 3.55, 0.0);
    const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 28), dark);
    intake.rotation.x = Math.PI / 2;
    add(intake, side * 7.0, 3.55, 2.02);
    const spinner = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), metal);
    add(spinner, side * 7.0, 3.55, 2.08);
    const intakeLip = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.075, 10, 32), metal);
    intakeLip.rotation.x = Math.PI / 2;
    add(intakeLip, side * 7.0, 3.55, 2.055);
    // Twelve individually modeled swept fan blades give the turbofan intake a visible rotor face.
    for (let blade = 0; blade < 12; blade++) {
      const angle = (blade / 12) * Math.PI * 2;
      const fanBlade = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.52, 0.045), metal);
      fanBlade.position.set(side * 7.0 + Math.cos(angle) * 0.39, 3.55 + Math.sin(angle) * 0.39, 2.075);
      fanBlade.rotation.z = angle + 0.24;
      root.add(fanBlade);
    }
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 1.5), metal);
    add(pylon, side * 7.0, 4.02, -0.1);
    // Wingtip navigation lights.
    const nav = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: side < 0 ? 0xff3333 : 0x36ff7a }));
    add(nav, side * 18.3, 5.18, -4.8);
  }

  // Tailplane and tall vertical stabilizer.
  const tail = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.18, 3.4), body);
  add(tail, 0, 5.05, -13.2);
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(0, 7.0); finShape.lineTo(3.2, 1.0); finShape.lineTo(2.8, 0); finShape.closePath();
  const fin = new THREE.Mesh(new THREE.ShapeGeometry(finShape), accent);
  fin.position.set(-0.1, 5.1, -14.2);
  root.add(fin);
  const finMirror = fin.clone(); finMirror.position.x = 0.1; finMirror.scale.x = -1; root.add(finMirror);

  // Cockpit glazing, passenger windows and cabin doors.
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.62, 0.08), glass);
  cockpit.position.set(0, 5.28, 17.0); root.add(cockpit);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 26; i++) {
      const windowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), glass);
      windowMesh.scale.set(1, 0.82, 0.32);
      windowMesh.position.set(side * 1.39, 5.05, 12.0 - i * 0.91);
      root.add(windowMesh);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.65, 0.82), accent);
    door.position.set(side * 1.43, 4.85, 8.4); root.add(door);
  }

  // Parked aircraft retain detailed gear; airborne traffic retracts it to avoid a toy-like silhouette.
  if (finish.landingGearVisible !== false) {
    // Landing gear: twin nose wheels and four main bogie wheels with struts.
    const wheel = (x: number, y: number, z: number, radius: number) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.34, 20), rubber);
      tire.rotation.z = Math.PI / 2; add(tire, x, y, z);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, 0.37, 16), metal);
      hub.rotation.z = Math.PI / 2; add(hub, x, y, z);
    };
    const strut = (x: number, y: number, z: number, h: number) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, h, 10), metal);
      add(s, x, y, z);
    };
    strut(0, 1.35, 11.0, 2.6); wheel(-0.42, 0.42, 11.0, 0.43); wheel(0.42, 0.42, 11.0, 0.43);
    for (const side of [-1, 1]) {
      strut(side * 3.1, 1.35, -3.2, 2.7);
      for (const z of [-4.05, -2.35]) wheel(side * 3.1, 0.48, z, 0.62);
    }
  
  }

  // Reinforced wing-root fairings and maintenance access panels.
  for (const side of [-1, 1]) {
    const fairing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 4.8), accent);
    fairing.position.set(side * 2.7, 4.82, -0.5);
    fairing.rotation.y = side * -0.08;
    root.add(fairing);
    for (const z of [-7.5, -5.5, -3.5]) {
      const access = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.025, 0.46), metal);
      access.position.set(side * 3.0, 4.77, z);
      root.add(access);
    }
  }
  // Belly antennae, static wicks and subtle service panels.
  for (const z of [-9, -4, 2, 7]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.8), metal);
    add(panel, 0, 3.22, z);
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), light);
  add(beacon, 0, 6.12, -12.8);

  // Aircraft parts use conservative bounds: thin wing/tail surfaces must remain visible
  // from both sides and must not disappear because an individual procedural part has
  // an underestimated bounding sphere while the complete aircraft is in view.
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) object.frustumCulled = false;
  });
  return root;
}

/** Larger high-wing transport silhouette intended for the match deployment route. */
export function createMilitaryTransportAircraft(): THREE.Group {
  const aircraft = createCommercialAircraft({ bodyColor: 0x59664c, accentColor: 0x303c2d, windowColor: 0x172b34, scale: 1.18 });
  aircraft.name = 'coxs-military-transport-aircraft';
  return aircraft;
}
