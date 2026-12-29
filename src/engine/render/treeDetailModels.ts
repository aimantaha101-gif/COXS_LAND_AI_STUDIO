import * as THREE from 'three';

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const geometries = parts.map((geometry) => geometry.index ? geometry.toNonIndexed() : geometry);
  const total = geometries.reduce((sum, geometry) => sum + geometry.attributes.position.count, 0);
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  let offset = 0;
  for (const geometry of geometries) {
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    const count = geometry.attributes.position.count;
    positions.set(geometry.attributes.position.array as Float32Array, offset * 3);
    normals.set(geometry.attributes.normal.array as Float32Array, offset * 3);
    if (geometry.attributes.color) colors.set(geometry.attributes.color.array as Float32Array, offset * 3);
    else {
      for (let i = 0; i < count; i++) {
        colors[(offset + i) * 3] = 1;
        colors[(offset + i) * 3 + 1] = 1;
        colors[(offset + i) * 3 + 2] = 1;
      }
    }
    offset += count;
    geometry.dispose();
  }
  const result = new THREE.BufferGeometry();
  result.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  result.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  result.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return result;
}

function tube(points: THREE.Vector3[], radius: number, radial = 5): THREE.BufferGeometry {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), Math.max(5, points.length * 4), radius, radial, false);
}

/** Elliptic, tapered leaf with a raised midrib and subtle curved cross-section. */
function leafGeometry(length: number, width: number, colorA: number, colorB: number): THREE.BufferGeometry {
  const rows = 6;
  const columns = 4;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const a = new THREE.Color(colorA);
  const b = new THREE.Color(colorB);
  const c = new THREE.Color();
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const halfWidth = Math.pow(Math.sin(Math.PI * t), 0.78) * width * 0.5;
    for (let col = 0; col <= columns; col++) {
      const u = (col / columns) * 2 - 1;
      const x = u * halfWidth;
      const y = t * length;
      const z = (1 - Math.abs(u)) * 0.035 + Math.sin(t * Math.PI) * 0.025;
      positions.push(x, y, z);
      c.lerpColors(a, b, t * 0.72 + Math.abs(u) * 0.08);
      colors.push(c.r, c.g, c.b);
      if (row < rows && col < columns) {
        const i = row * (columns + 1) + col;
        indices.push(i, i + columns + 1, i + 1, i + 1, i + columns + 1, i + columns + 2);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function buildDetailedBanyanTree(): { trunkGeo: THREE.BufferGeometry; canopyGeo: THREE.BufferGeometry } {
  const trunkParts: THREE.BufferGeometry[] = [];
  const leafParts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 2.0, 0.02),
    new THREE.Vector3(-0.08, 4.4, -0.03),
    new THREE.Vector3(0.02, 6.3, 0.04),
  ]);
  trunkParts.push(tube(trunk.getPoints(12), 0.62, 8));

  // Buttress roots and hanging aerial roots give the banyan a grounded, unmistakable structure.
  for (let i = 0; i < 7; i++) {
    const angle = i * 2.399963;
    const rootEnd = new THREE.Vector3(Math.cos(angle) * (1.8 + (i % 3) * 0.32), 0.08, Math.sin(angle) * (1.8 + (i % 3) * 0.32));
    trunkParts.push(tube([
      new THREE.Vector3(0, 1.8 + (i % 2) * 0.35, 0),
      new THREE.Vector3(rootEnd.x * 0.42, 0.85, rootEnd.z * 0.42),
      rootEnd,
    ], 0.12 + (i % 3) * 0.025, 5));
  }

  // Wide, irregular primary limbs; each supports visible twigs and clustered elliptic leaves.
  for (let branch = 0; branch < 9; branch++) {
    const angle = branch * 2.399963;
    const level = 3.7 + (branch % 4) * 0.48;
    const reach = 2.2 + (branch % 3) * 0.42;
    const base = new THREE.Vector3(Math.cos(angle) * 0.22, level, Math.sin(angle) * 0.22);
    const mid = new THREE.Vector3(Math.cos(angle) * reach * 0.58, level + 0.72 - (branch % 2) * 0.32, Math.sin(angle) * reach * 0.58);
    const tip = new THREE.Vector3(Math.cos(angle) * reach, level + 0.42, Math.sin(angle) * reach);
    trunkParts.push(tube([base, mid, tip], 0.105 - (branch % 3) * 0.012, 5));

    for (let twig = 0; twig < 5; twig++) {
      const t = 0.34 + twig * 0.13;
      const anchor = base.clone().lerp(tip, t);
      const twigAngle = angle + (twig % 2 === 0 ? 1 : -1) * (0.42 + twig * 0.08);
      const twigTip = anchor.clone().add(new THREE.Vector3(Math.cos(twigAngle) * 0.82, 0.34 + (twig % 3) * 0.12, Math.sin(twigAngle) * 0.82));
      trunkParts.push(tube([anchor, anchor.clone().lerp(twigTip, 0.52), twigTip], 0.026, 4));
      for (let cluster = 0; cluster < 3; cluster++) {
        const leafAnchor = anchor.clone().lerp(twigTip, 0.24 + cluster * 0.27);
        for (let side = -1; side <= 1; side++) {
          const geo = leafGeometry(0.34 + ((branch + twig + cluster) % 3) * 0.045, 0.16, 0x285d2d, 0x79a64d);
          geo.rotateZ(side * 0.78 + Math.sin(branch + twig) * 0.12);
          geo.rotateX(0.58 + (cluster % 2) * 0.18);
          geo.rotateY(twigAngle + side * 0.45);
          geo.translate(
            leafAnchor.x + Math.cos(twigAngle + side) * 0.12,
            leafAnchor.y + side * 0.08,
            leafAnchor.z + Math.sin(twigAngle + side) * 0.12,
          );
          leafParts.push(geo);
        }
      }
    }
  }

  // A small number of aerial roots descend from outer limbs, not a uniform curtain.
  for (let i = 0; i < 5; i++) {
    const angle = i * 2.399963 + 0.4;
    const x = Math.cos(angle) * (2.1 + (i % 2) * 0.45);
    const z = Math.sin(angle) * (2.1 + (i % 2) * 0.45);
    trunkParts.push(tube([
      new THREE.Vector3(x * 0.76, 5.6 + (i % 2) * 0.35, z * 0.76),
      new THREE.Vector3(x, 3.1, z),
      new THREE.Vector3(x * 1.08, 0.12, z * 1.08),
    ], 0.035, 4));
  }

  return { trunkGeo: merge(trunkParts), canopyGeo: merge(leafParts) };
}

