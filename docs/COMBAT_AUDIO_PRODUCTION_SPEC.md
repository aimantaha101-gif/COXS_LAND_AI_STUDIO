# COX'S LAND — Combat & Medical Audio Production Specification

**Status:** Audio event design and routing profiles prepared. Final WAV generation is blocked until the connected fal account has credits; no generated audio is being falsely marked as delivered. This specification is the single source of truth for the combat/medical audio pack.

## 1. Global quality rules

- Create original COX'S LAND sound design. Do not copy PUBG, Free Fire, COD, Battlefield, or identifiable real-world firearm recordings.
- Use clean, high-quality WAV, 48 kHz preferred, 24-bit PCM where the generator/export path supports it. Mono is preferred for positional one-shots; stereo is acceptable for non-positional medical Foley and designed tails.
- Keep each action as its own file/event. Do not put a whole sequence into one long file if timing should be driven by gameplay.
- No music, voice, narration, UI beeps, or unrelated ambience inside combat one-shots.
- No harsh clipping, loudness spikes, artificial clipping distortion, or long silence at file start/end. Keep transient headroom; normalize consistently during mastering.
- Every one-shot needs a clean start, controlled tail, no loop. Only continuous ambience/vehicle loops may loop.
- Use 2–4 variations for frequently repeated weapon fire, casing and impact sounds where possible. Randomize without changing the weapon's recognizable identity.
- Use positional audio for gunfire, casing, bullet impacts, shield and bomb events. Use non-positional close Foley for the player's own medical actions.
- Mobile target: preload only essential short clips, cache decoded buffers, cap concurrent voices, distance-cull far events, avoid per-shot allocation where possible, and do not let SFX starve UI or accessibility audio.

## 2. Weapon identity and firing sound

Every one of the 35 firearms must route to a weapon-class sound family. Individual models may share a class recording family, but receive carefully controlled model-specific variation in pitch, body, transient and firing cadence. Never use the same generic synthetic crack for every gun.

| Weapon class / names | Fire identity | Event |
|---|---|---|
| Heavy pistol: Desert Eagle | heavier low-mid punch, crisp mechanical snap, slower single report | `combat.pistolFire` |
| Service pistols: Glock 17, P1911, P92, R1895 | compact dry crack; revolver-like R1895 gets a sharper mechanical tail | `combat.pistolFire` |
| Fast automatic pistol: P18C | tight rapid automatic cadence, slightly lighter than SMG | `combat.smgFire` |
| Assault rifles: M416, AKM, SCAR-L, AUG, G36C, QBZ-95, M16A4, Groza, ACE32 | layered punchy report; AKM/Groza deeper, M416/AUG tighter, M16A4 has clear spaced/burst articulation | `combat.rifleFire` / `combat.rifleBurst` |
| SMGs: UMP45, Vector, MP5, P90, PP-19 Bizon, MP7 | close, fast, compact, less bass-heavy than rifle; Vector/MP7 cadence feels faster | `combat.smgFire` |
| DMRs: Mini-14, SLR, SKS | precise semi-auto crack, less bass than bolt sniper, short clean tail | `combat.dmrFire` |
| Bolt-action snipers: Kar98k, AWM, M24 | strong isolated report with long open-air tail; distinct bolt action belongs to reload/bolt event, not repeated inside shot | `combat.sniperFire` |
| Shotguns: S1897, S12K, DBS, M1014, S686 | broad close-range blast with dense low-mid thump and brief mechanical rattle; each has its own cadence | `combat.shotgunFire` |
| LMGs: DP-28, M249, MG3 | weighty repeated reports, cyclic mechanical layer; no overlong bass wash | `combat.lmgFire` |
| Scout Crossbow (utility) | taut string release, limb/string snap and light projectile whoosh; no gunshot | `combat.crossbowRelease` |

### Fire playback rules
- Play one fire one-shot per actual successful shot event, not per touch-frame.
- Automatic weapons need cadence-accurate shot events or a carefully authored short burst asset; do not replay one burst clip on every bullet.
- Do not play a shot if ammo is zero, cooldown blocks it, or the server rejects the shot.
- Local player's weapon should be clear but not painfully loud. Nearby enemy gunfire must be spatially positioned and slightly less prominent than the local weapon.
- Distant gunfire should be attenuated and filtered by distance/occlusion. Do not make a far-away rifle sound as loud and bright as a nearby one.
- Preserve separate dry weapon transient and environmental tail so indoor/outdoor/forest/coastal spaces can add their own reflections later.

