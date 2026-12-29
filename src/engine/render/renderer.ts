// Only src/engine/render imports Three.js. It displays game state and never changes it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { QualityProfile } from '../../core/config.ts';
import type { PlayerStance, PlayerState } from '../../core/contracts.ts';
import type { AssetLoader } from '../assetStore.ts';
import type { LightingSnapshot } from '../../systems/match/matchClock.ts';
import {
  DEFAULT_CAMERA_SETTINGS,
  getSuitColorHex,
  getVisorColorHex,
  type CameraSettings,
  type CharacterSettings,
} from '../../systems/settings/gameSettings.ts';
import { SEA_LEVEL, type IslandWorld } from '../../systems/world/islandWorld.ts';
import { createHumanoidRig } from './humanoidMesh.ts';
import { createIslandScene, type GuardVisualState, type VehicleSceneState } from './islandScene.ts';
import { sampleOceanWaveHeight } from './waterSurface.ts';
import type { HitReactionProfile } from '../../systems/combat/hitReactionProfiles.ts';
import type { CombatDeathEvent, CombatHitEvent, CombatVfxImpactEvent, CombatVector3 } from '../../core/combatContracts.ts';
import { CombatParticlePool } from './combatParticles.ts';
import { getMinimumHdRenderSize } from './displayResolution.ts';
import { attachHelmetToHead, attachVestToBody, attachBackpackToBody, attachWeaponToHand, type EquipmentAttachment } from './humanoidEquipment.ts';
import { createWeaponVisual, disposeWeaponVisual } from './weaponVisuals.ts';
import type { WorldWeaponDrop } from '../../systems/gameplay/weaponLootSystem.ts';
import { findWeapon } from '../../systems/gameplay/weaponCatalog.ts';
import type { LootBox } from '../../systems/gameplay/worldLootSystem.ts';
import { createLootBoxVisual } from './survivalItemProps.ts';

export const modelLoader: AssetLoader = {
  load: async (url) => (await new GLTFLoader().loadAsync(url)).scene,
  placeholder: () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xff00ff })),
};

const FALLBACK_LIGHTING: LightingSnapshot = {
  progress: 0.25,
  dayRatio: 1,
  phase: 'day',
  weather: 'clear',
  cloudCoverage: 0.48,
  cloudColor: 0xfafcff,
  cloudShadowColor: 0x9ab0c4,
  cloudOpacity: 0.72,
  rainIntensity: 0,
  windStrength: 0.38,
  sunDirection: { x: 0.3, y: 0.9, z: 0.3 },
  sunVisible: true,
  sunIntensity: 1.75,
  ambientIntensity: 1.48,
  hemiGroundColor: 0x7b7256,
  skyZenith: 0x2f88d6,
  skyHorizon: 0xc5e7f7,
  sunColor: 0xfff5dc,
  fogColor: 0xc5e7f7,
  lavaGlow: 0,
};

