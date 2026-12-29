// High-detail procedural CanvasTextures & DataTextures for COX'S LAND:
// - Terrain fine sand/soil/grass grain albedo & bump map
// - Asphalt road texture with lane markings & wear
// - Ringed coconut palm bark & feathered alpha-cutout palm frond leaflets
// - Feathery Jhau (Casuarina) needle canopy texture
// - Soft multi-lobe volumetric cloud puff texture
// - Baked world heightmap DataTexture for GPU ocean waves & synchronized shoreline white foam
// - Flowing river texture, barbed-wire fence, and bilingual Bengali/English signs
// Zero external/unlicensed photos — mobile-friendly and fully offline.
import * as THREE from 'three';

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function createTerrainDetailTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cctx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    const cImg = cctx.createImageData(size, size);
    const bImg = bctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const fine = hash2(x * 0.9, y * 0.9);
        const grain = hash2(Math.floor(x / 3), Math.floor(y / 3));
        const soft = (Math.sin(x * 0.08 + y * 0.04) * 0.5 + 0.5) * 0.3;
        const val = 0.84 + fine * 0.1 + grain * 0.08 - soft * 0.06;
        const byte = Math.min(255, Math.max(0, Math.round(val * 255)));
        const idx = (y * size + x) * 4;
        cImg.data[idx] = byte;
        cImg.data[idx + 1] = Math.min(255, Math.round(byte * 0.99));
        cImg.data[idx + 2] = Math.min(255, Math.round(byte * 0.96));
        cImg.data[idx + 3] = 255;

        const bv = Math.min(255, Math.max(0, Math.round((fine * 0.55 + grain * 0.35 + soft * 0.2) * 255)));
        bImg.data[idx] = bv;
        bImg.data[idx + 1] = bv;
        bImg.data[idx + 2] = bv;
        bImg.data[idx + 3] = 255;
      }
    }
    cctx.putImageData(cImg, 0, 0);
    bctx.putImageData(bImg, 0, 0);
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(36, 36);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(36, 36);

  return { map, bumpMap };
}

