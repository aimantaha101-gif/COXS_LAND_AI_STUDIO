import './HUDDesignPreview.css';

type HUDDesignPreviewProps = { onClose: () => void };

/** Full-resolution HUD artwork is authored as public/hud-preview.svg and displayed unchanged here. */
export function HUDDesignPreview({ onClose }: HUDDesignPreviewProps) {
  return (
    <section className="hud-design-preview" aria-label="COX'S LAND premium HUD design preview">
      <div className="hud-preview-toolbar">
        <div className="hud-preview-brand"><span className="hud-preview-pulse" /> COX'S LAND <b>HUD CONCEPT 02</b></div>
        <div className="hud-preview-disclaimer">VISUAL PROTOTYPE · SAMPLE VALUES · NOT YET CONNECTED TO GAMEPLAY</div>
        <button type="button" onClick={onClose} aria-label="Close HUD preview">CLOSE PREVIEW ×</button>
      </div>
      <div className="hud-preview-stage">
        <img src="/hud-preview.svg" alt="COX'S LAND revised HUD with left minimap, red HP, green EP and translucent white touch controls." />
      </div>
      <div className="hud-preview-caption">PROPOSED LANDSCAPE HUD · TOUCH-FRIENDLY CONTROLS · CUSTOMIZABLE LAYOUT PLANNED</div>
    </section>
  );
}
