import { useState } from 'react';
import type { QualityName } from '../core/config.ts';
import {
  AUDIO_CATEGORIES,
  CHARACTER_SUITS,
  CHARACTER_VISORS,
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_CHARACTER_SETTINGS,
  DEFAULT_CONTROLS_SETTINGS,
  type ControlId,
  type GameSettings,
} from '../systems/settings/gameSettings.ts';

export type SettingsTab = 'graphics' | 'camera' | 'controls' | 'audio' | 'display' | 'character';

type SettingsPanelProps = {
  draft: GameSettings;
  quality: QualityName;
  onQualityChange: (quality: QualityName) => void;
  activeTab: SettingsTab;
  layoutEditActive: boolean;
  selectedControl: ControlId;
  onTabChange: (tab: SettingsTab) => void;
  onChange: (next: GameSettings) => void;
  onToggleLayoutEdit: (active: boolean) => void;
  onSelectControl: (id: ControlId) => void;
  onPreviewAudio: () => void;
  onSave: () => void;
  onCancel: () => void;
};

const CONTROL_LABELS: Record<ControlId, string> = {
  joystick: 'Joystick',
  run: 'RUN',
  jump: 'JUMP',
  use: 'USE',
  fire: 'FIRE',
  scope: 'SCOPE',
  zoom: 'ZOOM',
  crouch: 'CROUCH',
  prone: 'PRONE',
};

