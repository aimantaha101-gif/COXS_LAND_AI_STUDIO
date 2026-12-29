import * as THREE from 'three';

/**
 * COX'S LAND deployable shield — Bengali heritage visual prototype.
 *
 * Geometry only: no throwing, terrain anchoring, durability, collision,
 * damage, HUD, or gameplay integration is included here.
 *
 * Local front face points toward -Z after the final root rotation.
 */
export function createDeployableShield(height = 1.65): THREE.Group {
  const root = new THREE.Group();
  root.name = 'COXSLAND_Bengali_DeployableShield';

  const width = height * 0.73;
  const radiusX = width * 0.5;
  const radiusY = height * 0.43;

  const materials = {
    green: new THREE.MeshStandardMaterial({
      color: 0x294b38,
      roughness: 0.62,
      metalness: 0.48,
    }),
    greenAccent: new THREE.MeshStandardMaterial({
      color: 0x42664b,
      roughness: 0.58,
      metalness: 0.42,
    }),
    red: new THREE.MeshStandardMaterial({
      color: 0xb8202e,
      roughness: 0.48,
      metalness: 0.32,
    }),
    ivory: new THREE.MeshStandardMaterial({
      color: 0xe8dfc7,
      roughness: 0.58,
      metalness: 0.18,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xb99a59,
      roughness: 0.4,
      metalness: 0.72,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0x89969a,
      roughness: 0.3,
      metalness: 0.88,
    }),
    dark: new THREE.MeshStandardMaterial({
      color: 0x202b29,
      roughness: 0.75,
      metalness: 0.55,
    }),
  };

  // Soft six-lobed silhouette: mostly circular, not a sharp star.
  const outline = new THREE.Shape();
  for (let i = 0; i <= 144; i++) {
    const a = (i / 144) * Math.PI * 2;
    const lobe = 1 + 0.025 * Math.cos(6 * a);
    const x = Math.cos(a) * radiusX * lobe;
    const y = Math.sin(a) * radiusY * lobe;
    if (i === 0) outline.moveTo(x, y);
    else outline.lineTo(x, y);
  }

  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 12,
    }),
    materials.green,
  );
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Raised steel perimeter rim.
  const rimPoints: THREE.Vector3[] = [];
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const lobe = 1 + 0.025 * Math.cos(6 * a);
    rimPoints.push(new THREE.Vector3(
      Math.cos(a) * radiusX * lobe,
      Math.sin(a) * radiusY * lobe,
      0.085,
    ));
  }
  const rimCurve = new THREE.CatmullRomCurve3(rimPoints, true);
  root.add(new THREE.Mesh(
    new THREE.TubeGeometry(rimCurve, 144, 0.018, 8, true),
    materials.steel,
  ));

  // Saree-border inspired double line.
  for (const inset of [0.91, 0.84]) {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const lobe = 1 + 0.025 * Math.cos(6 * a);
      points.push(new THREE.Vector3(
        Math.cos(a) * radiusX * lobe * inset,
        Math.sin(a) * radiusY * lobe * inset,
        0.088,
      ));
    }
    root.add(new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points, true),
        144,
        inset === 0.91 ? 0.006 : 0.004,
        6,
        true,
      ),
      inset === 0.91 ? materials.gold : materials.ivory,
    ));
  }

  // Repeating small diamond motifs around the border.
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const lobe = 1 + 0.025 * Math.cos(6 * a);
    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.018, 0),
      i % 2 === 0 ? materials.ivory : materials.gold,
    );
    diamond.position.set(
      Math.cos(a) * radiusX * lobe * 0.875,
      Math.sin(a) * radiusY * lobe * 0.875,
      0.092,
    );
    diamond.scale.set(1, 1.35, 0.45);
    root.add(diamond);
  }

  // Central red medallion: flag-colour inspiration, not a flag reproduction.
  const medallion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.025, 48),
    materials.red,
  );
  medallion.rotation.x = Math.PI / 2;
  medallion.position.set(0, 0, 0.105);
  root.add(medallion);

  const medallionRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.009, 8, 48),
    materials.gold,
  );
  medallionRing.position.set(0, 0, 0.12);
  root.add(medallionRing);

  // Eight-petal Bengali alpana-inspired floral emblem.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.027, 12, 8),
      materials.ivory,
    );
    petal.position.set(
      Math.cos(a) * 0.067,
      Math.sin(a) * 0.067,
      0.125,
    );
    petal.scale.set(0.72, 1.45, 0.32);
    petal.rotation.z = a;
    root.add(petal);
  }

  const emblemCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 16, 12),
    materials.gold,
  );
  emblemCore.position.set(0, 0, 0.132);
  root.add(emblemCore);

  // Four restrained alpana-inspired corner flourishes.
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const flourish = new THREE.Group();
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.045, 0.004, 6, 18, Math.PI * 0.85),
        materials.ivory,
      );
      arc.position.set(sx * radiusX * 0.48, sy * radiusY * 0.48, 0.094);
      arc.rotation.z = Math.atan2(sy, sx) + Math.PI;
      flourish.add(arc);

      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.009, 8, 6),
        materials.gold,
      );
      dot.position.set(sx * radiusX * 0.48, sy * radiusY * 0.48, 0.1);
      flourish.add(dot);
      root.add(flourish);
    }
  }

  // Rear structural spine.
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, height * 0.82, 0.11),
    materials.dark,
  );
  spine.position.set(0, 0, -0.12);
  root.add(spine);

  // Central ground-anchor shaft and pointed tip.
  const spikeLength = height * 0.27;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, spikeLength, 12),
    materials.steel,
  );
  shaft.position.set(0, -height * 0.43 - spikeLength * 0.5, -0.12);
  root.add(shaft);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.18, 12),
    materials.steel,
  );
  tip.rotation.z = Math.PI;
  tip.position.set(0, -height * 0.43 - spikeLength - 0.09, -0.12);
  root.add(tip);

  // Twin rear stabilizers and ground feet.
  for (const side of [-1, 1]) {
    const support = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, height * 0.28, 0.065),
      materials.dark,
    );
    support.position.set(side * width * 0.31, -height * 0.35, -0.14);
    support.rotation.z = side * -0.2;
    root.add(support);

    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.055, 0.12),
      materials.steel,
    );
    foot.position.set(side * width * 0.34, -height * 0.49, -0.14);
    root.add(foot);
  }

  // Rear deployment/throw grip.
  const grip = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.055, 0.065),
    materials.dark,
  );
  grip.position.set(0, 0.12, -0.19);
  root.add(grip);

  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  // The decorated face is oriented toward the player's forward direction.
  root.rotation.y = Math.PI;
  return root;
}
