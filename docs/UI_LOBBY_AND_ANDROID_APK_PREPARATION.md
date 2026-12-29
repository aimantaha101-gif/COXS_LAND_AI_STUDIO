# COX'S LAND UI, Lobby and Android APK Preparation

Branch: `feature/ui-lobby-apk-prep-2026-12-29`

## Current implementation in this phase

- The application now opens an intro screen before the game.
- Intro includes COX'S LAND branding and the developer credit, Tahmid Talukder.
- The lobby is the new app entry screen; the existing gameplay App mounts only after Start.
- Responsive lobby layout includes Home, Character, Friends and Events sections.
- Game mode selector: Battle Royale and Training.
- Destination selector: Cox's Land main island (1,000 m) and Saint Martin-inspired outpost (about 500 m offshore).
- Player showcase is currently a CSS illustration, not a final 3D player model.
- Lobby settings toggle music/SFX UI preferences.
- The existing in-game HUD, mobile controls, inventory and detailed settings panel remain in the gameplay App.
- Lobby stores selected mode and map in localStorage for later gameplay wiring.
- Loading transition is currently a local UI transition; it does not download assets from a server.

## Important unfinished / not to misrepresent

- Online multiplayer is NOT connected. Create/Join Room, invitations, friend presence and ready-up require a backend and are shown as unavailable.
- The planned format (2 human players + 28 AI bots, 15 duo squads) is displayed as a target only; this lobby does not create those participants.
- Map selection is saved in localStorage but is not yet connected to world/map loading.
- Battle Royale and Training currently enter the existing game scene; their distinct gameplay rules are not yet implemented.
- The character preview is a CSS placeholder. It must later be replaced with the actual player model preview.
- No signed release APK has been produced. The workflow builds a debug APK artifact, not a Play Store release.
- Build/test has not yet been run in this environment because the repository cannot be cloned from this runtime (network DNS unavailable).

## Android build pipeline

The GitHub Actions workflow `.github/workflows/android.yml` runs on pushes to this branch and can also be started manually. It installs dependencies, runs tests, typechecks/builds the web app, creates the Android platform project if absent, runs `npx cap sync android`, builds `assembleDebug`, and uploads `app-debug.apk` as the `coxs-land-debug-apk` artifact.

After a successful workflow:
1. Open the repository's Actions tab.
2. Open the latest **Android debug APK** run on this branch.
3. Download the `coxs-land-debug-apk` artifact ZIP.
4. Extract and install `app-debug.apk` on an Android device.

A release APK for public distribution still needs a protected signing keystore and release build configuration. Never commit signing credentials to Git.
