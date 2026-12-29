# COX'S LAND — Weapon Arsenal & Match Loadout Master Plan

Status: requirements and source audit prepared; full weapon implementation is NOT complete.
Branch: `feature/detailed-humanoid-hands-feet`

## 1. User-approved design
- The complete game arsenal should contain approximately 30 distinct firearms.
- Desert Eagle must be included.
- Each match should select a variable subset of approximately 15–20 firearm types from the 30-weapon master catalog.
- Every match must contain more than 10 distinct firearm types; do not spawn all 30 in every match.
- Match-to-match selection and loot placement should vary, while remaining balanced and reproducible from the match seed.
- Weapon visuals and behavior must be extremely detailed and carefully finished, with a premium modern battle-royale presentation.
- Keep all weapon data and systems modular, typed, data-driven and mobile optimized.
- These are fictional gameplay representations. Keep all tuning as abstract game balance values; do not turn the documentation into real-world weapon construction or operational guidance.

## 2. Proposed 30-weapon roster
Names are recognizable in-game weapon identities. Confirm asset licensing and model availability before using external models.

### Pistols (4)
1. Desert Eagle
2. Glock 17
3. P92
4. P1911

### Assault rifles (8)
5. M416
6. AKM
7. SCAR-L
8. AUG
9. QBZ-95
10. G36C
11. M16A4
12. HK416

### SMGs / PDWs (5)
13. UMP45
14. Vector
15. MP5
16. Uzi
17. P90

### Sniper rifles / DMRs (6)
18. AWM
19. Kar98k
20. M24
21. Mini-14
22. SLR
23. SKS

### Shotguns (4)
24. S12K
25. S1897
26. DBS
27. M1014

### LMGs / support firearms (3)
28. DP-28
29. M249
30. MG3

Total: 30 distinct firearm types.

## 3. Per-match weapon selection
- Build a match-specific weapon pool of 15–20 distinct types from the master catalog.
- Enforce a hard minimum of 11 distinct weapon types per match.
- Use seeded deterministic selection so a match replay/debug session can reproduce its weapon pool.
- Apply class coverage rules so a random pool is not accidentally dominated by one category. Ensure at least one pistol, several rifles/SMGs, at least one long-range option, at least one shotgun and at least one support weapon where balance permits.
- Desert Eagle should be a rare/high-impact sidearm option, not guaranteed in every match unless the game designer later requests that.
- Match loot must reference the selected pool only; never spawn a weapon that was excluded from that match.
- Different matches should rotate the selected subset and weapon spawn positions.
- Separate the global catalog, match pool, loot spawn table, player inventory and weapon instance state. Do not mix them into one large file.
- Add tests for exact 30-entry catalog size, unique IDs, match pool bounds (15–20), minimum 11 unique types, deterministic seed behavior, category coverage and exclusion of non-selected weapons.

## 4. Required functional weapon system
Audit the existing weapon code and extend it instead of duplicating it.

- Weapon catalog: 30 named definitions with abstract game-balance fields, class, rarity, magazine capacity, reserve ammo, reload duration, fire mode, handling profile, ADS profile, audio/visual asset IDs and loot weight.
- Weapon inventory: pickup, drop, equip, swap slots, ammo stacks, reserve ammo, reload validation, empty-magazine feedback and persistence only if supported by current architecture.
- Firing: input gating, cooldown, ammo consumption, authoritative hit resolution, range checks, collision/obstruction checks, damage events and clear hit/miss feedback. Never claim actual projectile/hit support if fire only consumes ammo.
- Aiming: weapon-specific ADS camera/FOV, aim offset, sensitivity, optic/iron-sight presentation, reticle selection and return-to-hip-fire transition.
- Handling: animation state contracts for equip, lower/raise, fire, reload, sprint interruption and weapon switching. Avoid snapping and hand/grip misalignment.
- Recoil: game-only camera/weapon animation response, recovery and per-weapon feel. Keep abstract balance values.
- Feedback: muzzle flash, brief light, smoke where appropriate, shell casing ejection where appropriate, impact effects, hit indicator and surface-aware impact sound.
- Attachments: define compatible slots only where supported by the game design; attachment effects must be real and testable, not cosmetic claims.
- Weapon inspection: optional inspect animation and high-detail close-up presentation.
- Audio: unique/appropriate shot, tail, reload, dry-fire, equip, shell/impact layers; support distance attenuation, indoor/outdoor variation and occlusion where feasible.
- Rendering: unique readable silhouettes, correct relative scale, detailed receiver/stock/grip/barrel/sights/magazine/controls, physically plausible materials, roughness/metalness, decals/markings, wear variation and correct hand attachment points. Do not use one generic rifle mesh with only a different name.
- Use original or properly licensed GLB/GLTF assets where possible. Procedural placeholder meshes must be labeled placeholders until replaced with final assets.
- Mobile optimization: shared materials, instancing where useful, texture atlases, mipmaps, LOD, pooled effects, capped shell particles, limited dynamic lights and no unnecessary per-frame allocations.

