import * as THREE from './vendor/three.module.js';

// Map the logical 8 × 8 board onto a disc. Game coordinates remain unchanged.
const R = 5.15;
export function boardPosition(x, y) {
  const u = (x - 3.5) / 4, v = (y - 3.5) / 4;
  return new THREE.Vector3(
    R * u * Math.sqrt(Math.max(0, 1 - v * v / 2)),
    0,
    R * v * Math.sqrt(Math.max(0, 1 - u * u / 2))
  );
}

function tileGeometry(x, y) {
  const n = 5, vertices = [], uv = [], indices = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const u = i / n, v = j / n;
    const inset = 0.986;
    const p = boardPosition(x - 0.5 * inset + u * inset, y - 0.5 * inset + v * inset);
    const edge = Math.min(u, 1 - u, v, 1 - v);
    const bevel = Math.min(1, edge / 0.08) * 0.012;
    vertices.push(p.x, 0.032 + bevel, p.z);
    uv.push(u, v);
    if (i < n && j < n) {
      const k = j * (n + 1) + i;
      indices.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function hash2(x, z, seed = 731) {
  const h = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453123;
  return h - Math.floor(h);
}

function valueNoise2D(x, z, seed = 731) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2D(x, z, octaves = 4, seed = 731) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, z * freq, seed + i * 37);
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return sum / norm;
}

function ridgedNoise2D(x, z, octaves = 4, seed = 911) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(valueNoise2D(x * freq, z * freq, seed + i * 53) * 2 - 1);
    sum += amp * n * n;
    norm += amp;
    amp *= 0.5;
    freq *= 2.16;
  }
  return sum / norm;
}