export function SettingsPanel({
  draft,
  quality,
  onQualityChange,
  activeTab,
  layoutEditActive,
  selectedControl,
  onTabChange,
  onChange,
  onToggleLayoutEdit,
  onSelectControl,
  onPreviewAudio,
  onSave,
  onCancel,
}: SettingsPanelProps) {
  const [showCategories, setShowCategories] = useState(false);

  // Compact floating bar while dragging mobile controls directly on screen.
  if (layoutEditActive) {
    const sel = draft.controls.layout[selectedControl];
    return (
      <div className="layout-edit-bar" role="dialog" aria-label="Edit mobile controls">
        <div className="edit-bar-title">
          Drag controls · Selected: <strong>{CONTROL_LABELS[selectedControl]}</strong>
        </div>
        <div className="edit-bar-sliders">
          <label>
            Size ({Math.round(sel.scale * 100)}%)
            <input
              type="range"
              min={0.72}
              max={1.38}
              step={0.02}
              value={sel.scale}
              onChange={(e) => {
                const scale = Number(e.target.value);
                onChange({
                  ...draft,
                  controls: {
                    ...draft.controls,
                    layout: {
                      ...draft.controls.layout,
                      [selectedControl]: { ...sel, scale },
                    },
                  },
                });
              }}
            />
          </label>
          <label>
            Opacity ({Math.round(draft.controls.opacity * 100)}%)
            <input
              type="range"
              min={0.35}
              max={1}
              step={0.05}
              value={draft.controls.opacity}
              onChange={(e) =>
                onChange({
                  ...draft,
                  controls: { ...draft.controls, opacity: Number(e.target.value) },
                })
              }
            />
          </label>
        </div>
        <div className="settings-actions">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...draft,
                controls: {
                  opacity: DEFAULT_CONTROLS_SETTINGS.opacity,
                  layout: {
                    joystick: { ...DEFAULT_CONTROLS_SETTINGS.layout.joystick },
                    run: { ...DEFAULT_CONTROLS_SETTINGS.layout.run },
                    jump: { ...DEFAULT_CONTROLS_SETTINGS.layout.jump },
                    use: { ...DEFAULT_CONTROLS_SETTINGS.layout.use },
                    fire: { ...DEFAULT_CONTROLS_SETTINGS.layout.fire },
                    scope: { ...DEFAULT_CONTROLS_SETTINGS.layout.scope },
                    zoom: { ...DEFAULT_CONTROLS_SETTINGS.layout.zoom },
                    crouch: { ...DEFAULT_CONTROLS_SETTINGS.layout.crouch },
                    prone: { ...DEFAULT_CONTROLS_SETTINGS.layout.prone },
                  },
                },
              })
            }
          >
            Reset
          </button>
          <button type="button" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn-primary" onClick={onSave}>Save</button>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-backdrop" role="dialog" aria-label="Game Settings">
      <div className="settings-card">
        <div className="settings-header">
          <h2>Settings</h2>
          <div className="settings-tabs">
            {(['graphics', 'camera', 'controls', 'audio', 'display', 'character'] as SettingsTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={activeTab === tab}
                onClick={() => onTabChange(tab)}
              >
                {tab === 'controls' ? 'MOBILE CONTROLS' : tab === 'graphics' ? 'GRAPHICS / FPS' : tab.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-body">
          {activeTab === 'graphics' && (
            <div className="settings-group graphics-settings">
              <div className="settings-subhead">Graphics Quality</div>
              <p className="settings-note">Choose a preset for visual quality and mobile performance. LOW targets 30 FPS on less powerful devices.</p>
              <div className="quality-options" role="group" aria-label="Graphics quality">
                {(['low', 'medium', 'high', 'ultra'] as QualityName[]).map((level) => (
                  <button key={level} type="button" aria-pressed={quality === level}
                    className={quality === level ? 'quality-selected' : ''}
                    onClick={() => onQualityChange(level)}>
                    <strong>{level.toUpperCase()}</strong>
                    <small>{level === 'low' ? '30 FPS target' : level === 'medium' ? '40 FPS target' : '60 FPS target'}</small>
                  </button>
                ))}
              </div>
              <div className="quality-current">
                <span>ACTIVE PRESET</span><strong>{quality.toUpperCase()}</strong>
              </div>
              <div className="audio-row">
                <div className="grow">
                  <strong>FPS / Performance Overlay</strong>
                  <p className="settings-note">Show or hide the live FPS counter in gameplay.</p>
                </div>
                <button type="button" aria-pressed={draft.display.showFps} onClick={() => onChange({ ...draft, display: { ...draft.display, showFps: !draft.display.showFps } })}>
                  {draft.display.showFps ? 'ON' : 'OFF'}
                </button>
              </div>
              <p className="settings-note">You can change this preset at any time. Actual FPS depends on device hardware, thermal state and scene complexity.</p>
            </div>
          )}
          {activeTab === 'camera' && (
            <div className="settings-group">
              <label>
                Zoom ({draft.camera.zoom.toFixed(2)}×)
                <input
                  type="range"
                  min={0.8}
                  max={1.35}
                  step={0.02}
                  value={draft.camera.zoom}
                  onChange={(e) =>
                    onChange({ ...draft, camera: { ...draft.camera, zoom: Number(e.target.value) } })
                  }
                />
              </label>
              <label>
                Follow Distance ({draft.camera.followDistance.toFixed(1)}m)
                <input
                  type="range"
                  min={6.0}
                  max={16.0}
                  step={0.2}
                  value={draft.camera.followDistance}
                  onChange={(e) =>
                    onChange({ ...draft, camera: { ...draft.camera, followDistance: Number(e.target.value) } })
                  }
                />
              </label>
              <label>
                Camera Height ({draft.camera.heightOffset.toFixed(2)}m)
                <input
                  type="range"
                  min={1.1}
                  max={3.4}
                  step={0.05}
                  value={draft.camera.heightOffset}
                  onChange={(e) =>
                    onChange({ ...draft, camera: { ...draft.camera, heightOffset: Number(e.target.value) } })
                  }
                />
              </label>
              <label>
                Vertical Angle ({Math.round((draft.camera.verticalAngle * 180) / Math.PI)}°)
                <input
                  type="range"
                  min={-0.88}
                  max={1.38}
                  step={0.02}
                  value={draft.camera.verticalAngle}
                  onChange={(e) =>
                    onChange({ ...draft, camera: { ...draft.camera, verticalAngle: Number(e.target.value) } })
                  }
                />
              </label>
              <label>
                Left / Right Offset ({draft.camera.shoulderOffset.toFixed(2)}m)
                <input
                  type="range"
                  min={-1.4}
                  max={1.4}
                  step={0.05}
                  value={draft.camera.shoulderOffset}
                  onChange={(e) =>
                    onChange({ ...draft, camera: { ...draft.camera, shoulderOffset: Number(e.target.value) } })
                  }
                />
              </label>
              <button
                type="button"
                onClick={() => onChange({ ...draft, camera: { ...DEFAULT_CAMERA_SETTINGS } })}
              >
                Reset Camera to Default
              </button>
            </div>
          )}

          {activeTab === 'controls' && (
            <div className="settings-group">
              <p className="settings-note">
                Drag joystick and buttons directly on screen, resize individual controls, and adjust opacity.
              </p>
              <div className="control-chips">
                {(Object.keys(CONTROL_LABELS) as ControlId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selectedControl === id}
                    onClick={() => onSelectControl(id)}
                  >
                    {CONTROL_LABELS[id]} ({Math.round(draft.controls.layout[id].scale * 100)}%)
                  </button>
                ))}
              </div>
              <label>
                Button Opacity ({Math.round(draft.controls.opacity * 100)}%)
                <input
                  type="range"
                  min={0.35}
                  max={1}
                  step={0.05}
                  value={draft.controls.opacity}
                  onChange={(e) =>
                    onChange({ ...draft, controls: { ...draft.controls, opacity: Number(e.target.value) } })
                  }
                />
              </label>
              <div className="settings-inline">
                <button type="button" className="btn-primary" onClick={() => onToggleLayoutEdit(true)}>
                  Edit Layout on Screen
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...draft,
                      controls: {
                        opacity: DEFAULT_CONTROLS_SETTINGS.opacity,
                        layout: {
                          joystick: { ...DEFAULT_CONTROLS_SETTINGS.layout.joystick },
                          run: { ...DEFAULT_CONTROLS_SETTINGS.layout.run },
                          jump: { ...DEFAULT_CONTROLS_SETTINGS.layout.jump },
                          use: { ...DEFAULT_CONTROLS_SETTINGS.layout.use },
                          fire: { ...DEFAULT_CONTROLS_SETTINGS.layout.fire },
                          scope: { ...DEFAULT_CONTROLS_SETTINGS.layout.scope },
                          zoom: { ...DEFAULT_CONTROLS_SETTINGS.layout.zoom },
                          crouch: { ...DEFAULT_CONTROLS_SETTINGS.layout.crouch },
                          prone: { ...DEFAULT_CONTROLS_SETTINGS.layout.prone },
                        },
                      },
                    })
                  }
                >
                  Reset Layout
                </button>
              </div>
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="settings-group">
              <label>
                Master Volume ({Math.round(draft.audio.masterVolume * 100)}%)
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={draft.audio.masterVolume}
                  onChange={(e) =>
                    onChange({ ...draft, audio: { ...draft.audio, masterVolume: Number(e.target.value) } })
                  }
                />
              </label>
              <div className="audio-row">
                <label className="grow">
                  Music ({Math.round(draft.audio.musicVolume * 100)}%)
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={draft.audio.musicVolume}
                    onChange={(e) =>
                      onChange({ ...draft, audio: { ...draft.audio, musicVolume: Number(e.target.value) } })
                    }
                  />
                </label>
                <button
                  type="button"
                  aria-pressed={draft.audio.musicEnabled}
                  onClick={() =>
                    onChange({ ...draft, audio: { ...draft.audio, musicEnabled: !draft.audio.musicEnabled } })
                  }
                >
                  {draft.audio.musicEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="audio-row">
                <label className="grow">
                  Sound Effects ({Math.round(draft.audio.sfxVolume * 100)}%)
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={draft.audio.sfxVolume}
                    onChange={(e) =>
                      onChange({ ...draft, audio: { ...draft.audio, sfxVolume: Number(e.target.value) } })
                    }
                  />
                </label>
                <button
                  type="button"
                  aria-pressed={draft.audio.sfxEnabled}
                  onClick={() =>
                    onChange({ ...draft, audio: { ...draft.audio, sfxEnabled: !draft.audio.sfxEnabled } })
                  }
                >
                  {draft.audio.sfxEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="audio-row">
                <label className="grow">
                  Environment / Ambience ({Math.round(draft.audio.ambienceVolume * 100)}%)
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={draft.audio.ambienceVolume}
                    onChange={(e) =>
                      onChange({ ...draft, audio: { ...draft.audio, ambienceVolume: Number(e.target.value) } })
                    }
                  />
                </label>
                <button
                  type="button"
                  aria-pressed={draft.audio.ambienceEnabled}
                  onClick={() =>
                    onChange({ ...draft, audio: { ...draft.audio, ambienceEnabled: !draft.audio.ambienceEnabled } })
                  }
                >
                  {draft.audio.ambienceEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="settings-inline">
                <button type="button" onClick={onPreviewAudio}>Test Sound Cue</button>
                <button type="button" onClick={() => setShowCategories((v) => !v)}>
                  {showCategories ? 'Hide' : 'Show'} 14 Audio Categories
                </button>
              </div>
              {showCategories && (
                <div className="audio-cat-list">
                  {AUDIO_CATEGORIES.map((c) => (
                    <div key={c.id} className="audio-cat-item">
                      <span>{c.label}</span>
                      <span className="cat-bus">{c.bus} · asset slot ready</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'display' && (
            <div className="settings-group">
              <div className="audio-row">
                <div className="grow">
                  <strong>FPS / Performance Overlay</strong>
                  <p className="settings-note">Show or hide live FPS, draw calls and triangle count.</p>
                </div>
                <button type="button" aria-pressed={draft.display.showFps} onClick={() => onChange({ ...draft, display: { ...draft.display, showFps: !draft.display.showFps } })}>
                  {draft.display.showFps ? 'ON' : 'OFF'}
                </button>
              </div>
              <p className="settings-note">Online ping and packet-loss values will appear only after a real multiplayer server is connected. Local bot matches do not display a fake ping.</p>
            </div>
          )}

          {activeTab === 'character' && (
            <div className="settings-group">
              <div className="settings-subhead">Suit / Outfit Color</div>
              <div className="swatch-row">
                {CHARACTER_SUITS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={draft.character.suitId === s.id}
                    onClick={() =>
                      onChange({ ...draft, character: { ...draft.character, suitId: s.id } })
                    }
                  >
                    <span
                      className="swatch-dot"
                      style={{ backgroundColor: `#${s.colorHex.toString(16).padStart(6, '0')}` }}
                    />
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="settings-subhead">Visor Accent</div>
              <div className="swatch-row">
                {CHARACTER_VISORS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={draft.character.visorId === v.id}
                    onClick={() =>
                      onChange({ ...draft, character: { ...draft.character, visorId: v.id } })
                    }
                  >
                    <span
                      className="swatch-dot"
                      style={{ backgroundColor: `#${v.colorHex.toString(16).padStart(6, '0')}` }}
                    />
                    {v.label}
                  </button>
                ))}
              </div>

              <label>
                Safe Visual Scale ({Math.round(draft.character.visualScale * 100)}%)
                <input
                  type="range"
                  min={0.94}
                  max={1.06}
                  step={0.01}
                  value={draft.character.visualScale}
                  onChange={(e) =>
                    onChange({ ...draft, character: { ...draft.character, visualScale: Number(e.target.value) } })
                  }
                />
              </label>

              <p className="settings-note">
                Physical hitbox stays fixed for fair collision. Face, hair, clothing meshes, and rigs can be connected once final character model assets are added.
              </p>

              <button
                type="button"
                onClick={() => onChange({ ...draft, character: { ...DEFAULT_CHARACTER_SETTINGS } })}
              >
                Reset Character
              </button>
            </div>
          )}
        </div>

        <div className="settings-actions">
          <button type="button" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn-primary" onClick={onSave}>Save</button>
        </div>
      </div>
    </div>
  );
}
