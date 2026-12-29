// Manual sprint-mode controller for mobile joystick and keyboard input.
import type { InputVec2 } from './input.ts';

export type AutoRunResult = {
  x: number;
  z: number;
  run: boolean;
  autoRunActive: boolean;
};

export class AutoRunController {
  private active = false;

  isActive(): boolean { return this.active; }
  toggle(): boolean { this.active = !this.active; return this.active; }
  setActive(next: boolean): void { this.active = next; }
  reset(): void { this.active = false; }

  /**
   * RUN is a sprint modifier, never an automatic movement command.
   * Direction always comes from the live joystick/keyboard vector.
   * Releasing the joystick returns zero movement and stops the character.
   */
  resolve(stick: InputVec2, keyboard: InputVec2, shiftHeld: boolean): AutoRunResult {
    const stickActive = Math.hypot(stick.x, stick.z) > 0.01;
    const keyboardActive = Math.hypot(keyboard.x, keyboard.z) > 0.01;
    const manual = stickActive ? stick : keyboard;
    const hasManual = stickActive || keyboardActive;
    return {
      x: hasManual ? manual.x : 0,
      z: hasManual ? manual.z : 0,
      run: hasManual && (this.active || shiftHeld),
      autoRunActive: this.active,
    };
  }
}
