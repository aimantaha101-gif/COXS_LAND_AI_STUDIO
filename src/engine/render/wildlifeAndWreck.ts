import * as THREE from 'three';
import type { IslandWorld } from '../../systems/world/islandWorld.ts';

type BirdRig = { group: THREE.Group; left: THREE.Group; right: THREE.Group; phase: number; speed: number; radius: number; altitude: number; scale: number };

/**
 * Lightweight procedural coastal bird flock and a scenic, partly sand-buried aircraft wreck.
 * Uses shared geometry/materials and no per-bird dynamic shadow maps for mobile performance.
 */
export function createWildlifeAndWreck(parent: THREE.Group, world: IslandWorld): { update: (timeSec: number) => void; dispose: () => void } {
  const shared: Array<THREE.BufferGeometry | THREE.Material> = [];
  const bodyGeo = new THREE.SphereGeometry(0.42, 12, 9);
  const headGeo = new THREE.SphereGeometry(0.19, 10, 8);
  const eyeGeo = new THREE.SphereGeometry(0.035, 6, 5);
  const wingGeo = new THREE.BufferGeometry();
  // Feathered swept wing silhouette with separated primary tips rather than a single flat triangle.
  wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0, 0.72, 0.04, -0.18, 0.46, 0.02, 0.12,
    0, 0, 0, 0.46, 0.02, 0.12, 1.42, -0.08, 0.34,
    0.42, 0.02, 0.10, 1.42, -0.08, 0.34, 1.66, -0.11, 0.48,
    0.42, 0.02, 0.10, 1.66, -0.11, 0.48, 1.25, -0.02, 0.57,
    0.25, 0.02, 0.05, 1.25, -0.02, 0.57, 0.82, 0.04, 0.42,
  ], 3));
  wingGeo.computeVertexNormals();
  const tailGeo = new THREE.ConeGeometry(0.18, 0.82, 7);
  tailGeo.rotateX(Math.PI * 0.5);
  const bellyGeo = new THREE.SphereGeometry(0.34, 10, 7);
  const legGeo = new THREE.CylinderGeometry(0.018, 0.014, 0.24, 5);
  const footGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.12, 4);
  const palettes = [
    { back: 0x59666b, belly: 0xd5d5ca, beak: 0xb6a16d }, // coastal gull
    { back: 0x777263, belly: 0xe1d8c6, beak: 0x8f6948 }, // sand-coloured shorebird
    { back: 0x365b50, belly: 0xc7c9b7, beak: 0x9b6a36 }, // small coastal kingfisher-like bird
  ];
  const birdMats = palettes.map((p) => ({
    back: new THREE.MeshStandardMaterial({ color: p.back, roughness: 0.94 }),
    belly: new THREE.MeshStandardMaterial({ color: p.belly, roughness: 0.96 }),
    beak: new THREE.MeshStandardMaterial({ color: p.beak, roughness: 0.82 }),
  }));
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x151918, roughness: 0.6 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x8b7453, roughness: 0.9 });
  shared.push(bodyGeo, headGeo, eyeGeo, wingGeo, tailGeo, bellyGeo, legGeo, footGeo, eyeMat, legMat);
  birdMats.forEach((m) => shared.push(m.back, m.belly, m.beak));

  const birds: BirdRig[] = [];
  for (let i = 0; i < 18; i++) {
    const species = i % palettes.length;
    const mats = birdMats[species];
    const root = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, mats.back);
    body.scale.set(species === 1 ? 1.02 : 1.15, species === 2 ? 0.58 : 0.68, 0.62);
    root.add(body);
    const head = new THREE.Mesh(headGeo, mats.back);
    head.position.set(species === 2 ? 0.39 : 0.36, 0.13, 0);
    root.add(head);
    const belly = new THREE.Mesh(bellyGeo, mats.belly);
    belly.scale.set(0.86, 0.48, 0.72);
    belly.position.set(-0.02, -0.15, 0);
    root.add(belly);

    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(0.43, 0.19, -0.16);
    eyeR.position.set(0.43, 0.19, 0.16);
    root.add(eyeL, eyeR);

    const beakGeo = new THREE.ConeGeometry(species === 1 ? 0.045 : 0.06, species === 2 ? 0.42 : 0.31, 6);
    const beak = new THREE.Mesh(beakGeo, mats.beak);
    beak.rotation.z = -Math.PI * 0.5;
    beak.position.set(species === 2 ? 0.62 : 0.58, 0.13, 0);
    root.add(beak);

    const left = new THREE.Group();
    const right = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, mats.back);
    const rw = new THREE.Mesh(wingGeo, mats.back);
    left.add(lw);
    right.add(rw);
    left.position.set(0, 0.04, -0.12);
    right.position.set(0, 0.04, 0.12);
    right.rotation.y = Math.PI;
    root.add(left, right);

    const tail = new THREE.Mesh(tailGeo, mats.back);
    tail.position.set(-0.58, -0.02, 0);
    root.add(tail);
    for (let leg = 0; leg < 2; leg++) {
      const l = new THREE.Mesh(legGeo, legMat);
      l.position.set(-0.08, -0.42, leg === 0 ? -0.13 : 0.13);
      root.add(l);
      const foot = new THREE.Mesh(footGeo, legMat);
      foot.rotation.z = Math.PI * 0.5;
      foot.position.set(0.02, -0.53, leg === 0 ? -0.13 : 0.13);
      root.add(foot);
    }

    const scale = (species === 0 ? 0.68 : species === 1 ? 0.5 : 0.43) + (i % 3) * 0.08;
    root.scale.setScalar(scale);
    parent.add(root);
    birds.push({
      group: root, left, right, phase: i * 0.71,
      speed: 0.13 + (i % 4) * 0.026,
      radius: 22 + (i % 6) * 9,
      altitude: 5.5 + (i % 7) * 2.1,
      scale,
    });
  }

  // Scenic beach wreck: the lower fuselage is intentionally embedded in the sand, not floating.
  const wreck = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x77786e, metalness: 0.42, roughness: 0.82 });
  const faded = new THREE.MeshStandardMaterial({ color: 0x9b8e75, metalness: 0.18, roughness: 0.92 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x353b3b, metalness: 0.25, roughness: 0.9 });
  shared.push(metal, faded, dark);
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.18, 18, 12, 1, false), faded);
  fuselage.rotation.z = Math.PI * 0.5;
  fuselage.rotation.x = 0.055;
  fuselage.position.set(0, 0.52, 0);
  wreck.add(fuselage);
  const brokenNose = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.4, 10), metal);
  brokenNose.rotation.z = -Math.PI * 0.5;
  brokenNose.position.set(9.1, 0.1, 0.15);
  wreck.add(brokenNose);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.32, 20), metal);
  wing.position.set(-0.5, 0.72, 0.2);
  wing.rotation.x = -0.035;
  wreck.add(wing);
  const tornWing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 8.5), faded);
  tornWing.position.set(-3.2, 0.28, 10.2);
  tornWing.rotation.x = 0.18;
  tornWing.rotation.z = -0.22;
  wreck.add(tornWing);
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.0, 2.8), metal);
  tailFin.position.set(-8.0, 1.45, 0);
  tailFin.rotation.z = -0.12;
  wreck.add(tailFin);
  const debrisGeo = new THREE.IcosahedronGeometry(0.55, 0);
  shared.push(debrisGeo);
  for (let i = 0; i < 13; i++) {
    const debris = new THREE.Mesh(debrisGeo, i % 2 ? dark : metal);
    debris.position.set(-10 + (i * 1.73) % 19, 0.16, -5 + (i * 2.37) % 12);
    debris.scale.set(0.5 + (i % 3) * 0.3, 0.35, 0.7);
    wreck.add(debris);
  }
  // Broad beach clearing beside the eastern mountain foothill; placement is terrain sampled.
  const wreckX = 300;
  const wreckZ = -250;
  wreck.position.set(wreckX, world.terrainHeightAt(wreckX, wreckZ) + 0.02, wreckZ);
  wreck.rotation.y = -0.34;
  parent.add(wreck);

  return {
    update(timeSec: number): void {
      birds.forEach((bird, i) => {
        const a = timeSec * bird.speed + bird.phase;
        bird.group.position.set(-42 + Math.cos(a) * bird.radius, bird.altitude + Math.sin(a * 1.7) * 1.25, 190 + Math.sin(a) * bird.radius * 0.62);
        bird.group.rotation.y = -a + Math.PI * 0.5;
        bird.group.rotation.z = Math.sin(a * 1.4) * 0.12;
        const flap = Math.sin(timeSec * (5.2 + (i % 3) * 0.65) + bird.phase) * 0.48;
        bird.left.rotation.z = flap;
        bird.right.rotation.z = -flap;
      });
    },
    dispose(): void {
      parent.remove(wreck);
      birds.forEach((bird) => parent.remove(bird.group));
      const sharedSet = new Set<THREE.BufferGeometry | THREE.Material>(shared);
      birds.forEach((bird) => bird.group.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          if (!sharedSet.has(o.geometry)) o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => { if (!sharedSet.has(m)) m.dispose(); });
          else if (!sharedSet.has(o.material)) o.material.dispose();
        }
      }));
      wreck.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          if (!sharedSet.has(o.geometry)) o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => { if (!sharedSet.has(m)) m.dispose(); });
          else if (!sharedSet.has(o.material)) o.material.dispose();
        }
      });
      shared.forEach((item) => item.dispose());
    },
  };
}
