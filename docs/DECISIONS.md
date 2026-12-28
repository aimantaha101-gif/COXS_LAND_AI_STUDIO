# Decisions

- The uploaded brief (`PROJECT_BRIEF.md`) is the original roadmap. The later approved changes override it:
  05 is Inventory, 06 is Survival; missing systems have owners; APK packaging is outside AI Studio.
- A small own store (`core/store.ts`) replaces the planned Zustand: one dependency fewer, and testable.
- Own lightweight collision instead of a physics engine (Package 02).
- WebGLRenderer, not WebGPURenderer.
- Tests use Node's built-in runner, with no test dependency.
- `COXS_LAND_01_Architecture.zip` is not made separately: for Package 01 it equals the Master ZIP.
