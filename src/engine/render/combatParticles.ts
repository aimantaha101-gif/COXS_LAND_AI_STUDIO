import * as THREE from 'three';
import type { CombatVector3, ImpactSurfaceFamily } from '../../core/combatContracts.ts';
import { getBulletImpactProfile } from '../../systems/combat/impactVfxProfiles.ts';
import { getBloodVfxProfile } from '../../systems/combat/bloodVfxProfiles.ts';
import type { CombatHitEvent, CombatVfxImpactEvent } from '../../core/combatContracts.ts';
import { BloodWoundScheduler } from '../../systems/combat/bloodWoundScheduler.ts';
import { BloodGroundMarkLedger, type BloodMarkSurface } from '../../systems/combat/bloodGroundMarks.ts';
import type { IslandWorld } from '../../systems/world/islandWorld.ts';

type Particle = {
  active: boolean;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  age: number;
  lifetime: number;
  size: number;
  color: THREE.Color;
  gravity: number;
  blood: boolean;
  targetId: string | null;
};

const SURFACE_COLORS: Record<ImpactSurfaceFamily, number> = {
  flesh: 0x8e2e32, cloth: 0x7d5550, metal: 0xffb347, wood: 0x9a6a3a,
  stone: 0x9a9a94, sand: 0xc9ad78, soil: 0x806447, water: 0x80c9e8,
  vegetation: 0x6e9b55, glass: 0x9be6ed, concrete: 0xa5a7a8, unknown: 0xb8b8b8,
};

function normalized(v: CombatVector3): THREE.Vector3 {
  const out = new THREE.Vector3(v.x, v.y, v.z);
  return out.lengthSq() > 1e-8 ? out.normalize() : new THREE.Vector3(0, 1, 0);
}

/** Shared instanced particle pool for low-overhead surface impacts and restrained blood droplets. */
export class CombatParticlePool {
  private readonly mesh: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private readonly scene: THREE.Scene;
  private readonly world: IslandWorld;
  private readonly particles: Particle[];
  private readonly blood = new BloodWoundScheduler();
  private readonly groundMarks = new BloodGroundMarkLedger();
  private readonly markMesh: THREE.InstancedMesh;
  private markSequence = 0;
  private cursor = 0;
  private disposed = false;

