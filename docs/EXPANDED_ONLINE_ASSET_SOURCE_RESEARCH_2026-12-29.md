# COX'S LAND — Expanded Online Asset Source Research
Date: 2026-12-29
Branch: feature/environment-first-22-2026-12-29

## Scope and status
This is a source-discovery register, not a downloaded/imported asset manifest. Search results and platform descriptions are leads. Before shipping any file, save the exact asset page, creator, license text/version, attribution requirement, commercial-use permission, redistribution restrictions, and the downloaded file checksum. Social-media uploads and browser previews are NOT licenses.

## High-priority animal model sources
- Mint animal/wildlife library: https://mint.gg/free-3d-models/collection/animals-and-wildlife — site currently describes 474 GLB models as CC0, with some eligible originals also exportable to FBX/OBJ/STL/USDZ. Individual page and file still require inspection.
- Mint wild mammals: https://mint.gg/free-3d-models/collection/wild-mammals — includes tiger/Bengal tiger, deer, elephant, monkey, bear, fox; site claims CC0.
- Mint jungle/rainforest: https://mint.gg/free-3d-jungle-animal-models — includes tiger, Asian elephant, monkeys, crocodile, peacock; site claims CC0.
- Mint animated tiger: https://mint.gg/free-3d-models/tiger — page advertises one free animated GLB with 24-bone skeleton and walk/run/eat/jump/attack. Verify actual download, clip names, quality, and license before integration.
- Gobkit Vol.6: https://gobkit.itch.io/gobkit-free-animal-pack-vol-6 — page says 10 CC0 GLB animals including tiger, proboscis monkey and parrotfish; idle/attack/dead/walk clips.
- Gobkit Vol.2: https://gobkit.itch.io/gobkit-free-animal-pack-vol-2 — page says 10 CC0 rigged GLB creatures with idle/attack/dead/walk; includes boar, owl, seal, whale and others.
- Gobkit Vol.1: https://gobkit.itch.io/gobkit-free-animal-pack — page says 10 CC0 rigged GLB creatures with idle/attack/dead/walk.
- Vuena ocean sample: https://vuena.itch.io/ocean-sea-life-free-sample — page says CC0 sample, GLB/FBX, clownfish (13 clips), sea turtle (13), crab (12); sample license applies only to sample files.
- Vuena low-poly pets sample: https://vuena.itch.io/blocky-pets-free — page says CC0 sample animals, GLB/FBX, mobile LOD and multiple clips; style suitability must be checked.
- Animal Animator: https://animalanimator.itch.io/ — page advertises free rigged/animated wildlife under CC BY 4.0; commercial use with attribution. Candidate tiger/elephant/bird species; verify each download.
- itch.io free animal FBX browse: https://itch.io/game-assets/free/tag-animals/tag-fbx
- itch.io free animal GLB browse: https://itch.io/game-assets/newest/free/tag-animals/tag-glb
- YouTube ITHappy "Animals FREE" video: https://www.youtube.com/watch?v=Kck1rw2kkNA — description advertises seven rigged animals including tiger, horse and deer with idle/walk/run; follow the creator's actual download page and license, not the video alone.

## Verified broad asset libraries and licensing
- Poly Haven: https://polyhaven.com/ — models, HDRIs and PBR textures; site says all assets are CC0 and commercially usable without attribution. Useful mainly for island props, rocks, vegetation, surfaces and lighting rather than complete animal rigs. License: https://polyhaven.com/license
- Quaternius: https://quaternius.com/ — free game asset packs, including nature, animated and character categories. Current QAL license permits commercial game use without credit but prohibits standalone asset redistribution; some packs use CC0, so check each pack's included license. https://quaternius.com/license
- Sketchfab: https://sketchfab.com/ — downloadable models have different licenses. CC0, CC BY and CC BY-SA may be usable subject to terms; CC BY-NC is not suitable for commercial game use; CC BY-ND restricts modifications. Save creator attribution and exact license per model.
- Fab: https://www.fab.com/ — free and paid game assets under Fab Standard or Creative Commons licenses. Standard license permits commercial use in a project but does not allow redistributing the asset standalone. Check the product's actual license tier and EULA before acquiring.
- OpenGameArt: https://opengameart.org/ — useful for 2D/3D assets, UI, audio and effects; licenses vary by item.
- Kenney: https://kenney.nl/assets — broad free game asset packs; check pack page/license and style suitability.
- itch.io: https://itch.io/game-assets — community asset marketplace with free filters; every creator sets their own terms.
- ambientCG: https://ambientcg.com/ — PBR materials and environment textures; check current license on the source page.
- CGTrader, TurboSquid, BlenderKit, Unity Asset Store and Unreal/Fab are additional discovery marketplaces, not blanket-free libraries. Verify each item and engine/export restrictions.

