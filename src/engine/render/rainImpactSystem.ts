import * as THREE from 'three';
import type { IslandWorld } from '../../systems/world/islandWorld.ts';

type Track = <T extends { dispose: () => void }>(item: T) => T;
type PlayerXZ = { x: number; z: number };

export const RAIN_IMPACT_MAX_ACTIVE = 72;
const SPRAY_PER_IMPACT = 5;
const RING_SEGMENTS = 7;
const MAX_LIFETIME = 0.52;

/**
 * Small, irregular rain impacts on nearby land. Each impact is a short spray of
 * tiny droplets plus a broken, expanding micro-ripple; no opaque circular discs.
 * Positions are terrain sampled, deterministic, bounded and player-local in spawn area.
 */
export function createRainImpactSystem(
  world: IslandWorld,
  track: Track,
): {
  group: THREE.Group;
  update: (timeSec: number, rainIntensity: number, playerPos?: PlayerXZ) => void;
} {
  const group = new THREE.Group();
  group.name = 'rain-ground-impacts-irregular-transient-splashes';

  const pointPositions = new Float32Array(RAIN_IMPACT_MAX_ACTIVE * SPRAY_PER_IMPACT * 3);
  const ringPositions = new Float32Array(RAIN_IMPACT_MAX_ACTIVE * RING_SEGMENTS * 2 * 3);
  const centers = new Float32Array(RAIN_IMPACT_MAX_ACTIVE * 3);
  const velocities = new Float32Array(RAIN_IMPACT_MAX_ACTIVE * SPRAY_PER_IMPACT * 3);
  const ages = new Float32Array(RAIN_IMPACT_MAX_ACTIVE);
  const lives = new Float32Array(RAIN_IMPACT_MAX_ACTIVE);
  const radii = new Float32Array(RAIN_IMPACT_MAX_ACTIVE);
  const phases = new Float32Array(RAIN_IMPACT_MAX_ACTIVE);

  let seed = 0x4a17c9;
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pointGeo = track(new THREE.BufferGeometry());
  pointGeo.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3));
  pointGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1600);
  const pointMat = track(new THREE.PointsMaterial({
    color: 0xd7edfa, size: 0.045, transparent: true, opacity: 0.42,
    depthWrite: false, sizeAttenuation: true,
  }));
  const spray = new THREE.Points(pointGeo, pointMat);
  spray.name = 'rain-impact-micro-droplets';

  const ringGeo = track(new THREE.BufferGeometry());
  ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3));
  ringGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1600);
  const ringMat = track(new THREE.LineBasicMaterial({
    color: 0xb9dce9, transparent: true, opacity: 0.2, depthWrite: false,
  }));
  const ripples = new THREE.LineSegments(ringGeo, ringMat);
  ripples.name = 'rain-impact-broken-micro-ripples';
  group.add(spray, ripples);

  let cursor = 0;
  let lastTime = 0;
  let initialized = false;
  let spawnAccumulator = 0;

  const hideSlot = (slot: number): void => {
    const pointStart = slot * SPRAY_PER_IMPACT * 3;
    for (let i = 0; i < SPRAY_PER_IMPACT; i++) pointPositions[pointStart + i * 3 + 1] = -1000;
    const ringStart = slot * RING_SEGMENTS * 6;
    for (let i = 0; i < RING_SEGMENTS * 2; i++) ringPositions[ringStart + i * 3 + 1] = -1000;
  };
  for (let i = 0; i < RAIN_IMPACT_MAX_ACTIVE; i++) hideSlot(i);

  const spawn = (x: number, z: number): boolean => {
    if (world.isWater(x, z)) return false;
    const surface = world.surfaceAt(x, z);
    if (surface === 'river' || surface === 'deepWater' || surface === 'shallowWater') return false;
    const slot = cursor++ % RAIN_IMPACT_MAX_ACTIVE;
    const y = world.terrainHeightAt(x, z) + (surface === 'road' ? 0.16 : 0.045);
    const c = slot * 3;
    centers[c] = x;
    centers[c + 1] = y;
    centers[c + 2] = z;
    ages[slot] = 0;
    lives[slot] = 0.28 + random() * 0.24;
    radii[slot] = 0.07 + random() * 0.09;
    phases[slot] = random() * Math.PI * 2;

    const v = slot * SPRAY_PER_IMPACT * 3;
    for (let i = 0; i < SPRAY_PER_IMPACT; i++) {
      const a = random() * Math.PI * 2;
      const speed = 0.22 + random() * 0.62;
      velocities[v + i * 3] = Math.cos(a) * speed;
      velocities[v + i * 3 + 1] = 0.34 + random() * 0.82;
      velocities[v + i * 3 + 2] = Math.sin(a) * speed;
    }
    return true;
  };

  return {
    group,
    update(timeSec, rainIntensity, playerPos): void {
      const intensity = THREE.MathUtils.clamp(rainIntensity, 0, 1);
      const dt = initialized ? THREE.MathUtils.clamp(timeSec - lastTime, 0, 0.08) : 1 / 60;
      lastTime = timeSec;
      initialized = true;

      if (playerPos && intensity > 0.035) {
        spawnAccumulator = Math.min(8, spawnAccumulator + dt * (12 + intensity * 48));
        let attempts = Math.min(6, Math.floor(spawnAccumulator));
        spawnAccumulator -= attempts;
        while (attempts > 0) {
          attempts--;
          let created = false;
          for (let retry = 0; retry < 5 && !created; retry++) {
            const angle = random() * Math.PI * 2;
            const radius = Math.sqrt(random()) * 46;
            created = spawn(
              playerPos.x + Math.cos(angle) * radius,
              playerPos.z + Math.sin(angle) * radius,
            );
          }
        }
      }

      let active = false;
      for (let slot = 0; slot < RAIN_IMPACT_MAX_ACTIVE; slot++) {
        if (lives[slot] <= 0) continue;
        ages[slot] += dt;
        if (ages[slot] >= lives[slot]) {
          lives[slot] = 0;
          hideSlot(slot);
          continue;
        }
        active = true;
        const age = ages[slot];
        const lifeT = age / lives[slot];
        const c = slot * 3;
        const x = centers[c];
        const y = centers[c + 1];
        const z = centers[c + 2];
        const v = slot * SPRAY_PER_IMPACT * 3;
        const pointStart = slot * SPRAY_PER_IMPACT * 3;
        for (let i = 0; i < SPRAY_PER_IMPACT; i++) {
          const p = pointStart + i * 3;
          const velocity = v + i * 3;
          pointPositions[p] = x + velocities[velocity] * age;
          pointPositions[p + 1] = y + velocities[velocity + 1] * age - 4.9 * age * age;
          pointPositions[p + 2] = z + velocities[velocity + 2] * age;
        }

        const ringStart = slot * RING_SEGMENTS * 6;
        const radius = radii[slot] * (0.35 + lifeT * 1.15);
        const phase = phases[slot];
        for (let segment = 0; segment < RING_SEGMENTS; segment++) {
          const a0 = phase + (segment / RING_SEGMENTS) * Math.PI * 2;
          const a1 = phase + ((segment + 1) / RING_SEGMENTS) * Math.PI * 2;
          const wobble0 = 0.78 + 0.22 * Math.sin(segment * 2.17 + phase);
          const wobble1 = 0.78 + 0.22 * Math.sin((segment + 1) * 2.17 + phase);
          const p = ringStart + segment * 6;
          ringPositions[p] = x + Math.cos(a0) * radius * wobble0;
          ringPositions[p + 1] = y + 0.012 + Math.sin(a0 * 2.1) * 0.003;
          ringPositions[p + 2] = z + Math.sin(a0) * radius * 0.72 * wobble0;
          ringPositions[p + 3] = x + Math.cos(a1) * radius * wobble1;
          ringPositions[p + 4] = y + 0.012 + Math.sin(a1 * 2.1) * 0.003;
          ringPositions[p + 5] = z + Math.sin(a1) * radius * 0.72 * wobble1;
        }
      }

      pointGeo.attributes.position.needsUpdate = true;
      ringGeo.attributes.position.needsUpdate = true;
      pointMat.opacity = 0.22 + intensity * 0.22;
      ringMat.opacity = active ? 0.12 + intensity * 0.1 : 0;
      group.visible = active || intensity > 0.035;
    },
  };
}
