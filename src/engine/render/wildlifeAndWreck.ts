import * as THREE from 'three';
import type { IslandWorld } from '../../systems/world/islandWorld.ts';

type BirdRig = { group: THREE.Group; left: THREE.Group; right: THREE.Group; phase: number; speed: number; radius: number; altitude: number; scale: number };

/**
 * Lightweight procedural coastal bird flock and a scenic, partly sand-buried aircraft wreck.
 * Uses shared geometry/materials and no per-bird dynamic shadow maps for mobile performance.
 */
export function createWildlifeAndWreck(parent: THREE.Group, world: IslandWorld): { update: (timeSec: number) => void; dispose: () => void } {
  const shared: Array<THREE.BufferGeometry | THREE.Material> = [];
  const bodyGeo = new THREE.SphereGeometry(0.42, 8, 6);
  const headGeo = new THREE.SphereGeometry(0.2, 7, 5);
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0, 1.55, 0.03, -0.22, 0.42, 0.02, 0.12,
    0, 0, 0, 0.42, 0.02, 0.12, 1.3, -0.08, 0.3,
  ], 3));
  wingGeo.computeVertexNormals();
  const tailGeo = new THREE.ConeGeometry(0.22, 0.72, 5);
  tailGeo.rotateX(Math.PI * 0.5);
  const featherMat = new THREE.MeshStandardMaterial({ color: 0x303b43, roughness: 0.96, side: THREE.DoubleSide });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0x9da9a9, roughness: 0.95 });
  shared.push(bodyGeo, headGeo, wingGeo, tailGeo, featherMat, bellyMat);

  const birds: BirdRig[] = [];
  for (let i = 0; i < 9; i++) {
    const root = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, featherMat);
    body.scale.set(1.15, 0.68, 0.62);
    root.add(body);
    const head = new THREE.Mesh(headGeo, featherMat);
    head.position.set(0.36, 0.13, 0);
    root.add(head);
    const belly = new THREE.Mesh(bodyGeo, bellyMat);
    belly.scale.set(0.78, 0.34, 0.48);
    belly.position.set(-0.02, -0.16, 0);
    root.add(belly);
    const beakGeo = new THREE.ConeGeometry(0.075, 0.3, 5);
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xb98b4a, roughness: 0.85 });
    const beak = new THREE.Mesh(beakGeo, beakMat);
    beak.rotation.z = -Math.PI * 0.5;
    beak.position.set(0.58, 0.13, 0);
    root.add(beak);
    const left = new THREE.Group();
    const right = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, featherMat);
    const rw = new THREE.Mesh(wingGeo, featherMat);
    left.add(lw);
    right.add(rw);
    left.position.set(0, 0.04, -0.12);
    right.position.set(0, 0.04, 0.12);
    right.rotation.y = Math.PI;
    root.add(left, right);
    const tail = new THREE.Mesh(tailGeo, featherMat);
    tail.position.set(-0.58, -0.02, 0);
    root.add(tail);
    const scale = 0.72 + (i % 4) * 0.17;
    root.scale.setScalar(scale);
    parent.add(root);
    birds.push({ group: root, left, right, phase: i * 0.71, speed: 0.16 + (i % 3) * 0.035, radius: 34 + (i % 4) * 13, altitude: 19 + (i % 5) * 4.2, scale });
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
      shared.forEach((item) => item.dispose());
      birds.forEach((bird) => bird.group.traverse((o) => {
        if (o instanceof THREE.Mesh && o.geometry !== bodyGeo && o.geometry !== headGeo && o.geometry !== wingGeo) {
          o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else if (o.material !== featherMat && o.material !== bellyMat) o.material.dispose();
        }
      }));
      wreck.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else if (o.material !== metal && o.material !== faded && o.material !== dark) o.material.dispose();
        }
      });
    },
  };
}