## AI-assisted creation leads
- Meshy documentation: https://docs.meshy.ai/en — docs currently describe a free tier with 100 monthly credits and exports including GLB/FBX/OBJ/BLEND. Free-tier quotas, generation rights, commercial terms and export availability can change; check account plan and terms before use. AI output still needs mesh cleanup, UV/material review, rig/animation review, collision proxy and mobile LOD.
- AI generators are a fallback for missing assets (e.g. a correctly proportioned tigress, Bangladeshi shalik, specific crab). Do not assume generated outputs are unique, anatomically accurate, optimized, or commercially cleared without checking the provider terms.

## Audio / SFX discovery leads
- SFXFree YouTube/library lead: https://www.youtube.com/@sfxfreeaudio — channel describes a large CC0 sound library and animal/footstep/ambience categories. Verify the exact download-page license for every file.
- Animal footsteps CC0 lead: https://soundspool.com/sounds/animal-footsteps — page identifies a 23-second Freesound foley recording as CC0; useful as a generic small/medium animal-footstep layer, not species-authentic recording.
- Continue the existing audio catalog for Freesound, WildCalls, Pixabay, BigSoundBank, SFXMint and AHTu20; check each individual file's license. Avoid CC BY-NC for a commercial game unless project use is explicitly non-commercial and counsel approves.
- Sonniss GDC bundles, Zapsplat and BBC Sound Effects are additional audio leads, but read each bundle/site's usage and redistribution restrictions.

## Animation / motion sources
- Meshy quadruped animation library: https://www.meshy.ai/animation-library/quadruped — lists quadruped clips for animals such as horse, wolf, fox, deer and sea turtle, including walk/run/swim/idle/attack/death. Check whether free access/export applies and confirm skeleton compatibility.
- Mixamo: https://www.mixamo.com/ — primarily humanoid animation, not a ready-made animal locomotion source; potentially useful for human NPCs only. Check Adobe terms.
- ActorCore, Rokoko community resources and Cascadeur resources are further leads; check per-asset licenses and skeleton requirements before use.

## Social discovery rules
YouTube, Facebook, Instagram, X and creator communities can reveal creators, asset pages, demos, and tutorials. A social post, reel, video, or downloadable attachment is not automatically reusable. Contact the creator or follow the linked asset license. Never rip/reuse copyrighted uploads without permission. Search engines and browsers are discovery tools, not asset licenses.

## COX'S LAND acceptance gate
1. Downloaded file exists and source page is recorded.
2. License permits intended commercial game use; attribution recorded if required.
3. Open in Blender or Godot and inspect scale, orientation, mesh, UVs, textures, normals, skeleton and clip names.
4. Check visual fit with COX'S LAND's realistic tropical environment; reject mismatched toy/voxel styles unless deliberately used.
5. Create mobile LODs, simplified collision, texture budgets and shared materials.
6. Test on target low-memory Android hardware and measure frame time/memory.
7. Only then mark as imported/integrated/runtime-tested. Research listing does not count as collected or implemented.

## Tiger and tigress requirement
COX'S LAND needs both a male tiger and a tigress. They must be rare, powerful wildlife and very difficult to hunt or kill. Do not label a single tiger model recolored as a confirmed tigress. Source a genuinely suitable female model or create/adjust one, then verify anatomy, rig compatibility and animations. Combat tuning should include dangerous counterattacks and high survivability, while remaining balanced and testable.
