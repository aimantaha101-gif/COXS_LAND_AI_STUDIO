# COX'S LAND — Audio Customization & Mastering Workflow

## Purpose
This is a controlled, repeatable mastering pipeline for properly licensed source recordings. It does not synthesize gunshots, automatically scrape websites, or decide whether a sound is legally usable. Source selection and human audition remain mandatory.

## Tools
- Node.js (already used by this project).
- FFmpeg and FFprobe installed locally and available on PATH.
- Good headphones for critical audition; also check a normal phone speaker.
- Source archives must remain outside the repository until individual clips are selected.

## Workflow
1. Download a source only from its official page and read the exact current license.
2. Keep the original untouched in a private staging folder outside the repo.
3. Create a private JSON manifest based on `docs/audio-import-manifest.example.json`. Replace every placeholder with the real local source path and exact asset URL/license/creator. Never use the example URL/license as real provenance.
4. Run a dry-run first:
   `node scripts/master-audio-assets.mjs --manifest /absolute/path/audio-import-manifest.json --dry-run`
5. If every source, target and license entry is correct, run without `--dry-run`.
6. The script applies a conservative action-specific EQ/dynamics preset, converts to 48 kHz / 24-bit PCM WAV, and creates a provenance report. Positional one-shots default to mono; medical Foley and designed ambience may use stereo where appropriate.
7. Listen to every mastered result. Compare with the untouched source. Reject any processing that removes the transient, exaggerates bass/treble, pumps, clips, or changes the action's identity. The presets are starting points, not magic quality enhancers.
8. Only after listening, update the exact event/asset mapping and mark the file present. Run typecheck, unit tests, build, manifest verification, then in-game Preview and Android speaker/headphone tests.

## Preset intent
- `gunfire`: restrained low-end body and upper-mid transient presence; mild compression and peak safety. Do not make every weapon sound identical.
- `mechanical`: clearer small mechanism clicks without harsh high-frequency spikes.
- `casing`: preserve metallic transients and short ringing tails.
- `impact`: retain impact body and surface character without over-compression.
- `explosion`: preserve dynamic range and low-frequency body while preventing peaks.
- `medical`: close, clean Foley with gentle presence and controlled peaks.
- `footsteps`: readable body and transient while preserving surface-specific texture.
- `ambience`: conservative bandwidth shaping and peak safety for loops.
- `neutral`: minimal cleanup only.

## Important quality rules
- Do not pitch-shift a gunshot to fake a different weapon class unless a sound designer auditions and approves it; pitch-shifting alone is not a distinct weapon identity.
- Avoid heavy compression, aggressive loudness normalization, artificial bass boost, stereo widening on positional one-shots, and noise reduction that damages transients.
- Keep gunfire's dry report separate from environmental reverb/echo. Let runtime world acoustics add distance, obstruction and space where supported.
- Keep reload actions as separate Foley files so animation timing can control each cue. Never bake a whole reload sequence into one clip if it needs interruption/cancellation.
- Use multiple genuine variations for frequent events to reduce repetition, but do not randomly swap weapon classes.
- Preserve originals and record exact source/license/creator, download date, source format, target path and processing preset.
- Do not import any non-commercial, unclear, or incompatible license into a monetized game.
- Do not redistribute source libraries or the curated raw files as a standalone pack.

## Current limitation
No source files are included by this workflow. A successful dry-run proves only that the manifest and local tools can see candidate files; it does not prove the sound is good, licensed, integrated, or tested in-game.
