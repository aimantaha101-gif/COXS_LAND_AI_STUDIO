import * as THREE from 'three';
import type { IslandWorld } from '../../systems/world/islandWorld.ts';

type BirdRig = {
  group: THREE.Group;
  left: THREE.Group;
  right: THREE.Group;
  phase: number;
  speed: number;
  radius: number;
  altitude: number;
  scale: number;
  habitatX: number;
  habitatZ: number;
  perchX: number;
  perchZ: number;
  perchHeight: number;
  cycleSeconds: number;
  species: 'parrot' | 'shalik' | 'crow' | 'kite' | 'elaiMyna';
};

export const BANGLADESH_BIRD_POPULATION = { parrot: 15, shalik: 15, crow: 10, kite: 10, elaiMyna: 5 } as const;

/**
 * Five-species Bangladesh bird population with habitat-local flight, perching and takeoff/
 * landing cycles. Geometry/materials are shared; the 55 birds are lightweight rigs.
 */
export function createWildlifeAndWreck(parent: THREE.Group, world: IslandWorld): { update: (timeSec: number) => void; dispose: () => void } {
  const shared: Array<THREE.BufferGeometry | THREE.Material> = [];
  const bodyGeo = new THREE.SphereGeometry(0.42, 12, 9);
  const headGeo = new THREE.SphereGeometry(0.19, 10, 8);
  const eyeGeo = new THREE.SphereGeometry(0.035, 6, 5);
  const patchGeo = new THREE.SphereGeometry(0.23, 8, 6);
  const wingGeo = new THREE.BufferGeometry();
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
    { species: 'parrot' as const, back: 0x31934a, belly: 0xc8d75a, beak: 0xe0a52f, accent: 0xd74a35, scale: 0.58 },
    { species: 'shalik' as const, back: 0x252b2b, belly: 0x9a8b6c, beak: 0xe2b638, accent: 0xc4a65b, scale: 0.5 },
    { species: 'crow' as const, back: 0x20282b, belly: 0x3c4446, beak: 0x343b3b, accent: 0x5a6263, scale: 0.62 },
    { species: 'kite' as const, back: 0x77604a, belly: 0xb7a486, beak: 0x4a3326, accent: 0x8a6b4d, scale: 0.9 },
    { species: 'elaiMyna' as const, back: 0x6b4e35, belly: 0xc4b58e, beak: 0xd5a72f, accent: 0xe3c55a, scale: 0.53 },
  ];
  const birdMats = palettes.map((p) => ({
    back: new THREE.MeshStandardMaterial({ color: p.back, roughness: 0.94 }),
    belly: new THREE.MeshStandardMaterial({ color: p.belly, roughness: 0.96 }),
    beak: new THREE.MeshStandardMaterial({ color: p.beak, roughness: 0.82 }),
    accent: new THREE.MeshStandardMaterial({ color: p.accent, roughness: 0.9 }),
  }));
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x151918, roughness: 0.6 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x8b7453, roughness: 0.9 });
  shared.push(bodyGeo, headGeo, eyeGeo, patchGeo, wingGeo, tailGeo, bellyGeo, legGeo, footGeo, eyeMat, legMat);
  birdMats.forEach((m) => shared.push(m.back, m.belly, m.beak, m.accent));

  const birds: BirdRig[] = [];
  const counts = [BANGLADESH_BIRD_POPULATION.parrot, BANGLADESH_BIRD_POPULATION.shalik, BANGLADESH_BIRD_POPULATION.crow, BANGLADESH_BIRD_POPULATION.kite, BANGLADESH_BIRD_POPULATION.elaiMyna];
  const habitat = [
    { x: 105, z: -235, radius: 34, altitude: 11 },
    { x: -110, z: -200, radius: 27, altitude: 7 },
    { x: 50, z: 135, radius: 44, altitude: 9 },
    { x: 20, z: 65, radius: 76, altitude: 23 },
    { x: -92, z: -184, radius: 30, altitude: 8 },
  ];
  let globalIndex = 0;
  for (let speciesIndex = 0; speciesIndex < palettes.length; speciesIndex++) {
    const palette = palettes[speciesIndex];
    const mats = birdMats[speciesIndex];
    const zone = habitat[speciesIndex];
    for (let i = 0; i < counts[speciesIndex]; i++, globalIndex++) {
      const root = new THREE.Group();
      root.name = `wildlife-bird-${palette.species}-${i + 1}`;
      const body = new THREE.Mesh(bodyGeo, mats.back);
      body.scale.set(palette.species === 'kite' ? 1.45 : 1.15, palette.species === 'parrot' ? 0.78 : 0.68, 0.62);
      root.add(body);
      const head = new THREE.Mesh(headGeo, mats.back);
      head.position.set(palette.species === 'kite' ? 0.49 : 0.36, 0.13, 0);
      root.add(head);
      const belly = new THREE.Mesh(bellyGeo, mats.belly);
      belly.scale.set(0.86, 0.48, 0.72);
      belly.position.set(-0.02, -0.15, 0);
      root.add(belly);
      if (palette.species === 'parrot' || palette.species === 'shalik' || palette.species === 'elaiMyna') {
        const patch = new THREE.Mesh(patchGeo, mats.accent);
        patch.scale.set(0.52, 0.72, 0.38);
        patch.position.set(-0.1, 0.12, 0.29);
        root.add(patch);
      }
      const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
      const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
      eyeL.position.set(0.43, 0.19, -0.16);
      eyeR.position.set(0.43, 0.19, 0.16);
      root.add(eyeL, eyeR);
      const beakGeo = new THREE.ConeGeometry(palette.species === 'kite' ? 0.07 : 0.055, palette.species === 'parrot' ? 0.28 : 0.34, 7);
      const beak = new THREE.Mesh(beakGeo, mats.beak);
      beak.rotation.z = -Math.PI * 0.5;
      beak.position.set(palette.species === 'kite' ? 0.69 : 0.58, 0.13, 0);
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
      const scale = palette.scale * (0.88 + (i % 5) * 0.055);
      root.scale.setScalar(scale);
      parent.add(root);
      const perchAngle = (i * 2.399963 + speciesIndex * 0.7);
      const perchRadius = 8 + (i % 6) * 3.2;
      const perchX = zone.x + Math.cos(perchAngle) * perchRadius;
      const perchZ = zone.z + Math.sin(perchAngle) * perchRadius;
      birds.push({
        group: root, left, right, phase: globalIndex * 1.31,
        speed: palette.species === 'kite' ? 0.075 + (i % 4) * 0.012 : 0.14 + (i % 4) * 0.025,
        radius: zone.radius + (i % 5) * 4.2,
        altitude: zone.altitude + (i % 6) * (palette.species === 'kite' ? 2.4 : 1.15),
        scale, habitatX: zone.x, habitatZ: zone.z, perchX, perchZ,
        perchHeight: 2.2 + (i % 4) * 0.72, cycleSeconds: 18 + (i % 5) * 2.5,
        species: palette.species,
      });
    }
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
        const cycle = (timeSec + bird.phase) % bird.cycleSeconds;
        const perched = cycle < 5.8;
        if (perched) {
          const ground = world.terrainHeightAt(bird.perchX, bird.perchZ);
          bird.group.position.set(
            bird.perchX,
            ground + bird.perchHeight + Math.sin(timeSec * 2.1 + bird.phase) * 0.035,
            bird.perchZ,
          );
          bird.group.rotation.y = bird.phase * 0.18 + Math.sin(timeSec * 0.7 + bird.phase) * 0.24;
          bird.group.rotation.z = 0;
          const fold = Math.sin(timeSec * 1.4 + bird.phase) * 0.035;
          bird.left.rotation.z = fold;
          bird.right.rotation.z = -fold;
        } else {
          const flightT = (cycle - 5.8) / (bird.cycleSeconds - 5.8);
          const a = timeSec * bird.speed + bird.phase + flightT * Math.PI * 0.4;
          const takeoff = Math.min(1, (cycle - 5.8) / 1.2);
          const landing = Math.min(1, (bird.cycleSeconds - cycle) / 1.4);
          const flightBlend = Math.min(takeoff, landing);
          const ground = world.terrainHeightAt(bird.perchX, bird.perchZ);
          const orbitX = bird.habitatX + Math.cos(a) * bird.radius;
          const orbitZ = bird.habitatZ + Math.sin(a * 0.82) * bird.radius * 0.72;
          const orbitY = bird.altitude + Math.sin(a * 1.7) * (bird.species === 'kite' ? 3.2 : 1.25);
          bird.group.position.set(
            THREE.MathUtils.lerp(bird.perchX, orbitX, flightBlend),
            THREE.MathUtils.lerp(ground + bird.perchHeight, orbitY, flightBlend),
            THREE.MathUtils.lerp(bird.perchZ, orbitZ, flightBlend),
          );
          bird.group.rotation.y = -a + Math.PI * 0.5;
          bird.group.rotation.z = Math.sin(a * 1.4) * (bird.species === 'kite' ? 0.07 : 0.13);
          const flap = bird.species === 'kite'
            ? Math.sin(timeSec * 2.2 + bird.phase) * 0.12
            : Math.sin(timeSec * (5.0 + (i % 3) * 0.65) + bird.phase) * 0.48;
          bird.left.rotation.z = flap;
          bird.right.rotation.z = -flap;
        }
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
