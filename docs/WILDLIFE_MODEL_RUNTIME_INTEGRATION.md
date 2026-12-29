# COX'S LAND — wildlife model runtime integration

## Implemented in this commit
- `src/systems/gameplay/wildlifeModelRuntime.ts` loads local GLB/GLTF models with Three.js `GLTFLoader`.
- Uses `SkeletonUtils.clone` so independently moving skinned animals do not share a skeleton.
- Builds an `AnimationMixer` per animal instance, resolves common clip names, supports explicit clip aliases and cross-fades.
- Clones materials per instance; keeps shared geometry intact; disables dynamic shadows by default for mobile; disposes mixer, skeletons and owned materials.

## Required asset placement (not populated yet)
Put verified files under `public/assets/wildlife/`, for example:
- `bengal-tiger-animated.glb`
- `tigress-animated.glb` (must be a genuinely female model/variant, not a simple recolour)
- `asian-elephant.glb`
- `deer.glb`
- `monkey.glb`
- `spotted-hyena-animated.glb`
- `horse.glb`
- `parrot.glb`
- `sea-turtle.glb`
- `reef-fish.glb`
- `red-crab.glb`

No binary animal assets are included by this commit. Asset source pages may advertise downloads, but each downloaded file must be independently inspected for rig, clips, scale, textures and license before it is treated as production-ready.

## Use
```ts
import { loadWildlifeModel } from './wildlifeModelRuntime.ts';

const tiger = await loadWildlifeModel(
  '/assets/wildlife/bengal-tiger-animated.glb',
  wildlifeGroup,
  { scale: 1, initialMotion: 'idle', castShadow: false },
);

// In the wildlife update loop:
tiger.update(deltaSeconds);
tiger.setMotion('run'); // returns false if the model has no matching run clip

// When despawning:
tiger.dispose();
```

## Important integration boundary
This loader is a reusable model/animation runtime, not the wildlife AI state machine, habitat spawner, navigation, combat, sound system or scene bootstrap. Those systems must call it and coordinate model motion with actual movement. Do not spawn a production animal until its asset file exists and its required clips have been validated.
