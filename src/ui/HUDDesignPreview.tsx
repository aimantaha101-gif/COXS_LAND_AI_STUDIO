import './HUDDesignPreview.css';

type HUDDesignPreviewProps = { onClose: () => void };

export function HUDDesignPreview({ onClose }: HUDDesignPreviewProps) {
  return (
    <section className="hud-design-preview" aria-label="COX'S LAND HUD design preview">
      <div className="hud-preview-note">
        <span className="hud-preview-live" /> HUD DESIGN PREVIEW
        <span className="hud-preview-note-copy">Visual layout only · live network and combat values are not connected yet</span>
        <button type="button" onClick={onClose} aria-label="Close HUD preview">CLOSE ×</button>
      </div>

      <div className="hudp-top-left">
        <div className="hudp-brand"><b>COX'S</b><span>LAND</span><i> SURVIVAL</i></div>
        <div className="hudp-network">
          <span className="hudp-signal"><i /><i /><i /><i /></span>
          <span>NETWORK</span><strong>-- ms</strong><em>NOT CONNECTED</em>
        </div>
        <div className="hudp-vitals">
          <div className="hudp-vital-heading"><span>♥ HEALTH</span><b>100 <small>/ 100</small></b></div>
          <div className="hudp-bar"><i className="hudp-hp-fill" /></div>
          <div className="hudp-vital-heading ep-heading"><span>✦ ENERGY</span><b>75 <small>/ 100</small></b></div>
          <div className="hudp-bar"><i className="hudp-ep-fill" /></div>
          <div className="hudp-survival"><span>FOOD <b>89%</b></span><span>WATER <b>86%</b></span><span>STAMINA <b>100%</b></span></div>
        </div>
      </div>

      <div className="hudp-top-center">
        <div className="hudp-match"><b>12:52</b><span>DAY</span><i /> <span>5 TEAMS</span><i /> <span>10 ALIVE</span></div>
        <div className="hudp-compass"><span>W</span><b>NW</b><strong> N </strong><b>NE</b><span>E</span><i /></div>
      </div>

      <div className="hudp-map">
        <div className="hudp-map-water" /><div className="hudp-map-road" />
        <span className="hudp-map-player">▲</span><span className="hudp-map-enemy">◆</span>
        <b>MINIMAP</b><small>N ↑</small>
      </div>

      <div className="hudp-killfeed"><span>◉</span> SAFE ZONE <b>01:42</b><i /> <span>☠</span> KILLS <b>03</b></div>

      <div className="hudp-left-controls">
        <div className="hudp-joystick"><i /></div>
        <span>MOVEMENT</span>
      </div>

      <div className="hudp-bottom-center">
        <div className="hudp-weapon-card">
          <div className="hudp-weapon-symbol">▰</div>
          <div><b>ASSAULT RIFLE</b><span>HARBOR SIDEARM · PRIMARY</span></div>
          <strong>08 <small>/ 36</small></strong>
        </div>
        <div className="hudp-weapon-switch"><span>1 PRIMARY</span><span>2 SECONDARY</span><span>3 MELEE</span></div>
      </div>

      <div className="hudp-right-controls">
        <div className="hudp-aim-fire"><button type="button">AIM</button><button type="button" className="hudp-fire">FIRE</button></div>
        <div className="hudp-action-row"><button type="button">RELOAD</button><button type="button">JUMP</button><button type="button">RUN</button></div>
        <div className="hudp-action-row secondary"><button type="button">CROUCH</button><button type="button">PRONE</button><button type="button">USE</button></div>
      </div>

      <div className="hudp-bottom-right"><span>MIC OFF</span><span>VOICE OFF</span><span>⚙ SETTINGS</span></div>
      <div className="hudp-crosshair"><i /><b /><i /></div>
      <div className="hudp-preview-foot">PROPOSED HUD · BUTTON POSITIONS, SIZE & OPACITY WILL BE CUSTOMIZABLE</div>
    </section>
  );
}