## 5. Asset collection and licensing
Create or update a weapon asset manifest with one row per weapon:
- weapon ID and display name;
- model asset path and license/source;
- texture/material paths;
- first-person/third-person or shared rig compatibility;
- animation IDs;
- audio IDs;
- icon path;
- status: missing / placeholder / integrated / verified.
Do not download or include copyrighted game rips or unlicensed models/audio. Prefer original commissioned assets, CC0, or assets whose license explicitly permits the intended commercial use. Preserve license files and attribution.

## 6. Source audit — current implementation (2026-12-29)
Verified from current branch source:
- `src/systems/gameplay/weaponCatalog.ts` currently contains 24 fictional weapon archetypes across six classes. It does not yet contain the requested 30 recognizable weapon identities.
- `src/systems/gameplay/gameplayManager.ts` supports a starter loadout, weapon cycling, magazine decrement, fire cooldown, reload timer and reserve-ammo transfer.
- `fireActiveWeapon()` still consumes one round per successful input call; the app now routes that input through a 3D hitscan path against Army Camp guards and emits hit/impact/death events. This is not yet a complete player/bot/animal target registry or a continuous semi/burst/auto fire-mode runtime.
- `src/engine/render/renderer.ts` still creates the player rig with a generic rifle placeholder. The 35 weapon design briefs are not final high-detail models.
- Weapon-specific ADS FOV and camera recoil/recovery are now connected through handling profiles, but final optic meshes, reticle/sight alignment and authored ADS animations remain pending.
- Audio engine exists, but each requested weapon's complete sound set and asset integration have not been verified.
- Therefore the weapon system is partially scaffolded, not complete. Preserve existing working code and tests; extend it.

## 7. Suggested source organization (adapt to actual architecture)
- Keep `src/systems/gameplay/weaponCatalog.ts` as the authoritative catalog or split only if the existing codebase justifies it.
- Add a dedicated match weapon-pool selector in the gameplay systems layer.
- Keep weapon inventory/state and combat hit resolution in gameplay systems, not inside Three.js rendering.
- Keep Three.js weapon meshes, attachments, muzzle flashes and casing effects in `src/engine/render/`.
- Keep audio asset references and playback integration in the existing audio layer.
- Keep UI icons/ammo/weapon selection in the existing UI layer.
- Add focused tests under the existing test conventions.
- Do not create duplicate weapon managers, audio engines, inventory systems or renderers.

## 8. Implementation sequence
1. Read `AGENTS.md`, architecture/file map, current handoff and inspect all existing weapon, player, collision, damage, audio, UI and loot code.
2. Map every existing weapon call site and write a short integration plan before editing.
3. Expand the catalog to 30 distinct entries and add typed data validation/tests.
4. Implement seeded 15–20 weapon match pool with >10 unique weapons and class coverage.
5. Connect loot spawns and player inventory to the match pool.
6. Complete firing/hit resolution only through existing authoritative gameplay contracts.
7. Add weapon-specific ADS, handling/recoil animation hooks, reload/equip transitions and HUD updates.
8. Integrate distinct high-detail models or explicitly track missing licensed assets; do not call placeholders final.
9. Integrate unique weapon audio and visual effects with pooled/mobile-safe behavior.
10. Run typecheck, unit tests and production build; inspect CI. Then verify in Google AI Studio Preview and on mobile before declaring visual/functional completion.
11. Update `DEVELOPMENT_STATUS.md`, `SESSION_HANDOFF.md`, `PROJECT_ARCHITECTURE.md`, `FILE_MAP.md`, asset manifest and `AGENTS.md` only where relevant.

## 9. Acceptance criteria
- Exactly 30 distinct catalog entries, including Desert Eagle.
- Every match receives 15–20 distinct weapon types; never fewer than 11.
- Match selection is deterministic from seed and balanced across classes.
- Only weapons in that match's selected pool can spawn.
- Pickup, equip, fire, hit, reload, ammo, ADS and switch flows are genuinely connected.
- Each weapon is visually distinguishable and has a tracked model/asset status.
- Audio and VFX are integrated or explicitly listed as pending; no fake completion.
- Mobile performance remains within measured budgets.
- Existing HUD, player movement, survival, vehicles, settings and save systems remain intact.
- Automated test, CI, Preview and physical-device verification are recorded separately and truthfully.

## 10. Copy-ready Google AI Studio / Gemini master prompt
You are working inside the existing COX'S LAND repository. Implement the complete Weapon Arsenal & Match Loadout package defined in this document.

Before editing, read `AGENTS.md`, `docs/PROJECT_ARCHITECTURE.md`, `docs/FILE_MAP.md`, `docs/DEVELOPMENT_STATUS.md`, `docs/SESSION_HANDOFF.md`, this master plan, and inspect the current branch HEAD. Audit all weapon catalog, gameplay, combat/damage, player rig, renderer, audio, HUD, inventory and loot code. The current code already has a 24-entry fictional catalog and basic weapon cycling/fire cooldown/reload; preserve and extend it. Do not replace working systems or create duplicates.