function roughenGeometry(geo, amp = 0.35, seed = 731) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = (fbm2D(x * 0.95 + 5, z * 0.95 - 3, 3, seed) - 0.5) * 2;
    pos.setXYZ(i, x + n * amp * 0.5, y + n * amp * 1.15, z + n * amp * 0.5);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeRockTextures() {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');
  const cImg = cCtx.createImageData(size, size);

  const bCanvas = document.createElement('canvas');
  bCanvas.width = bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = x / 28, ny = y / 28;
    const strata = 0.5 + 0.5 * Math.sin(ny * 7.5 + fbm2D(nx * 0.7, ny * 0.7, 3, 419) * 6.5);
    const crag = ridgedNoise2D(nx * 2.1 + 4, ny * 2.1 - 8, 4, 887);
    const grit = (hash2(x, y, 991) - 0.5) * 0.34;
    const shade = Math.max(0.45, Math.min(1.25, 0.58 + strata * 0.28 + crag * 0.32 + grit));
    const i = (y * size + x) * 4;
    cImg.data[i] = Math.min(255, Math.round(212 * shade));
    cImg.data[i + 1] = Math.min(255, Math.round(208 * shade));
    cImg.data[i + 2] = Math.min(255, Math.round(202 * shade));
    cImg.data[i + 3] = 255;

    const bVal = Math.max(0, Math.min(255, Math.round((strata * 0.35 + crag * 0.5 + grit * 0.35) * 255)));
    bImg.data[i] = bImg.data[i + 1] = bImg.data[i + 2] = bVal;
    bImg.data[i + 3] = 255;
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // Fractured rock seams
  cCtx.strokeStyle = 'rgba(16, 16, 18, 0.34)';
  cCtx.lineWidth = 1.4;
  bCtx.strokeStyle = 'rgba(10, 10, 10, 0.55)';
  bCtx.lineWidth = 1.6;
  for (let i = 0; i < 1400; i++) {
    const sx = hash2(i, 1, 311) * size, sy = hash2(i, 2, 311) * size;
    const dx = (hash2(i, 3, 311) - 0.5) * 28, dy = (hash2(i, 4, 311) - 0.5) * 14;
    cCtx.beginPath(); cCtx.moveTo(sx, sy); cCtx.lineTo(sx + dx, sy + dy); cCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(sx, sy); bCtx.lineTo(sx + dx, sy + dy); bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(14, 14);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(14, 14);
  return { map, bumpMap };
}

function makeGrassyCanopyTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3b6b38';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2600; i++) {
    const x = hash2(i, 1, 701) * size;
    const y = hash2(i, 2, 701) * size;
    const h = 8 + hash2(i, 3, 701) * 16;
    const tilt = (hash2(i, 4, 701) - 0.5) * 10;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(138, 194, 88, 0.55)' : i % 2 === 0 ? 'rgba(42, 86, 40, 0.55)' : 'rgba(98, 152, 68, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + tilt, y - h);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeSandRippleTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const ripple = 0.5 + 0.5 * Math.sin((y / 256) * Math.PI * 26 + Math.sin((x / 256) * Math.PI * 6) * 2.2);
    const grain = (hash2(x, y, 829) - 0.5) * 0.25;
    const v = Math.max(0, Math.min(255, Math.round((0.68 + ripple * 0.25 + grain) * 225)));
    const i = (y * size + x) * 4;
    img.data[i] = Math.min(255, Math.round(v * 1.08));
    img.data[i + 1] = Math.min(255, Math.round(v * 0.94));
    img.data[i + 2] = Math.min(255, Math.round(v * 0.72));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function makeSoftParticleTexture(innerColor, outerColor) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.45, outerColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMatteBoardTexture(baseTex) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  if (baseTex && baseTex.image) {
    ctx.drawImage(baseTex.image, 0, 0, 256, 256);
  } else {
    ctx.fillStyle = '#e7d5a6';
    ctx.fillRect(0, 0, 256, 256);
  }
  for (let i = 0; i < 900; i++) {
    const x = hash2(i, 1, 521) * 256;
    const y = hash2(i, 2, 521) * 256;
    ctx.fillStyle = i % 2 ? 'rgba(255, 248, 225, 0.08)' : 'rgba(22, 26, 36, 0.10)';
    ctx.fillRect(x, y, 3, 2);
  }
  ctx.strokeStyle = 'rgba(218, 184, 92, 0.48)';
  ctx.lineWidth = 7;
  ctx.strokeRect(5, 5, 246, 246);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildBattlworld(arena) {
  const s = arena.scene, trim = 0xc5d1de;
  let seed = 731;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  const outer = a => 7.05 + .18 * Math.sin(5 * a) + .10 * Math.sin(11 * a + .8);
  const height = (r, a) => -.39 + Math.max(0, Math.min(1, (r - 5.45) * 2)) * (.09 * Math.sin(5 * a + r * 2) + .055 * Math.cos(9 * a - r * 3));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), new THREE.ShadowMaterial({ opacity: .32 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.1;
  floor.receiveShadow = true;
  s.add(floor);

  const SECTOR_SIZE = (Math.PI * 2) / 6;
  const sectorCenter = id => (id + 0.5) * SECTOR_SIZE;

  const biomeRGB = [
    [66, 118, 56],     // 0 Woodland
    [216, 166, 88],    // 1 Sandy Desert
    [198, 224, 240],   // 2 Ice-Spike Snowfield
    [32, 16, 18],      // 3 Dark Rocky Lava Land
    [48, 92, 74],      // 4 Swamp
    [104, 108, 102],   // 5 Rocky Highland
  ];

  const sampleBiome = (x, z) => {
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    const warp = 0.12 * Math.sin(a * 3 + r * 0.03) + 0.05 * Math.sin(a * 7 - r * 0.06);
    const shifted = ((a + warp) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const idx = Math.floor(shifted / SECTOR_SIZE) % 6;
    const localT = (shifted % SECTOR_SIZE) / SECTOR_SIZE;
    const nextIdx = (idx + 1) % 6;
    const prevIdx = (idx + 5) % 6;

    let blendIdx = idx, blendAmt = 0;
    const band = 0.15;
    if (localT > 1 - band) {
      blendIdx = nextIdx;
      blendAmt = (localT - (1 - band)) / band;
    } else if (localT < band) {
      blendIdx = prevIdx;
      blendAmt = (band - localT) / band;
    }
    blendAmt = blendAmt * blendAmt * (3 - 2 * blendAmt) * 0.5;
    return { idx, blendIdx, blendAmt, r, a };
  };

  const outerHeight = (x, z) => {
    const { idx, blendIdx, blendAmt, r } = sampleBiome(x, z);
    const mask = Math.min(1, Math.max(0, (r - 6.8) / 5.5));
    const baseN = fbm2D(x * 0.05, z * 0.05, 4, 731);
    const ridgeN = ridgedNoise2D(x * 0.065 + 4, z * 0.065 - 2, 4, 557);

    const hFor = id => {
      if (id === 2) return -0.42 + ridgeN * 6.8 + baseN * 1.4;
      if (id === 3) return -0.58 + ridgeN * 3.8 - (baseN < 0.46 ? 0.65 : 0);
      if (id === 1) return -0.45 + Math.sin(x * 0.14 + z * 0.09) * 0.85 + baseN * 1.25;
      if (id === 4) return -0.66 + (baseN > 0.58 ? (baseN - 0.58) * 1.9 : -0.14);
      if (id === 5) return -0.36 + ridgeN * 5.2 + baseN * 1.2;
      return -0.42 + baseN * 2.1 + ridgeN * 0.9;
    };

    const h = hFor(idx) * (1 - blendAmt) + hFor(blendIdx) * blendAmt;
    return -0.48 + (h + 0.48) * mask;
  };

  const { map: rockMap, bumpMap: rockBump } = makeRockTextures();
  const grassCanopyTex = makeGrassyCanopyTexture();
  const sandRippleTex = makeSandRippleTexture();

  const fieldGeo = new THREE.PlaneGeometry(240, 240, 164, 164);
  fieldGeo.rotateX(-Math.PI / 2);
  const fPos = fieldGeo.attributes.position;
  const fCols = new Float32Array(fPos.count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i), z = fPos.getZ(i);
    const y = outerHeight(x, z);
    fPos.setY(i, y);

    const { idx, blendIdx, blendAmt } = sampleBiome(x, z);
    const c0 = biomeRGB[idx], c1 = biomeRGB[blendIdx];
    let cr = (c0[0] * (1 - blendAmt) + c1[0] * blendAmt) / 255;
    let cg = (c0[1] * (1 - blendAmt) + c1[1] * blendAmt) / 255;
    let cb = (c0[2] * (1 - blendAmt) + c1[2] * blendAmt) / 255;

    const micro = fbm2D(x * 0.16, z * 0.16, 3, 313);
    if (idx === 2) {
      const sMix = Math.min(1, Math.max(0, (y + 0.2) / 2.6));
      cr = 0.52 * (1 - sMix) + 0.93 * sMix;
      cg = 0.70 * (1 - sMix) + 0.98 * sMix;
      cb = 0.84 * (1 - sMix) + 1.0 * sMix;
    } else if (idx === 3) {
      // Much more lava: glowing channels across dark rocky basalt
      const lavaRiver = ridgedNoise2D(x * 0.08 + 12, z * 0.08 - 9, 3, 619);
      if (y < -0.52 || lavaRiver > 0.76) {
        cr = 1.0; cg = 0.34; cb = 0.05;
      } else {
        cr = 0.12; cg = 0.06; cb = 0.07;
      }
    } else if (idx === 1) {
      const dMix = Math.min(1, Math.max(0, (y + 0.4) / 1.4));
      cr = 0.74 * (1 - dMix) + 0.94 * dMix;
      cg = 0.52 * (1 - dMix) + 0.74 * dMix;
      cb = 0.28 * (1 - dMix) + 0.42 * dMix;
    } else if (idx === 4) {
      const wMix = Math.min(1, Math.max(0, (y + 0.55) / 0.9));
      cr = 0.14 * (1 - wMix) + 0.28 * wMix;
      cg = 0.28 * (1 - wMix) + 0.48 * wMix;
      cb = 0.23 * (1 - wMix) + 0.36 * wMix;
    }

    const creviceAO = Math.max(0.66, Math.min(1.18, 0.82 + (y + 0.5) * 0.08 + micro * 0.32));
    tmp.setRGB(cr * creviceAO, cg * creviceAO, cb * creviceAO);
    fCols[i * 3] = tmp.r; fCols[i * 3 + 1] = tmp.g; fCols[i * 3 + 2] = tmp.b;
  }
  fieldGeo.setAttribute('color', new THREE.BufferAttribute(fCols, 3));
  fieldGeo.computeVertexNormals();

  const field = arena.mesh(
    s,
    fieldGeo,
    new THREE.MeshStandardMaterial({
      map: rockMap,
      bumpMap: rockBump,
      bumpScale: 0.65,
      vertexColors: true,
      flatShading: true,
      roughness: 1.0,
      metalness: 0.0,
    })
  );
  field.name = 'Battlworld outer biomes';
  field.receiveShadow = true;

  const placeInBiome = (sector, r, offset = 0) => {
    const a = sectorCenter(sector) + offset;
    return [Math.cos(a) * r, Math.sin(a) * r, a];
  };

  // --- ROCKY MOUNTAIN RANGES & FRONT APRON ---
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x67727d, map: rockMap, bumpMap: rockBump, bumpScale: 0.85, flatShading: true, roughness: 1.0, metalness: 0.0 });
  const darkRockMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, map: rockMap, bumpMap: rockBump, bumpScale: 0.9, flatShading: true, roughness: 1.0, metalness: 0.0 });
  const iceSpikeMat = new THREE.MeshStandardMaterial({ color: 0x9fd8f2, emissive: 0x184b66, emissiveIntensity: 0.35, bumpMap: rockBump, bumpScale: 0.25, flatShading: true, roughness: 0.24, metalness: 0.32 });

  for (let i = 0; i < 38; i++) {
    const a = (i / 38) * Math.PI * 2;
    const isFront = Math.sin(a) > 0.15;
    const r = isFront ? 7.75 + (i % 3) * 1.15 : 13.8 + (i % 4) * 3.4;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const { idx } = sampleBiome(x, z);
    const baseY = outerHeight(x, z);
    const h = isFront ? 1.25 + (i % 3) * 0.75 : 3.8 + (i % 4) * 1.8;
    const rad = isFront ? 1.45 + (i % 2) * 0.5 : 2.7 + (i % 3) * 0.95;

    const col =
      idx === 2 ? 0x8fb8cf :
      idx === 3 ? 0x261d22 :
      idx === 1 ? 0xc28f58 :
      idx === 4 ? 0x3d594e : 0x5d6e5b;

    const peakGeo = roughenGeometry(new THREE.ConeGeometry(rad, h, 7, 2), isFront ? 0.24 : 0.55, 400 + i);
    const peak = arena.mesh(s, peakGeo, new THREE.MeshStandardMaterial({ color: col, map: rockMap, bumpMap: rockBump, bumpScale: 0.75, flatShading: true, roughness: 1.0, metalness: 0.0 }));
    peak.position.set(x, baseY + h * 0.42, z);
    peak.rotation.set((random() - 0.5) * 0.18, random() * Math.PI, (random() - 0.5) * 0.18);
    peak.receiveShadow = true;
  }

  for (let ring = 0; ring < 3; ring++) {
    const r = 46 + ring * 18;
    const count = 38 + ring * 10;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ring * 0.12;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const { idx } = sampleBiome(x, z);
      const baseY = outerHeight(x, z);
      const h = (7.5 + ring * 4.6) * (0.72 + random() * 0.65);
      const rad = 5.6 + ring * 2.4 + random() * 2.6;
      const geo = roughenGeometry(new THREE.ConeGeometry(rad, h, 7, 2), 0.85, 900 + ring * 100 + i);
      const mat = idx === 2 ? iceSpikeMat : ring === 0 ? rockMat : darkRockMat;
      const mtn = arena.mesh(s, geo, mat);
      mtn.position.set(x, baseY + h * 0.38, z);
      mtn.rotation.y = random() * Math.PI;
    }
  }

  // --- 1. SNOWY LAND (sector 2): Sharp Ice Spikes ---
  for (let i = 0; i < 34; i++) {
    const [x, z, a] = placeInBiome(2, 16 + random() * 46, (random() - 0.5) * 0.66);
    const baseY = outerHeight(x, z);
    const h = 4.2 + random() * 6.4;
    const rad = 0.85 + random() * 1.35;
    const spikeGeo = new THREE.ConeGeometry(rad, h, 5, 1);
    const spike = arena.mesh(s, spikeGeo, iceSpikeMat);
    spike.position.set(x, baseY + h * 0.45, z);
    spike.rotation.set((random() - 0.5) * 0.28, a + random(), (random() - 0.5) * 0.28);
    spike.castShadow = true;
  }

  // --- 2. LAVA LAND (sector 3): Dark Rocky Basalt + Heavy Lava Flows ---
  const lavaMat = new THREE.MeshStandardMaterial({ color: 0xff6b14, emissive: 0xff3b00, emissiveIntensity: 2.2, roughness: 0.4, metalness: 0.0 });
  const basaltMat = new THREE.MeshStandardMaterial({ color: 0x1d171c, map: rockMap, bumpMap: rockBump, bumpScale: 0.95, flatShading: true, roughness: 1.0, metalness: 0.0 });
  for (let i = 0; i < 28; i++) {
    const [x, z, a] = placeInBiome(3, 13 + random() * 46, (random() - 0.5) * 0.68);
    const baseY = outerHeight(x, z);
    const pool = arena.mesh(s, new THREE.CylinderGeometry(2.4 + random() * 3.0, 2.9 + random() * 2.6, 0.18, 10), lavaMat);
    pool.position.set(x, baseY + 0.12, z);
    pool.scale.set(1.6, 1, 0.62);
    pool.rotation.y = a + (random() - 0.5) * 0.9;
  }
  for (let i = 0; i < 48; i++) {
    const [x, z] = placeInBiome(3, 14 + random() * 48, (random() - 0.5) * 0.72);
    const baseY = outerHeight(x, z);
    const h = 1.4 + random() * 3.4;
    const rockGeo = roughenGeometry(new THREE.DodecahedronGeometry(1.0 + random() * 1.1, 1), 0.45, 1600 + i);
    const rock = arena.mesh(s, rockGeo, basaltMat);
    rock.scale.set(1.1, h / 1.5, 0.95);
    rock.position.set(x, baseY + h * 0.35, z);
    rock.rotation.set(random() * 0.6, random() * Math.PI, random() * 0.6);
  }

  // --- 3. DANGEROUS DESERT (sector 1): Sandy Rippled Dunes & Rocky Mesas ---
  const sandA = new THREE.MeshStandardMaterial({ color: 0xe3b66b, map: sandRippleTex, bumpMap: rockBump, bumpScale: 0.35, roughness: 1.0, metalness: 0.0, flatShading: true });
  const sandB = new THREE.MeshStandardMaterial({ color: 0xc99152, map: sandRippleTex, bumpMap: rockBump, bumpScale: 0.45, roughness: 1.0, metalness: 0.0, flatShading: true });
  for (let i = 0; i < 18; i++) {
    const [x, z, a] = placeInBiome(1, 17 + (i % 6) * 9.5, (random() - 0.5) * 0.64);
    const baseY = outerHeight(x, z);
    const duneGeo = new THREE.PlaneGeometry(18, 8.5, 24, 12);
    const attr = duneGeo.attributes.position;
    for (let v = 0; v < attr.count; v++) {
      const u = attr.getX(v), w = attr.getY(v);
      const ripple = Math.sin(u * 1.6 + w * 0.8) * 0.16;
      attr.setZ(v, Math.exp(-Math.pow((w - Math.sin(u * 0.25 + i) * 1.8) / 2.4, 2)) * 1.35 + ripple);
    }
    duneGeo.computeVertexNormals();
    const dune = arena.mesh(s, duneGeo, i % 2 ? sandA : sandB);
    dune.position.set(x, baseY + 0.06, z);
    dune.rotation.set(-Math.PI / 2, 0, a);

    if (i % 4 === 1) {
      const mesaH = 3.8 + random() * 2.8;
      const mesaGeo = roughenGeometry(new THREE.CylinderGeometry(3.2, 5.8, mesaH, 7, 2), 0.45, 2100 + i);
      const mesa = arena.mesh(s, mesaGeo, rockMat);
      mesa.position.set(x + 5, baseY + mesaH * 0.42, z - 2);
      arena.mesh(s, new THREE.CylinderGeometry(3.3, 3.3, 0.4, 7), sandA).position.set(x + 5, baseY + mesaH * 0.86, z - 2);
    }
  }

  // --- 4. SUPER SWAMPY LAND (sector 4): Bog Pools & Grassy Cypress ---
  const bogMat = new THREE.MeshStandardMaterial({ color: 0x1e4a42, roughness: 0.45, metalness: 0.05, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 28; i++) {
    const [x, z] = placeInBiome(4, 15 + (i % 6) * 8.5, (random() - 0.5) * 0.65);
    const baseY = outerHeight(x, z);
    const rx = 2.2 + random() * 2.5;
    const pool = arena.mesh(s, new THREE.CircleGeometry(rx, 14), bogMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, baseY + 0.18, z);
    pool.scale.y = 0.65;

    if (i % 2 === 0) {
      const h = 3.6 + random() * 2.2;
      arena.cone(s, 0.16, 0.42, h, 0x4b5c4d, x, baseY + h * 0.45, z, 6);
      const canopy = arena.mesh(s, roughenGeometry(new THREE.DodecahedronGeometry(1.7 + random() * 0.7, 1), 0.36, 2600 + i), new THREE.MeshStandardMaterial({ color: 0x4e8554, map: grassCanopyTex, bumpMap: rockBump, bumpScale: 0.4, flatShading: true, roughness: 1.0, metalness: 0.0 }));
      canopy.position.set(x, baseY + h * 0.95, z);
      canopy.scale.set(1.3, 0.5, 1.2);
    }
  }

  // --- 5. WOODLAND (sector 0): Grassy Layered Tree Crowns ---
  for (let i = 0; i < 52; i++) {
    const [x, z] = placeInBiome(0, 15 + random() * 48, (random() - 0.5) * 0.95);
    const k = 0.75 + random() * 1.05;
    const baseY = outerHeight(x, z);
    arena.cone(s, 0.12 * k, 0.26 * k, 3.2 * k, 0x5c4736, x, baseY + 1.3 * k, z, 7);
    const greens = [0x4c8749, 0x5e9c53, 0x73ab5c, 0x89ba65];
    for (let layer = 0; layer < 3; layer++) {
      const crown = arena.mesh(s, roughenGeometry(new THREE.IcosahedronGeometry(1, 2), 0.28, 3100 + i * 3 + layer), new THREE.MeshStandardMaterial({ color: greens[(i + layer) % greens.length], map: grassCanopyTex, bumpMap: rockBump, bumpScale: 0.38, roughness: 1.0, metalness: 0.0 }));
      crown.position.set(x + (layer - 1) * 0.48 * k, baseY + (2.2 + layer * 0.72) * k, z + (layer % 2 ? 0.3 : -0.25) * k);
      crown.scale.set(1.25 * k, 0.88 * k, 1.15 * k);
    }
  }

  // --- CLOUDS ---
  const clouds = [];
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false });
  for (let i = 0; i < 16; i++) {
    const cloud = new THREE.Group();
    cloud.position.set(Math.cos(i * 2.4) * (22 + i % 4 * 8), 12 + i % 4 * 2.2, Math.sin(i * 2.4) * (24 + i % 3 * 9));
    for (let j = 0; j < 5; j++) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), cloudMat);
      puff.position.set((j - 2) * 0.8, Math.sin(j * 1.4) * 0.3, 0);
      puff.scale.set(1.5, 0.45, 0.78);
      cloud.add(puff);
    }
    s.add(cloud);
    clouds.push(cloud);
  }

  // --- ISLAND SKIRT AROUND THE BOARD ---
  const positions = [], colors = [], uv = [], indices = [], segments = 128;
  const rings = [() => 0, () => 4.95, () => 5.38, () => 5.65, () => 6.05, () => 6.48, a => outer(a), a => outer(a) + .03, a => outer(a) - .12, a => outer(a) - .30];
  const palette = [0x536b3e, 0x536b3e, 0x6d834a, 0x75934d, 0x829d56, 0x78934c, 0x637c42, 0x766249, 0x584e40, 0x403c36];
  for (let j = 0; j < rings.length; j++) for (let i = 0; i < segments; i++) {
    const a = i / segments * Math.PI * 2, r = rings[j](a);
    const h = j < 7 ? height(r, a) : [-.77, -1.28, -1.83][j - 7] + .06 * Math.sin(13 * a + j);
    positions.push(r * Math.cos(a), h, r * Math.sin(a));
    uv.push(.5 + r * Math.cos(a) / 15, .5 + r * Math.sin(a) / 15);
    const c = new THREE.Color(palette[j]).multiplyScalar(.86 + random() * .24);
    colors.push(c.r, c.g, c.b);
    if (j > 0) {
      const p = (j - 1) * segments + i, q = (j - 1) * segments + (i + 1) % segments, t = j * segments + i, u = j * segments + (i + 1) % segments;
      indices.push(p, q, t, q, u, t);
    }
  }
  const land = new THREE.BufferGeometry();
  land.setIndex(indices);
  land.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  land.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  land.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  land.computeVertexNormals();
  const meadow = arena.mesh(s, land, new THREE.MeshStandardMaterial({ map: rockMap, bumpMap: rockBump, bumpScale: 0.45, vertexColors: true, flatShading: true, roughness: 1.0, metalness: 0.0, side: THREE.DoubleSide }));
  meadow.name = 'Battlworld meadow and cliffs';

  // --- ENHANCED MATTE CHESS BOARD (SAME TILES, PICKING & BRAZIERS) ---
  arena.cone(s, 5.44, 5.54, .26, 0x2c3540, 0, -.27, 0, 128, .25);
  arena.cone(s, 5.42, 5.43, .08, trim, 0, -.14, 0, 128, .65);
  arena.cone(s, 5.24, 5.39, .14, 0x454f5c, 0, -.055, 0, 128, .25);
  arena.ring(s, 5.29, .042, 0xe8c96e, .012);
  arena.ring(s, 5.39, .024, 0x9c622e, -.075);
  arena.ring(s, 5.48, .032, 0xe8c96e, -.21);

  const baseTileTex = arena.tileTexture();
  const texture = makeMatteBoardTexture(baseTileTex);
  arena.texture = texture;

  const mats = [
    new THREE.MeshStandardMaterial({ color: 0xe6cf93, map: texture, bumpMap: rockBump, bumpScale: 0.04, roughness: 0.64, metalness: 0.06 }),
    new THREE.MeshStandardMaterial({ color: 0x1d3864, map: texture, bumpMap: rockBump, bumpScale: 0.04, roughness: 0.68, metalness: 0.10 }),
  ];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const m = arena.mesh(s, tileGeometry(x, y), mats[(x + y) % 2]);
    m.userData.square = { x, y };
    arena.tiles.push(m);
  }

  const studGeo = new THREE.SphereGeometry(.055, 8, 5);
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * Math.PI * 2;
    arena.mesh(s, studGeo, arena.mat(0xe6c66a, .78), 5.29 * Math.cos(a), .028, 5.29 * Math.sin(a));
  }

  const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  for (let i = 0; i < 8; i++) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8e6a8'; ctx.font = 'bold 54px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(numerals[i], 48, 48);
    const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
    const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    const a = i * Math.PI / 4;
    mark.position.set(5.02 * Math.cos(a), .105, 5.02 * Math.sin(a));
    mark.scale.set(.30, .30, 1);
    mark.renderOrder = 3;
    s.add(mark);
  }

  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, x = 5.72 * Math.cos(a), z = 5.72 * Math.sin(a);
    arena.cone(s, .12, .18, .20, 0x5a3e22, x, .02, z, 8, .35);
    arena.cone(s, .06, .11, .16, 0xe0bd62, x, .20, z, 8, .48);
    const flame = arena.mesh(s, new THREE.OctahedronGeometry(.11), new THREE.MeshBasicMaterial({ color: 0xffa23b }));
    flame.position.set(x, .37, z);
    flame.name = 'Royal brazier flame';
  }

  // --- SOFT CIRCULAR PARTICLES ---
  const makeSoftPoints = (count, minR, maxR, minY, maxY, tex, size, opacity) => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = random() * Math.PI * 2, r = minR + random() * (maxR - minR);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = minY + random() * (maxY - minY);
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      map: tex,
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    s.add(pts);
    return pts;
  };

  const snowTex = makeSoftParticleTexture('rgba(255,255,255,1)', 'rgba(195,225,245,0.45)');
  const emberTex = makeSoftParticleTexture('rgba(255,210,120,1)', 'rgba(255,80,15,0.45)');
  const snow = makeSoftPoints(260, 14, 62, 0.8, 13, snowTex, 0.42, 0.65);
  const embers = makeSoftPoints(180, 12, 58, 0.6, 10, emberTex, 0.36, 0.72);

  return { field, meadow, clouds, snow, embers };
}