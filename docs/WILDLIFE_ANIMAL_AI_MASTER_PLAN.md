# COX'S LAND — Wildlife & Animal AI Master Package
**Prepared:** 2026-12-29  
**Status:** Master requirements remain authoritative. A 55-bird renderer is integrated on the survival-item branch; full mammal wildlife AI and horse gameplay are still NOT implemented or verified.  
**Repository:** `aimantaha101-gif/COXS_LAND_AI_STUDIO`  
**Branch:** `feature/detailed-humanoid-hands-feet`

## 1. Goal
Build a complete, modular, habitat-aware wildlife system for COX'S LAND. Animals must be living gameplay entities, not static decorative meshes. They need species-appropriate models, animation, locomotion, perception, behavior, sound, spawning/despawning, player interaction, and mobile performance controls. Preserve existing systems and inspect the actual project before choosing integration points.

## 2. Requested wildlife roster and approximate world population

| Species | Approximate population | Habitat / placement |
|---|---:|---|
| Deer | 50 | Forest edges, clearings, grassland and suitable lowland areas |
| Monkeys | 15 | Forest canopy/trees and mountain woodland |
| Asian elephants — adult/large | 6 | Suitable forest corridors and clearings |
| Asian elephants — calves | 4 | Near adult herd members; never isolated by default |
| Asian elephants — medium/subadult | 2–3 | With/near elephant groups |
| Foxes (prefer locally appropriate Bengal fox) | 15 | Grassland, scrub and forest edges |
| Hyenas (prefer South-Asian striped hyena) | 10 | Suitable scrub/woodland edges and scavenging areas |
| Bears (locally plausible Asiatic/Himalayan black bear) | 4–5 | High mountain zone, rocky/wooded slopes and the user's snowy/icy upper mountain area |
| Bengal tiger | 1 | Dense forest, territorial roaming area |
| Bengal tigress | 1 | Dense forest, separate but overlapping plausible territory; avoid forced constant proximity |
| Parrots | 15 | Forest canopy and tree groups |
| Shalik / common myna (শালিক) | 15 | Open areas, settlements/forest edges, ground and low branches |
| Crows | 10 | Mixed habitats, trees and open areas |
| Kites (চিল) | 10 | Sky above open land, coast and forest clearings |
| “Elai moyna” (এলাই ময়না) | 5 | Trees/open woodland; confirm exact intended species label from user later if needed, but preserve this requested category and count |

**Population target:** approximately 163–165 animals/birds in the world roster, depending on whether medium elephants are 2 or 3 and bears are 4 or 5. Treat these as approximate authored world populations, not a requirement to render every animal at full detail simultaneously.

## 3. Signature gameplay mechanic — hyenas attracted to unburied enemy corpses
This is a priority gameplay system:
1. When the player kills an enemy/player character, create or update a real corpse/remains gameplay entity through the existing death pipeline. Do not create a second unrelated corpse system if one already exists.
2. If the corpse is left unburied, it emits a configurable scent/attraction signal. Nearby hyenas can detect it based on distance, wind/scent strength, terrain/occlusion rules and elapsed time.
3. Hyenas should investigate the corpse, approach it, scavenge, and may become aggressive toward the player—especially if the player is nearby, approaches, attacks them, or remains in the danger area. They can then chase/attack the player with readable warning behavior.
4. Add a meaningful bury interaction: player spends time and uses an appropriate existing or newly designed interaction/tool/action to bury the corpse. Show clear interaction progress/feedback and cancel safely if interrupted.
5. A properly buried corpse should suppress or greatly reduce the scent signal so it does not attract hyenas under ordinary conditions. Define and test edge cases (burial interrupted, partial burial, corpse already discovered, hyenas already nearby).
6. Hyena AI states should be explicit and testable, e.g. WANDER, SCENT_TRACK, INVESTIGATE, APPROACH_CORPSE, SCAVENGE, WARN, AGGRO, CHASE, ATTACK, FLEE/RETURN. Avoid instant teleporting or unfair unavoidable attacks.
7. Balance with configurable detection radius, scent strength, time delay, warning period, attack cooldown, damage, group behavior, and despawn/cleanup. Provide audio/visual warning cues and fair player counterplay.
8. The corpse attraction must use the actual game death event and actual burial state. Never fake a kill or corpse event for the UI.

