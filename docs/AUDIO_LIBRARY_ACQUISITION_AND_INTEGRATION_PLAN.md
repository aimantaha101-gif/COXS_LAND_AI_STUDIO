# COX'S LAND — Professional Audio Library Acquisition & Integration Plan

**Status:** Source research completed; actual source WAV assets have NOT yet been downloaded, auditioned, license-checked individually, or integrated. Do not mark any manifest entry as present until the actual file is in the repository and passes technical validation.

## 1. Primary acquisition sources

### A. Sonniss GDC Game Audio Bundle 2026 — first-choice free source
- Official download page: https://gdc.sonniss.com/
- Official license: https://sonniss.com/gdc-bundle-license/
- The official page advertises 7.47GB+, 347+ files, royalty-free commercial use, no attribution requirement, and use in games / interactive projects.
- The license permits modification and synchronization in commercial games, but prohibits redistributing the sound files as a standalone sound pack, asset library, SDK, or similar. Keep the license PDF and original source metadata with the project records.
- The bundle is very large. Do NOT place the entire archive in the game repository. Download/extract it outside the repo, inspect its official track list, audition candidates, and import only the chosen and technically validated files.
- Do not assume that every required action (especially weapon-specific reloads, casing material impacts, shield deployment, syringe/vial Foley) exists in the free bundle. Record missing categories and source them separately.

### B. Sonniss GameAudioGDC archive (2015–2024)
- Official archive: https://sonniss.com/gameaudiogdc/
- Review each year's own license and source track list. Do not assume every historic bundle has identical terms or content to the 2026 agreement.

### C. Pixabay sound effects
- Official FAQ/license information: https://pixabay.com/service/faq/
- Commercial use is generally allowed under the Pixabay License without mandatory attribution, subject to the license restrictions.
- Verify the individual asset page, contributor, download source, and current license before import. Do not redistribute raw files as a standalone collection.

### D. Freesound
- Official licensing FAQ: https://freesound.org/help/faq/
- Prefer CC0 for simplest reuse. CC-BY may be used only when the exact attribution can be recorded and included in project credits.
- Reject CC-BY-NC, non-commercial, unclear, or incompatible licenses for a commercial/monetized game unless explicit written permission is obtained.
- Verify each individual sound page; platform membership does not mean every upload is safe or correctly licensed.

### E. Optional paid source
- Sonniss vendor/category collection: https://sonniss.com/sound-effects/pro-sound-collection/
- Its listed categories include gun, bullet impact, explosion, footsteps/Foley, human vocalizations, and combat. Purchase only after checking the current price, exact included track list, sample rate/bit depth, and license. No purchase is authorized by this plan.

## 2. Production scope — use the existing 72-asset manifest

Keep the existing event keys and weapon-profile routing in:
- `src/data/audioAssetMap.ts`
- `src/data/audioRegistry.ts`
- `src/data/combatAudioProfiles.ts`
- `docs/AUDIO_ASSET_MANIFEST.md`
- `docs/COMBAT_AUDIO_PRODUCTION_SPEC.md`

Do not invent asset paths or change an event from `missing` to `ready` just because a candidate has been found online.

### Required sound families
1. **Weapon fire:** pistol, heavy pistol, SMG, assault rifle, DMR, bolt-action sniper, shotgun, LMG, crossbow. Preserve each weapon class identity; select multiple clean variations where available.
2. **Reload/handling:** magazine release/out, magazine insertion, bolt/charging handle/chamber, shell-by-shell insertion, break-action open/close, belt/box/pan handling, crossbow cocking, empty click.
3. **Casing:** ejection and separate landing/bounce variations for sand, grass, gravel, rock, concrete/road, and metal.
4. **Impacts:** flesh/clothing (restrained, non-graphic), vest/armor plate, helmet, wood, metal, concrete, glass, and the approved round Deployable Shield.
5. **Throwable/bomb:** fictional game throw/release, landing/bounce, fuse warning, explosion, debris tail. Keep this fictional and game-only.
6. **Deployable Shield:** deployment/anchor lock, bullet impact, break/collapse. This project uses a round Deployable Shield, NOT a Gloo Wall.
7. **Medical:** normal prefilled syringe (2-second action) and Super Medi (3-second action using intact glass vial, stopper, syringe draw and injection). Do not add glass shattering; do not add vial drawing to the normal prefilled syringe.