## 3. Reload and weapon handling Foley

Use separated cues so animation and sound stay synchronized:
1. `combat.reloadMagazineOut`: release catch and remove empty magazine (short polymer/metal click and hand movement).
2. `combat.reloadMagazineIn`: fresh magazine insertion and firm seated clack.
3. `combat.reloadChamber`: bolt/charging handle or chambering action with a distinct final mechanical click.
4. `combat.reloadShellInsert`: individual shell insertion; repeat once per shell actually loaded.
5. `combat.emptyClick`: dry trigger/mechanism click when attempting to fire with no ammo.
6. `combat.shellEject`: casing leaving the ejection port; short metallic flick/spin.
7. `combat.shellImpact`: casing bouncing/settling on the surface. Use material variants for sand, grass, gravel, rock, road/concrete and metal; never play this as a bullet hit.

Reload style by family:
- Pistols, assault rifles, SMGs, detachable-mag DMRs: magazine out → magazine in → chamber/ready click.
- Bolt-action Kar98k/M24/AWM: bolt/round handling with a distinct final bolt close; if the magazine is detachable, use the magazine sequence only when the actual reload animation does that.
- S1897/M1014 tube shotguns: shell insertion repeats for each round; final action/ready click only when the animation completes.
- S12K/DBS: use detachable magazine handling if the model animation is a magazine swap.
- S686: break-open action, two shell insertions, close/lock action.
- DP-28/M249/MG3: box/pan/belt handling, seating and chamber/cover close; tailor the Foley to the visual mechanism.
- Crossbow: string/cocking and bolt placement, never a gun magazine sound.
- Reload sound must not finish before the corresponding hand animation. If reload is interrupted, stop future scheduled cues and do not play a fake completion click.

## 4. Bullet impact / hit material library

Use the resolved hit surface/material from gameplay, not a random hit sound:
- `combat.hitFlesh`: restrained soft punch + clothing snap, non-graphic.
- `combat.hitArmor`: hard plate thud + short metallic resonance.
- `combat.hitHelmet`: sharper, higher metallic ping with a compact ring; distinct from vest.
- `combat.hitWood`: dry crack/splinter tick.
- `combat.hitMetal`: bright metal ping/clank with a short resonant tail.
- `combat.hitConcrete`: hard gritty chip/crack and small debris ticks.
- `combat.hitGlass`: sharp glass impact/crack and tiny falling fragments; use only when a glass world prop is actually struck.
- `combat.hitShield`: unique low steel-panel thump + bright impact ring + brief vibration. Damage marks/VFX must align with the same impact.
- Do not play a flesh impact for armor, helmet, shield, walls or props. No gore sounds.

## 5. COX'S LAND Deployable Shield (not a Gloo Wall)

The approved equipment is the round deployable shield; do not add a Gloo Wall system unless the owner changes that decision.
- `combat.shieldDeploy`: throw whoosh → weighted ground thump → mechanical anchor/lock clacks → brief panel resonance.
- `combat.hitShield`: bullet impact on steel panel, localized and positional.
- `combat.shieldBreak`: stressed metal resonance, fast structural collapse and a few controlled pieces settling. Avoid cartoon glass shatter.
- Shield sound must reflect 50 durability and stop playing impact responses once broken/removed.

## 6. Throwable bomb audio

- `combat.bombThrow`: hand release, short air whoosh and weighted landing/bounce.
- `explosion.bombFuse`: restrained, clearly audible game warning/ticking texture only during the actual fuse window; do not imply a real-world construction mechanism.
- `explosion.bomb`: original fictional game blast with sharp transient, low boom, pressure-like whoosh and debris tail. Keep headroom and avoid clipping.
- Add obstruction and distance-aware mixing; walls/terrain should soften the blast. The blast should not be heard at full volume across the entire map.
- Keep the bomb audio fictional and purely game-oriented.

## 7. Medical Foley — two different use durations

### Normal Medi / standalone prefilled Syringe — 2.0 seconds
The standalone syringe is already filled. Do not add a glass vial opening or rubber-stopper puncture to this action.
- 0.00s: `medical.bottleHandle` is NOT used; start with a soft hand/syringe pickup Foley only if separately authored.
- 0.12s: `medical.syringeUncap` — small protective cap removal.
- 1.24s: `medical.injection` — gentle clothing/skin contact and plunger push; non-graphic.
- 1.86s: `medical.normalUse` — subtle completion cue.
- Animation duration: exactly 2.0 seconds. Cancel if player is interrupted; do not apply healing if the authoritative use action is cancelled.

