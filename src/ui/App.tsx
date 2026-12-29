import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react';
import { hud, reportError, startApp } from '../app.ts';
import type { QualityName } from '../core/config.ts';
import type { ControlId, GameSettings, MobileControlsSettings } from '../systems/settings/gameSettings.ts';
import { loadGameSettings, saveGameSettings } from '../systems/settings/settingsStorage.ts';
import type { InputVec2 } from './input.ts';
import { AutoRunController } from './autoRunController.ts';
import { MobileControls } from './MobileControls.tsx';
import { SettingsPanel, type SettingsTab } from './SettingsPanel.tsx';
import { MapOverlay } from './MapOverlay.tsx';
import { InventoryPanel } from './InventoryPanel.tsx';

const ORBIT_SENSITIVITY = 0.006;
const ORBIT_KEY_SPEED = 2.0;

export function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const app = useRef<ReturnType<typeof startApp> | null>(null);
  const state = useSyncExternalStore(hud.subscribe, hud.get);

  const [savedSettings, setSavedSettings] = useState<GameSettings>(() => loadGameSettings());
  const [draftSettings, setDraftSettings] = useState<GameSettings>(() => loadGameSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('graphics');
  const [layoutEditActive, setLayoutEditActive] = useState(false);
  const [selectedControl, setSelectedControl] = useState<ControlId>('joystick');

  const [autoRunActive, setAutoRunActive] = useState(false);
  const [scopeActive, setScopeActive] = useState(false);
  const [crouchActive, setCrouchActive] = useState(false);
  const [proneActive, setProneActive] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const autoRunRef = useRef(new AutoRunController());
  const stickRef = useRef<InputVec2>({ x: 0, z: 0 });
  const keysRef = useRef(new Set<string>());
  const dragPointerRef = useRef<{ id: number; x: number; y: number } | null>(null);

  const activeSettings = settingsOpen ? draftSettings : savedSettings;

  const syncInput = useCallback((): void => {
    const keys = keysRef.current;
    let kx = 0;
    let kz = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) kx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) kx += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) kz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) kz += 1;
    const kLen = Math.hypot(kx, kz);
    if (kLen > 1) {
      kx /= kLen;
      kz /= kLen;
    }

    const shiftHeld = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const resolved = autoRunRef.current.resolve(stickRef.current, { x: kx, z: kz }, shiftHeld);
    app.current?.setMoveInput(resolved.x, resolved.z, resolved.run);

    let orbitRate = 0;
    if (keys.has('KeyQ')) orbitRate += ORBIT_KEY_SPEED;
    if (keys.has('KeyE')) orbitRate -= ORBIT_KEY_SPEED;
    app.current?.setOrbitKeyRate(orbitRate);
  }, []);

  useEffect(() => {
    const resetKeys = (): void => {
      keysRef.current.clear();
      stickRef.current = { x: 0, z: 0 };
      dragPointerRef.current = null;
      autoRunRef.current.reset();
      setAutoRunActive(false);
      setScopeActive(false);
      setCrouchActive(false);
      setProneActive(false);
      setResetToken((n) => n + 1);
      app.current?.setAim(false);
      app.current?.setStance('stand');
      app.current?.clearInput();
    };

    if (!canvas.current) return;
    try {
      app.current = startApp(canvas.current, resetKeys);
    } catch (error) {
      reportError('3D start', error);
    }

    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        app.current?.jump();
        return;
      }
      if (e.code === 'KeyF' && !e.repeat) {
        app.current?.contextAction();
        return;
      }
      if (e.code === 'KeyR' && !e.repeat) {
        app.current?.reload();
        return;
      }
      if (e.code === 'KeyG' && !e.repeat) {
        app.current?.fire();
        return;
      }
      if (e.code === 'Tab' && !e.repeat) {
        e.preventDefault();
        app.current?.cycleWeapon();
        return;
      }
      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight'
      ) {
        e.preventDefault();
      }
      keysRef.current.add(e.code);
      syncInput();
    };

    const onKeyUp = (e: KeyboardEvent): void => {
      keysRef.current.delete(e.code);
      syncInput();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', resetKeys);
      app.current?.stop();
    };
  }, [syncInput]);

  const handleOpenSettings = (): void => {
    setSettingsTab('graphics');
    setDraftSettings(savedSettings);
    setLayoutEditActive(false);
    setSettingsOpen(true);
  };

  const handleQualityChange = useCallback((quality: QualityName): void => {
    app.current?.setQuality(quality);
    const next = { ...savedSettings, display: { ...savedSettings.display, quality } };
    setSavedSettings(next);
    setDraftSettings(next);
    saveGameSettings(next);
  }, [savedSettings]);

  const handleDraftChange = useCallback((next: GameSettings): void => {
    setDraftSettings(next);
    app.current?.applySettings(next);
  }, []);

  const handleSaveSettings = (): void => {
    saveGameSettings(draftSettings);
    setSavedSettings(draftSettings);
    app.current?.applySettings(draftSettings);
    setLayoutEditActive(false);
    setSettingsOpen(false);
  };

  const handleCancelSettings = (): void => {
    setDraftSettings(savedSettings);
    app.current?.applySettings(savedSettings);
    setLayoutEditActive(false);
    setSettingsOpen(false);
  };

  const handleLayoutChange = useCallback((nextControls: MobileControlsSettings): void => {
    setDraftSettings((prev) => ({ ...prev, controls: nextControls }));
  }, []);

  const handleJoystickMove = useCallback((vec: InputVec2): void => {
    stickRef.current = vec;
    syncInput();
  }, [syncInput]);

  const handleToggleRun = useCallback((): void => {
    const next = autoRunRef.current.toggle();
    setAutoRunActive(next);
    syncInput();
  }, [syncInput]);

  const handleJump = useCallback((): void => {
    app.current?.jump();
  }, []);

  const handleUse = useCallback((): void => {
    app.current?.contextAction();
  }, []);

  const handleFire = useCallback((): void => {
    app.current?.fire();
  }, []);

  const handleScope = useCallback((): void => {
    const next = !scopeActive;
    setScopeActive(next);
    app.current?.setAim(next);
  }, [scopeActive]);
  const handleZoom = useCallback((): void => {
    const nextZoom = savedSettings.camera.zoom >= 1.18 ? 1 : 1.18;
    const updated = { ...savedSettings, camera: { ...savedSettings.camera, zoom: nextZoom } };
    setSavedSettings(updated); setDraftSettings(updated); saveGameSettings(updated); app.current?.applySettings(updated);
  }, [savedSettings]);

  const handleCanvasPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>): void => {
    if (settingsOpen && !layoutEditActive) return;
    if (dragPointerRef.current !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragPointerRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>): void => {
    const drag = dragPointerRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    app.current?.orbitCamera(-dx * ORBIT_SENSITIVITY, dy * ORBIT_SENSITIVITY);
  };

  const handleCanvasPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>): void => {
    if (dragPointerRef.current?.id === e.pointerId) {
      dragPointerRef.current = null;
    }
  };

  const toggleQuickAudio = (kind: 'musicEnabled' | 'sfxEnabled'): void => {
    const next = { ...savedSettings, audio: { ...savedSettings.audio, [kind]: !savedSettings.audio[kind] } };
    setSavedSettings(next);
    setDraftSettings(next);
    saveGameSettings(next);
    app.current?.applySettings(next);
  };

  return (
    <>
      <canvas
        ref={canvas}
        className="game"
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
      />

      {state.ready && <MapOverlay playerX={state.playerX} playerZ={state.playerZ} />}

      <header className="match-topbar" aria-label="Match status">
        <div className="match-performance">
          <span className="live-dot" />
          {savedSettings.display.showFps && <button type="button" className="fps-settings-trigger" onClick={handleOpenSettings} aria-label="Open graphics and FPS settings">{state.ready ? state.fps : '--'} FPS</button>}
          <span className="topbar-divider" />
          <strong>PING --</strong>
        </div>
        <div className="match-counters">
          <span><small>ALIVE</small><strong>{state.aliveParticipants}</strong></span>
          <span><small>TEAMS</small><strong>{state.teams}</strong></span>
          <span><small>KILLS</small><strong>--</strong></span>
          <span><small>HUNT</small><strong>--</strong></span>
        </div>
        <div className="match-clock">{state.matchTime} <small>{state.dayPhase}</small></div>
      </header>

      <div className="quick-audio" aria-label="Quick audio controls">
        <button type="button" aria-label="Toggle music" aria-pressed={savedSettings.audio.musicEnabled}
          onClick={() => toggleQuickAudio('musicEnabled')}>{savedSettings.audio.musicEnabled ? '♫' : '♫̸'}</button>
        <button type="button" aria-label="Toggle sound effects" aria-pressed={savedSettings.audio.sfxEnabled}
          onClick={() => toggleQuickAudio('sfxEnabled')}>{savedSettings.audio.sfxEnabled ? '◖))' : '◖×'}</button>
      </div>

      <button className="inventory-open" type="button" onClick={() => setInventoryOpen(true)} aria-label="Open inventory">🎒 <small>BAG</small></button>
      <button className="settings-open" type="button" onClick={handleOpenSettings} aria-label="Open settings">
        <span>⚙</span><small>SETTINGS</small>
      </button>

      <div className="weapon-reticle" aria-hidden="true">
        <i /><i /><i /><i /><b />
      </div>

      <div className="bottom-vitals" aria-label="Player health and energy">
        <div className="vital-row hp-row">
          <span>HP</span><div className="vital-track"><i style={{ width: `${state.health}%` }} /></div><strong>{state.health}</strong>
        </div>
        <div className="vital-row ep-row">
          <span>EP</span><div className="vital-track"><i style={{ width: `${state.ep}%` }} /></div><strong>{state.ep}</strong>
        </div>
        <div className="survival-mini">FOOD {state.hunger}% <span>·</span> WATER {state.thirst}% <span>·</span> STAMINA {state.stamina}%</div>
      </div>

      <div className="weapon-info medical-items">
        <strong>{state.weaponLabel || 'UNARMED'}</strong>
        <button type="button"
          disabled={state.syringeInjectionCount <= 0 || state.health >= 100}
          onClick={() => app.current?.useSyringeInjection()}>
          SYRINGE +HP ×{state.syringeInjectionCount}
        </button>
        <button type="button"
          disabled={state.antidoteBottleCount <= 0 || (!state.poisoned && !state.infected)}
          onClick={() => app.current?.useAntidote()}>
          ANTIDOTE ×{state.antidoteBottleCount}
        </button>
        <button type="button"
          disabled={state.medkitCount <= 0 || state.health >= 100}
          onClick={() => app.current?.useMedkit()}>
          MEDKIT +60 HP ×{state.medkitCount}
        </button>
        <button type="button"
          disabled={state.syringeInjectionCount <= 0 || state.antidoteBottleCount <= 0 || (state.health >= 100 && state.ep >= 100)}
          onClick={() => app.current?.useSuperMedi()}>
          SUPER MEDI
        </button>
        <small>HELMET L{state.helmetLevel} · VEST L{state.vestLevel} · BAG L{state.backpackLevel} · {state.inventoryWeight}/{state.inventoryCapacity} KG</small>
      </div>

      {state.feedback && <div className="feedback-toast">{state.feedback}</div>}

      {state.ready && !state.outcome?.ended && (
        <MobileControls
          runActive={autoRunActive}
          resetToken={resetToken}
          settings={activeSettings.controls}
          editMode={settingsOpen && layoutEditActive}
          selectedControl={selectedControl}
          onSelectControl={setSelectedControl}
          onLayoutChange={handleLayoutChange}
          onMove={handleJoystickMove}
          onToggleRun={handleToggleRun}
          onJump={handleJump}
          onUse={handleUse}
          onFire={handleFire}
          onScope={handleScope}
          onZoom={handleZoom}
          onCrouch={() => {
            const next = !crouchActive;
            app.current?.setStance(next ? 'crouch' : 'stand');
            setCrouchActive(next);
            setProneActive(false);
          }}
          onProne={() => {
            const next = !proneActive;
            app.current?.setStance(next ? 'prone' : 'stand');
            setProneActive(next);
            setCrouchActive(false);
          }}
          activeModes={{ scope: scopeActive, crouch: crouchActive, prone: proneActive }}
        />
      )}

      {settingsOpen && (
        <SettingsPanel
          draft={draftSettings}
          quality={state.quality}
          onQualityChange={handleQualityChange}
          activeTab={settingsTab}
          layoutEditActive={layoutEditActive}
          selectedControl={selectedControl}
          onTabChange={setSettingsTab}
          onChange={handleDraftChange}
          onToggleLayoutEdit={setLayoutEditActive}
          onSelectControl={setSelectedControl}
          onPreviewAudio={() => app.current?.previewAudioCue()}
          onSave={handleSaveSettings}
          onCancel={handleCancelSettings}
        />
      )}
      {state.outcome?.ended && (
        <div className="match-overlay">
          <h2>{state.outcome.isDraw ? 'Match Draw' : `${state.outcome.winnerTeamName} Victory`}</h2>
          <p>{state.outcome.reason}</p>
          {state.outcome.winningMembers.length > 0 && (
            <p>Winners: {state.outcome.winningMembers.map((m) => m.displayName).join(', ')}</p>
          )}
        </div>
      )}
      {inventoryOpen && <InventoryPanel items={state.inventoryItems} weight={state.inventoryWeight} capacity={state.inventoryCapacity} onClose={() => setInventoryOpen(false)} onEquip={(itemId) => app.current?.equipItem(itemId)} onUse={(itemId) => app.current?.useItem(itemId)} />}
      {state.contextLost && <div className="banner">Graphics paused, restoring…</div>}
      {state.error && <div className="banner">{state.error}</div>}
    </>);
}
