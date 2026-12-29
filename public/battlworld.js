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
    const inset = 0.985;
    const p = boardPosition(x - 0.5 * inset + u * inset, y - 0.5 * inset + v * inset);
    const edge = Math.min(u, 1 - u, v, 1 - v);
    const bevel = Math.min(1, edge / 0.08) * 0.01;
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
    freq *= 2.04;
  }
  return sum / norm;
}

// Weathered medieval ashlar stone (color + bump + roughness variation for subtle shine)
function makeCastleStoneTextures(baseHex = '#96938a', mossAlpha = 0.22) {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#b4b4b4';
  rCtx.fillRect(0, 0, size, size);

  const rows = 10, cols = 6;
  const rowH = size / rows, colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const tone = (hash2(c + 10, r + 20, 409) - 0.5) * 36;
      const shade = Math.max(0, Math.min(255, 146 + tone));

      cCtx.fillStyle = `rgba(${shade}, ${shade - 2}, ${shade - 8}, 0.45)`;
      cCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      const bVal = Math.round(115 + tone * 1.4);
      bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      bCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      // Slightly smoother worn stone faces for subtle 3D shine
      const rVal = Math.max(115, Math.min(235, Math.round(168 - tone * 0.8)));
      rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
      rCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      cCtx.strokeStyle = 'rgba(34, 33, 30, 0.58)';
      cCtx.lineWidth = 2.2;
      cCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);

      bCtx.strokeStyle = 'rgba(18, 18, 18, 0.88)';
      bCtx.lineWidth = 2.8;
      bCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);

      rCtx.strokeStyle = 'rgb(242, 242, 242)';
      rCtx.lineWidth = 3.0;
      rCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);
    }
  }

  // Damp vertical streaks
  for (let i = 0; i < 65; i++) {
    const sx = hash2(i, 1, 919) * size;
    const w = 4 + hash2(i, 2, 919) * 14;
    const h = 90 + hash2(i, 3, 919) * 260;
    const sy = hash2(i, 4, 919) * (size - h);
    const grad = cCtx.createLinearGradient(0, sy, 0, sy + h);
    grad.addColorStop(0, 'rgba(30, 32, 26, 0.34)');
    grad.addColorStop(1, 'rgba(30, 32, 26, 0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(sx, sy, w, h);

    rCtx.fillStyle = 'rgba(110, 110, 110, 0.25)';
    rCtx.fillRect(sx, sy, w, h);
  }

  // Moss & mineral speckles
  for (let i = 0; i < 2400; i++) {
    const gx = hash2(i, 5, 773) * size;
    const gy = hash2(i, 6, 773) * size;
    const rad = 1 + hash2(i, 7, 773) * 4.5;
    if (i % 6 === 0 && mossAlpha > 0) {
      cCtx.fillStyle = `rgba(76, 94, 54, ${mossAlpha})`;
      rCtx.fillStyle = 'rgba(235, 235, 235, 0.45)';
    } else {
      cCtx.fillStyle = i % 2 ? 'rgba(255,250,238,0.09)' : 'rgba(22,22,20,0.14)';
    }
    cCtx.beginPath(); cCtx.arc(gx, gy, rad, 0, Math.PI * 2); cCtx.fill();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1.4);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1.4);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 1.4);

  return { map, bumpMap, roughnessMap };
}

function makeGreyBoardTexture(baseTex) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  if (baseTex && baseTex.image) {
    ctx.drawImage(baseTex.image, 0, 0, 256, 256);
  } else {
    ctx.fillStyle = '#a8aba8';
    ctx.fillRect(0, 0, 256, 256);
  }

  for (let i = 0; i < 1200; i++) {
    const x = hash2(i, 1, 521) * 256;
    const y = hash2(i, 2, 521) * 256;
    ctx.fillStyle = i % 2 ? 'rgba(242, 245, 248, 0.10)' : 'rgba(22, 24, 28, 0.14)';
    ctx.fillRect(x, y, 3, 2);
  }

  ctx.strokeStyle = 'rgba(130, 136, 144, 0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 248);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGroundTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const n = fbm2D(x / 36, y / 36, 4, 613);
    const grit = (hash2(x, y, 911) - 0.5) * 0.25;
    const v = Math.max(0, Math.min(255, Math.round((0.52 + n * 0.36 + grit) * 165)));
    const i = (y * size + x) * 4;
    img.data[i] = Math.min(255, Math.round(v * 1.04));
    img.data[i + 1] = Math.min(255, Math.round(v * 1.01));
    img.data[i + 2] = Math.min(255, Math.round(v * 0.92));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  return tex;
}

