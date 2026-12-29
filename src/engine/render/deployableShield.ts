import * as THREE from 'three';

/**
 * COX'S LAND — Bengali hand-painted deployable shield.
 *
 * Visual geometry only. Throwing, terrain anchoring, durability,
 * collision, damage, HUD and gameplay integration are separate systems.
 *
 * Local decorated face is on +Z before the root's final rotation.
 */
export function createDeployableShield(height = 1.65): THREE.Group {
  const root = new THREE.Group();
  root.name = 'COXSLAND_Bengali_DeployableShield';

  const width = height * 0.73;
  const rx = width * 0.5;
  const ry = height * 0.43;

  const green = new THREE.MeshStandardMaterial({
    color: 0x294b38,
    roughness: 0.72,
    metalness: 0.28,
  });
  const edgeSteel = new THREE.MeshStandardMaterial({
    color: 0x78847f,
    roughness: 0.42,
    metalness: 0.78,
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x202b29,
    roughness: 0.68,
    metalness: 0.58,
  });
  // Matte, slightly imperfect hand-painted colours — not bright decals.
  const ivoryInk = new THREE.MeshStandardMaterial({
    color: 0xe9e1d1,
    roughness: 0.88,
    metalness: 0.02,
  });
  const vermilion = new THREE.MeshStandardMaterial({
    color: 0xb72d32,
    roughness: 0.82,
    metalness: 0.02,
  });

  // Soft, almost-round six-lobed silhouette.
  const outline = new THREE.Shape();
  for (let i = 0; i <= 144; i++) {
    const a = (i / 144) * Math.PI * 2;
    const lobe = 1 + 0.022 * Math.cos(6 * a);
    const x = Math.cos(a) * rx * lobe;
    const y = Math.sin(a) * ry * lobe;
    if (i === 0) outline.moveTo(x, y);
    else outline.lineTo(x, y);
  }

  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 12,
    }),
    green,
  );
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Subtle steel perimeter.
  const perimeter: THREE.Vector3[] = [];
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const lobe = 1 + 0.022 * Math.cos(6 * a);
    perimeter.push(new THREE.Vector3(
      Math.cos(a) * rx * lobe,
      Math.sin(a) * ry * lobe,
      0.084,
    ));
  }
  root.add(new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(perimeter, true),
      144,
      0.014,
      7,
      true,
    ),
    edgeSteel,
  ));

  // Fine white-ink saree-border lines; deliberately low visual density.
  for (const inset of [0.91, 0.865]) {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const lobe = 1 + 0.022 * Math.cos(6 * a);
      points.push(new THREE.Vector3(
        Math.cos(a) * rx * lobe * inset,
        Math.sin(a) * ry * lobe * inset,
        0.087,
      ));
    }
    root.add(new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points, true),
        144,
        0.0032,
        5,
        true,
      ),
      ivoryInk,
    ));
  }

  // Sparse hand-painted red/white folk-art marks around the inner border.
  // Small paired strokes evoke alpana/patachitra ornament without looking
  // like a heavy engraved or metallic decorative frame.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = Math.cos(a) * rx * 0.79;
    const y = Math.sin(a) * ry * 0.79;
    const mark = new THREE.Group();
    mark.position.set(x, y, 0.091);
    mark.rotation.z = a + Math.PI / 2;

    const stem = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0032, 0.043, 3, 5),
      ivoryInk,
    );
    mark.add(stem);

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.006, 8, 6),
      vermilion,
    );
    dot.position.set(0, 0.034, 0.002);
    mark.add(dot);
    root.add(mark);
  }

  // Central vermilion medallion: an abstract folk-art sun/flower,
  // intentionally not a national flag or flag layout.
  const redDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.125, 48),
    vermilion,
  );
  redDisc.position.set(0, 0, 0.091);
  root.add(redDisc);

  // White-ink hand-painted eight-petal motif.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(
      new THREE.ShapeGeometry(makePetalShape(0.032, 0.066)),
      ivoryInk,
    );
    petal.position.set(
      Math.cos(a) * 0.055,
      Math.sin(a) * 0.055,
      0.096,
    );
    petal.rotation.z = a;
    root.add(petal);
  }

  // Delicate white central curls and small red centre dot.
  const centralLoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.027, 0.0035, 5, 28),
    ivoryInk,
  );
  centralLoop.position.set(0, 0, 0.099);
  root.add(centralLoop);

  const centreDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.009, 16),
    vermilion,
  );
  centreDot.position.set(0, 0, 0.101);
  root.add(centreDot);

  // Four tiny white alpana curls, kept faint and sparse.
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const curl = new THREE.Mesh(
        new THREE.TorusGeometry(0.025, 0.0028, 5, 20, Math.PI * 1.35),
        ivoryInk,
      );
      curl.position.set(sx * rx * 0.48, sy * ry * 0.48, 0.091);
      curl.rotation.z = Math.atan2(sy, sx) + Math.PI;
      root.add(curl);
      const dot = new THREE.Mesh(
        new THREE.CircleGeometry(0.0045, 8),
        vermilion,
      );
      dot.position.set(sx * rx * 0.48, sy * ry * 0.48, 0.093);
      root.add(dot);
    }
  }

  // Rear reinforcement spine.
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, height * 0.82, 0.11),
    darkSteel,
  );
  spine.position.set(0, 0, -0.12);
  root.add(spine);

  // Ground anchor shaft and pointed tip.
  const spikeLength = height * 0.27;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, spikeLength, 12),
    edgeSteel,
  );
  shaft.position.set(0, -height * 0.43 - spikeLength * 0.5, -0.12);
  root.add(shaft);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.18, 12),
    edgeSteel,
  );
  tip.rotation.z = Math.PI;
  tip.position.set(0, -height * 0.43 - spikeLength - 0.09, -0.12);
  root.add(tip);

  // Twin rear stabilizers and ground feet.
  for (const side of [-1, 1]) {
    const support = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, height * 0.28, 0.065),
      darkSteel,
    );
    support.position.set(side * width * 0.31, -height * 0.35, -0.14);
    support.rotation.z = side * -0.2;
    root.add(support);

    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.055, 0.12),
      edgeSteel,
    );
    foot.position.set(side * width * 0.34, -height * 0.49, -0.14);
    root.add(foot);
  }

  // Rear deployment/throw grip.
  const grip = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.055, 0.065),
    darkSteel,
  );
  grip.position.set(0, 0.12, -0.19);
  root.add(grip);

  // Fine structural details: six low-profile perimeter rivets.
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const lobe = 1 + 0.022 * Math.cos(6 * a);
    const rivet = new THREE.Mesh(
      new THREE.SphereGeometry(0.008, 8, 6),
      edgeSteel,
    );
    rivet.position.set(
      Math.cos(a) * rx * lobe * 0.965,
      Math.sin(a) * ry * lobe * 0.965,
      0.091,
    );
    root.add(rivet);
  }

  // Subtle top and bottom reinforcement tabs.
  for (const side of [-1, 1]) {
    const tab = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.22, 0.045, 0.022),
      darkSteel,
    );
    tab.position.set(0, side * height * 0.345, 0.092);
    root.add(tab);

    const tabMark = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.11, 0.006, 0.006),
      ivoryInk,
    );
    tabMark.position.set(0, side * height * 0.345, 0.106);
    root.add(tabMark);
  }

  // Three restrained vertical reinforcement ribs beneath the painted face.
  for (const xFactor of [-0.42, 0, 0.42]) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, height * 0.48, 0.012),
      green,
    );
    rib.position.set(xFactor * rx, 0, 0.079);
    root.add(rib);
  }

  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  // Decorated face points toward the player's forward direction.
  root.rotation.y = Math.PI;
  return root;
}

/** Creates a softly tapered hand-painted petal in the local XY plane. */
function makePetalShape(width: number, length: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width, length * 0.28, width, length * 0.78, 0, length);
  shape.bezierCurveTo(-width, length * 0.78, -width, length * 0.28, 0, 0);
  return shape;
}
