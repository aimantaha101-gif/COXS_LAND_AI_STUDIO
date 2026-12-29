// Game initialization: connects core, engine, systems and platform.
import { defaultQuality, QUALITY, type QualityName } from './core/config.ts';
import type { MoveState } from './core/contracts.ts';
import { Game } from './core/game.ts';
import { createStore } from './core/store.ts';
import { ASSET_MANIFEST } from './data/assets.ts';
import { AudioManager } from './engine/audio.ts';
import { idbStore } from './engine/idbStore.ts';
import { PerfMonitor, shouldDraw } from './engine/perf.ts';
import { createRenderer } from './engine/render/renderer.ts';
import type { GuardVisualState } from './engine/render/islandScene.ts';
import { watchLifecycle } from './platform/lifecycle.ts';
import { GameplayManager } from './systems/gameplay/gameplayManager.ts';
import { inventoryWeight } from './systems/gameplay/survivalInventory.ts';
import { getItemDefinition } from './systems/gameplay/itemCatalog.ts';
import { formatMatchTime, type DayPhase } from './systems/match/matchClock.ts';
import type { MatchOutcome, TeamStandingInput } from './systems/match/teamVictory.ts';
import {
  DEFAULT_CAMERA_SETTINGS,
  type GameSettings,
} from './systems/settings/gameSettings.ts';
import { loadGameSettings } from './systems/settings/settingsStorage.ts';
import { footstepKeyForSurface, type SurfaceAudioType } from './data/audioRegistry.ts';
import { getWeaponAudioProfile, getWeaponReloadTimeline, NORMAL_MEDI_AUDIO, SUPER_MEDI_AUDIO } from './data/combatAudioProfiles.ts';
import { getEssentialAudioAssets, getPresentAudioUrl } from './data/audioAssetMap.ts';
import { findWeapon } from './systems/gameplay/weaponCatalog.ts';
import { getWeaponHandlingProfile } from './systems/gameplay/weaponHandlingProfiles.ts';
import { calculateWeaponShotDirection } from './systems/gameplay/weaponBallistics.ts';
import { createCombatHitEvent } from './systems/combat/combatEventFactory.ts';
import { calculateCombatHitDamage, isHitscanObstructed, resolveHitscanOccluder, resolveHitscanTarget } from './systems/combat/combatResolver.ts';
import { resolveHitReactionProfile } from './systems/combat/hitReactionProfiles.ts';
import { PlayerSystem } from './systems/player/playerSystem.ts';
import { TeamSurvivalSystem } from './systems/teamwar/teamSurvivalSystem.ts';
import { ARMY_CAMP_POI, IslandWorld, RIVER_LEVEL, SEA_LEVEL, riverCenterX } from './systems/world/islandWorld.ts';
import { rotateInputByYaw } from './ui/input.ts';

const MIN_PITCH = -0.88;
const MAX_PITCH = 1.38;

type GuardRuntime = {
  id: string;
  homeX: number;
  homeZ: number;
  patrolSpan: number;
  phase: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  hp: number;
  alive: boolean;
  alerted: boolean;
  fireCooldown: number;
  flashTimer: number;
  speedNorm: number;
};

export const hud = createStore({
  ready: false,
  fps: 0,
  worstMs: 0,
  drawCalls: 0,
  triangles: 0,
  moveState: 'idle' as MoveState,
  teams: 0,
  aliveParticipants: 0,
  activeRaids: 0,
  matchTime: '15:00',
  dayPhase: 'night' as DayPhase,
  health: 100,
  ep: 0,
  epInjectionCount: 1,
  syringeInjectionCount: 1,
  antidoteBottleCount: 1,
  medkitCount: 1,
  helmetLevel: 1,
  vestLevel: 1,
  backpackLevel: 1,
  inventoryWeight: 0,
  inventoryCapacity: 80,
  inventoryItems: [] as Array<{ itemId: string; name: string; category: import('./systems/gameplay/itemCatalog.ts').ItemCategory; quantity: number; weight: number; rarity: string; equipped: boolean }>, 
  poisoned: false,
  infected: false,
  vehicleLootSummary: '',
  hunger: 100,
  thirst: 100,
  stamina: 100,
  playerX: 0,
  playerZ: 0,
  weaponLabel: '',
  feedback: '',
  armyAlert: 'unaware',
  outcome: null as MatchOutcome | null,
  quality: defaultQuality((navigator as Navigator & { deviceMemory?: number }).deviceMemory) as QualityName,
  contextLost: false,
  error: '',
});

export function reportError(where: string, error: unknown): void {
  const message = `${where}: ${error instanceof Error ? error.message : String(error)}`;
  console.error(message, error);
  hud.set({ error: message });
}

