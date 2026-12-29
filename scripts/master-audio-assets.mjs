#!/usr/bin/env node
/**
 * Curate and master licensed source recordings for COX'S LAND.
 *
 * Usage:
 *   node scripts/master-audio-assets.mjs --manifest docs/audio-import-manifest.example.json --dry-run
 *   node scripts/master-audio-assets.mjs --manifest /path/to/private-audio-manifest.json
 *
 * Requires ffmpeg + ffprobe on PATH. Source recordings stay outside public/audio.
 * This script does NOT download assets or infer/approve licenses.
 */
import { readFile, mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const valueAfter = (flag) => {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
};
const manifestArg = valueAfter('--manifest');
const dryRun = args.includes('--dry-run');
if (!manifestArg) {
  console.error('Usage: node scripts/master-audio-assets.mjs --manifest <json-file> [--dry-run]');
  process.exit(2);
}
const manifestPath = path.resolve(manifestArg);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
if (!Array.isArray(manifest.assets) || manifest.assets.length === 0) {
  throw new Error('Manifest must contain a non-empty assets array.');
}

const PRESETS = {
  gunfire: ['highpass=f=38', 'equalizer=f=115:t=q:w=0.8:g=1.2', 'equalizer=f=2800:t=q:w=1.1:g=1.0', 'acompressor=threshold=0.16:ratio=1.7:attack=7:release=110:makeup=1', 'alimiter=limit=0.94:attack=5:release=70'],
  mechanical: ['highpass=f=75', 'equalizer=f=900:t=q:w=1:g=0.8', 'equalizer=f=4200:t=q:w=1.2:g=1.1', 'alimiter=limit=0.92:attack=3:release=55'],
  casing: ['highpass=f=160', 'equalizer=f=2200:t=q:w=1.1:g=1.4', 'equalizer=f=6500:t=q:w=1.3:g=0.8', 'alimiter=limit=0.9:attack=2:release=45'],
  impact: ['highpass=f=45', 'equalizer=f=180:t=q:w=0.9:g=1.0', 'acompressor=threshold=0.2:ratio=1.5:attack=4:release=90:makeup=1', 'alimiter=limit=0.93:attack=3:release=60'],
  explosion: ['highpass=f=28', 'lowpass=f=14500', 'acompressor=threshold=0.22:ratio=1.35:attack=12:release=220:makeup=1', 'alimiter=limit=0.92:attack=8:release=140'],
  medical: ['highpass=f=90', 'equalizer=f=1800:t=q:w=0.9:g=0.7', 'equalizer=f=5200:t=q:w=1.2:g=0.5', 'alimiter=limit=0.88:attack=2:release=60'],
  footsteps: ['highpass=f=42', 'equalizer=f=150:t=q:w=0.9:g=0.8', 'acompressor=threshold=0.22:ratio=1.35:attack=8:release=120:makeup=1', 'alimiter=limit=0.9:attack=5:release=80'],
  ambience: ['highpass=f=30', 'lowpass=f=16000', 'alimiter=limit=0.88:attack=10:release=180'],
  neutral: ['highpass=f=25', 'alimiter=limit=0.92:attack=5:release=90'],
};

function isInside(parent, child) {
  const relative = path.relative(parent, child);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}
function requiredString(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing ${label}`);
  return value.trim();
}
const outputs = [];
for (const [index, item] of manifest.assets.entries()) {
  const source = path.resolve(requiredString(item.source, `assets[${index}].source`));
  const target = path.resolve(ROOT, requiredString(item.target, `assets[${index}].target`));
  const preset = requiredString(item.preset ?? 'neutral', `assets[${index}].preset`);
  const channels = item.channels ?? 1;
  const provenance = item.provenance ?? {};
  requiredString(provenance.sourceUrl, `assets[${index}].provenance.sourceUrl`);
  requiredString(provenance.license, `assets[${index}].provenance.license`);
  requiredString(provenance.creator ?? 'Unknown - verify before import', `assets[${index}].provenance.creator`);
  if (!PRESETS[preset]) throw new Error(`Unknown preset "${preset}" for ${source}`);
  if (![1, 2].includes(channels)) throw new Error(`channels must be 1 or 2: ${source}`);
  if (!isInside(path.join(ROOT, 'public', 'audio'), target)) {
    throw new Error(`Output must remain inside public/audio/: ${target}`);
  }
  if (!/\.(wav|wave|ogg|mp3|flac|aiff?)$/i.test(source)) {
    throw new Error(`Unsupported source audio extension: ${source}`);
  }
  const sourceInfo = await stat(source).catch(() => null);
  if (!sourceInfo?.isFile() || sourceInfo.size < 1024) {
    throw new Error(`Source file is missing or suspiciously small: ${source}`);
  }
  const targetInfo = await stat(target).catch(() => null);
  if (targetInfo && !item.overwrite) throw new Error(`Refusing to overwrite existing output without overwrite:true: ${target}`);

  const probe = await execFileAsync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,sample_rate,channels,bits_per_sample',
    '-of', 'json', source,
  ]);
  const probeJson = JSON.parse(probe.stdout);
  const durationSec = Number(probeJson.format?.duration ?? 0);
  if (!Number.isFinite(durationSec) || durationSec <= 0 || durationSec > (item.maxDurationSec ?? 30)) {
    throw new Error(`Duration outside approved range for ${source}: ${durationSec}s`);
  }

  const filter = PRESETS[preset].join(',');
  const ffmpegArgs = [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-i', source, '-map_metadata', '-1', '-vn',
    '-af', filter, '-ar', '48000', '-ac', String(channels),
    '-c:a', 'pcm_s24le', '-sample_fmt', 's32',
    '-rf64', 'auto', target,
  ];
  if (!dryRun) {
    await mkdir(path.dirname(target), { recursive: true });
    await execFileAsync('ffmpeg', ffmpegArgs);
    const finalProbe = await execFileAsync('ffprobe', [
      '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,sample_rate,channels,bits_per_sample',
      '-of', 'json', target,
    ]);
    const finalJson = JSON.parse(finalProbe.stdout);
    const stream = finalJson.streams?.[0];
    if (stream?.sample_rate !== '48000' || stream?.codec_name !== 'pcm_s24le' || Number(stream?.channels) !== channels) {
      throw new Error(`Output validation failed: ${target}`);
    }
  }
  outputs.push({
    target: path.relative(ROOT, target).replaceAll(path.sep, '/'),
    sourceName: path.basename(source),
    preset,
    durationSec,
    channels,
    sampleRate: 48000,
    format: 'WAV PCM 24-bit',
    provenance: {
      sourceUrl: provenance.sourceUrl,
      license: provenance.license,
      creator: provenance.creator,
      downloadedAt: provenance.downloadedAt ?? new Date().toISOString().slice(0, 10),
      attribution: provenance.attribution ?? '',
    },
    status: dryRun ? 'dry-run-only' : 'mastered-awaiting-audition-and-registry-integration',
  });
  console.log(`${dryRun ? '[DRY RUN]' : '[MASTERED]'} ${outputs.at(-1).target}`);
}
if (!dryRun) {
  const reportPath = path.join(ROOT, 'public', 'audio', 'audio-provenance-report.json');
  await writeFile(reportPath, JSON.stringify({ generatedAt: new Date().toISOString(), assets: outputs }, null, 2) + '\n');
  console.log(`Wrote provenance report: ${path.relative(ROOT, reportPath)}`);
}
console.log(`Processed ${outputs.length} candidate(s). Mastering is not approval: audition each result before registry activation.`);
