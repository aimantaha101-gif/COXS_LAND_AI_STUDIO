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

    // Any meaningful mobile joystick movement is an explicit manual takeover.
    // Cancel the persistent run state immediately in every direction, including forward
    // and lateral movement. This prevents the character continuing to run while the
    // player is actively steering the joystick.
    if (stickMag > 0.01) {
      this.active = false;
      return {
        x: stick.x,
        z: stick.z,
        run: false,
        autoRunActive: false,
      };
    }

    // Keyboard backward movement remains an intentional manual slow/reverse action.
    if (keyMag > 0.01 && keyboard.z > AUTO_RUN_CANCEL_THRESHOLD) {
      return {
        x: keyboard.x * 0.85,
        z: keyboard.z > 0.8 ? keyboard.z : 0, // positive z moves toward camera (back/reverse)
        run: false,
        autoRunActive: true,
      };
    }

    // No active joystick: preserve auto-forward; keyboard may still steer.
    const steerX = keyMag > 0.01 ? keyboard.x : 0;
    const forwardZ = keyMag > 0.01 && keyboard.z < -0.1 ? keyboard.z : -1;
    const len = Math.hypot(steerX, forwardZ);
    return {
      x: len > 1 ? steerX / len : steerX,
      z: len > 1 ? forwardZ / len : forwardZ,
      run: true,
      autoRunActive: true,
    };
  }
}
