// Free-Fire style persistent auto-run controller for mobile and desktop.
// Pure TypeScript helper so input logic can be unit-tested directly in Node.
import type { InputVec2 } from './input.ts';

export type AutoRunResult = {
  x: number;
  z: number;
  run: boolean;
  autoRunActive: boolean;
};

export const AUTO_RUN_CANCEL_THRESHOLD = 0.55;

export class AutoRunController {
  private active = false;

  isActive(): boolean {
    return this.active;
  }

  toggle(): boolean {
    this.active = !this.active;
    return this.active;
  }

  setActive(next: boolean): void {
    this.active = next;
  }

  reset(): void {
    this.active = false;
  }

  /**
   * Resolves final screen-space movement (x = right, z = down/back) BEFORE
   * camera-relative rotation is applied once inside src/app.ts.
   *
   * Rules:
   * - Tap RUN once -> persistent forward movement (z = -1) immediately without joystick.
   * - Releasing joystick keeps auto-forward active.
   * - Joystick left/right steers while auto-run stays active.
   * - Pulling joystick back beyond threshold slows/reverses intentionally.
   */
  resolve(stick: InputVec2, keyboard: InputVec2, shiftHeld: boolean): AutoRunResult {
    const stickMag = Math.hypot(stick.x, stick.z);
    const keyMag = Math.hypot(keyboard.x, keyboard.z);
    const manual = stickMag > 0.01 ? stick : keyboard;
    const hasManual = stickMag > 0.01 || keyMag > 0.01;

    if (!this.active) {
      return {
        x: hasManual ? manual.x : 0,
        z: hasManual ? manual.z : 0,
        run: shiftHeld && hasManual,
        autoRunActive: false,
      };
    }

    // Auto-run is active: pulling backward past threshold yields manual slow/reverse.
    if (hasManual && manual.z > AUTO_RUN_CANCEL_THRESHOLD) {
      return {
        x: manual.x * 0.85,
        z: manual.z > 0.8 ? manual.z : 0, // positive z moves toward camera (back/reverse)
        run: false,
        autoRunActive: true,
      };
    }

    // Default forward run + lateral steering from joystick/keyboard.
    const steerX = hasManual ? manual.x : 0;
    const forwardZ = hasManual && manual.z < -0.1 ? manual.z : -1;
    const len = Math.hypot(steerX, forwardZ);
    return {
      x: len > 1 ? steerX / len : steerX,
      z: len > 1 ? forwardZ / len : forwardZ,
      run: true,
      autoRunActive: true,
    };
  }
}