export function buildDetailedBambooTree(): { culmGeo: THREE.BufferGeometry; leafGeo: THREE.BufferGeometry } {
  const culms: THREE.BufferGeometry[] = [];
  const leaves: THREE.BufferGeometry[] = [];
  const clumpCount = 9;
  for (let culm = 0; culm < clumpCount; culm++) {
    const angle = culm * 2.399963;
    const radius = 0.28 + (culm % 3) * 0.22;
    const height = 7.0 + (culm % 4) * 0.62;
    const lean = (culm % 2 === 0 ? 1 : -1) * (0.12 + (culm % 3) * 0.035);
    const base = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    const top = new THREE.Vector3(base.x + lean, height, base.z - lean * 0.35);
    const curve = new THREE.CatmullRomCurve3([
      base,
      new THREE.Vector3(base.x + lean * 0.28, height * 0.34, base.z),
      new THREE.Vector3(base.x + lean * 0.72, height * 0.72, base.z - lean * 0.18),
      top,
    ]);
    culms.push(new THREE.TubeGeometry(curve, 24, 0.075, 7, false));

    // Visible raised node rings and alternating branchlets at real culm nodes.
    for (let node = 1; node <= 6; node++) {
      const t = node / 7;
      const p = curve.getPointAt(t);
      const ring = new THREE.TorusGeometry(0.078, 0.012, 4, 8);
      ring.rotateX(Math.PI / 2);
      ring.translate(p.x, p.y, p.z);
      culms.push(ring);

      if (node >= 5) {
        for (let spray = 0; spray < 3; spray++) {
          const side = spray - 1;
          const yaw = angle + side * 0.82 + node * 0.23;
          const twigTip = p.clone().add(new THREE.Vector3(Math.cos(yaw) * 0.72, 0.32 + spray * 0.08, Math.sin(yaw) * 0.72));
          culms.push(tube([p, p.clone().lerp(twigTip, 0.55), twigTip], 0.018, 4));
          for (let leaf = 0; leaf < 4; leaf++) {
            const anchor = p.clone().lerp(twigTip, 0.22 + leaf * 0.19);
            const blade = leafGeometry(0.32 + (leaf % 2) * 0.07, 0.075, 0x315f2b, 0x82a94f);
            blade.rotateZ((leaf % 2 === 0 ? 1 : -1) * 0.92);
            blade.rotateX(0.92);
            blade.rotateY(yaw + leaf * 0.16);
            blade.translate(anchor.x, anchor.y, anchor.z);
            leaves.push(blade);
          }
        }
      }
    }
  }
  return { culmGeo: merge(culms), leafGeo: merge(leaves) };
}

