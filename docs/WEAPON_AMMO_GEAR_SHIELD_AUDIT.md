# COX'S LAND — Weapon, Ammunition, Armour, Backpack & Shield Audit

Updated: 2026-12-29
Audited branch: `feature/combat-integration-2026-12-29`
Repository HEAD at audit: `8ef6cf8927769baf5a16f2289a095ddbf057959a`

## 1. Executive result

The project has a useful weapon catalog, match-pool selector, basic firing/reload state, weapon handling data, a generic player-held rifle placeholder, and a basic HP/EP HUD. It does **not** yet have a complete player weapon/inventory/equipment system.

Do not call the current weapons implementation finished. Most final 3D assets, weapon animations, per-weapon audio, ammo-family inventory, loot interactions, armour mechanics, backpack tiers, shield mechanics and their HUD are still missing.

## 2. What is actually present

### Weapon data and match selection
- `src/systems/gameplay/weaponCatalog.ts`: 35 firearm definitions plus four legacy utility entries (three melee tools and one crossbow). Values are abstract game-balance values.
- `src/systems/gameplay/matchWeaponPool.ts`: explicit 35-firearm list; deterministic seeded selection of 15–20 firearms per match; coverage for pistol, rifle, sniper, shotgun, close-range/SMG and support.
- `src/systems/gameplay/weaponHandlingProfiles.ts`: handling profile for each firearm: semi/burst/auto label, ADS FOV, abstract recoil/recovery, spread multipliers, equip timing and animation/audio event IDs.
- `src/systems/gameplay/gameplayManager.ts`: starter pistol/rifle selected from match pool; basic weapon cycling, one-shot fire call, magazine decrement, cooldown, reload timer and reserve transfer.
- `src/app.ts`: current fire input calls the basic fire method and the existing hitscan path. Current live hitscan target path is Army Camp guards, not a complete all-player/bot/animal target registry.
- Existing tests cover catalog and seeded match pool/handling-profile coverage.

### Visual and UI
- `src/engine/render/humanoidMesh.ts`: procedural placeholder character with generic rifle, vest-like carrier, helmet-like head shell and backpack-like block. These are not separate lootable equipment items and have no levels, durability, inventory attachment sockets or upgrade state.
- `src/ui/App.tsx`: basic centered reticle, HP and EP bars, weapon label, mobile fire/scope controls.
- The weapon label can show current magazine/reserve numbers, but there is no typed ammo-family inventory, ammo icon, backpack inventory panel, vest/helmet equipment panel or shield meter.

### Audio
- `src/data/audioRegistry.ts`: generic pistol/rifle/burst/shotgun/reload/empty-click event hooks.
- Per-firearm handling profiles contain audio event IDs, but actual weapon-specific recordings are not integrated.
- `docs/AUDIO_ASSET_MANIFEST.md` says 0/37 listed WAV files are on disk and awaiting archive extraction/validation.
- Nine additional requested sounds are missing: seven water sounds, punch impact and grenade throw.
- Thirteen registry events have no listed supplied file: road/rock/water footsteps, jungle ambience, birds/insects, day/night, rain/storm, campfire, menu/match/victory/defeat music and loot interaction.
- No dedicated shield steel-impact, shield break, shield equip/raise/lower, vest/helmet/backpack pickup/equip sounds are listed.

## 3. Missing or incomplete weapon features

| Feature | Current state | Required work |
|---|---|---|
| Distinct firearm models | Design briefs only; generic rifle in character rig | Original/licensed GLB for every firearm, correct scale and hand sockets |
| PBR textures | Not integrated | Base colour, normal, roughness, metalness; material separation and LOD |
| Weapon-specific reload/equip/fire animation | IDs only | Authored clips, magazine/bolt/slide movement, interruption/blending |
| Fire modes | Profile says semi/burst/auto | Runtime hold-to-fire, burst counter, trigger release and reload cancellation rules |
| Weapon-specific ADS | ADS FOV/recoil foundations | Sight/optic meshes, eye alignment, reticle per optic, aim offsets and sensitivity |
| Ammo families | No family field or shared ammo inventory | Three ammo item families and weapon-to-ammo mapping |
| Magazine/reserve | Per-instance counters exist | Inventory-backed ammo stacks, pickup/drop, max carry and ammo box loot |
| Loot and weapon pickup | No complete weapon spawn/pickup/drop path | Match-pool-aware spawn tables, interact prompts, equip/swap/drop |
| Attachments | No complete system | Optional compatible optic/muzzle/magazine/stock slots with real tested effects |
| Muzzle/casing/tracer | Simple muzzle flash only | Pooled muzzle flash, shell ejection, tracer/impact and quality settings |
| Weapon sound | Generic event calls/fallback | Individual sound sets, distance/indoor/outdoor treatment and real files |
| Hit target coverage | Current Army Camp guard path | Shared authoritative player/bot/animal registry, team/friendly-fire rules |
| HUD | Weapon name and magazine/reserve text | Ammo-family icon/count, reload state, fire mode, slot indicators, pickup feedback |