export function createRenderer(
  canvas: HTMLCanvasElement,
  quality: QualityProfile,
  onContext: (lost: boolean) => void,
  world: IslandWorld,
) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: quality.name !== 'low', powerPreference: quality.name === 'low' ? 'default' : 'high-performance' });
  } catch {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'default' });
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const rendererName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
  const isSoftwareGl = /swiftshader|llvmpipe|software/i.test(rendererName);
  const maxVertexTexUnits = Number(gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) || 0;
  const supportsVertexTextures = maxVertexTexUnits > 0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fd3e8);

  let pmrem: THREE.PMREMGenerator | null = null;
  let roomEnv: RoomEnvironment | null = null;
  let envRT: THREE.WebGLRenderTarget | null = null;
  try {
    pmrem = new THREE.PMREMGenerator(renderer);
    roomEnv = new RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.55;
  } catch {
    scene.environment = null;
    envRT?.dispose();
    roomEnv?.dispose();
    pmrem?.dispose();
    envRT = null;
    roomEnv = null;
    pmrem = null;
  }

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1300);

  const hemi = new THREE.HemisphereLight(0xdff3ff, 0x7b7256, 1.35);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1d0, 1.85);
  sun.position.set(120, 150, 80);
  sun.shadow.camera.left = -95;
  sun.shadow.camera.right = 95;
  sun.shadow.camera.top = 95;
  sun.shadow.camera.bottom = -95;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 420;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);
  scene.add(sun.target);

  const anisotropyCap = quality.name === 'low' ? 1 : quality.name === 'medium' ? 2 : quality.name === 'high' ? 4 : 8;
  const maxAnisotropy = Math.min(anisotropyCap, renderer.capabilities.getMaxAnisotropy());
  const islandScene = createIslandScene(scene, world, maxAnisotropy, supportsVertexTextures);

  // Composite procedural tactical player rig (articulated limbs, vest, backpack, helmet, visor, rifle).
  const playerRig = createHumanoidRig({
    suitHex: 0x2f6f4e,
    vestHex: 0x3b4436,
    skinHex: 0xc2936d,
    helmetHex: 0x2d3a2c,
    visorHex: 0x1e293b,
    withRifle: true,
    withBackpack: true,
  });
  scene.add(playerRig.group);
  const combatParticles = new CombatParticlePool(scene, world, 240);
  const latestTargetPositions = new Map<string, CombatVector3>();
  let helmetAttachment: EquipmentAttachment | null = null;
  let vestAttachment: EquipmentAttachment | null = null;
  let backpackAttachment: EquipmentAttachment | null = null;
  let weaponAttachment: EquipmentAttachment | null = null;
  let weaponActionSeconds = 0;
  let playerAiming = false;
  let aimBlend = 0;
  let renderedStance: PlayerStance = 'stand';
  let stanceTransitionFrom: PlayerStance = 'stand';
  let stanceTransitionTo: PlayerStance = 'stand';
  let stanceTransitionElapsed = 1;
  const worldWeaponVisuals = new Map<string, THREE.Group>();
  const worldLootBoxVisuals = new Map<string, THREE.Group>();

  let profile = quality;
  let lost = false;
  let simTime = 0;
  let playerHitReaction: HitReactionProfile | null = null;
  let playerHitReactionElapsed = 0;
  let playerDeath: CombatDeathEvent | null = null;
  let playerDeathElapsed = 0;
  let appliedShadowSize = 0;

  // Live customizable third-person camera state initialized to current defaults.
  let camSettings: CameraSettings = { ...DEFAULT_CAMERA_SETTINGS };
  let appliedZoom = -1;
  let camYaw = 0;
  let camPitch = DEFAULT_CAMERA_SETTINGS.verticalAngle;
  const camTarget = new THREE.Vector3(0, DEFAULT_CAMERA_SETTINGS.heightOffset, 0);
  const desiredTarget = new THREE.Vector3();
  const desiredPos = new THREE.Vector3();
  const skyLookTarget = new THREE.Vector3();
  let cameraInitialized = false;

  const fog = new THREE.Fog(0xbfe4f0, 180, 680);
  scene.fog = fog;

  const resize = (): void => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const maxPr = isSoftwareGl ? Math.min(profile.maxPixelRatio, 1.0) : profile.maxPixelRatio;
    const hdSize = getMinimumHdRenderSize(width, height, window.devicePixelRatio || 1, maxPr, profile.name === 'low' ? 0 : undefined);
    renderer.setPixelRatio(hdSize.pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const setQuality = (next: QualityProfile): void => {
    profile = next;
    camera.far = 1300;
    fog.near = next.drawDistance * 1.1;
    fog.far = Math.max(next.drawDistance * 3.6, 560);

    const shadowsOn = next.shadows && !isSoftwareGl;
    renderer.shadowMap.enabled = shadowsOn;
    sun.castShadow = shadowsOn;
    if (shadowsOn) {
      const targetSize = next.shadowMapSize;
      if (appliedShadowSize !== targetSize) {
        appliedShadowSize = targetSize;
        sun.shadow.mapSize.set(targetSize, targetSize);
        if (sun.shadow.map) {
          sun.shadow.map.dispose();
          sun.shadow.map = null;
        }
      }
    }

    islandScene.setQuality(next);
    resize();
  };

  const onLost = (event: Event): void => {
    event.preventDefault();
    lost = true;
    onContext(true);
  };
  const onRestored = (): void => {
    lost = false;
    onContext(false);
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  window.addEventListener('resize', resize);
  setQuality(quality);

  return {
    spawnCombatImpact(event: CombatVfxImpactEvent): void {
      combatParticles.spawnImpact(event);
    },
    spawnBloodHit(event: CombatHitEvent): void {
      combatParticles.spawnBloodHit(event);
      combatParticles.startBloodWound(event, latestTargetPositions.get(event.targetId) ?? event.hitPoint, simTime);
    },
    setVehicleStates(states: readonly VehicleSceneState[]): void {
      islandScene.setVehicleStates(states);
    },
    setQuality,
    setPlayerHelmet(level: 1 | 2 | 3): void {
      helmetAttachment?.dispose();
      helmetAttachment = attachHelmetToHead(playerRig.headPivot, level);
    },
    setPlayerVest(level: 1|2|3): void {
      vestAttachment?.dispose();
      vestAttachment=attachVestToBody(playerRig.group,level);
    },
    setPlayerBackpack(level: 1|2|3): void {
      backpackAttachment?.dispose();
      backpackAttachment=attachBackpackToBody(playerRig.group,level);
    },
    setPlayerWeapon(weaponId: string | null): void {
      weaponAttachment?.dispose();
      weaponAttachment = null;
      const defaultWeapon = playerRig.rightArm.getObjectByName('proceduralRifle');
      if (defaultWeapon) defaultWeapon.visible = !weaponId;
      if (weaponId) {
        const wrist = playerRig.rightArm.userData.wrist as THREE.Object3D | undefined;
        if (wrist) weaponAttachment = attachWeaponToHand(wrist, weaponId);
      }
    },
    setWeaponReloadPose(): void { weaponActionSeconds = 0.62; },
    setPlayerAimPose(aiming: boolean): void { playerAiming = aiming; },
    setPlayerStance(stance: 'stand' | 'crouch' | 'prone' | 'getUp', progress = 1): void { playerRig.setStance(stance, progress); },
    setWorldLootBoxes(boxes: readonly LootBox[]): void {
      const activeIds = new Set(boxes.filter((box) => !box.opened).map((box) => box.id));
      for (const [id, visual] of worldLootBoxVisuals) {
        if (!activeIds.has(id)) { scene.remove(visual); visual.traverse((node) => { const mesh = node as THREE.Mesh; if (mesh.isMesh) { mesh.geometry.dispose(); const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]; mats.forEach((mat) => { (mat as THREE.MeshStandardMaterial).map?.dispose(); mat.dispose(); }); } }); worldLootBoxVisuals.delete(id); }
      }
      for (const box of boxes) {
        if (box.opened) continue;
        let visual = worldLootBoxVisuals.get(box.id);
        if (!visual) { visual = createLootBoxVisual(); visual.name = `WorldLootBox_${box.id}`; worldLootBoxVisuals.set(box.id, visual); scene.add(visual); }
        visual.position.set(box.x, box.y, box.z);
      }
    },
    setWorldWeaponDrops(drops: readonly WorldWeaponDrop[]): void {
      const activeIds = new Set(drops.filter((drop) => !drop.collected).map((drop) => drop.id));
      for (const [id, visual] of worldWeaponVisuals) {
        if (!activeIds.has(id)) { scene.remove(visual); disposeWeaponVisual(visual); worldWeaponVisuals.delete(id); }
      }
      for (const drop of drops) {
        if (drop.collected) continue;
        let visual = worldWeaponVisuals.get(drop.id);
        if (!visual) {
          const def = findWeapon(drop.state.defId);
          if (!def || def.magazineSize <= 0) continue;
          visual = createWeaponVisual(def);
          visual.name = `WorldDrop_${drop.id}`;
          worldWeaponVisuals.set(drop.id, visual);
          scene.add(visual);
        }
        visual.position.set(drop.position.x, drop.position.y + 0.12, drop.position.z);
      }
    },
    setPlayerHitReaction(profile: HitReactionProfile | null): void {
      if (playerDeath) return;
      playerHitReaction = profile;
      playerHitReactionElapsed = 0;
    },
    setPlayerDeath(event: CombatDeathEvent): void {
      playerDeath = event;
      playerDeathElapsed = 0;
      playerHitReaction = null;
    },
    setCameraSettings(next: CameraSettings): void {
      camSettings = { ...next };
      if (Math.abs(appliedZoom - next.zoom) > 0.001) {
        appliedZoom = next.zoom;
        camera.fov = Math.max(40, Math.min(76, 60 / Math.max(0.75, next.zoom)));
        camera.updateProjectionMatrix();
      }
    },
    setCharacterAppearance(next: CharacterSettings): void {
      playerRig.bodyMat.color.setHex(getSuitColorHex(next.suitId));
      playerRig.visorMat.color.setHex(getVisorColorHex(next.visorId));
      const s = Math.max(1.05, Math.min(1.35, next.visualScale));
      playerRig.group.scale.setScalar(s);
    },
    render(
      player: PlayerState,
      targetYaw = 0,
      targetPitch = camSettings.verticalAngle,
      dtSeconds = 1 / 30,
      lighting: LightingSnapshot = FALLBACK_LIGHTING,
      guards?: readonly GuardVisualState[],
      playerMuzzleFlash = false,
    ): void {
      if (lost) return;
      const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
      simTime += dt;

      const { x, y, z } = player.position;
      latestTargetPositions.clear();
      latestTargetPositions.set(player.id, { x, y, z });
      for (const guard of guards ?? []) {
        latestTargetPositions.set(guard.id, { x: guard.x, y: guard.y, z: guard.z });
      }

      // Sync sun (shadow frustum tracks player), ambient light, fog, sky dome, clouds, rain, river & ocean.
      sun.color.setHex(lighting.sunColor);
      sun.intensity = lighting.sunIntensity;
      sun.target.position.set(x, y, z);
      sun.position.set(
        x + lighting.sunDirection.x * 190,
        y + Math.max(32, lighting.sunDirection.y * 190),
        z + lighting.sunDirection.z * 190,
      );
      hemi.intensity = lighting.ambientIntensity;
      hemi.groundColor.setHex(lighting.hemiGroundColor);
      fog.color.setHex(lighting.fogColor);
      (scene.background as THREE.Color).setHex(lighting.skyHorizon);
      islandScene.update(simTime, lighting, player.position, guards);
      combatParticles.update(dt, simTime, latestTargetPositions);

      // Lift the enlarged visual rig slightly so boot soles remain grounded.
      playerRig.group.position.set(x, y + 0.20, z);
      playerRig.group.rotation.y = player.yaw;
      const speedNorm =
        player.moveState === 'run' ? 1.0 : player.moveState === 'walk' ? 0.55 : player.moveState === 'swim' ? 0.45 : 0;
      if (playerDeath) {
        playerDeathElapsed += dt;
        playerRig.setDeathPose(
          playerDeath.fallDirection,
          player.yaw,
          playerDeathElapsed,
          playerDeath.durationSeconds,
          playerDeath.deathStyle,
        );
      } else {
        aimBlend += ((playerAiming || playerMuzzleFlash ? 1 : 0) - aimBlend) * (1 - Math.exp(-12 * dt));
        playerRig.setStride(simTime, speedNorm, false);
        if (weaponActionSeconds > 0) playerRig.setActionPose('reload', 1 - weaponActionSeconds / 0.62);
        else if (aimBlend > 0.005) playerRig.setActionPose('aim', aimBlend);
        const nextStance = player.stance ?? 'stand';
        if (nextStance !== renderedStance) {
          stanceTransitionFrom = renderedStance;
          stanceTransitionTo = nextStance;
          renderedStance = nextStance;
          stanceTransitionElapsed = 0;
        }
        stanceTransitionElapsed = Math.min(0.58, stanceTransitionElapsed + dt);
        const transitionDuration = stanceTransitionFrom === 'prone' && stanceTransitionTo === 'crouch'
          ? 0.76
          : stanceTransitionFrom === 'crouch' && stanceTransitionTo === 'prone'
            ? 0.76
            : stanceTransitionTo === 'prone' ? 0.58 : 0.38;
        const stanceProgress = THREE.MathUtils.clamp(stanceTransitionElapsed / transitionDuration, 0, 1);
        if (stanceTransitionTo === 'stand') {
          if (stanceTransitionFrom === 'prone') playerRig.setStance('getUp', stanceProgress);
          else if (stanceTransitionFrom === 'crouch') playerRig.setStance('crouch', 1 - stanceProgress);
          else playerRig.setStance('stand', 1);
        } else if (stanceTransitionFrom === 'prone' && stanceTransitionTo === 'crouch') {
          if (stanceProgress < 0.5) playerRig.setStance('getUp', stanceProgress * 2);
          else playerRig.setStance('crouch', (stanceProgress - 0.5) * 2);
        } else if (stanceTransitionFrom === 'crouch' && stanceTransitionTo === 'prone') {
          if (stanceProgress < 0.5) playerRig.setStance('crouch', 1 - stanceProgress * 2);
          else playerRig.setStance('prone', (stanceProgress - 0.5) * 2);
        } else {
          playerRig.setStance(stanceTransitionTo, stanceProgress);
        }
        if (playerHitReaction) {
          playerHitReactionElapsed += dt;
          if (playerHitReactionElapsed >= playerHitReaction.durationSeconds) {
            playerHitReaction = null;
            playerHitReactionElapsed = 0;
            playerRig.setHitReaction(null, 0);
          } else {
            playerRig.setHitReaction(playerHitReaction, playerHitReactionElapsed);
          }
        } else {
          playerRig.setHitReaction(null, 0);
        }
      }
      playerRig.setMuzzleFlash(playerMuzzleFlash);
      if (weaponActionSeconds > 0) weaponActionSeconds = Math.max(0, weaponActionSeconds - dt);
      if (weaponAttachment) { const updatePose = weaponAttachment.root.userData.updatePose; if (typeof updatePose === 'function') updatePose(dt, weaponActionSeconds > 0 ? 'reload' : playerMuzzleFlash ? 'fire' : 'idle'); }

      // Apply live height & slight left/right shoulder offset perpendicular to camera yaw.
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);
      desiredTarget.set(
        x + rightX * camSettings.shoulderOffset,
        y + camSettings.heightOffset,
        z + rightZ * camSettings.shoulderOffset,
      );
      if (!cameraInitialized) {
        camYaw = targetYaw;
        camPitch = targetPitch;
        camTarget.copy(desiredTarget);
        cameraInitialized = true;
      } else {
        const followAlpha = 1 - Math.exp(-10 * dt);
        const orbitAlpha = 1 - Math.exp(-14 * dt);
        let yawDiff = targetYaw - camYaw;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        camYaw += yawDiff * orbitAlpha;
        camPitch += (targetPitch - camPitch) * orbitAlpha;
        camTarget.lerp(desiredTarget, followAlpha);
      }

      const cosPitch = Math.cos(camPitch);
      const sinPitch = Math.sin(camPitch);
      const dist = camSettings.followDistance;
      const rawCx = camTarget.x + Math.sin(camYaw) * cosPitch * dist;
      const rawCz = camTarget.z + Math.cos(camYaw) * cosPitch * dist;
      const rawCy = camTarget.y + sinPitch * dist;

      // Ray-step collision check against solid building/perimeter walls so camera never clips inside.
      let safeT = 1.0;
      const boxes = world.getActiveCollisionBoxes();
      for (let step = 1; step <= 6; step++) {
        const t = step / 6;
        const sx = camTarget.x + (rawCx - camTarget.x) * t;
        const sy = camTarget.y + (rawCy - camTarget.y) * t;
        const sz = camTarget.z + (rawCz - camTarget.z) * t;
        let hit = false;
        for (let bi = 0; bi < boxes.length; bi++) {
          const b = boxes[bi];
          if (b.tag === 'bridgeRail' || b.tag === 'vehicle') continue;
          if (sx > b.minX - 0.35 && sx < b.maxX + 0.35 && sz > b.minZ - 0.35 && sz < b.maxZ + 0.35 && sy > b.minY && sy < b.maxY) {
            hit = true;
            break;
          }
        }
        if (hit) {
          safeT = Math.max(0.28, (step - 0.6) / 6);
          break;
        }
      }

      const cx = camTarget.x + (rawCx - camTarget.x) * safeT;
      const cz = camTarget.z + (rawCz - camTarget.z) * safeT;
      const unclampedCy = camTarget.y + (rawCy - camTarget.y) * safeT;
      const groundAtCam = world.heightAt(cx, cz);
      const isOverOcean = groundAtCam < SEA_LEVEL + 0.25 && !world.isRiverWater(cx, cz);
      const waveTopAtCam = isOverOcean ? sampleOceanWaveHeight(cx, cz, simTime) : SEA_LEVEL;
      const waterSafeY = Math.max(SEA_LEVEL, waveTopAtCam) + (player.moveState === 'swim' ? 0.92 : 0.45);
      const minClearance = camPitch < 0.08
        ? Math.max(waterSafeY, groundAtCam + 0.45)
        : Math.max(waterSafeY + 0.35, groundAtCam + 1.2);

      if (unclampedCy < minClearance && camPitch < 0) {
        // When looking high up into the sky and the orbit arc touches the ground or waves,
        // clamp height gently above the sand/wave crest and pivot the look target upward
        // along the true negative pitch so the player sees the clouds & sky cleanly.
        const forwardX = -Math.sin(camYaw) * cosPitch;
        const forwardY = -sinPitch; // positive upward when camPitch < 0
        const forwardZ = -Math.cos(camYaw) * cosPitch;
        const pull = Math.max(0.32, 1.0 - Math.min(0.68, (-camPitch) * 0.72));
        const px = camTarget.x + (cx - camTarget.x) * pull;
        const pz = camTarget.z + (cz - camTarget.z) * pull;
        const py = Math.max(waterSafeY, world.heightAt(px, pz) + 0.55);
        desiredPos.set(px, py, pz);
        skyLookTarget.set(px + forwardX * 24, py + forwardY * 24, pz + forwardZ * 24);
        camera.position.copy(desiredPos);
        camera.lookAt(skyLookTarget);
      } else {
        desiredPos.set(cx, Math.max(minClearance, unclampedCy), cz);
        camera.position.copy(desiredPos);
        camera.lookAt(camTarget);
      }

      renderer.render(scene, camera);
    },
    stats: () => ({ drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
    dispose(): void {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      window.removeEventListener('resize', resize);
      islandScene.dispose();
      combatParticles.dispose();
      weaponAttachment?.dispose();
      helmetAttachment?.dispose();
      vestAttachment?.dispose();
      backpackAttachment?.dispose();
      for (const visual of worldWeaponVisuals.values()) disposeWeaponVisual(visual);
      worldWeaponVisuals.clear();
      for (const visual of worldLootBoxVisuals.values()) { scene.remove(visual); visual.traverse((node) => { const mesh = node as THREE.Mesh; if (mesh.isMesh) { mesh.geometry.dispose(); const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]; mats.forEach((mat) => mat.dispose()); } }); }
      worldLootBoxVisuals.clear();
      playerRig.dispose();
      envRT?.dispose();
      roomEnv?.dispose();
      pmrem?.dispose();
      renderer.dispose();
    },
  };
}
