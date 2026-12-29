# Local Audio Folder (`public/audio/`)

Place the verified `.wav` recordings directly inside these local subdirectories (Vite copies `public/audio/` into `dist/audio/`, which Capacitor packages into the Android APK via `webDir: 'dist'`):

- `public/audio/player/` — movement, posture, jump, land (14 expected `.wav` files)
- `public/audio/footsteps/` — grass, dry sand, wet sand, mud, gravel (6 expected `.wav` files)
- `public/audio/water/` — calm river, strong current, small stream, water over stones (4 expected `.wav` files)
- `public/audio/combat/` — original 7 supplied combat files plus the new weapon-family, reload-stage, casing, impact, shield and bomb one-shots (30 additional planned `.wav` files)
- `public/audio/explosions/` — outdoor explosion (1 expected `.wav` file)
- `public/audio/vehicles/` — jeep, car, truck, motorcycle, bicycle (5 expected `.wav` files)
- `public/audio/medical/` — 9 planned syringe, antidote bottle and medical-use Foley `.wav` files
- `public/audio/environment/` — reserved for future ambient/music loops

**Do not place `.zip` archives here.** After adding real `.wav` files, mark each verified entry `status: 'present'` in `src/data/audioAssetMap.ts` and update `docs/AUDIO_ASSET_MANIFEST.md`.
