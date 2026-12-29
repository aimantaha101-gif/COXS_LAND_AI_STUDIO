import './HUDDesignPreview.css';

type HUDDesignPreviewProps = { onClose: () => void };

/** Full-resolution HUD artwork is authored as public/hud-preview.svg and displayed unchanged here. */
export function HUDDesignPreview({ onClose }: HUDDesignPreviewProps) {
  return (
    <section className="hud-design-preview" aria-label="COX'S LAND premium HUD design preview">
      <div className="hud-preview-toolbar">
        <div className="hud-preview-brand"><span className="hud-preview-pulse" /> COX'S LAND <b>HUD CONCEPT 01</b></div>
        <div className="hud-preview-disclaimer">VISUAL PROTOTYPE · SAMPLE VALUES · NOT YET CONNECTED TO GAMEPLAY</div>
        <button type="button" onClick={onClose} aria-label="Close HUD preview">CLOSE PREVIEW ×</button>
      </div>
      <div className="hud-preview-stage">
        <img src="/hud-preview.svg" alt="COX'S LAND tactical mobile battle royale HUD showing HP, EP, network, minimap, compass, weapon ammunition, joystick, aim, fire, reload, jump, crouch and prone controls." />
      </div>
      <div className="hud-preview-caption">PROPOSED LANDSCAPE HUD · TOUCH-FRIENDLY CONTROLS · CUSTOMIZABLE LAYOUT PLANNED</div>
    </section>
  );
}