Important: the current `fireMode` profile values are data contracts; they are not proof that hold-to-fire or burst firing works. The current fire call decrements one round per successful call. Reload is a timer followed by a reserve transfer. The existing weapon rig is a generic rifle, not 35 finished weapon models.

## 4. Three-ammo-family design (requested)

Use exactly three primary inventory ammo families:

1. **Pistol Ammo** — all pistol-class firearms.
2. **Short-Range Ammo** — SMG/close-range firearms and shotguns. This is a game abstraction to preserve the requested three-family system; shotguns do not receive a fourth separate ammo family.
3. **Long-Range Ammo** — rifles, DMR/sniper and support/LMG firearms.

Legacy melee weapons consume no ammunition. The legacy crossbow is outside the 35-firearm battle-royale pool; if it is later enabled as a match weapon, its bolt ammunition needs a separate explicit design decision rather than silently consuming one of the three main ammo types.

Required ammo implementation:
- Typed item IDs: `ammo.pistol`, `ammo.shortRange`, `ammo.longRange`.
- Every firearm definition must declare exactly one ammo family (melee has none).
- A weapon instance stores loaded magazine count; reserve ammunition is sourced from the matching inventory stack, not a free independent counter.
- Reload transfers only the matching ammo type, respects magazine capacity, partial reload and empty/full state.
- Ammo pickups, loot crates, inventory capacity, drop, save/load and HUD use the same source of truth.
- Distinct original ammo icons and pickup-box art: recognizable silhouettes, clear family colours/labels, readable at small mobile size. Do not rely on colour alone; include icon shape and text.
- Weapon-specific magazine sizes and abstract balancing are authored in catalog data; do not derive real-world tactical advice.

Suggested initial ammo art direction:
- Pistol: compact brass/sand-gold cartridge icon and small labelled box.
- Short-range: teal/olive labelled pack with a short, broad cartridge/shell-inspired icon (stylized game art).
- Long-range: deep blue/graphite labelled pack with a longer cartridge silhouette.
- Create 2D inventory icon, 3D loot box/pickup model and optional loose-ammo pickup mesh for each family.

## 5. Armour and backpack design

These must be actual equipment items with catalog IDs, pickup/equip/drop state, visual models, UI icons and tests—not just colours on the character.

### Backpack
- Every character starts with a visible Level 1 backpack equipped by default.
- Level 1 / Level 2 / Level 3: progressively larger carry capacity (balance values to be tuned).
- Backpack affects inventory capacity only; it does not reduce bullet damage.
- Each level has a visibly distinct silhouette, straps, compartments, buckles, stitching and materials; maintain the same attachment position on the character rig.
- Future skins/colours should not change capacity.

### Vest
- Vest Level 1 / 2 / 3 with increasing protection and durability (balance values to be tuned).
- Torso protection only; durability decreases when it absorbs damage.
- Visual damage/condition states and clear inventory/loot icons.
- Vest protection must be resolved by authoritative damage code, not renderer-only visuals.

### Helmet
- Helmet Level 1 / 2 / 3 with increasing head protection and durability (balance values to be tuned).
- Head protection only; durability decreases when it absorbs damage.
- Distinct models/visual condition states and clear loot icons.
- Headshot damage must be calculated by authoritative damage code with helmet level and remaining durability.

## 6. Round handheld shield — no Gloo Wall

COX'S LAND explicitly does **not** use Gloo Walls or deployable Gloo Wall barriers. Use a hand-held, round shield instead.