Implement 30 distinct catalog weapons exactly as listed in Section 2, including Desert Eagle. Build a seeded per-match subset of 15–20 distinct weapon types with a hard minimum of 11 and balanced class coverage. Only selected weapons may spawn in that match. Implement the complete real gameplay path for pickup/equip/switch/fire/hit resolution/reload/ammo/weapon-specific ADS and animation/audio/visual feedback. Do not claim a projectile or damage system exists unless the real gameplay collision/damage path is connected. Use abstract fictional game-balance values, not real-world operational weapon guidance.

Create or update the asset manifest and use only original or properly licensed models, textures and sounds. Do not use ripped game assets or assume a procedural placeholder is a final high-detail model. Make each weapon silhouette and materials recognizably distinct. Integrate weapon models with the existing player rig and hand attachment points; integrate weapon sounds into the existing audio engine. Keep Three.js rendering separate from authoritative gameplay state. Optimize for mobile through shared resources, LOD, pooling, texture atlases and capped effects.

Work in coherent milestones. Add tests for catalog integrity, seeded match selection, pool size, unique weapon count, category coverage, inventory, ammo, reload, firing and hit resolution. Run typecheck, tests and production build once the package is integrated, fix failures, and report exact results. Do not claim Preview, physical-device or visual testing unless performed. Update handoff/status/architecture/file-map/asset-manifest docs and preserve the project's GLOBAL ULTRA-DETAIL STANDARD in AGENTS.md for the whole game, not just weapons. Finish with a concise file-by-file change report and an honest list of any missing licensed assets or unverified checks.


## 2026-12-29 implementation addendum — 35 firearm foundations

The initial 30-weapon proposal has been expanded to a 35-firearm battle-royale roster. The source foundation is now committed:
- `src/systems/gameplay/weaponCatalog.ts`: the existing 24-entry catalog was expanded with 15 additional named firearms and existing firearm display names were upgraded to recognizable weapon identities. Four legacy utility entries (three melee tools and one crossbow) remain for compatibility but are excluded from firearm match pools.
- `src/systems/gameplay/matchWeaponPool.ts`: explicit 35-ID firearm catalog and deterministic seed-based 15–20 selection. The selector enforces coverage of pistol, rifle, sniper, shotgun, SMG/close-range and support classes.
- `src/systems/gameplay/weaponPresentation.ts`: 35 individual silhouette/receiver/furniture/sight/material/micro-detail art specifications and shared premium PBR/mobile art direction.
- `src/systems/gameplay/gameplayManager.ts`: every new match instance creates a seeded pool; starter pistol and rifle are selected from that pool; `isWeaponAvailableInMatch()` exposes the availability check for loot integration.
- `tests/weapon-arsenal.test.ts`: tests for roster count/uniqueness, visual specification coverage, 100 match seeds, class coverage, deterministic seeds, seed variation and invalid bounds.
- `docs/WEAPON_ASSET_MANIFEST.md`: per-firearm model/material/animation/audio status checklist.

### Verified versus pending
Implemented in source: 35 firearm identities and match-pool foundation; per-match 15–20 subset selection; six-class coverage; seeded determinism; distinct high-detail visual design briefs; manager-level pool and starter loadout integration.
Not yet implemented/verified: final licensed 3D models, actual PBR texture files, animated moving weapon parts, weapon-specific equip/fire/reload/ADS animation, individualized audio assets, complete projectile/hit/damage resolution, and loot-spawn system integration. The existing firing path still must be audited and completed. Visual briefs are not final meshes.
CI for the initial implementation commit was queued at the time of the latest check; do not claim it passed until a completed successful workflow run is observed. Google AI Studio Preview and physical mobile testing have not been performed.


### Additional handling/animation/audio contracts
- `src/systems/gameplay/weaponHandlingProfiles.ts` now defines an individual per-firearm handling contract for all 35 weapons: fire mode, ADS field-of-view target, abstract recoil/recovery tuning, hip/ADS spread multipliers, equip timing, animation event IDs, and fire/reload/dry-fire audio event IDs.
- These are gameplay integration contracts and abstract game tuning only. They do not imply that animation clips or recorded audio files have been imported. The audio file status remains pending for all 35 weapons.
- The weapon test suite now also verifies complete handling-profile coverage and valid event-ID contracts.


## 2026-12-29 weapons/ammo/gear/shield audit

See `docs/WEAPON_AMMO_GEAR_SHIELD_AUDIT.md` for the current branch audit and full asset-production checklist.

Key findings:
- 35 firearm catalog and deterministic 15–20 match pool exist; four legacy utility entries remain outside the firearm pool.
- Basic magazine counters, cooldown, reload timer, weapon switching, ADS FOV/recoil foundations and Army Camp guard hitscan exist.
- Three ammo-family inventory, weapon-to-ammo mapping, loot/pickup/drop/swap, full inventory and weapon fire-mode runtime are missing.
- Current player rifle, vest, helmet and backpack are procedural placeholders. Backpack/vest/helmet levels and authoritative protection/capacity are missing.
- Round handheld shield does not exist. Gloo Wall is explicitly prohibited. New shield design: front-facing held shield with 50 durability when base player HP is 100, compact HUD bar, steel impact sound and localized hit marks.
- All final firearm/equipment assets, per-weapon animations and real per-weapon sound files remain pending.