export function startApp(canvas: HTMLCanvasElement, onResetInput?: () => void) {
  const game = new Game(idbStore, reportError);
  const world = new IslandWorld();
  const playerSystem = new PlayerSystem(game, world, world.obstacles, {
    position: world.spawnPoint,
    yaw: world.spawnYaw,
    worldBound: world.oceanBound,
    waterSurfaceAt: (x, z) => (world.isRiverWater(x, z) ? RIVER_LEVEL : SEA_LEVEL),
    collisionBoxesProvider: () => world.getActiveCollisionBoxes(),
  });
  const teamWar = new TeamSurvivalSystem(game, world, world.radius, undefined, {
    localCampAnchor: { x: world.spawnPoint.x, z: world.spawnPoint.z - 8 },
  });

  let localPlayerRef: ReturnType<PlayerSystem['ensureLocalPlayer']> | null = null;

  const gameplay: GameplayManager = new GameplayManager(
    {
      isWater: (x, z) => world.isWater(x, z),
      isRiverWater: (x, z) => world.isRiverWater(x, z),
      isRoad: (x, z) => world.isRoad(x, z),
      fishingZoneAt: (x, z) => world.fishingZoneAt(x, z),
      armyCampCenter: { x: ARMY_CAMP_POI.x, z: ARMY_CAMP_POI.z },
      vehicles: world.structures.vehicles,
    },
    15,
    (): TeamStandingInput[] =>
      teamWar.teams.getAllTeams().map((team): TeamStandingInput => {
        const camp = teamWar.camps.getCampByTeam(team.id);
        return {
          teamId: team.id,
          teamName: team.name,
          livingMembers: teamWar.teams.getAliveMembers(team.id).map((m) => ({
            id: m.id,
            displayName: m.displayName,
          })),
          objectiveProgress: team.id === 'team-1' ? gameplay.armyCamp.getObjectiveProgressCount() : 0,
          foodReserve: camp?.storage.food ?? 0,
          waterReserve: camp?.storage.water ?? 0,
        };
      }),
    () => (localPlayerRef ? { pos: localPlayerRef.position, moveState: localPlayerRef.moveState } : null),
  );

  game.add(world);
  game.add(playerSystem);
  game.add(teamWar);
  game.add(gameplay);

  const initialSettings = loadGameSettings();
  hud.set({ quality: initialSettings.display.quality });
  const audio = new AudioManager(
    (id) => ASSET_MANIFEST.find((a) => a.id === id && a.type === 'sound')?.url ?? getPresentAudioUrl(id),
    reportError,
  );
  audio.applySettings(initialSettings.audio);
  const renderer = createRenderer(canvas, QUALITY[hud.get().quality], (contextLost) => hud.set({ contextLost }), world);
  renderer.setCameraSettings(initialSettings.camera);
  renderer.setCharacterAppearance(initialSettings.character);
  renderer.setPlayerWeapon(gameplay.getActiveWeapon()?.state.defId ?? null);
  if(gameplay.helmetLevel) renderer.setPlayerHelmet(gameplay.helmetLevel);
  if(gameplay.vestLevel) renderer.setPlayerVest(gameplay.vestLevel);
  if(gameplay.backpackLevel) renderer.setPlayerBackpack(gameplay.backpackLevel);
  renderer.setWorldWeaponDrops(gameplay.worldWeaponDrops);
  renderer.setWorldLootBoxes(gameplay.worldLootBoxes.map((box) => ({ ...box, y: world.terrainHeightAt(box.x, box.z) })));
  let cameraSettings = { ...initialSettings.camera };
  let aimActive = false;
  let recoilYaw = 0;
  let recoilPitch = 0;
  let recoilRecoverySeconds = 0.28;
  const applyWeaponAimCamera = (): void => {
    const active = gameplay.getActiveWeapon();
    const profile = active ? getWeaponHandlingProfile(active.state.defId) : undefined;
    const zoom = aimActive && profile ? 60 / profile.adsFov : cameraSettings.zoom;
    renderer.setCameraSettings({ ...cameraSettings, zoom });
  };
  const perf = new PerfMonitor();
  let frame = 0;
  let last = 0;
  let lastHud = 0;
  let stopped = false;
  let localPlayerId = '';
  let combatSequence = 0;
  let stepAccum = 0;
  let playedEndMusic = false;
  let playerFlashTimer = 0;
  let guardClock = 0;

  const guards: GuardRuntime[] = world.structures.armyGuards.map((g, idx) => ({
    id: g.id,
    homeX: g.cx,
    homeZ: g.cz,
    patrolSpan: g.patrolSpan,
    phase: idx * 2.1,
    x: g.cx,
    y: g.baseY,
    z: g.cz,
    yaw: g.yaw,
    hp: g.hp,
    alive: true,
    alerted: false,
    fireCooldown: 1.1 + idx * 0.45,
    flashTimer: 0,
    speedNorm: 0,
  }));
  const guardVisuals: GuardVisualState[] = guards.map((g) => ({
    id: g.id,
    x: g.x,
    y: g.y,
    z: g.z,
    yaw: g.yaw,
    alive: g.alive,
    alerted: g.alerted,
    firing: false,
    speedNorm: 0,
  }));
  const offCombatImpact = game.events.on('combat:vfx-impact', (impact) => renderer.spawnCombatImpact(impact));
  const offCombatHit = game.events.on('combat:hit-resolved', (hit) => {
    renderer.spawnBloodHit(hit);
    const profile = resolveHitReactionProfile(hit);
    if (!profile) return;
    if (hit.targetId === localPlayerId) {
      renderer.setPlayerHitReaction(profile);
      return;
    }
    const visual = guardVisuals.find((entry) => entry.id === hit.targetId);
    if (!visual) return;
    visual.hitReaction = profile;
    visual.hitReactionElapsedSeconds = 0;
  });
  const offCombatDeath = game.events.on('combat:death-started', (death) => {
    if (death.targetId === localPlayerId) {
      renderer.setPlayerDeath(death);
      clearInput();
      onResetInput?.();
      return;
    }
    const visual = guardVisuals.find((entry) => entry.id === death.targetId);
    if (!visual) return;
    visual.alive = true;
    visual.dying = true;
    visual.deathDirection = death.fallDirection;
    visual.deathElapsedSeconds = 0;
    visual.deathDurationSeconds = death.durationSeconds;
    visual.deathStyle = death.deathStyle;
    visual.hitReaction = null;
    visual.hitReactionElapsedSeconds = 0;
  });

  let cameraYaw = 0;
  let cameraPitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, initialSettings.camera.verticalAngle ?? DEFAULT_CAMERA_SETTINGS.verticalAngle));
  let orbitKeyRate = 0;
  let inputX = 0;
  let inputZ = 0;
  let inputRun = false;
  let lastSentZero = true;

  let lastMoveState: MoveState = 'idle';
  const offMoveState = game.events.on('player:moveState', ({ player, state }) => {
    if (player !== localPlayerId) return;
    hud.set({ moveState: state });
    if (state === 'jump') audio.playEvent('player.jump');
    else if (state === 'land') audio.playEvent('player.land');
    else if (state === 'swim' && lastMoveState !== 'swim') audio.playEvent('water.enter');
    else if (state !== 'swim' && lastMoveState === 'swim') audio.playEvent('water.exit');
    lastMoveState = state;
  });

  let preloadedAudio = false;
  const unlock = (): void => {
    audio.unlock();
    if (!preloadedAudio) {
      preloadedAudio = true;
      void audio.preload(getEssentialAudioAssets().map((entry) => entry.eventKey));
    }
  };
  window.addEventListener('pointerdown', unlock);

  const clearInput = (): void => {
    inputX = 0;
    inputZ = 0;
    inputRun = false;
    orbitKeyRate = 0;
    playerSystem.clearInputs();
    if (localPlayerId) {
      game.commands.send({ type: 'move', player: localPlayerId, x: 0, z: 0, run: false });
      lastSentZero = true;
    }
  };

  const pushHud = (includePerf = false): void => {
    const summary = teamWar.getSummary();
    const activeWpn = gameplay.getActiveWeapon();
    const equippedIds = new Set(Object.values(gameplay.inventory.equipment).filter((id): id is string => Boolean(id)));
    const counts = new Map<string, number>();
    for (const stack of gameplay.inventory.stacks) counts.set(stack.itemId, (counts.get(stack.itemId) ?? 0) + stack.quantity);
    for (const itemId of equippedIds) counts.set(itemId, 1);
    const inventoryItems = [...counts.entries()].flatMap(([itemId, quantity]) => {
      const definition = getItemDefinition(itemId);
      return definition ? [{ itemId, name: definition.name, category: definition.category, quantity, weight: definition.weight, rarity: definition.rarity, equipped: equippedIds.has(itemId) }] : [];
    });
    const weaponLabel = activeWpn
      ? `${activeWpn.name}${activeWpn.state.magazine > 0 || activeWpn.reserve > 0 ? ` ${activeWpn.state.magazine}/${activeWpn.reserve}` : ''}`
      : '';
    hud.set({
      ...(includePerf ? { ...perf.read(), ...renderer.stats() } : {}),
      teams: summary.teams,
      aliveParticipants: summary.aliveParticipants,
      activeRaids: summary.activeRaids,
      matchTime: formatMatchTime(gameplay.clock.remainingSeconds()),
      dayPhase: gameplay.getLighting().phase,
      health: Math.round(gameplay.vitals.health),
      ep: Math.round(gameplay.vitals.ep),
      epInjectionCount: gameplay.epInjectionCount,
      syringeInjectionCount: gameplay.syringeInjectionCount,
      antidoteBottleCount: gameplay.antidoteBottleCount,
      medkitCount: gameplay.medkitCount,
      helmetLevel: gameplay.helmetLevel ?? 0,
      vestLevel: gameplay.vestLevel ?? 0,
      backpackLevel: gameplay.backpackLevel ?? 0,
      inventoryWeight: Math.round(inventoryWeight(gameplay.inventory)*10)/10,
      inventoryCapacity: gameplay.inventory.maxWeight,
      inventoryItems,
      poisoned: gameplay.statusEffects.poisoned,
      infected: gameplay.statusEffects.infected,
      vehicleLootSummary: gameplay.getVehicleLootSummary(),
      hunger: Math.round(gameplay.vitals.hunger),
      thirst: Math.round(gameplay.vitals.thirst),
      stamina: Math.round(gameplay.vitals.stamina),
      playerX: localPlayerRef ? localPlayerRef.position.x : 0,
      playerZ: localPlayerRef ? localPlayerRef.position.z : 0,
      weaponLabel,
      feedback: gameplay.lastFeedback,
      armyAlert: gameplay.armyCamp.alertState,
      outcome: gameplay.outcome,
    });
  };

  const stopWatching = watchLifecycle({
    onPause: () => {
      clearInput();
      onResetInput?.();
      game.setPaused(true);
      audio.suspend();
      void game.save();
    },
    onResume: () => {
      game.setPaused(false);
      audio.resume();
      last = 0;
    },
    onExit: () => game.save(),
  });

  void game.start().then(() => {
    if (stopped) return;
    const player = playerSystem.ensureLocalPlayer();
    localPlayerRef = player;
    localPlayerId = player.id;
    world.setPlayerPositionReader(() => player.position);
    teamWar.bindLocalPlayerReader(() => ({ position: player.position, yaw: player.yaw }));
    hud.set({ ready: true, moveState: player.moveState });
    pushHud(false);

    const draw = (now: number): void => {
      frame = requestAnimationFrame(draw);
      if (game.paused) return;
      if (last === 0) last = now;
      else if (!shouldDraw(now, last, QUALITY[hud.get().quality].targetFps)) return;
      const elapsed = Math.min((now - last) / 1000, 0.25);
      last = now;

      if (orbitKeyRate !== 0) {
        cameraYaw += orbitKeyRate * elapsed;
      }

      const moving = Math.hypot(inputX, inputZ) > 0.01;
      if (moving) {
        // Camera-relative rotation applied EXACTLY ONCE here before PlayerSystem physics.
        const worldDir = rotateInputByYaw(inputX, inputZ, cameraYaw);
        game.commands.send({ type: 'move', player: localPlayerId, x: worldDir.x, z: worldDir.z, run: inputRun });
        lastSentZero = false;
      } else if (!lastSentZero) {
        game.commands.send({ type: 'move', player: localPlayerId, x: 0, z: 0, run: false });
        lastSentZero = true;
      }

      try {
        game.tick(elapsed);
        // Army Camp main gate stays open by default so players can encounter guards & explore.
        world.setGateOpen(world.structures.armyGate.id, true);

        // Update Army Camp armed guard patrol, detection & defensive fire.
        guardClock += elapsed;
        for (const visual of guardVisuals) {
          if (!visual.hitReaction) continue;
          const nextElapsed = (visual.hitReactionElapsedSeconds ?? 0) + elapsed;
          if (nextElapsed >= visual.hitReaction.durationSeconds) {
            visual.hitReaction = null;
            visual.hitReactionElapsedSeconds = 0;
          } else {
            visual.hitReactionElapsedSeconds = nextElapsed;
          }
        }
        if (playerFlashTimer > 0) playerFlashTimer = Math.max(0, playerFlashTimer - elapsed);
        for (let i = 0; i < guards.length; i++) {
          const g = guards[i];
          const v = guardVisuals[i];
          if (!g.alive) {
            if (v.dying) {
              const deathElapsed = (v.deathElapsedSeconds ?? 0) + elapsed;
              v.deathElapsedSeconds = deathElapsed;
              if (deathElapsed >= (v.deathDurationSeconds ?? 0.9)) {
                v.dying = false;
                v.alive = false;
              } else {
                v.alive = true;
              }
            } else {
              v.alive = false;
            }
            v.firing = false;
            v.hitReaction = null;
            v.hitReactionElapsedSeconds = 0;
            continue;
          }
          const dx = player.position.x - g.x;
          const dz = player.position.z - g.z;
          const dist = Math.hypot(dx, dz);
          g.alerted = dist < 34;
          if (g.flashTimer > 0) g.flashTimer = Math.max(0, g.flashTimer - elapsed);
          if (g.fireCooldown > 0) g.fireCooldown = Math.max(0, g.fireCooldown - elapsed);

          if (g.alerted) {
            // Track player with rifle raised (rig faces -Z when yaw = 0).
            g.yaw = Math.atan2(-dx, -dz);
            g.speedNorm = 0;
            if (dist < 28 && g.fireCooldown <= 0) {
              g.fireCooldown = 1.65;
              g.flashTimer = 0.14;
              const healthBefore = gameplay.vitals.health;
              const damageApplied = gameplay.damagePlayer(9, 'torso');
              audio.playEvent('combat.rifleFire', {
                allowSynthFallback: true,
                distanceMeters: dist,
                pan: localPlayerRef ? AudioManager.computePan(
                  g.x, g.z, player.position.x, player.position.z, cameraYaw,
                ) : 0,
              });
              if (localPlayerRef && damageApplied > 0) {
                const incomingDirection = {
                  x: (player.position.x - g.x) / dist,
                  y: 0,
                  z: (player.position.z - g.z) / dist,
                };
                const lethal = gameplay.vitals.health <= 0;
                const hitEvent = createCombatHitEvent({
                  eventId: game.ids.create('combat-hit'),
                  sequence: combatSequence++,
                  matchId: world.seed,
                  occurredAtMs: Date.now(),
                  authority: 'localOnly',
                  attackerId: g.id,
                  targetId: localPlayerId,
                  attackKind: 'bullet',
                  weaponId: 'army-guard-rifle',
                  weaponClass: 'rifle',
                  projectileId: null,
                  bodyPart: 'chest',
                  hitPoint: {
                    x: player.position.x,
                    y: player.position.y + 1.05,
                    z: player.position.z,
                  },
                  incomingDirection,
                  targetForward: {
                    x: -Math.sin(player.yaw),
                    y: 0,
                    z: -Math.cos(player.yaw),
                  },
                  sourceDistanceMeters: dist,
                  damageApplied,
                  healthBefore,
                  healthAfter: gameplay.vitals.health,
                  lethal,
                  targetMotionState: player.moveState,
                });
                game.events.emit('combat:hit-resolved', hitEvent);
                if (lethal) {
                  game.events.emit('combat:death-started', {
                    schemaVersion: 1,
                    eventId: game.ids.create('combat-death'),
                    sequence: combatSequence++,
                    matchId: world.seed,
                    occurredAtMs: Date.now(),
                    authority: 'localOnly',
                    targetId: localPlayerId,
                    sourceHitEventId: hitEvent.eventId,
                    bodyPart: 'chest',
                    deathStyle: 'genericFall',
                    fallDirection: incomingDirection,
                    durationSeconds: 1.1,
                    shouldDropHeldWeapon: true,
                  });
                }
              }
              hud.set({ feedback: 'Army guard fired at you!' });
            }
          } else {
            const targetX = g.homeX + Math.sin(guardClock * 0.65 + g.phase) * g.patrolSpan;
            const stepX = targetX - g.x;
            g.x += Math.sign(stepX) * Math.min(Math.abs(stepX), elapsed * 1.45);
            g.y = world.terrainHeightAt(g.x, g.z);
            g.yaw = Math.abs(stepX) > 0.08 ? Math.atan2(-Math.sign(stepX), 0) : 0;
            g.speedNorm = Math.abs(stepX) > 0.12 ? 0.52 : 0;
          }

          v.x = g.x;
          v.y = g.y;
          v.z = g.z;
          v.yaw = g.yaw;
          v.alive = g.alive;
          v.alerted = g.alerted;
          v.firing = g.flashTimer > 0;
          v.speedNorm = g.speedNorm;
        }

        const recoilDecay = Math.exp(-elapsed / Math.max(0.12, recoilRecoverySeconds));
        recoilYaw *= recoilDecay;
        recoilPitch *= recoilDecay;
        renderer.render(player, cameraYaw + recoilYaw, cameraPitch + recoilPitch, elapsed, gameplay.getLighting(), guardVisuals, playerFlashTimer > 0);
      } catch (error) {
        cancelAnimationFrame(frame);
        reportError('frame', error);
        return;
      }

      if (gameplay.outcome?.ended) {
        clearInput();
        onResetInput?.();
        if (!playedEndMusic) {
          playedEndMusic = true;
          const won = gameplay.outcome.winnerTeamId === 'team-1';
          audio.playCategory(won ? 'musicVictory' : 'musicDefeat');
        }
      }

      const lighting = gameplay.getLighting();
      const postRainDamp = lighting.progress >= 0.48 && lighting.progress < 0.62;
      const groundRainSoaked = lighting.rainIntensity > 0.12 || postRainDamp;

      // Surface-aware footsteps (all 8 surfaces mapped cleanly via audioRegistry).
      if (player.moveState === 'walk' || player.moveState === 'run' || player.moveState === 'swim') {
        const interval = player.moveState === 'run' ? 0.34 : player.moveState === 'swim' ? 0.62 : 0.48;
        stepAccum += elapsed;
        if (stepAccum >= interval) {
          stepAccum = 0;
          const px = player.position.x;
          const pz = player.position.z;
          const py = world.terrainHeightAt(px, pz);
          const surf = world.surfaceAt(px, pz);
          const distRiver = Math.abs(px - riverCenterX(pz));

          let surfaceAudio: SurfaceAudioType = 'grass';
          if (player.moveState === 'swim' || surf === 'river' || surf === 'shallowWater' || surf === 'deepWater') {
            surfaceAudio = 'water';
          } else if (surf === 'beach') {
            surfaceAudio = py < SEA_LEVEL + 0.55 || groundRainSoaked ? 'wetSand' : 'drySand';
          } else if (distRiver < 16 && py < RIVER_LEVEL + 0.7) {
            surfaceAudio = 'mud';
          } else if (groundRainSoaked && (surf === 'grass' || surf === 'forest' || surf === 'hill')) {
            surfaceAudio = 'mud';
          } else if (surf === 'road') {
            surfaceAudio = 'road';
          } else if (surf === 'campPad') {
            surfaceAudio = 'gravel';
          } else if (surf === 'rock') {
            surfaceAudio = 'rock';
          }

          const cueFallback =
            surfaceAudio === 'water' ? 'water' :
            surfaceAudio === 'mud' ? 'mud' :
            surfaceAudio === 'wetSand' ? 'wetSand' :
            surfaceAudio === 'drySand' ? 'sand' :
            surfaceAudio === 'road' || surfaceAudio === 'gravel' ? 'road' :
            surfaceAudio === 'rock' ? 'rock' : 'grass';

          if (player.moveState === 'swim') {
            audio.playEvent('water.swim');
          } else {
            audio.playEvent(footstepKeyForSurface(surfaceAudio), {
              allowSynthFallback: true,
              surfaceFallback: cueFallback,
            });
          }
        }
      } else {
        stepAccum = 0;
      }

      // Distance-attenuated looping environmental audio (active only when real assets exist).
      const riverX = riverCenterX(player.position.z);
      const riverDist = Math.abs(player.position.x - riverX);
      const riverGain = riverDist < 68 && player.position.z > -165 && player.position.z < 260 ? 1 - riverDist / 68 : 0;
      const riverPan = AudioManager.computePan(riverX, player.position.z, player.position.x, player.position.z, cameraYaw);
      audio.updateLoop('water.riverFlow', riverGain * 0.75, riverPan);

      // Procedural environmental beds keep the world alive while the recorded WAV library is absent.
      // Ocean sound fades in near the shoreline / shallow water rather than playing at full volume everywhere.
      const nearbySea = world.isWater(player.position.x, player.position.z) ||
        world.isWater(player.position.x + 14, player.position.z) ||
        world.isWater(player.position.x - 14, player.position.z) ||
        world.isWater(player.position.x, player.position.z + 14) ||
        world.isWater(player.position.x, player.position.z - 14);
      const onBeach = world.surfaceAt(player.position.x, player.position.z) === 'beach';
      const oceanGain = nearbySea ? 0.34 : onBeach ? 0.26 : 0;
      const oceanPan = AudioManager.computePan(player.position.x + 18, player.position.z + 4, player.position.x, player.position.z, cameraYaw);
      audio.updateProceduralAmbience('procedural.ocean', 'ocean', oceanGain, oceanPan);

      const windGain = 0.08 + lighting.windStrength * (onBeach ? 0.26 : 0.14);
      audio.updateProceduralAmbience('procedural.coastalWind', 'wind', windGain, 0);
      audio.updateProceduralAmbience('procedural.rain', 'rain', lighting.rainIntensity * 0.38, 0);
      const foliageGain = onBeach ? 0.035 : 0.13;
      audio.updateProceduralAmbience('procedural.leaves', 'leaves', foliageGain * lighting.windStrength, 0);
      audio.updateProceduralAmbience('procedural.jungle', 'jungle', onBeach ? 0.025 : 0.075, 0);

      // The upper river approach is the current waterfall-proximity audio zone; tune after
      // the final waterfall landmark coordinates are locked in the world layout.
      const waterfallZone = riverDist < 24 && player.position.z < -125 && player.position.z > -235;
      const waterfallGain = waterfallZone ? Math.max(0, 1 - riverDist / 32) * 0.32 : 0;
      audio.updateProceduralAmbience('procedural.waterfall', 'waterfall', waterfallGain, riverPan);

      // Small coastal flock around the current bird flight corridor; calls become clearer nearby.
      const birdDist = Math.hypot(player.position.x + 42, player.position.z - 190);
      const birdGain = birdDist < 115 ? (1 - birdDist / 115) * 0.72 : 0;
      const birdPan = AudioManager.computePan(-42, 190, player.position.x, player.position.z, cameraYaw);
      audio.updateBirdCalls(birdGain, birdPan);
      audio.updateLoop('env.rainStorm', lighting.rainIntensity * 0.8, 0);
      audio.updateLoop('env.jungleAmbience', lighting.dayRatio > 0.2 ? 0.45 : 0.2, 0);

      perf.frame(elapsed);
      if (now - lastHud > 400) {
        lastHud = now;
        pushHud(true);
      }
    };
    frame = requestAnimationFrame(draw);
  }, (error: unknown) => reportError('start', error));

  return {
    setQuality(quality: QualityName): void {
      hud.set({ quality });
      renderer.setQuality(QUALITY[quality]);
    },
    setMoveInput(x: number, z: number, run: boolean): void {
      if (gameplay.isInsideVehicle()) {
        inputX = 0;
        inputZ = 0;
        inputRun = false;
        return;
      }
      inputX = x;
      inputZ = z;
      inputRun = run;
    },
    setOrbitKeyRate(rateRadPerSec: number): void {
      orbitKeyRate = rateRadPerSec;
    },
    orbitCamera(deltaYaw: number, deltaPitch: number): void {
      cameraYaw += deltaYaw;
      cameraPitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, cameraPitch + deltaPitch));
    },
    jump(): void {
      if (localPlayerId) {
        game.commands.send({ type: 'jump', player: localPlayerId });
      }
    },
    fire(): void {
      const active = gameplay.getActiveWeapon();
      const def = active ? findWeapon(active.state.defId) : undefined;
      if (active && def && def.magazineSize > 0 && active.state.magazine <= 0) {
        audio.playEvent('combat.emptyClick', { allowSynthFallback: true });
        gameplay.reloadActiveWeapon();
        pushHud(false);
        return;
      }
      if (gameplay.fireActiveWeapon() && def) {
        const handling = getWeaponHandlingProfile(def.id);
        recoilRecoverySeconds = handling?.recoilRecoverySec ?? 0.28;
        recoilPitch -= (handling?.recoilVertical ?? 0.6) * (aimActive ? 0.0021 : 0.0032);
        recoilYaw += Math.sin((combatSequence + 1) * 1.71) * (handling?.recoilHorizontal ?? 0.2) * 0.0016;
        playerFlashTimer = 0.11;
        const audioProfile = getWeaponAudioProfile(def);
        if (audioProfile.fireEvent) audio.playEvent(audioProfile.fireEvent, { allowSynthFallback: true });
        else audio.playEvent('combat.knifeSwing');
        if (audioProfile.casingEject) {
          audio.playEventSequence([
            { event: 'combat.shellEject', atSec: 0.02 },
            { event: 'combat.shellImpact', atSec: 0.24 },
          ]);
        }

        // Vehicle glazing uses a forward-cone hit check; visual state is pushed to the renderer below.
        if (localPlayerRef) {
          const hitVehicleGlass = gameplay.damageVehicleWindow(
            localPlayerRef.position.x,
            localPlayerRef.position.z,
            -Math.sin(cameraYaw),
            -Math.cos(cameraYaw),
          );
          if (hitVehicleGlass) renderer.setVehicleStates(gameplay.getVehicleVisualStates());
        }

        // Resolve a true 3D anatomical hitscan against the nearest living Army Camp guard.
        if (localPlayerRef) {
          const origin = {
            x: localPlayerRef.position.x,
            y: localPlayerRef.position.y + 1.38,
            z: localPlayerRef.position.z,
          };
          const cosPitch = Math.cos(cameraPitch);
          const baseDirection = {
            x: -Math.sin(cameraYaw) * cosPitch,
            y: -Math.sin(cameraPitch),
            z: -Math.cos(cameraYaw) * cosPitch,
          };
          const handling = getWeaponHandlingProfile(def.id);
          const spreadMultiplier = aimActive
            ? (handling?.adsSpreadMultiplier ?? 0.7)
            : (handling?.hipSpreadMultiplier ?? 1.35);
          const direction = calculateWeaponShotDirection(
            baseDirection,
            def.spreadRad * spreadMultiplier,
            combatSequence + 1,
          );
          const activeCollisionBoxes = world.getActiveCollisionBoxes();
          const obstruction = resolveHitscanOccluder(origin, direction, def.rangeMeters, activeCollisionBoxes);
          const hit = resolveHitscanTarget(
            origin,
            direction,
            def.rangeMeters,
            guards.filter((guard) => guard.alive).map((guard) => ({
              id: guard.id,
              position: { x: guard.x, y: guard.y, z: guard.z },
              yaw: guard.yaw,
            })),
          );
          const attackKind = def.weaponClass === 'closeRange' && def.magazineSize === 0 ? 'melee' : 'bullet';
          if (obstruction && (!hit || obstruction.distanceMeters < hit.distanceMeters)) {
            const impactMaterial = String(obstruction.materialFamily).toLowerCase();
            const impactAudioKey =
              impactMaterial.includes('metal') ? 'combat.hitMetal' :
              impactMaterial.includes('wood') ? 'combat.hitWood' :
              impactMaterial.includes('glass') ? 'combat.hitGlass' :
              'combat.hitConcrete';
            audio.playEvent(impactAudioKey, {
              distanceMeters: obstruction.distanceMeters,
              pan: AudioManager.computePan(
                obstruction.hitPoint.x, obstruction.hitPoint.z,
                localPlayerRef.position.x, localPlayerRef.position.z, cameraYaw,
              ),
            });
            game.events.emit('combat:vfx-impact', {
              schemaVersion: 1,
              eventId: game.ids.create('combat-impact'),
              sequence: combatSequence++,
              matchId: world.seed,
              occurredAtMs: Date.now(),
              targetId: null,
              attackKind,
              position: obstruction.hitPoint,
              normal: obstruction.normal,
              surfaceId: obstruction.id,
              materialFamily: obstruction.materialFamily,
            });
          } else if (hit && world.hasLineOfSight(origin, hit.hitPoint) &&
              !isHitscanObstructed(origin, hit.hitPoint, activeCollisionBoxes)) {
            const target = guards.find((guard) => guard.id === hit.target.id);
            if (target?.alive) {
              const healthBefore = target.hp;
              const damage = calculateCombatHitDamage(def, hit.distanceMeters, hit.bodyPart);
              target.hp = Math.max(0, target.hp - damage);
              audio.playEvent('combat.hitFlesh', {
                distanceMeters: hit.distanceMeters,
                pan: AudioManager.computePan(
                  hit.hitPoint.x, hit.hitPoint.z,
                  localPlayerRef.position.x, localPlayerRef.position.z, cameraYaw,
                ),
              });
              target.alerted = true;
              const lethal = target.hp <= 0;
              if (lethal) target.alive = false;

              const hitEvent = createCombatHitEvent({
                eventId: game.ids.create('combat-hit'),
                sequence: combatSequence++,
                matchId: world.seed,
                occurredAtMs: Date.now(),
                authority: 'localOnly',
                attackerId: localPlayerId || null,
                targetId: target.id,
                attackKind,
                weaponId: def.id,
                weaponClass: def.weaponClass,
                projectileId: null,
                bodyPart: hit.bodyPart,
                hitPoint: hit.hitPoint,
                incomingDirection: direction,
                targetForward: { x: -Math.sin(target.yaw), y: 0, z: -Math.cos(target.yaw) },
                sourceDistanceMeters: hit.distanceMeters,
                damageApplied: healthBefore - target.hp,
                healthBefore,
                healthAfter: target.hp,
                lethal,
                targetMotionState: target.speedNorm > 0.35 ? 'run' : 'idle',
              });
              game.events.emit('combat:hit-resolved', hitEvent);
              game.events.emit('combat:vfx-impact', {
                schemaVersion: 1,
                eventId: game.ids.create('combat-impact'),
                sequence: combatSequence++,
                matchId: world.seed,
                occurredAtMs: Date.now(),
                targetId: target.id,
                attackKind,
                position: hit.hitPoint,
                normal: { x: -direction.x, y: -direction.y, z: -direction.z },
                surfaceId: 'army-guard-body',
                materialFamily: 'cloth',
              });
              if (lethal) {
                game.events.emit('combat:death-started', {
                  schemaVersion: 1,
                  eventId: game.ids.create('combat-death'),
                  sequence: combatSequence++,
                  matchId: world.seed,
                  occurredAtMs: Date.now(),
                  authority: 'localOnly',
                  targetId: target.id,
                  sourceHitEventId: hitEvent.eventId,
                  bodyPart: hit.bodyPart,
                  deathStyle: hit.bodyPart === 'head' ? 'headshotFall' : 'instantDirectionalFall',
                  fallDirection: direction,
                  durationSeconds: 0.9,
                  shouldDropHeldWeapon: true,
                });
                hud.set({ feedback: 'Army guard defeated!' });
              } else {
                hud.set({ feedback: `Guard ${hit.bodyPart} hit! (${Math.ceil(target.hp)} HP)` });
              }
            }
          }
        }
      }
      pushHud(false);
    },
    reload(): void {
      const active = gameplay.getActiveWeapon();
      const def = active ? findWeapon(active.state.defId) : undefined;
      const reloadStarted = gameplay.reloadActiveWeapon();
      if (reloadStarted && def) {
        renderer.setWeaponReloadPose();
        // Temporary mechanical cue keeps reload feedback audible until the real
        // per-stage WAV recordings are imported; detailed timeline remains wired.
        audio.playEvent('combat.reload', { allowSynthFallback: true });
        audio.playEventSequence(getWeaponReloadTimeline(def).events);
      }
      pushHud(false);
    },
    cycleWeapon(): void {
      gameplay.cycleWeapon();
      renderer.setPlayerWeapon(gameplay.getActiveWeapon()?.state.defId ?? null);
      applyWeaponAimCamera();
      audio.playEvent('interact.loot', { allowSynthFallback: true });
      pushHud(false);
    },
    useEPInjection(): void {
      if (gameplay.useAntidoteBottle()) {
        renderer.playMedicalFeedback('antidote');
        pushHud(false);
      }
    },
    useSyringeInjection(): void {
      if (gameplay.useSyringeInjection()) {
        renderer.playMedicalFeedback('heal');
        audio.playEventSequence(NORMAL_MEDI_AUDIO.events);
        pushHud(false);
      }
    },
    useAntidoteBottle(): void {
      if (gameplay.useAntidoteBottle()) pushHud(false);
    },
    useSuperMedi(): void {
      if (gameplay.useSuperMedi()) {
        renderer.playMedicalFeedback('super');
        audio.playEventSequence(SUPER_MEDI_AUDIO.events);
        pushHud(false);
      }
    },
    contextAction(): void {
      if (localPlayerRef) {
        const nearbyDrop = gameplay.worldWeaponDrops
          .filter((drop) => !drop.collected)
          .map((drop) => ({ drop, distance: Math.hypot(drop.position.x - localPlayerRef!.position.x, drop.position.z - localPlayerRef!.position.z) }))
          .filter((entry) => entry.distance <= 2.8)
          .sort((left, right) => left.distance - right.distance)[0]?.drop;
        if (nearbyDrop && gameplay.pickupWeaponDrop(nearbyDrop)) {
          renderer.setWorldWeaponDrops(gameplay.worldWeaponDrops);
          renderer.setPlayerWeapon(gameplay.getActiveWeapon()?.state.defId ?? null);
          audio.playEvent('interact.loot', { allowSynthFallback: true });
          pushHud(false);
          return;
        }
      }
      gameplay.performContextAction();
      renderer.setWorldLootBoxes(gameplay.worldLootBoxes.map((box) => ({ ...box, y: world.terrainHeightAt(box.x, box.z) })));
      const vehicleAnchor = gameplay.consumeVehiclePlayerAnchor();
      if (vehicleAnchor && localPlayerRef) {
        localPlayerRef.position.x = vehicleAnchor.x;
        localPlayerRef.position.y = vehicleAnchor.y;
        localPlayerRef.position.z = vehicleAnchor.z;
      }
      renderer.setVehicleStates(gameplay.getVehicleVisualStates());
      audio.playEvent('interact.loot', { allowSynthFallback: true });
      pushHud(false);
    },
    dropWeapon(): void {
      if (!localPlayerRef) return;
      const drop = gameplay.dropActiveWeapon({ x: localPlayerRef.position.x, y: localPlayerRef.position.y, z: localPlayerRef.position.z });
      if (!drop) return;
      renderer.setWorldWeaponDrops(gameplay.worldWeaponDrops);
      renderer.setPlayerWeapon(gameplay.getActiveWeapon()?.state.defId ?? null);
      audio.playEvent('interact.loot', { allowSynthFallback: true });
      pushHud(false);
    },
    equipItem(itemId: string): boolean {
      const helmet = itemId.match(/^helmet\.level([123])$/);
      const vest = itemId.match(/^vest\.level([123])$/);
      const backpack = itemId.match(/^backpack\.level([123])$/);
      if (helmet) return this.equipHelmet(Number(helmet[1]) as 1|2|3);
      if (vest) return this.equipVest(Number(vest[1]) as 1|2|3);
      if (backpack) return this.equipBackpack(Number(backpack[1]) as 1|2|3);
      return false;
    },
    useItem(itemId: string): boolean {
      let used = false;
      if (itemId === 'medical.syringe') used = gameplay.useSyringeInjection();
      else if (itemId === 'medical.antidote') used = gameplay.useAntidote();
      else if (itemId === 'medical.medkit') used = gameplay.useMedkit();
      else if (itemId === 'medical.bandage') used = gameplay.useBandage();
      if (used) {
        renderer.playMedicalFeedback(itemId === 'medical.antidote' ? 'antidote' : 'heal');
        audio.playEventSequence(NORMAL_MEDI_AUDIO.events);
        pushHud(false);
      }
      return used;
    },
    equipHelmet(level: 1 | 2 | 3): boolean {
      if(!gameplay.equipArmorItem(`helmet.level${level}`)) return false;
      renderer.setPlayerHelmet(level); pushHud(false); return true;
    },
    equipVest(level: 1|2|3): boolean {
      if(!gameplay.equipArmorItem(`vest.level${level}`)) return false;
      renderer.setPlayerVest(level); pushHud(false); return true;
    },
    equipBackpack(level: 1|2|3): boolean {
      if(!gameplay.equipBackpackItem(level)) return false;
      renderer.setPlayerBackpack(level); pushHud(false); return true;
    },
    useAntidote(): void {
      if (gameplay.useAntidote()) {
        renderer.playMedicalFeedback('antidote');
        pushHud(false);
      }
    },
    useMedkit(): void {
      if (gameplay.useMedkit()) {
        renderer.playMedicalFeedback('heal');
        audio.playEventSequence(NORMAL_MEDI_AUDIO.events);
        pushHud(false);
      }
    },
    setAim(active: boolean): void {
      aimActive = active;
      applyWeaponAimCamera();
    },
    applySettings(next: GameSettings): void {
      cameraSettings = { ...next.camera };
      applyWeaponAimCamera();
      cameraPitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, next.camera.verticalAngle));
      renderer.setCharacterAppearance(next.character);
      audio.applySettings(next.audio);
    },
    previewAudioCue(): void {
      audio.unlock();
      audio.playCategory('sfxInteractLoot');
    },
    clearInput,
    stop(): void {
      stopped = true;
      cancelAnimationFrame(frame);
      offMoveState();
      offCombatHit();
      offCombatImpact();
      offCombatDeath();
      window.removeEventListener('pointerdown', unlock);
      stopWatching();
      audio.dispose();
      game.dispose();
      renderer.dispose();
    },
  };
}