## 4. Species behavior requirements
- Deer: herd/group movement, grazing/idle, alert ears/head turn, flee from player/predators, believable acceleration and turning.
- Monkeys: climb/perch on suitable trees/rocks where supported, sit/idle, forage, vocalize, move in small groups, flee or warn.
- Elephants: herd-oriented behavior; adult protection around calves; calves stay near adults; trunk/head/ear/tail animation; slow heavy locomotion; defensive warning/charge only when threatened and properly telegraphed. Keep 6 large + 4 calves + 2–3 medium.
- Foxes: mostly cautious, solitary or small-group roaming, sniff/forage, flee when threatened.
- Hyenas: scavenger behavior and corpse attraction mechanic above; cautious at distance, threatening when engaged, group coordination without unfair swarm damage.
- Bears: mountain-dwelling, forage/roam/idle; avoid unnecessary aggression; defensive response if threatened or cornered; snow/ice locomotion and appropriate footstep/audio variation.
- Tiger/tigress: dense forest territorial predators; stealth/stalk/observe/retreat/attack only under readable conditions. Avoid spawning both in the same spot or constant combat; preserve rare encounter feeling.
- Parrots: flock flight, perch, takeoff/landing and calls.
- Shalik/myna/crows: small flock movement, ground pecking, hopping, perching, short flights and species-appropriate calls.
- Kites: soaring/gliding with circling and altitude variation; avoid mechanical straight-line flight.
- “Elai moyna”: flock/perch/short-flight behavior; use correct model/audio asset after confirming exact species identity.
- All species: correct scale, grounded feet, natural orientation, collision where appropriate, no sliding/hovering, no puppet-like motion, no repeated identical animation loops.

## 5. Habitat and world placement
- Use the actual current world/map coordinate and biome system. Inspect current terrain and spawn architecture before placing any spawner.
- Dense jungle: one tiger and one tigress, with territories and low encounter frequency.
- High mountain: 4–5 bears and the 15 monkeys distributed through appropriate wooded/rocky mountain habitat.
- Snow/ice zone on the upper mountain: add believable localized snow cover/patches and snow ambience consistent with the existing map art direction; do not blanket the whole island in snow. Bears must be adapted to this zone and not polar bears.
- Deer, foxes, elephants and hyenas should be distributed among suitable lowland forest, scrub, grassland and forest-edge areas; elephants should use connected forest corridors and herd groups.
- Birds use habitat/altitude/perch points and should not all spawn on the ground.
- Avoid spawning inside buildings, steep slopes, water, blocked geometry or player spawn/critical loot areas unless intentionally designed.
- Spawn distributions must be deterministic/seedable for testing and configurable in data, not scattered hard-coded coordinates.

## 6. Architecture and performance
- First inspect `AGENTS.md`, `docs/PROJECT_ARCHITECTURE.md`, `docs/FILE_MAP.md`, `docs/DEVELOPMENT_STATUS.md`, current world/terrain, entity lifecycle, animation, audio, collision, save and game-loop systems.
- Confirm current framework and conventions from source; expected project stack is React + TypeScript + Three.js + Vite + Capacitor, but verify before implementation.
- Create reusable modular systems such as species definitions/config, habitat/spawn manager, animal entity/controller, perception, behavior/state machine, animation/motion, audio hooks, corpse/scent/burial integration, and debug/test helpers. Exact paths must follow actual repo structure; do not blindly create duplicate systems.
- Separate world population from active simulation. Use distance-based activation, LOD, pooled entities, update throttling, culling and reduced distant bird/animal simulation. Nearby animals get full AI; distant animals use lightweight updates or ambience.
- Keep mobile-first performance: cap active high-detail animals, avoid one expensive AI tick per animal per frame, reuse geometries/materials/assets where safe, avoid memory leaks and dispose resources correctly.
- Do not make all 163–165 entities full-detail Three.js meshes simultaneously. Use spawn/activation budgets while preserving the approximate population across the world.
- Keep controls and HUD clean; provide only useful wildlife cues, not a screen full of debug labels. Add a development-only wildlife debug overlay if appropriate.
- Do not download/use unlicensed copyrighted models or sounds. Use original/procedural placeholders only where needed and label them as placeholders; record required production assets in an asset manifest.

## 7. Suggested additional wildlife (optional)
Only add after the requested roster is represented and core performance is stable: wild boar, monitor lizard, snakes, frogs, crabs and coastal fish. These are optional proposals, not replacements for the user's requested species. Consider gameplay safety and clear warning/avoidance cues for venomous animals.

