# Audio Asset Manifest & Direction List (2026-12-28)

## Strict Direction Rules
- Use **each audio file ONLY** for the exact gameplay action written beside it.
- Do **not** substitute another sound for a different action or for any missing sound.
- **`Loop: Yes`** = continuous loop while the action/ambience is active.
- **`Loop: No`** = play once (one-shot).
- **Binary file status**: **0 / 37 `.wav` files are currently on disk** in `public/audio/`. All entries remain honestly marked `awaiting file` / `missing` until the archives or files are accessible for download/extraction and `ffprobe` validation.

---

## Official Audio Direction List — 37 Files

### Movement (20 files)
| # | File | Archive | Target Path | Registry Event | Loop | Exact Action | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `walking_normal_01.wav` | `Part_3.zip` | `public/audio/player/walking_normal_01.wav` | `player.walk` | **Yes** | Normal walking footsteps | awaiting file |
| 2 | `walking_normal_02.wav` | `Part_4.zip` | `public/audio/player/walking_normal_02.wav` | `player.walk` | **Yes** | Normal walking footsteps (variation 2) | awaiting file |
| 3 | `walking_grass_01.wav` | `Part_2.zip` | `public/audio/footsteps/walking_grass_01.wav` | `footstep.grass` | **Yes** | Walking on grass | awaiting file |
| 4 | `walking_dry_sand_01.wav` | `Part_4.zip` | `public/audio/footsteps/walking_dry_sand_01.wav` | `footstep.drySand` | **Yes** | Walking on dry sand | awaiting file |
| 5 | `walking_wet_sand_01.wav` | `Part_4.zip` | `public/audio/footsteps/walking_wet_sand_01.wav` | `footstep.wetSand` | **Yes** | Walking on wet sand | awaiting file |
| 6 | `walking_mud_01.wav` | `Part_2.zip` | `public/audio/footsteps/walking_mud_01.wav` | `footstep.mud` | **Yes** | Walking in mud | awaiting file |
| 7 | `walking_gravel_01.wav` | `Part_4.zip` | `public/audio/footsteps/walking_gravel_01.wav` | `footstep.gravel` | **Yes** | Walking on gravel / small stones | awaiting file |
| 8 | `running_normal_01.wav` | `Part_3.zip` | `public/audio/player/running_normal_01.wav` | `player.run` | **Yes** | Normal running footsteps | awaiting file |
| 9 | `running_normal_02.wav` | `Part_1.zip` | `public/audio/player/running_normal_02.wav` | `player.run` | **Yes** | Normal running footsteps (variation 2) | awaiting file |
| 10 | `running_grass_01.wav` | `Part_3.zip` | `public/audio/footsteps/running_grass_01.wav` | `footstep.grass` *(running only)* | **Yes** | Running on grass (do not reuse for walking) | awaiting file |
| 11 | `crouch_walking_01.wav` | `Part_1.zip` | `public/audio/player/crouch_walking_01.wav` | `player.crouch` | **Yes** | Crouch walking, slow and quiet | awaiting file |
| 12 | `crouch_walking_02.wav` | `Part_1.zip` | `public/audio/player/crouch_walking_02.wav` | `player.crouch` | **Yes** | Crouch walking (variation 2) | awaiting file |
| 13 | `prone_crawling_01.wav` | `Part_3.zip` | `public/audio/player/prone_crawling_01.wav` | `player.prone` | **Yes** | Prone crawling on the ground | awaiting file |
| 14 | `prone_crawling_02.wav` | `Part_1.zip` | `public/audio/player/prone_crawling_02.wav` | `player.prone` | **Yes** | Prone crawling (variation 2) | awaiting file |
| 15 | `prone_body_movement_01.wav` | `Part_1.zip` | `public/audio/player/prone_body_movement_01.wav` | `player.bodyMove` *(prone shift only)* | **No** | Prone body movement / shifting while lying | awaiting file |
| 16 | `sitting_movement_01.wav` | `Part_3.zip` | `public/audio/player/sitting_movement_01.wav` | `player.bodyMove` *(sit only)* | **No** | Sitting movement | awaiting file |
| 17 | `lying_down_01.wav` | `Part_2.zip` | `public/audio/player/lying_down_01.wav` | `player.bodyMove` *(lie down only)* | **No** | Lying down | awaiting file |
| 18 | `standing_up_01.wav` | `Part_2.zip` | `public/audio/player/standing_up_01.wav` | `player.standUp` | **No** | Standing up | awaiting file |
| 19 | `jump_takeoff_01.wav` | `Part_4.zip` | `public/audio/player/jump_takeoff_01.wav` | `player.jump` | **No** | Jump takeoff | awaiting file |
| 20 | `landing_01.wav` | `Part_2.zip` | `public/audio/player/landing_01.wav` | `player.land` | **No** | Landing on the ground | awaiting file |

