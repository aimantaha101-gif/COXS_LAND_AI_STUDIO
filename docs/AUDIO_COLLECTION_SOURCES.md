# COX'S LAND — Audio collection sources

This document tracks external audio collections considered for the game. Only files whose individual collection license is verified may be imported. Keep original license/readme files with the assets.

## Selected first import

### SpritePilot — Free Sound Effects for Games
- Source: https://spritepilot.com/free-game-assets/sound-effects
- Selected archive: OGG-only ZIP (listed as 4.6 MB on the source page)
- Source-stated license: CC0
- Categories: explosions/impacts, combat, pickups, movement/footsteps, UI, victory/defeat jingles, rain/ambient loops.
- Import command: `npm run audio:import`
- Destination: `public/audio/community/`
- Important: these clips are collected but are NOT automatically assigned to game events. Review `sounds.json` and audition the clips before mapping them. Do not use generic/sci-fi clips as realistic firearms, engines, parachutes, or aircraft.

## Additional candidate libraries — not imported yet

### Vinish.dev
- Source: https://vinish.dev/free-sound-effects
- Source-stated license: CC BY 4.0; commercial use permitted with visible credit.
- Relevant categories: gunshots/reloads, footsteps, vehicle engines, beach/jungle/river ambience, water, explosions, UI, victory/defeat jingles.
- Required credit: `Sound effects by vinish.dev (https://vinish.dev/free-sound-effects), CC BY 4.0`
- Import status: candidate only; individual files must be downloaded and validated before marking them present.

### untamedpixels — 800 Free Game Sound Effects
- Source: https://untamedpixels.itch.io/gamesoundeffects
- Source-stated license: CC0 1.0; source page says 252 MB ZIP.
- Import status: not selected for the mobile build yet because of archive size. Review only selected clips to avoid bloating the APK.

### Nox Sound Design — Essentials Series
- Source: https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound
- Source-stated license: CC0; source page lists a 988 MB ZIP.
- Import status: not selected for the mobile build because of archive size. Select only relevant clips if later needed.

## Runtime integration rules
1. Never fetch sound files from third-party websites while a player is in a match.
2. Bundle compressed OGG assets locally in the app; preload only essential clips and cache downloaded updates.
3. Use separate music, SFX, and ambience buses; keep volume controls.
4. Use 3D positional attenuation for world sounds and stereo panning where supported.
5. Do not mark an asset as present until the actual file exists and passes decode/playback validation.
6. Do not map a generic sci-fi, retro, sword, or cartoon sound to a realistic gun, vehicle, aircraft, or parachute.
7. Keep attribution and license files in the repository and in the in-game credits where required.