## 3. Candidate selection and quality gate

For every candidate:
- Listen to the complete source file and inspect its waveform; do not select by filename alone.
- Confirm it is the correct action, perspective, material, and distance. Never substitute a different action just to fill a manifest slot.
- Reject noisy, clipped, distorted, low-resolution, heavily compressed, watermarked, or badly edited candidates.
- Prefer original source WAV at 48 kHz / 24-bit PCM or better. Preserve source master; create optimized game copies separately.
- For positional one-shots, prepare mono assets where appropriate; retain stereo for designed tails / non-positional Foley when it improves the result.
- Remove leading silence carefully, preserve the transient and natural tail, avoid clipping, and loudness-match related families without flattening their dynamics.
- Create 2–4 variations for frequently repeated shots/impacts where suitable source material exists.
- Never copy identifiable PUBG, Free Fire, Call of Duty, Battlefield, or other game's proprietary audio. Create an original COX'S LAND mix from properly licensed source recordings and original processing.

## 4. Asset provenance ledger — mandatory

For each imported file, record:
- Exact original filename and internal source path.
- Source library, source URL, creator/vendor, download date.
- License name/version and a saved copy or URL of the license.
- Attribution text, if required.
- Original sample rate, bit depth, channels, duration, and file size.
- Chosen in-game target path and event key.
- Any edits/processing performed.
- SHA-256 checksum of the original and final game-ready file.
- Status: candidate / auditioned / license-verified / processed / integrated / runtime-tested.

Do not import assets with missing provenance or unclear rights.

## 5. Repository and mobile performance rules

- Keep only curated, game-ready files under `public/audio/`; do not commit the 7.47GB archive or unrelated source samples.
- Check repository size and hosting limits before importing. If the curated library becomes large, evaluate Git LFS or a suitable asset/CDN delivery strategy before committing.
- Use descriptive, stable filenames matching the current manifest. Never rename a file without updating its asset map and registry references.
- Preserve the existing audio event registry, class routing, scheduled medical sequences, and gameplay event semantics.
- Preload only essential short clips; decode/cache buffers; cap simultaneous voices; distance-cull; use occlusion/filtering for distant shots; avoid repeated allocations.
- Keep original source masters outside the public game asset directory and do not redistribute raw source packs.

## 6. Integration and verification checklist

For each sound family:
1. Add the verified WAV to its exact manifest target path.
2. Update the manifest with source/provenance and measured technical metadata.
3. Update the asset map and registry only after the file exists and is validated.
4. Confirm the event is called by the correct gameplay action and only after the action succeeds.
5. Check no wrong sound is used as a fallback for a missing action.
6. Run audio manifest verification, typecheck, unit tests, and production build.
7. Audition in Preview with headphones and phone speaker; test near/far distance, indoor/outdoor obstruction, repeated playback, concurrent sounds, and volume balance.
8. Test on a real Android device and measure memory/CPU impact before calling the audio production-ready.

## 7. Current honest state

- Existing audio code, routing profiles, event keys, and production specifications are prepared on the combat integration branch.
- The planned 72 sound files are not yet confirmed present. Existing registry entries must remain missing until real files are delivered and validated.
- Previous Fal generation attempts were rejected because the connected account had insufficient balance. Do not retry or purchase credits automatically.
- No online library has yet been downloaded into this repository by this plan.
- Do not claim the sound collection is complete, integrated, or device-tested until the checklist above is evidenced.

## 8. Persistent project standard

Read and preserve `AGENTS.md` before every future task. Maintain the GLOBAL ULTRA-DETAIL STANDARD across the entire COX'S LAND game, including audio, and keep all production-quality requirements compatible with low-memory Android devices (3–5 GB RAM).