### Water (4 files)
| # | File | Archive | Target Path | Registry Event | Loop | Exact Action | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 21 | `river_flow_calm_01.wav` | `Part_3.zip` | `public/audio/water/river_flow_calm_01.wav` | `water.riverFlow` | **Yes** | Calm river flow ambience | awaiting file |
| 22 | `river_current_strong_01.wav` | `Part_4.zip` | `public/audio/water/river_current_strong_01.wav` | `water.strongCurrent` | **Yes** | Strong river current | awaiting file |
| 23 | `stream_flow_small_01.wav` | `Part_2.zip` | `public/audio/water/stream_flow_small_01.wav` | `water.smallStream` | **Yes** | Small stream flow | awaiting file |
| 24 | `water_flow_over_stones_01.wav` | `Part_4.zip` | `public/audio/water/water_flow_over_stones_01.wav` | `water.overStones` | **Yes** | Water flowing over stones | awaiting file |

### Combat (7 files)
| # | File | Archive | Target Path | Registry Event | Loop | Exact Action | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 25 | `rifle_single_shot_01.wav` | `Part_1.zip` | `public/audio/combat/rifle_single_shot_01.wav` | `combat.rifleFire` | **No** | Rifle single shot | awaiting file |
| 26 | `rifle_burst_fire_01.wav` | `Part_1.zip` | `public/audio/combat/rifle_burst_fire_01.wav` | `combat.rifleBurst` | **No** | Rifle burst fire | awaiting file |
| 27 | `pistol_gunfire_01.wav` | `Part_4.zip` | `public/audio/combat/pistol_gunfire_01.wav` | `combat.pistolFire` | **No** | Pistol gunfire | awaiting file |
| 28 | `shotgun_gunfire_01.wav` | `Part_3.zip` | `public/audio/combat/shotgun_gunfire_01.wav` | `combat.shotgunFire` | **No** | Shotgun gunfire | awaiting file |
| 29 | `weapon_reload_01.wav` | `Part_4.zip` | `public/audio/combat/weapon_reload_01.wav` | `combat.reload` | **No** | Weapon reload | awaiting file |
| 30 | `weapon_empty_click_01.wav` | `Part_3.zip` | `public/audio/combat/weapon_empty_click_01.wav` | `combat.emptyClick` | **No** | Weapon empty click (no ammo) | awaiting file |
| 31 | `knife_swing_01.wav` | `Part_2.zip` | `public/audio/combat/knife_swing_01.wav` | `combat.knifeSwing` | **No** | Knife swing through air (no hit) | awaiting file |

### Explosions (1 file)
| # | File | Archive | Target Path | Registry Event | Loop | Exact Action | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 32 | `outdoor_explosion_01.wav` | `Part_2.zip` | `public/audio/explosions/outdoor_explosion_01.wav` | `explosion.default` | **No** | Outdoor explosion | awaiting file |

### Vehicles (5 files)
| # | File | Archive | Target Path | Registry Event | Loop | Exact Action | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 33 | `jeep_engine_01.wav` | `Part_1.zip` | `public/audio/vehicles/jeep_engine_01.wav` | `vehicle.jeep` | **Yes** | Jeep engine | awaiting file |
| 34 | `private_car_engine_01.wav` | `Part_2.zip` | `public/audio/vehicles/private_car_engine_01.wav` | `vehicle.car` | **Yes** | Private car engine | awaiting file |
| 35 | `heavy_truck_engine_01.wav` | `Part_2.zip` | `public/audio/vehicles/heavy_truck_engine_01.wav` | `vehicle.truck` | **Yes** | Heavy truck engine | awaiting file |
| 36 | `motorcycle_engine_01.wav` | `Part_3.zip` | `public/audio/vehicles/motorcycle_engine_01.wav` | `vehicle.motorcycle` | **Yes** | Motorcycle engine | awaiting file |
| 37 | `bicycle_movement_01.wav` | `Part_1.zip` | `public/audio/vehicles/bicycle_movement_01.wav` | `vehicle.bicycle` | **Yes** | Bicycle movement on dirt path | awaiting file |

---

## Missing Sounds (9 files — DO NOT substitute with another sound)
- `Water/ocean_waves_01.wav` (`water.oceanWaves`)
- `Water/beach_waves_small_01.wav` (`water.beachWaves`)
- `Water/swimming_slow_01.wav` (`water.swim` — slow)
- `Water/swimming_fast_01.wav` (`water.swim` — fast)
- `Water/swimming_underwater_01.wav` (`water.underwater`)
- `Water/entering_water_01.wav` (`water.enter`)
- `Water/exiting_water_01.wav` (`water.exit`)
- `Combat/punch_impact_01.wav` (`combat.punch`)
- `Explosions/grenade_throw_01.wav` (`combat.grenadeThrow`)

## Other Registry Events Without Listed Files (13 events)
- **Footsteps**: `footstep.road`, `footstep.rock`, `footstep.water`
- **Environment**: `env.jungleAmbience`, `env.birdsInsects`, `env.dayNight`, `env.rainStorm`, `env.campfire`
- **Music & UI**: `music.menu`, `music.match`, `music.victory`, `music.defeat`, `interact.loot`



## Additional Combat & Medical Audio Pack — 35 Generated WAVs

All files below are newly specified for COX'S LAND. Their manifest status is **awaiting generation / awaiting file** until actual WAV bytes are delivered, checked and placed in the exact path. Do not mark them present from a prompt or a code registry entry alone.