## 8. Implementation sequence
1. Repository/source audit and architecture map; identify actual integration points and existing assets/systems.
2. Data-driven species registry and habitat spawn definitions.
3. Animal entity lifecycle, movement, grounding, collision and animation contracts.
4. Implement common perception and behavior state-machine foundation.
5. Implement low-risk herbivore/bird behaviors first (deer, monkeys, birds), then elephants, foxes, bears, tiger/tigress, and hyenas.
6. Implement corpse entity integration, scent signal, burial interaction and hyena scavenging/attack loop.
7. Add audio/visual feedback and asset manifest.
8. Add LOD/activation budgets, pooling, culling and mobile profiling.
9. Add tests for counts, habitat constraints, herd rules, AI transitions, corpse attraction, burial suppression, edge cases and cleanup.
10. Run typecheck, unit tests and production build once for the package; inspect CI. Then user verifies Google AI Studio Preview and mobile device behavior. Never claim unperformed visual/device tests.

## 9. Acceptance criteria
- The configured world population matches the roster and approximate counts above.
- Animals spawn only in appropriate habitat zones and valid navigable terrain.
- Herd/family/territorial/flock behavior is observable and species-appropriate.
- Hyenas detect an unburied enemy corpse, investigate/scavenge, and can attack the player with warning and fair counterplay.
- Burying the corpse prevents or substantially suppresses normal hyena attraction; interrupted/partial burial behavior is deterministic and tested.
- Animals animate, move, turn, land/perch and interact with terrain without floating/sliding or clipping.
- Active simulation remains within measured mobile performance budgets; distant wildlife is efficiently represented.
- No existing movement, HUD, graphics presets, terrain or save systems are broken.
- Tests/build/CI results are recorded truthfully, and Preview/phone checks remain marked pending until actually performed.

## 10. Copy-ready Google AI Studio / Gemini master prompt
You are working inside the existing COX'S LAND repository. Implement the Wildlife & Animal AI Master Package described in this document.

**Non-negotiable workflow**
- Before coding, read `AGENTS.md`, `docs/PROJECT_ARCHITECTURE.md`, `docs/FILE_MAP.md`, `docs/DEVELOPMENT_STATUS.md`, and this file. Inspect the actual source tree and current branch state.
- Do not assume paths, interfaces or systems exist. Search the codebase and identify real integration points before editing.
- Preserve all existing working gameplay, HUD, settings, graphics profiles, movement, map and persistence behavior. Do not rewrite working systems or create duplicate entity/spawn/audio/corpse systems.
- Implement actual functional systems, not just a design document, static animal props, fake counters or UI-only simulations.
- Work in small coherent steps. Keep code modular, typed, data-driven and mobile optimized.
- Use the exact species and approximate population counts in Section 2. Do not silently reduce the requested authored population. Use LOD/activation budgets rather than rendering every animal at full detail.
- Implement the hyena/unburied corpse/bury interaction exactly as specified in Section 3 and integrate it with the real enemy death pipeline.
- Use the habitat placement and mountain snow/ice requirements in Section 5.
- Do not use unlicensed assets. Track missing production models, textures, animations and audio in the asset manifest.
- Avoid unnecessary repeated audits/tests during implementation; run the relevant checks at the end of this coherent package and fix failures before reporting.
- Do not claim Preview, physical phone, Android APK or visual checks passed unless actually performed. Clearly separate implemented, tested, and pending work.
- Update `docs/DEVELOPMENT_STATUS.md`, `docs/PROJECT_ARCHITECTURE.md`, `docs/FILE_MAP.md`, `docs/SESSION_HANDOFF.md`, the asset manifest and `AGENTS.md` only where relevant; preserve existing document content and avoid duplicate sections.
- Record changed files, integration points, test commands/results, CI state, known limitations, and the exact next step.
- Keep the entire project's GLOBAL ULTRA-DETAIL STANDARD in persistent project instructions (`AGENTS.md` or the existing agent-guidance file): extremely detailed, realistic, functional quality across the whole game, with mobile performance optimization. Do not narrow this standard to wildlife alone.

**Deliverable:** a working, integrated wildlife system with the roster, habitat distribution, species AI, hyena corpse-scavenging/burial gameplay, animation/audio hooks, performance controls, tests and updated handoff documentation. At the end, provide a concise report distinguishing actual code changes from assets or device checks still pending.


