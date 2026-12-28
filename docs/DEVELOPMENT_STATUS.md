# COX'S LAND Development Status

## Latest UI work — 2026-12-29

Implemented on `feature/detailed-humanoid-hands-feet`:

- Reorganized gameplay HUD for a landscape mobile battle-royale presentation.
- Minimap moved to the upper-left corner.
- Top-center match strip shows live FPS, alive participants, team count, match timer and day phase.
- Network ping, kills and animal-hunt counters show `--` until genuine data sources are implemented; no fabricated values are displayed.
- Quick music and sound-effect toggles and a Settings entry are placed at the upper-right.
- Added a centered aiming reticle.
- Added bottom-center HP and EP bars with food, water and stamina indicators.
- Repositioned default movement joystick and run button; added customizable scope, zoom, crouch and prone controls to the mobile control editor.
- Scope and zoom buttons change the existing camera zoom setting.
- Increased the default camera shoulder offset slightly for a third-person shoulder view.
- Updated AGENTS.md with the persistent mobile HUD layout standard.

## Important limitations / next work

- Crouch and prone buttons are currently UI toggles only. Player movement, stance collision height, animation and weapon handling are not yet connected.
- The current project has no live multiplayer transport, so ping remains unavailable.
- The current gameplay data does not expose confirmed player kill or animal-hunt counters, so these remain unavailable.
- The current weapon system is not yet a complete aiming/ballistics system; the reticle is a HUD element.
- The map overlay is still schematic and represents the currently implemented world only.
- Scope currently uses camera zoom, not a weapon-specific optical scope or scope reticle.
- Need visual verification in Google AI Studio Preview on a real landscape mobile viewport; confirm touch targets, safe-area spacing, overlap and control dragging.
- Run typecheck, unit tests, production build and Android device checks when the project environment is available.

## Latest known commit

`545b6a30fe2d3030099504abcf97390ad3040e3f` — fixes scope toggle camera zoom behavior. A GitHub Actions CI run was observed queued; do not treat it as passed until its result is checked.