export type BroadleafTreeKind = 'rainTree' | 'koroi' | 'arjun';

/** Branch-led canopy builders for Bangladesh broadleaf species beyond mango and jackfruit. */
export function buildDetailedCanopyTree(kind: BroadleafTreeKind): { trunkGeo: THREE.BufferGeometry; leafGeo: THREE.BufferGeometry } {
  const trunkParts: THREE.BufferGeometry[] = [];
  const leafParts: THREE.BufferGeometry[] = [];
  const height = kind === 'rainTree' ? 8.8 : kind === 'koroi' ? 8.0 : 8.6;
  const spread = kind === 'rainTree' ? 3.45 : kind === 'koroi' ? 3.0 : 2.45;
  const main = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, height * 0.28, 0.02),
    new THREE.Vector3(-0.08, height * 0.62, -0.03),
    new THREE.Vector3(0.02, height, 0.04),
  ]);
  trunkParts.push(tube(main.getPoints(14), kind === 'arjun' ? 0.28 : 0.24, 7));

  const branchCount = kind === 'rainTree' ? 10 : 8;
  for (let branch = 0; branch < branchCount; branch++) {
    const angle = branch * 2.399963;
    const level = height * (kind === 'rainTree' ? 0.58 : 0.55) + (branch % 3) * 0.42;
    const reach = spread * (0.72 + (branch % 4) * 0.09);
    const base = new THREE.Vector3(Math.cos(angle) * 0.12, level, Math.sin(angle) * 0.12);
    const mid = new THREE.Vector3(Math.cos(angle) * reach * 0.58, level + (kind === 'arjun' ? 0.95 : 0.32), Math.sin(angle) * reach * 0.58);
    const tip = new THREE.Vector3(Math.cos(angle) * reach, level + (kind === 'rainTree' ? -0.18 : 0.42), Math.sin(angle) * reach);
    trunkParts.push(tube([base, mid, tip], 0.085 - (branch % 3) * 0.012, 5));

    for (let twig = 0; twig < 4; twig++) {
      const t = 0.28 + twig * 0.19;
      const anchor = base.clone().lerp(tip, t);
      const twigYaw = angle + (twig % 2 === 0 ? 1 : -1) * (0.38 + twig * 0.11);
      const twigLength = kind === 'rainTree' ? 0.92 : kind === 'koroi' ? 0.76 : 0.64;
      const twigTip = anchor.clone().add(new THREE.Vector3(Math.cos(twigYaw) * twigLength, 0.22 + (twig % 2) * 0.12, Math.sin(twigYaw) * twigLength));
      trunkParts.push(tube([anchor, anchor.clone().lerp(twigTip, 0.5), twigTip], 0.022, 4));

      // Rain tree and Koroi use visibly compound leaflets along the twig; Arjun uses
      // broader simple elliptic leaves. Every leaflet is a separate shaped mesh.
      const leafletCount = kind === 'rainTree' ? 7 : kind === 'koroi' ? 5 : 4;
      for (let leaflet = 0; leaflet < leafletCount; leaflet++) {
        const leafT = 0.12 + leaflet * (0.76 / Math.max(1, leafletCount - 1));
        const leafAnchor = anchor.clone().lerp(twigTip, leafT);
        const sides = kind === 'arjun' ? [0] : [-1, 1];
        for (const side of sides) {
          const len = kind === 'arjun' ? 0.42 : kind === 'rainTree' ? 0.19 : 0.25;
          const width = kind === 'arjun' ? 0.18 : kind === 'rainTree' ? 0.085 : 0.11;
          const leaf = leafGeometry(len, width,
            kind === 'arjun' ? 0x285b30 : 0x24542a,
            kind === 'arjun' ? 0x79a64c : 0x80a84f);
          leaf.rotateZ(side * (kind === 'arjun' ? 0.42 : 0.88));
          leaf.rotateX(kind === 'rainTree' ? 0.72 : 0.58);
          leaf.rotateY(twigYaw + side * 0.18);
          leaf.translate(leafAnchor.x, leafAnchor.y + side * 0.045, leafAnchor.z);
          leafParts.push(leaf);
        }
      }
    }
  }
  return { trunkGeo: merge(trunkParts), leafGeo: merge(leafParts) };
}