Recommended functional specification:
- One round, hand-held shield item with a clear front-facing surface, grip/arm attachment, steel or reinforced composite material and readable damage.
- Shield maximum durability/health = 50 when player base health = 100 (the requested half-health ratio).
- Shield blocks only shots that hit its front-facing coverage arc and actual shield collision surface. Shots from behind or around its edge must not be blocked.
- Shield durability decreases on blocked impacts. At zero, shield breaks/disabled and cannot keep blocking until repaired/replaced.
- Show a compact separate shield bar near the HP HUD; display current and maximum shield durability.
- Every blocked bullet creates a brief metallic steel-impact sound, a localized dent/scratch/impact mark at the actual hit position and a restrained spark/flash where appropriate.
- Add distinct raise/hold/lower, block-hit, break and repair animations/sounds.
- Prevent shield from acting as an invisible full-body wall. It must have a real limited collision/hit surface and directional coverage.
- Gameplay balance rule to implement and test: while actively raised, shield can be paired with a one-handed pistol; two-handed rifles/shotguns/LMGs must be lowered/disabled until the shield is stowed. Confirm this rule in final gameplay design before tuning.
- Shield protection and durability are authoritative gameplay state; renderer only displays it.
- No Gloo Wall item, inventory entry, asset, spawn or UI control should be added.

## 7. New-account asset-production checklist

Prepare assets first, save them in a versioned asset pack, and only integrate after they are reviewed:

### Weapons
- 35 unique firearm GLB/GLTF models; correct silhouette and scale.
- PBR texture sets, LODs, collision proxies, hand/grip socket alignment.
- Per-weapon reload/equip/fire/ADS/sprint-lower animations or documented shared rig clips with verified compatibility.
- Weapon icons, world loot models and pickup presentation.
- Per-weapon fire, tail, reload, dry-fire, equip, casing and impact sound variants.

### Ammo
- Three ammo-family icons, 3D loot boxes, loose pickup meshes and labels.
- Inventory UI icons and readable small-screen quantities.

### Equipment
- Backpack L1/L2/L3 models, textures and icons.
- Vest L1/L2/L3 models, textures and icons.
- Helmet L1/L2/L3 models, textures and icons.
- Round handheld shield model, grip/arm attachment, front/back materials, damage-state variants, icon and pickup model.

### Shield/armour effects and sound
- Steel bullet ping variants, shield hit sparks, localized impact dents/scratches, shield break/repair effects.
- Vest/helmet impact presentation kept restrained; avoid overdone sparks on non-metal materials.
- Pickup/equip/drop/raise/lower/break/repair sound and animation assets.

### Integration code still required
- Ammo family types and weapon mapping in catalog.
- Inventory-backed ammo stack system and magazine/reload rules.
- Loot spawn, pickup, swap, drop and persistence.
- Backpack/vest/helmet equipment slots, tiers, stats, durability and damage calculation.
- Shield equipment state, directional hit test, 50-point durability, damage routing, break/repair and HUD bar.
- Weapon fire-mode runtime and reload/equip animation state machine.
- HUD and mobile interaction for weapon slots, ammo, backpack, armour and shield.
- Unit tests for all mappings, ammo transfer, capacity, protection, shield arc/durability and blocked-hit feedback.

## 8. Recommended implementation order

1. Freeze the data design: three ammo families, weapon mapping, backpack/vest/helmet tiers and shield rules.
2. Build and save original/appropriately licensed assets in a separate versioned asset pack under the new asset-production account/workspace.
3. Add typed catalogs and inventory-backed ammo logic.
4. Implement backpack/vest/helmet slots, tiers, capacity and authoritative armour damage.
5. Implement round shield directional protection and 50-point durability.
6. Implement weapon pickup/drop/swap, loot spawners and match-pool validation.
7. Implement semi/burst/auto runtime, reload/equip state machine and weapon-specific ADS.
8. Add final weapon/equipment models, animations, sounds and VFX.
9. Add HUD and mobile controls; test readability and touch usability.
10. Run typecheck, tests, production build, CI, Preview and physical Android tests separately; update asset manifest with exact status.

## 9. Honest acceptance rule

A specification, event ID, placeholder mesh or generated asset preview is not a completed game feature. Mark an item **asset-ready** only when the actual file exists, its license/source is recorded, it has been visually inspected, and it passes import checks. Mark a feature **gameplay-integrated** only when the real inventory/damage/interaction path and tests work. Mark it **verified in game** only after Preview and Android testing.