| # | Target path | Event key | Exact sound |
|---|---|---|---|
| 38 | `public/audio/combat/smg_fire_family_01.wav` | `combat.smgFire` | SMG / automatic pistol firing |
| 39 | `public/audio/combat/dmr_fire_family_01.wav` | `combat.dmrFire` | DMR semi-auto shot |
| 40 | `public/audio/combat/sniper_fire_family_01.wav` | `combat.sniperFire` | Bolt-action sniper shot |
| 41 | `public/audio/combat/lmg_fire_family_01.wav` | `combat.lmgFire` | LMG burst |
| 42 | `public/audio/combat/crossbow_release_01.wav` | `combat.crossbowRelease` | Crossbow string release |
| 43 | `public/audio/combat/reload_magazine_out_01.wav` | `combat.reloadMagazineOut` | Magazine removal |
| 44 | `public/audio/combat/reload_magazine_in_01.wav` | `combat.reloadMagazineIn` | Magazine insertion |
| 45 | `public/audio/combat/reload_chamber_01.wav` | `combat.reloadChamber` | Chamber / action ready click |
| 46 | `public/audio/combat/reload_action_open_01.wav` | `combat.reloadActionOpen` | Double-barrel opening |
| 47 | `public/audio/combat/reload_action_close_01.wav` | `combat.reloadActionClose` | Double-barrel closing |
| 48 | `public/audio/combat/reload_shell_insert_01.wav` | `combat.reloadShellInsert` | Shotgun shell insertion |
| 49 | `public/audio/combat/shell_eject_01.wav` | `combat.shellEject` | Spent casing ejection |
| 50 | `public/audio/combat/shell_impact_01.wav` | `combat.shellImpact` | Spent casing landing |
| 51 | `public/audio/combat/hit_flesh_soft_01.wav` | `combat.hitFlesh` | Non-graphic character hit |
| 52 | `public/audio/combat/hit_armor_plate_01.wav` | `combat.hitArmor` | Armor impact |
| 53 | `public/audio/combat/hit_helmet_metal_01.wav` | `combat.hitHelmet` | Helmet impact |
| 54 | `public/audio/combat/hit_wood_01.wav` | `combat.hitWood` | Wood impact |
| 55 | `public/audio/combat/hit_metal_01.wav` | `combat.hitMetal` | Metal impact |
| 56 | `public/audio/combat/hit_concrete_01.wav` | `combat.hitConcrete` | Concrete impact |
| 57 | `public/audio/combat/hit_glass_01.wav` | `combat.hitGlass` | Glass impact |
| 58 | `public/audio/combat/hit_deployable_shield_01.wav` | `combat.hitShield` | Deployable shield impact |
| 59 | `public/audio/combat/deployable_shield_land_lock_01.wav` | `combat.shieldDeploy` | Shield landing and locking |
| 60 | `public/audio/combat/deployable_shield_break_01.wav` | `combat.shieldBreak` | Shield break |
| 61 | `public/audio/explosions/bomb_throw_land_01.wav` | `combat.bombThrow` | Fictional bomb throw and landing |
| 62 | `public/audio/explosions/bomb_explosion_outdoor_01.wav` | `explosion.bomb` | Fictional outdoor explosion |
| 63 | `public/audio/explosions/bomb_fuse_warning_01.wav` | `explosion.bombFuse` | Fictional fuse warning |
| 64 | `public/audio/medical/medical_glass_bottle_handle_01.wav` | `medical.bottleHandle` | Intact glass vial handling |
| 65 | `public/audio/medical/medical_syringe_uncap_01.wav` | `medical.syringeUncap` | Prefilled syringe cap removal |
| 66 | `public/audio/medical/medical_syringe_withdraw_01.wav` | `medical.syringeWithdraw` | Syringe withdrawal from stopper |
| 67 | `public/audio/medical/medical_rubber_stopper_open_01.wav` | `medical.stopperOpen` | Rubber stopper opening |
| 68 | `public/audio/medical/medical_syringe_pierce_stopper_01.wav` | `medical.syringePierceStopper` | Needle hub enters rubber stopper |
| 69 | `public/audio/medical/medical_draw_medicine_01.wav` | `medical.drawMedicine` | Medicine drawn into syringe |
| 70 | `public/audio/medical/medical_injection_01.wav` | `medical.injection` | Non-graphic injection |
| 71 | `public/audio/medical/medical_normal_use_complete_01.wav` | `medical.normalUse` | Normal Medi completion |
| 72 | `public/audio/medical/medical_super_medi_complete_01.wav` | `medical.superMediUse` | Super Medi completion |

- Combat and explosion clips are positional one-shots; medical Foley is close, non-positional one-shot.
- Normal Syringe sequence is 2.0 seconds and uses a prefilled syringe cap + injection + completion cue.
- Super Medi sequence is 3.0 seconds and uses intact glass vial handling, rubber stopper opening, syringe pierce/draw/withdraw, injection and completion. **No glass bottle shattering.**
- The approved Deployable Shield has its own sound family; do not add Gloo Wall audio.