export function buildBattlworld(arena) {
  const s = arena.scene;
  let seed = 731;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  // --- LIGHTING & SHADOW POLISH ---
  if (arena.renderer && arena.renderer.shadowMap) {
    arena.renderer.shadowMap.enabled = true;
    arena.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.85);
  keyLight.position.set(16, 24, 14);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 70;
  const d = 18;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  s.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9ec5e8, 0.65);
  rimLight.position.set(-18, 12, -16);
  s.add(rimLight);

  const hemi = new THREE.HemisphereLight(0xdbe8f4, 0x3b3a34, 0.55);
  s.add(hemi);

  const stone = makeCastleStoneTextures('#9b988e', 0.22);
  const warmStone = makeCastleStoneTextures('#aba290', 0.16);
  const groundTex = makeGroundTexture();

  const wallMat = new THREE.MeshPhysicalMaterial({
    map: stone.map,
    bumpMap: stone.bumpMap,
    bumpScale: 0.3,
    roughnessMap: stone.roughnessMap,
    roughness: 0.78,
    metalness: 0.08,
    clearcoat: 0.14,
    clearcoatRoughness: 0.62,
  });

  const ruinMat = new THREE.MeshPhysicalMaterial({
    map: warmStone.map,
    bumpMap: warmStone.bumpMap,
    bumpScale: 0.38,
    roughnessMap: warmStone.roughnessMap,
    color: 0xa49b8a,
    roughness: 0.84,
    metalness: 0.06,
    clearcoat: 0.08,
    clearcoatRoughness: 0.75,
  });

  // --- OUTER COURTYARD & SHINY MOAT ---
  const courtyardGeo = new THREE.PlaneGeometry(240, 240, 96, 96);
  courtyardGeo.rotateX(-Math.PI / 2);
  const cPos = courtyardGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i), z = cPos.getZ(i);
    const r = Math.hypot(x, z);
    const n = (fbm2D(x * 0.06, z * 0.06, 3, 211) - 0.5) * 1.4;
    const moatDip = (r > 13.8 && r < 22.5) ? -0.95 : 0;
    cPos.setY(i, -0.58 + moatDip + (r > 8 ? n * Math.min(1, (r - 8) / 14) : 0));
  }
  courtyardGeo.computeVertexNormals();
  const courtyard = arena.mesh(
    s,
    courtyardGeo,
    new THREE.MeshStandardMaterial({
      map: groundTex,
      bumpMap: stone.bumpMap,
      bumpScale: 0.24,
      color: 0x7a7e6d,
      roughness: 0.94,
      metalness: 0.04,
    })
  );
  courtyard.receiveShadow = true;

  const moat = arena.mesh(
    s,
    new THREE.RingGeometry(14.2, 22.2, 72),
    new THREE.MeshPhysicalMaterial({
      color: 0x2c4240,
      roughness: 0.16,
      metalness: 0.45,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
      transparent: true,
      opacity: 0.88,
    })
  );
  moat.rotation.x = -Math.PI / 2;
  moat.position.y = -0.82;
  moat.receiveShadow = true;

  // --- ARENA FLOOR & STEPPED COLOSSEUM SEATING ---
  const floorDisc = arena.mesh(
    s,
    new THREE.CylinderGeometry(7.7, 8.3, 0.74, 64),
    ruinMat
  );
  floorDisc.position.set(0, -0.44, 0);
  floorDisc.receiveShadow = true;

  // Inner stepped stone benches for Colosseum depth
  for (let step = 0; step < 2; step++) {
    const rad = 7.45 + step * 0.45;
    const bench = arena.mesh(
      s,
      new THREE.TorusGeometry(rad, 0.22, 8, 64),
      ruinMat
    );
    bench.rotation.x = Math.PI / 2;
    bench.position.y = 0.08 + step * 0.36;
    bench.castShadow = bench.receiveShadow = true;
  }

  // --- CASTLE-COLOSSEUM RING (BOARD SITS INSIDE IT) ---
  const colosseum = new THREE.Group();
  colosseum.name = 'Castle Colosseum';
  s.add(colosseum);

  const bayCount = 24;
  const innerR = 8.4;
  const tiers = [
    { baseY: -0.35, h: 2.35, r: innerR, brokenChance: 0.10 },
    { baseY: 2.0,  h: 2.25, r: innerR + 0.35, brokenChance: 0.28 },
    { baseY: 4.25, h: 1.85, r: innerR + 0.7, brokenChance: 0.52 },
  ];

  const pierGeo = new THREE.BoxGeometry(0.95, 1, 1.35);
  const lintelGeo = new THREE.BoxGeometry(2.35, 0.42, 1.45);
  const corniceGeo = new THREE.BoxGeometry(2.55, 0.18, 1.65);
  const merlonGeo = new THREE.BoxGeometry(0.68, 0.72, 0.78);

  const pierAlive = tiers.map(() => Array(bayCount).fill(false));

  for (let t = 0; t < tiers.length; t++) {
    const tier = tiers[t];
    for (let i = 0; i < bayCount; i++) {
      const a = (i / bayCount) * Math.PI * 2;
      const isGate = Math.sin(a) > 0.92 && Math.abs(Math.cos(a)) < 0.38;
      if (isGate && t === 0) continue;

      const hasSupportBelow = t === 0 || pierAlive[t - 1][i];
      if (!hasSupportBelow && random() < 0.75) continue;

      if (random() < tier.brokenChance) {
        if (hasSupportBelow && random() < 0.55) {
          const stubH = tier.h * (0.34 + random() * 0.35);
          const stub = new THREE.Mesh(pierGeo, ruinMat);
          stub.scale.set(1.1, stubH, 1.1);
          stub.position.set(Math.cos(a) * tier.r, tier.baseY + stubH * 0.5, Math.sin(a) * tier.r);
          stub.rotation.y = -a + Math.PI / 2;
          stub.castShadow = stub.receiveShadow = true;
          colosseum.add(stub);
        }
        continue;
      }

      pierAlive[t][i] = true;

      const pier = new THREE.Mesh(pierGeo, wallMat);
      pier.scale.y = tier.h;
      pier.position.set(Math.cos(a) * tier.r, tier.baseY + tier.h * 0.5, Math.sin(a) * tier.r);
      pier.rotation.y = -a + Math.PI / 2;
      pier.castShadow = pier.receiveShadow = true;
      colosseum.add(pier);

      const nextIdx = (i + 1) % bayCount;
      const nextA = (nextIdx / bayCount) * Math.PI * 2;
      const midA = (a + nextA) * 0.5;
      const spanLen = 2 * tier.r * Math.sin(Math.PI / bayCount);

      // Only span a lintel if the next pier on this tier also exists (no floating bridges)
      const nextExists = (t === 0 && !(Math.sin(nextA) > 0.92 && Math.abs(Math.cos(nextA)) < 0.38)) ||
        (t > 0 && pierAlive[t - 1][nextIdx]);
      if (nextExists || t === 0) {
        const lintel = new THREE.Mesh(lintelGeo, wallMat);
        lintel.scale.set(spanLen / 2.1, 1, 1);
        lintel.position.set(Math.cos(midA) * tier.r, tier.baseY + tier.h - 0.22, Math.sin(midA) * tier.r);
        lintel.rotation.y = -midA + Math.PI / 2;
        lintel.castShadow = lintel.receiveShadow = true;
        colosseum.add(lintel);

        const cornice = new THREE.Mesh(corniceGeo, ruinMat);
        cornice.scale.set(spanLen / 2.1, 1, 1);
        cornice.position.set(Math.cos(midA) * (tier.r + 0.08), tier.baseY + tier.h + 0.04, Math.sin(midA) * (tier.r + 0.08));
        cornice.rotation.y = -midA + Math.PI / 2;
        cornice.castShadow = cornice.receiveShadow = true;
        colosseum.add(cornice);
      }

      if (t === tiers.length - 1 && random() > 0.35) {
        const merlon = new THREE.Mesh(merlonGeo, wallMat);
        merlon.position.set(Math.cos(midA) * (tier.r + 0.25), tier.baseY + tier.h + 0.42, Math.sin(midA) * (tier.r + 0.25));
        merlon.rotation.y = -midA + Math.PI / 2;
        merlon.castShadow = true;
        colosseum.add(merlon);
      }
    }
  }

  // --- CYLINDRICAL CASTLE KEEP TOWERS ---
  const towerAngles = [0.65, 2.35, 3.85, 5.45];
  towerAngles.forEach((a, idx) => {
    const tr = innerR + 0.65;
    const tx = Math.cos(a) * tr, tz = Math.sin(a) * tr;
    const fullH = idx === 1 ? 5.2 : 7.4 + (idx % 2) * 1.3;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.78, fullH, 18), idx === 1 ? ruinMat : wallMat);
    tower.position.set(tx, -0.35 + fullH * 0.5, tz);
    tower.castShadow = tower.receiveShadow = true;
    colosseum.add(tower);

    if (idx !== 1) {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.55, 18), ruinMat);
      crown.position.set(tx, -0.35 + fullH + 0.25, tz);
      crown.castShadow = true;
      colosseum.add(crown);
    }
  });

  // --- CASTLE BRIDGE / CAUSEWAY ---
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 16.5), ruinMat);
  bridge.position.set(0, -0.38, 16.2);
  bridge.receiveShadow = bridge.castShadow = true;
  colosseum.add(bridge);

  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    for (const side of [-1.25, 1.25]) {
      const h = 0.95 + (i % 2 ? 0.25 : 0);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, 0.32), ruinMat);
      post.position.set(side, -0.1 + h * 0.4, 16.2 + i * 2.1);
      post.castShadow = true;
      colosseum.add(post);
    }
  }

  // --- FALLEN RUBBLE BLOCKS ---
  const rubbleGeo = new THREE.DodecahedronGeometry(0.42, 0);
  for (let i = 0; i < 42; i++) {
    const a = random() * Math.PI * 2;
    const r = 6.3 + random() * 3.8;
    const block = new THREE.Mesh(rubbleGeo, ruinMat);
    block.position.set(Math.cos(a) * r, -0.12 + random() * 0.25, Math.sin(a) * r);
    block.scale.set(0.7 + random() * 1.1, 0.45 + random() * 0.7, 0.7 + random() * 1.0);
    block.rotation.set(random() * 2, random() * 2, random() * 2);
    block.castShadow = block.receiveShadow = true;
    colosseum.add(block);
  }

  // --- GREYISH CHESS BOARD WITH SUBTLE STONE SHINE ---
  arena.ring(s, 5.29, 0.036, 0xb6bcc4, 0.01);
  arena.ring(s, 5.42, 0.028, 0x7c828a, -0.05);

  const baseTileTex = arena.tileTexture();
  const texture = makeGreyBoardTexture(baseTileTex);
  arena.texture = texture;

  const mats = [
    new THREE.MeshPhysicalMaterial({
      color: 0xc2c6c4,
      map: texture,
      bumpMap: stone.bumpMap,
      bumpScale: 0.05,
      roughness: 0.48,
      metalness: 0.14,
      clearcoat: 0.28,
      clearcoatRoughness: 0.36,
    }),
    new THREE.MeshPhysicalMaterial({
      color: 0x4b515b,
      map: texture,
      bumpMap: stone.bumpMap,
      bumpScale: 0.05,
      roughness: 0.52,
      metalness: 0.18,
      clearcoat: 0.32,
      clearcoatRoughness: 0.34,
    }),
  ];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const m = arena.mesh(s, tileGeometry(x, y), mats[(x + y) % 2]);
    m.userData.square = { x, y };
    m.receiveShadow = true;
    arena.tiles.push(m);
  }

  const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  for (let i = 0; i < 8; i++) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e5eaef'; ctx.font = 'bold 54px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(numerals[i], 48, 48);
    const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
    const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    const a = i * Math.PI / 4;
    mark.position.set(5.02 * Math.cos(a), 0.105, 5.02 * Math.sin(a));
    mark.scale.set(0.30, 0.30, 1);
    mark.renderOrder = 3;
    s.add(mark);
  }

  // Four weathered iron/stone braziers with warm point lights
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const x = 6.35 * Math.cos(a), z = 6.35 * Math.sin(a);
    arena.cone(s, 0.18, 0.28, 0.55, 0x676660, x, 0.12, z, 8, 0.3);
    const flame = arena.mesh(s, new THREE.OctahedronGeometry(0.14), new THREE.MeshBasicMaterial({ color: 0xffa64d }));
    flame.position.set(x, 0.58, z);
    flame.name = 'Royal brazier flame';

    const glow = new THREE.PointLight(0xff9b3d, 1.4, 11, 1.6);
    glow.position.set(x, 0.9, z);
    s.add(glow);
  }

  return { colosseum, courtyard, moat, keyLight, rimLight };
}