## Existing source audit correction (2026-12-29)
- Full requested wildlife package remains pending; do not claim it is implemented.
- Existing `src/engine/render/wildlifeAndWreck.ts` creates 18 generic procedural coastal birds and a scenic aircraft wreck. It is not the requested species-specific bird population.
- Existing `src/systems/gameplay/survivalTools.ts` contains remains records, timed shovel burial and a night hyena state loop. The current loop investigates/scavenges unburied remains but flees from nearby living players; it does not implement the requested attack-on-player behavior.
- `GameplayManager` seeds two hidden hyena state records. Extend these existing systems and their real gameplay integration; do not add a duplicate corpse/burial/hyena manager.
- The detailed implementation requirements and copy-ready master prompt remain in this document.

## 2026-12-29 animal motion and horse expansion

### New user requirements
- Every animal needs species-specific, believable anatomy and locomotion: individual limb/foot cycles, walk/run transitions, acceleration, turning, body weight shift, neck/spine flex, head tracking, independent ear movement, eye/pupil gaze, blinking, breathing and tail motion. Do not use one generic looping animation for all species.
- Birds must be visibly recognizable at gameplay camera distances despite small size. Preserve species-specific proportions, beaks, feet, eye/face markings, feather layers, primary/secondary flight feathers, tail fan, wing folding, takeoff, glide, landing, hopping, pecking and perching. Use close/mid/far LODs without reducing every bird to an indistinguishable dot.
- Add 10–15 horses per match, with variation in body size, leg proportions, coat colors and markings. Horses are a signature attraction.
- Horses can be approached, calmed and bonded through meaningful positive interactions. At sufficient trust, the player may mount and ride. Startled horses must not be mountable until calm; mounting/dismounting and rider IK are required in the final implementation.
- Horse anatomy and coat must be exceptionally detailed: shoulder/scapula, barrel/ribs, croup/hindquarters, neck, muzzle/eyes, joints/tendons, fetlocks and individual hooves; layered coat, mane, forelock, tail strands, color markings and subtle coat sheen. At close range individual strand/clump structure should be readable. Do not create millions of independent hair meshes; use groom curves/cards/clumps and LOD.

### Source code foundation added (not yet integrated into live scene)
- `src/systems/gameplay/animalAnimationProfiles.ts`: 16 species rig/gait contracts, including deer, monkeys, three elephant age groups, fox, hyena, bear, tiger, tigress, parrot, shalik, crow, kite, “Elai moyna” and horse. Defines skeleton joints, gait cycles, stride/foot lift/body bob, spine/head counter-motion, tail motion, neck/head/eye look limits, blink interval, ear behavior and species-specific fur/feather/locomotion notes. Horse has distinct walk/trot/run/gallop profiles; small birds have perch/hop/fly/glide behavior.
- `src/systems/gameplay/horseProfiles.ts`: 10–15 deterministic horses per match, 12 coat-color families, per-horse body/leg/mane/tail variation, marking seed and temperament; horse art-direction anatomy/coat/rig/animation/mobile LOD contracts; trust/bond progression and mount eligibility gates.
- `tests/animal-animation-horses.test.ts`: tests species rig coverage, horse gait differences, deterministic 10–15 horse populations, bond/mount rules and horse detail/LOD requirements.

### Honest implementation boundary
These are typed data and behavior contracts only. There is still no live wildlife entity/Three.js rig/mesh integration in the repository at this point; no finished horse mesh, groomed coat, skeletal animation clips, hoof IK, rider mounting, animal AI or spawn pipeline has been visually tested. Do not call the horses or other animals playable/in-game yet. The “Elai moyna” species label is preserved as requested; exact biological species should be confirmed before sourcing its final model/audio.

### Next integration order
1. Audit actual Three.js scene/world/entity/update loop and existing asset pipeline; there is no animal runtime system yet.
2. Implement shared animal entity/rig animator that consumes the new species profiles, including interpolation, foot contact and LOD.
3. Build horse hero model/rig/coat and gait clips first; connect the 10–15 match spawner and bonding/mount/rider system.
4. Add wildlife models and species-specific animation, prioritizing birds' recognizable small-scale detail and wing/perch/landing cycles.
5. Connect habitat spawning, perception/AI and existing hyena corpse/burial mechanics.
6. Add assets/audio and test in Preview/mobile; measure low-end performance.


## 2026-12-29 — Partial bird renderer integration update

The separate wildlife master package remains incomplete. The environment renderer now includes 55 habitat-local birds (parrot 15, shalik 15, crow 10, kite 10, elai-moyna 5) with procedural species colour/silhouette differences and basic flight/perch cycles. This does not implement the mammal roster, animal perception/behavior state machines, corpse scent/burial-to-hyena attack loop, horse rigs/gaits/bonding/riding, or full wildlife LOD. The original master-plan requirements remain authoritative for that work.