  constructor(scene: THREE.Scene, world: IslandWorld, capacity = 240) {
    this.scene = scene;
    this.world = world;
    const geometry = new THREE.SphereGeometry(0.035, 5, 4);
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false,
    });
    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);
    this.mesh.frustumCulled = false;
    this.mesh.count = capacity;
    this.particles = Array.from({ length: capacity }, () => ({
      active: false,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      age: 0,
      lifetime: 0.1,
      size: 0,
      color: new THREE.Color(0xffffff),
      gravity: 0,
      blood: false,
      targetId: null,
    }));
    for (let i = 0; i < capacity; i++) {
      this.dummy.position.set(0, -10000, 0);
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    scene.add(this.mesh);
    this.markMesh = new THREE.InstancedMesh(
      new THREE.CircleGeometry(1, 12),
      new THREE.MeshBasicMaterial({ color: 0x7b101a, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }),
      96,
    );
    this.markMesh.frustumCulled = false;
    this.markMesh.count = 96;
    for (let i = 0; i < 96; i++) {
      this.dummy.position.set(0, -10000, 0);
      this.dummy.rotation.set(-Math.PI / 2, 0, 0);
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.markMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.markMesh.instanceMatrix.needsUpdate = true;
    scene.add(this.markMesh);
  }

  spawnImpact(event: CombatVfxImpactEvent): void {
    const profile = getBulletImpactProfile(event.materialFamily);
    this.spawnBurst(
      event.position,
      event.normal,
      profile.particleBudget,
      profile.lifetimeSeconds,
      SURFACE_COLORS[event.materialFamily],
      event.materialFamily === 'metal' || event.materialFamily === 'glass' ? 3.2 : 1.8,
      event.materialFamily === 'water' ? 1.15 : 0.82,
      event.materialFamily === 'water' ? 2.2 : 5.5,
      0.78,
    );
  }

  spawnBloodHit(event: CombatHitEvent): void {
    if (event.damageApplied <= 0) return;
    const profile = getBloodVfxProfile(event.bodyPart, event.damageApplied, event.lethal);
    this.spawnBurst(
      event.hitPoint,
      event.incomingDirection,
      profile.burstParticles,
      0.58,
      0x8e111c,
      profile.spraySpeed,
      profile.dropletScale * 0.72,
      5.2,
      profile.sprayConeRadians,
      true,
      event.targetId,
    );
  }

  update(dtSeconds: number, simTime: number, targetPositions: ReadonlyMap<string, CombatVector3>): void {
    if (this.disposed) return;
    const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
    const drips = this.blood.update(dt, targetPositions);
    for (const drip of drips) {
      this.spawnParticle(
        new THREE.Vector3(drip.position.x, drip.position.y, drip.position.z),
        new THREE.Vector3(drip.velocity.x, drip.velocity.y, drip.velocity.z),
        drip.lifetimeSeconds,
        0x8e111c,
        0.026 * drip.scale,
        5.2,
        true,
        drip.targetId,
      );
    }

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) {
        this.dummy.position.set(0, -10000, 0);
        this.dummy.scale.setScalar(0);
      } else {
        p.age += dt;
        if (p.age >= p.lifetime) {
          p.active = false;
          this.dummy.position.set(0, -10000, 0);
          this.dummy.scale.setScalar(0);
        } else {
          p.velocity.y -= p.gravity * dt;
          p.velocity.multiplyScalar(Math.max(0, 1 - dt * 1.25));
          p.position.addScaledVector(p.velocity, dt);
          if (p.blood) {
            const groundY = this.world.terrainHeightAt(p.position.x, p.position.z);
            if (p.position.y <= groundY + 0.025) {
              const surface = this.toBloodSurface(this.world.surfaceAt(p.position.x, p.position.z));
              this.groundMarks.add({
                id: `blood-mark-${this.markSequence++}`,
                targetId: p.targetId ?? 'unknown-target',
                position: { x: p.position.x, y: groundY + 0.012, z: p.position.z },
                surface,
                scale: p.size * 2.8,
                createdAtSeconds: simTime,
              });
              p.active = false;
              this.dummy.position.set(0, -10000, 0);
              this.dummy.scale.setScalar(0);
            }
          }
          if (p.active) {
            const fade = 1 - p.age / p.lifetime;
            this.dummy.position.copy(p.position);
            this.dummy.scale.setScalar(p.size * Math.max(0.08, fade));
            p.color.multiplyScalar(0.999);
            this.mesh.setColorAt(i, p.color);
          }
        }
      }
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    const marks = this.groundMarks.visibleAt(simTime);
    for (let i = 0; i < 96; i++) {
      const mark = marks[i];
      if (!mark) {
        this.dummy.position.set(0, -10000, 0);
        this.dummy.rotation.set(-Math.PI / 2, 0, 0);
        this.dummy.scale.setScalar(0);
      } else {
        this.dummy.position.set(mark.position.x, mark.position.y, mark.position.z);
        this.dummy.rotation.set(-Math.PI / 2, 0, 0);
        this.dummy.scale.setScalar(mark.scale * Math.sqrt(mark.opacity));
        this.markMesh.setColorAt(i, new THREE.Color(0x7b101a).multiplyScalar(mark.opacity));
      }
      this.dummy.updateMatrix();
      this.markMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.markMesh.instanceMatrix.needsUpdate = true;
    if (this.markMesh.instanceColor) this.markMesh.instanceColor.needsUpdate = true;
  }

  startBloodWound(event: CombatHitEvent, targetPosition: CombatVector3, simTime: number): void {
    const plan = this.blood.startHit({ hit: event, targetPosition, startedAtSeconds: simTime });
    if (!plan) return;
  }

  removeTarget(targetId: string): void {
    this.blood.removeTarget(targetId);
  }

  clear(): void {
    this.blood.clear();
    this.groundMarks.clear();
    for (const p of this.particles) p.active = false;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.clear();
    this.scene.remove(this.mesh);
    this.scene.remove(this.markMesh);
    this.mesh.geometry.dispose();
    this.markMesh.geometry.dispose();
    const materials = Array.isArray(this.mesh.material) ? this.mesh.material : [this.mesh.material];
    for (const material of materials) material.dispose();
    const markMaterials = Array.isArray(this.markMesh.material) ? this.markMesh.material : [this.markMesh.material];
    for (const material of markMaterials) material.dispose();
  }

  private spawnBurst(
    point: CombatVector3,
    axis: CombatVector3,
    count: number,
    lifetime: number,
    color: number,
    speed: number,
    size: number,
    gravity: number,
    coneRadians: number,
    blood = false,
    targetId: string | null = null,
  ): void {
    const direction = normalized(axis);
    const tangent = new THREE.Vector3().crossVectors(direction, Math.abs(direction.y) < 0.88 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize();
    const bitangent = new THREE.Vector3().crossVectors(direction, tangent).normalize();
    for (let i = 0; i < count; i++) {
      const angle = i * 2.399963229728653;
      const radial = Math.sqrt((i + 0.5) / Math.max(1, count));
      const spread = Math.tan(coneRadians) * radial;
      const velocity = direction.clone()
        .addScaledVector(tangent, Math.cos(angle) * spread)
        .addScaledVector(bitangent, Math.sin(angle) * spread)
        .normalize()
        .multiplyScalar(speed * (0.68 + ((i * 37) % 29) / 48));
      this.spawnParticle(new THREE.Vector3(point.x, point.y, point.z), velocity, lifetime, color, size, gravity, blood, targetId);
    }
  }

  private spawnParticle(position: THREE.Vector3, velocity: THREE.Vector3, lifetime: number, color: number, size: number, gravity: number, blood = false, targetId: string | null = null): void {
    const p = this.particles[this.cursor];
    this.cursor = (this.cursor + 1) % this.particles.length;
    p.active = true;
    p.position.copy(position);
    p.velocity.copy(velocity);
    p.age = 0;
    p.lifetime = Math.max(0.08, lifetime);
    p.size = Math.max(0.006, size);
    p.color.setHex(color);
    p.gravity = gravity;
    p.blood = blood;
    p.targetId = targetId;
  }

  private toBloodSurface(surface: ReturnType<IslandWorld['surfaceAt']>): BloodMarkSurface {
    if (surface === 'beach') return 'sand';
    if (surface === 'rock') return 'stone';
    if (surface === 'road' || surface === 'campPad') return 'concrete';
    if (surface === 'river' || surface === 'deepWater' || surface === 'shallowWater') return 'water';
    return 'soil';
  }
}