export function createAsphaltRoadTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Weathered Bangladesh highway asphalt: charcoal bitumen with visible stone aggregate,
    // repaired patches, faint longitudinal seams and realistic tyre-polished wheel paths.
    ctx.fillStyle = '#34373a';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 18000; i++) {
      const x = Math.floor(hash2(i * 1.3, 7.1) * w);
      const y = Math.floor(hash2(i * 2.7, 3.3) * h);
      const shade = 43 + Math.floor(hash2(i, 9.2) * 48);
      const size = hash2(i * 4.1, 8.8) > 0.91 ? 3 : 1 + (hash2(i, 2.2) > 0.55 ? 1 : 0);
      ctx.fillStyle = `rgba(${shade},${shade + 1},${shade + 3},${0.28 + hash2(i, 6.4) * 0.38})`;
      ctx.fillRect(x, y, size, size);
    }

    // Subtle irregular asphalt repair patches, common on heavily used regional roads.
    for (let i = 0; i < 9; i++) {
      const cx = 36 + hash2(i, 1.7) * (w - 72);
      const cy = hash2(i, 5.9) * h;
      const rx = 18 + hash2(i, 3.1) * 34;
      const ry = 12 + hash2(i, 7.7) * 28;
      ctx.fillStyle = `rgba(24,26,29,${0.10 + hash2(i, 8.3) * 0.10})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, hash2(i, 9.1) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(105,103,96,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Fine tar seams and very subtle hairline weather cracks (not exaggerated potholes).
    ctx.strokeStyle = 'rgba(17,19,21,0.34)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      const x = 26 + hash2(i, 12.2) * (w - 52);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 4, h * 0.28, x - 5, h * 0.66, x + 2, h);
      ctx.stroke();
    }
    for (let i = 0; i < 34; i++) {
      const x = hash2(i, 18.2) * w;
      const y = hash2(i, 19.4) * h;
      ctx.strokeStyle = 'rgba(16,18,20,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (hash2(i, 20.1) - 0.5) * 15, y + 4 + hash2(i, 21.3) * 13);
      ctx.stroke();
    }

    // Tyre-polished wheel paths with a restrained, non-uniform sheen.
    const wheel = ctx.createLinearGradient(0, 0, w, 0);
    wheel.addColorStop(0, 'rgba(18,20,23,0.04)');
    wheel.addColorStop(0.18, 'rgba(16,18,21,0.17)');
    wheel.addColorStop(0.34, 'rgba(16,18,21,0.04)');
    wheel.addColorStop(0.66, 'rgba(16,18,21,0.04)');
    wheel.addColorStop(0.82, 'rgba(16,18,21,0.17)');
    wheel.addColorStop(1, 'rgba(18,20,23,0.04)');
    ctx.fillStyle = wheel;
    ctx.fillRect(0, 0, w, h);

    // Faded, slightly imperfect white edge lines.
    ctx.fillStyle = 'rgba(224,226,224,0.78)';
    ctx.fillRect(13, 0, 5, h);
    ctx.fillRect(w - 18, 0, 5, h);
    ctx.fillStyle = 'rgba(52,54,55,0.18)';
    ctx.fillRect(12, 0, 1, h);
    ctx.fillRect(w - 14, 0, 1, h);

    // Broken yellow centre line, typical of two-way regional highways.
    ctx.fillStyle = 'rgba(221,181,62,0.84)';
    ctx.fillRect(w * 0.5 - 3, 30, 6, 174);
    ctx.fillRect(w * 0.5 - 3, 286, 6, 174);
    ctx.fillStyle = 'rgba(255,226,135,0.18)';
    ctx.fillRect(w * 0.5 - 1, 30, 1, 174);
    ctx.fillRect(w * 0.5 - 1, 286, 1, 174);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createPalmBarkTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7e6347';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 11) {
      ctx.fillStyle = y % 22 === 0 ? '#5c4631' : '#967959';
      ctx.fillRect(0, y, w, 4);
      ctx.fillStyle = 'rgba(42,30,18,0.28)';
      ctx.fillRect(0, y + 4, w, 2);
    }
    for (let i = 0; i < 650; i++) {
      const x = hash2(i, 1.4) * w;
      const y = hash2(i, 8.2) * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(182,158,125,0.22)' : 'rgba(55,40,26,0.25)';
      ctx.fillRect(x, y, 2, 5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural tropical hardwood bark with longitudinal grain, scars and subtle lichen mottling. */
export function createTropicalBarkTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const base = ctx.createLinearGradient(0, 0, width, 0);
    base.addColorStop(0, '#493a2d');
    base.addColorStop(0.22, '#786047');
    base.addColorStop(0.5, '#604a36');
    base.addColorStop(0.78, '#85694d');
    base.addColorStop(1, '#4e3d2d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 190; i++) {
      const x = hash2(i, 2.7) * width;
      const drift = (hash2(i, 8.1) - 0.5) * 18;
      const lineWidth = 0.5 + hash2(i, 4.2) * 3.2;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(35,25,17,0.34)' : 'rgba(190,153,108,0.18)';
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + drift, height * 0.32, x - drift * 0.6, height * 0.68, x + drift * 0.35, height);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const x = hash2(i, 11.3) * width;
      const y = hash2(i, 15.7) * height;
      const rx = 2.5 + hash2(i, 21.2) * 5.5;
      const ry = 5 + hash2(i, 24.4) * 12;
      ctx.fillStyle = 'rgba(37,27,18,0.28)';
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (hash2(i, 30) - 0.5) * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(177,143,103,0.22)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x - 1, y - 2, rx * 0.7, ry * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
    }
    for (let i = 0; i < 2200; i++) {
      const x = hash2(i, 42.1) * width;
      const y = hash2(i, 47.9) * height;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(205,174,132,0.13)' : 'rgba(22,18,14,0.15)';
      ctx.fillRect(x, y, 1 + hash2(i, 51) * 2, 1 + hash2(i, 54) * 4);
    }
    // Sparse moss/lichen flecks; keep them subtle so the bark does not read as painted camouflage.
    for (let i = 0; i < 70; i++) {
      const x = hash2(i, 62) * width;
      const y = hash2(i, 68) * height;
      ctx.fillStyle = 'rgba(105,119,69,0.10)';
      ctx.beginPath(); ctx.ellipse(x, y, 2 + hash2(i, 73) * 4, 3 + hash2(i, 79) * 7, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createPalmFrondTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    // Central rachis stem tapering toward tip with sunlit ridge.
    const stemGrad = ctx.createLinearGradient(w * 0.5 - 5, 0, w * 0.5 + 5, 0);
    stemGrad.addColorStop(0, '#4f6629');
    stemGrad.addColorStop(0.5, '#8fa64c');
    stemGrad.addColorStop(1, '#4f6629');
    ctx.fillStyle = stemGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - 5, h);
    ctx.lineTo(w * 0.5 + 5, h);
    ctx.lineTo(w * 0.5 + 1.2, 8);
    ctx.lineTo(w * 0.5 - 1.2, 8);
    ctx.closePath();
    ctx.fill();

    // Dense narrow feathered coconut leaflets with natural spacing, droop & subtle vein sheen.
    for (let y = h - 28; y > 14; y -= 11) {
      const t = 1 - y / h;
      const env = Math.sin(Math.pow(t, 0.78) * Math.PI * 0.96);
      const len = env * (w * 0.47) + 8;
      const droop = 12 + t * 22;
      const jitter = (hash2(y, 3.7) - 0.5) * 6;
      for (const dir of [-1, 1]) {
        const tipX = w * 0.5 + dir * (len + jitter);
        const tipY = y + droop * 0.65;
        ctx.fillStyle =
          t > 0.72 ? '#5d8c37' :
          t > 0.35 ? (hash2(y, dir) > 0.45 ? '#41712b' : '#4e8132') :
          '#345c23';
        ctx.beginPath();
        ctx.moveTo(w * 0.5, y - 2);
        ctx.quadraticCurveTo(w * 0.5 + dir * len * 0.56, y - droop * 0.25, tipX, tipY);
        ctx.quadraticCurveTo(w * 0.5 + dir * len * 0.52, y + 5, w * 0.5, y + 4);
        ctx.closePath();
        ctx.fill();

        // Thin bright midrib line along each leaflet.
        ctx.strokeStyle = 'rgba(162, 196, 102, 0.35)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, y + 1);
        ctx.quadraticCurveTo(w * 0.5 + dir * len * 0.55, y, tipX, tipY);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCasuarinaNeedleTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    // Fine branching twigs inside wispy needle tufts.
    const cx = size * 0.5;
    const cy = size * 0.62;
    for (let b = 0; b < 9; b++) {
      const ba = -Math.PI * 0.92 + (b / 8) * Math.PI * 0.84 + (hash2(b, 2.3) - 0.5) * 0.2;
      const bLen = 58 + hash2(b, 7.1) * 44;
      const tx = cx + Math.cos(ba) * bLen;
      const ty = cy + Math.sin(ba) * bLen;
      ctx.strokeStyle = '#4e4437';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Radiating needle-like Jhau filaments around each twig tip.
      for (let n = 0; n < 18; n++) {
        const na = ba + (hash2(b * 19 + n, 4.4) - 0.5) * 1.9;
        const nLen = 22 + hash2(b * 11 + n, 9.2) * 34;
        const baseT = 0.25 + hash2(n, b) * 0.75;
        const bx = cx + (tx - cx) * baseT;
        const by = cy + (ty - cy) * baseT;
        ctx.strokeStyle =
          n % 3 === 0 ? '#4d7c4a' :
          n % 3 === 1 ? '#365f37' : '#2c4f2d';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + Math.cos(na) * nLen * 0.5, by + Math.sin(na) * nLen * 0.5 + 6, bx + Math.cos(na) * nLen, by + Math.sin(na) * nLen + 14);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCloudPuffTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const lobes = [
      [128, 128, 66, 0.85],
      [88, 134, 52, 0.72],
      [168, 136, 54, 0.74],
      [112, 98, 48, 0.65],
      [152, 102, 46, 0.62],
      [64, 148, 38, 0.45],
      [194, 150, 38, 0.44],
    ];
    for (const [cx, cy, r, a] of lobes) {
      const g = ctx.createRadialGradient(cx, cy - r * 0.16, r * 0.1, cx, cy, r);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(0.55, `rgba(232,240,248,${a * 0.58})`);
      g.addColorStop(1, 'rgba(205,220,235,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Bakes terrain heights over [-halfSize, +halfSize] into a fast linear RGBA DataTexture
 * so the GPU ocean shader computes real-time depth, estuary blending & synchronized white breaking foam
 * with zero per-frame CPU vertex updates!
 */
export function createOceanHeightDataTexture(
  terrainHeightAt: (x: number, z: number) => number,
  worldSize: number,
  res = 192,
): THREE.DataTexture {
  const data = new Uint8Array(res * res * 4);
  const half = worldSize * 0.5;
  for (let iy = 0; iy < res; iy++) {
    const z = -half + (iy / (res - 1)) * worldSize;
    for (let ix = 0; ix < res; ix++) {
      const x = -half + (ix / (res - 1)) * worldSize;
      const h = terrainHeightAt(x, z);
      // Map [-12m .. +12m] -> [0 .. 255].
      const normH = Math.min(1, Math.max(0, (h + 12) / 24));
      const idx = (iy * res + ix) * 4;
      const byte = Math.round(normH * 255);
      data[idx] = byte;
      data[idx + 1] = byte;
      data[idx + 2] = byte;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, res, res, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createFlowingRiverTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich translucent tropical emerald-teal river gradient blending into sandy edges.
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0.0, 'rgba(225, 248, 246, 0.85)');
    grad.addColorStop(0.1, 'rgba(68, 178, 176, 0.72)');
    grad.addColorStop(0.5, 'rgba(28, 128, 142, 0.68)');
    grad.addColorStop(0.9, 'rgba(68, 178, 176, 0.72)');
    grad.addColorStop(1.0, 'rgba(225, 248, 246, 0.85)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 84; i++) {
      const rx = ((i * 53) % (size - 28)) + 14;
      const ry = (i * 37) % size;
      const len = 18 + (i % 4) * 10;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(235, 253, 255, 0.38)' : 'rgba(18, 86, 102, 0.28)';
      ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + (i % 2 === 0 ? 6 : -6), ry + len * 0.5, rx, ry + len);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(248, 254, 255, 0.58)';
    for (let y = 0; y < size; y += 14) {
      ctx.fillRect(2, y + (y % 7), 7 + (y % 5), 5);
      ctx.fillRect(size - 11, y + ((y + 5) % 9), 8 + (y % 4), 5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(
  line1: string,
  line2: string,
  bgHex: string,
  fgHex: string,
  accentHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.fillStyle = fgHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(line1, canvas.width * 0.5, 46);
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(line2, canvas.width * 0.5, 92);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSecurityFenceTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = '#333834';
    ctx.lineWidth = 4;
    for (let x = 0; x <= size; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (let y = 0; y <= size; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
    for (let i = -size; i < size * 2; i += 24) {
      ctx.strokeStyle = 'rgba(65, 72, 66, 0.72)';
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, size);
      ctx.lineTo(i + size, 0);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
