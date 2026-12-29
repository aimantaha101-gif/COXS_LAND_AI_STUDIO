import './HUDDesignPreview.css';

type HUDDesignPreviewProps = { onClose: () => void };

/** Coded layout concept. Sample telemetry and controls are visual placeholders, not gameplay bindings. */
export function HUDDesignPreview({ onClose }: HUDDesignPreviewProps) {
  return (
    <section className="hud-design-preview" aria-label="COX'S LAND original survival HUD layout preview">
      <div className="hud-preview-toolbar">
        <div className="hud-preview-brand"><span className="hud-preview-pulse" /> COX'S LAND <b>ORIGINAL HUD</b></div>
        <div className="hud-preview-disclaimer">CODED LAYOUT PREVIEW · SAMPLE VALUES · NOT YET CONNECTED TO GAMEPLAY</div>
        <button type="button" onClick={onClose} aria-label="Close HUD preview">CLOSE PREVIEW ×</button>
      </div>
      <div className="hud-preview-stage">
        <img src="/hud-preview.svg" alt="Original COX'S LAND HUD: map and settings on the left, weapons at the top, white Wi-Fi with green signal bars and white latency, fire at upper right, right-side action controls, and HP and EP at the bottom." />
      </div>
      <div className="hud-preview-caption">PLAYER-DIRECTED LAYOUT · NEXT: DRAG, RESIZE AND VISIBILITY CONTROLS</div>
    </section>
  );
}
