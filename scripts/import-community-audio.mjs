#!/usr/bin/env node
/**
 * Import the small, game-ready CC0 OGG pack into public/audio/community.
 * Run: npm run audio:import
 *
 * The source archive is downloaded only when this command is explicitly run.
 * No third-party audio is fetched at app runtime.
 */
import { mkdtemp, mkdir, readFile, readdir, copyFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = 'https://spritepilot.com/free-assets/sound-effects/spritepilot-sound-effects-ogg.zip';
const DEST = path.join(ROOT, 'public', 'audio', 'community');

async function walk(dir) {
  const out = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) out.push(...await walk(full));
    else out.push(full);
  }
  return out;
}

const temp = await mkdtemp(path.join(tmpdir(), 'coxs-land-audio-'));
try {
  const archive = path.join(temp, 'spritepilot-sfx-ogg.zip');
  console.log('Downloading SpritePilot CC0 OGG pack...');
  const response = await fetch(URL, { redirect: 'follow' });
  if (!response.ok) throw new Error(`Audio pack download failed: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new Error('Downloaded file is not a valid ZIP archive.');
  }
  await writeFile(archive, bytes);
  const extracted = path.join(temp, 'extracted');
  await mkdir(extracted, { recursive: true });
  await execFileAsync('unzip', ['-q', archive, '-d', extracted]);

  const files = await walk(extracted);
  const oggs = files.filter((f) => f.toLowerCase().endsWith('.ogg'));
  if (oggs.length === 0) throw new Error('Archive contained no OGG files; nothing was installed.');

  await mkdir(DEST, { recursive: true });
  for (const file of oggs) {
    const name = path.basename(file).replace(/[^a-zA-Z0-9._-]/g, '_');
    const target = path.join(DEST, name);
    await copyFile(file, target);
  }

  const metadata = files.find((f) => path.basename(f).toLowerCase() === 'sounds.json');
  if (metadata) await copyFile(metadata, path.join(DEST, 'sounds.json'));
  const readme = files.find((f) => ['readme.txt', 'readme.md'].includes(path.basename(f).toLowerCase()));
  if (readme) await copyFile(readme, path.join(DEST, path.basename(readme)));

  await writeFile(path.join(DEST, 'SOURCE_LICENSE.txt'),
    'Source: SpritePilot — Free Sound Effects for Games\n' +
    'URL: https://spritepilot.com/free-game-assets/sound-effects\n' +
    'License stated by source: CC0 1.0 Universal\n' +
    'Pack format imported: OGG only\n' +
    'These files are collected assets, not yet automatically mapped to gameplay events.\n');
  console.log(`Imported ${oggs.length} OGG files into public/audio/community.`);
  console.log('Next: review sounds.json, map only suitable clips to gameplay events, then run tests/build.');
} finally {
  await rm(temp, { recursive: true, force: true });
}