### Super Medi — 3.0 seconds
Super Medi combines the Syringe with the separate glass Antidote Bottle. The glass bottle stays intact; the sound is a cap/stopper opening, NOT the bottle breaking.
- 0.00s: `medical.bottleHandle` — delicate glass handling, no glass clink overload.
- 0.24s: `medical.stopperOpen` — rubber stopper/cap opening with a neat soft pop.
- 0.62s: `medical.syringePierceStopper` — needle hub entering the rubber seal, subtle friction.
- 0.96s: `medical.drawMedicine` — liquid draw / plunger glide, clean and quiet.
- 1.42s: `medical.syringeWithdraw` — withdraw needle from stopper, faint rubber release.
- 2.05s: `medical.injection` — safe injection Foley, non-graphic.
- 2.82s: `medical.superMediUse` — quiet premium completion cue.
- Animation duration: exactly 3.0 seconds. Commit inventory consumption and full HP/EP restoration only when the authoritative use completes. On cancel, stop later cues and consume nothing.

### Medical mix
- The user's own hand-use Foley is close, dry and non-positional; do not broadcast it to all nearby players at full volume.
- Avoid loud glass clanks, bottle shattering, wet/gory sounds, exaggerated needle puncture or medical beeps.
- Keep normal Medi audibly simpler than Super Medi so players can recognize the stronger combined item.

## 8. Event registry and source implementation

- `src/data/audioRegistry.ts` now contains 86 event keys, including weapon classes, reload stages, shell casing, impact materials, shield, bomb and medical Foley. All new entries remain `missing` until a real WAV is physically present and verified.
- `src/data/audioAssetMap.ts` now lists 72 planned WAVs: the original 37 supplied-list entries plus 35 new generated combat/medical entries. All remain `awaiting_file`.
- `src/data/combatAudioProfiles.ts` maps every firearm definition to a sound family and reload style, and provides 2.0s / 3.0s medical cue timelines.
- `tests/audio.test.ts` checks the registry metadata, all 35 firearms' audio profile resolution and medical cue timing.
- Existing `AudioManager` supports positional attenuation, stereo pan, buses, decode caching, local WAV playback and AudioContext-clock cue scheduling. App call sites now route the equipped weapon's fire family, valid reload timelines, shell ejection/landing, local guard flesh hits, obstruction material impacts, normal Syringe cues and Super Medi cues.
- Still pending: integrate shield/bomb sounds when those gameplay systems exist; route real vest/helmet/armor impact material results from the future equipment damage resolver; add cancellation of scheduled Foley when actions are interrupted; and delay medical healing/consumption until the 2s/3s use animation completes. Current gameplay medical methods still apply vitals immediately, so audio timing is not yet synchronized to a real use animation.
- Keep the old generic synthesized gunshot and mechanical reload cues marked as temporary fallback only. They must not be treated as final weapon recordings.

## 9. Asset delivery and verification gate

- Expected directory: `public/audio/combat/`, `public/audio/explosions/`, `public/audio/medical/`.
- Use descriptive filenames that match each event key (for example `rifle_fire_m416_family_01.wav`, `pistol_fire_family_01.wav`, `reload_magazine_insert_01.wav`, `shell_casing_sand_01.wav`, `hit_helmet_01.wav`, `super_medi_use_03s.wav`).
- A file is not `present` merely because a prompt exists or a generation job was requested. Verify actual bytes, format, sample rate, duration, peak level and audible content before updating `audioAssetMap.ts` and `ASSET_MANIFEST`.
- Run typecheck, unit tests, production build and audio manifest verification. Then audition on phone speaker and headphones, test spatial falloff, and verify no overlapping cue clipping on low/mid Android.
- Do not mark the audio system "complete" until actual WAVs are in the project, call sites are integrated and the game has been auditioned.

## 10. Persistent project rule

Preserve and update the GLOBAL ULTRA-DETAIL STANDARD in `AGENTS.md` for every future COX'S LAND development session. It applies to audio as much as to graphics and gameplay.


## Current generation blocker

A 16-clip generation batch was attempted through the connected fal account. Every request was rejected before acceptance with HTTP 403 `balance_exhausted`; no jobs were created and no files were delivered. Do not retry until the account owner resolves the billing block. Keep the prompts and manifest intact.
