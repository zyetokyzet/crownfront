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

function makeTravertineTextures(baseHex = '#a8967c', darkStreakAlpha = 0.34) {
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
  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#9c9c9c';
  rCtx.fillRect(0, 0, size, size);

  const rows = 12, cols = 8;
  const rowH = size / rows, colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const tone = (hash2(c + 13, r + 29, 409) - 0.5) * 38;
      const red = Math.max(0, Math.min(255, 174 + tone));
      const grn = Math.max(0, Math.min(255, 156 + tone * 0.92));
      const blu = Math.max(0, Math.min(255, 132 + tone * 0.8));

      cCtx.fillStyle = `rgba(${red}, ${grn}, ${blu}, 0.55)`;
      cCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      const bVal = Math.max(0, Math.min(255, Math.round(122 + tone * 1.3)));
      bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      bCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      const rVal = Math.max(95, Math.min(230, Math.round(145 - tone * 0.7)));
      rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
      rCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      cCtx.strokeStyle = 'rgba(32, 26, 22, 0.58)';
      cCtx.lineWidth = 2;
      cCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);

      bCtx.strokeStyle = 'rgba(15, 15, 15, 0.9)';
      bCtx.lineWidth = 2.6;
      bCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);

      rCtx.strokeStyle = 'rgb(238, 238, 238)';
      rCtx.lineWidth = 2.6;
      rCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);
    }
  }

  // Soot / weather streaks like the night Colosseum
  for (let i = 0; i < 90; i++) {
    const sx = hash2(i, 1, 919) * size;
    const w = 3 + hash2(i, 2, 919) * 14;
    const h = 80 + hash2(i, 3, 919) * 280;
    const sy = hash2(i, 4, 919) * (size - h);
    const grad = cCtx.createLinearGradient(0, sy, 0, sy + h);
    grad.addColorStop(0, `rgba(22, 18, 16, ${darkStreakAlpha})`);
    grad.addColorStop(1, 'rgba(22, 18, 16, 0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(sx, sy, w, h);
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1.5);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1.5);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 1.5);

  return { map, bumpMap, roughnessMap };
}

function makeGreyBoardTexture(baseTex) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  if (baseTex && baseTex.image) {
    ctx.drawImage(baseTex.image, 0, 0, 256, 256);
  } else {
    ctx.fillStyle = '#b4b8bc';
    ctx.fillRect(0, 0, 256, 256);
  }

  for (let i = 0; i < 1200; i++) {
    const x = hash2(i, 1, 521) * 256;
    const y = hash2(i, 2, 521) * 256;
    ctx.fillStyle = i % 2 ? 'rgba(248, 250, 252, 0.11)' : 'rgba(20, 22, 26, 0.14)';
    ctx.fillRect(x, y, 3, 2);
  }

  ctx.strokeStyle = 'rgba(155, 162, 170, 0.5)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 248);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildBattlworld(arena) {
  const s = arena.scene;
  const showCrowd = true;
  let seed = 731;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  // --- NIGHT STADIUM LIGHTING & SHADOWS ---
  if (arena.renderer && arena.renderer.shadowMap) {
    arena.renderer.shadowMap.enabled = true;
    arena.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const keyLight = new THREE.DirectionalLight(0xffe4bd, 1.35);
  keyLight.position.set(18, 26, 16);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 4;
  keyLight.shadow.camera.far = 85;
  const bound = 24;
  keyLight.shadow.camera.left = -bound;
  keyLight.shadow.camera.right = bound;
  keyLight.shadow.camera.top = bound;
  keyLight.shadow.camera.bottom = -bound;
  keyLight.shadow.bias = -0.0004;
  s.add(keyLight);

  const moonRim = new THREE.DirectionalLight(0x6d93c4, 0.55);
  moonRim.position.set(-22, 16, -18);
  s.add(moonRim);

  const hemi = new THREE.HemisphereLight(0x3a475e, 0x241d17, 0.65);
  s.add(hemi);

  const stoneTex = makeTravertineTextures('#b5a388', 0.36);
  const darkStoneTex = makeTravertineTextures('#7c6e5c', 0.45);

  const stadiumMat = new THREE.MeshPhysicalMaterial({
    map: stoneTex.map,
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.32,
    roughnessMap: stoneTex.roughnessMap,
    roughness: 0.72,
    metalness: 0.1,
    clearcoat: 0.22,
    clearcoatRoughness: 0.48,
  });

  const seatingMat = new THREE.MeshPhysicalMaterial({
    map: darkStoneTex.map,
    bumpMap: darkStoneTex.bumpMap,
    bumpScale: 0.25,
    roughnessMap: darkStoneTex.roughnessMap,
    color: 0x9b8e7b,
    roughness: 0.82,
    metalness: 0.08,
    clearcoat: 0.12,
    clearcoatRoughness: 0.62,
  });

  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });

  const stadium = new THREE.Group();
  stadium.name = 'Colosseum Stadium';
  s.add(stadium);

  // --- OUTER PLAZA & ARENA FLOOR ---
  const plaza = arena.mesh(
    s,
    new THREE.CircleGeometry(46, 64),
    new THREE.MeshStandardMaterial({
      color: 0x2a2724,
      map: darkStoneTex.map,
      bumpMap: darkStoneTex.bumpMap,
      bumpScale: 0.2,
      roughness: 0.94,
      metalness: 0.05,
    })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = -0.78;
  plaza.receiveShadow = true;

  const arenaFloor = arena.mesh(
    s,
    new THREE.CylinderGeometry(8.2, 8.6, 0.75, 64),
    seatingMat
  );
  arenaFloor.position.set(0, -0.44, 0);
  arenaFloor.receiveShadow = true;

  // Podium wall around the board with arched portals
  const podiumWall = new THREE.Mesh(
    new THREE.CylinderGeometry(7.35, 7.55, 1.35, 48, 1, true),
    stadiumMat
  );
  podiumWall.position.set(0, 0.32, 0);
  podiumWall.material.side = THREE.DoubleSide;
  podiumWall.castShadow = podiumWall.receiveShadow = true;
  stadium.add(podiumWall);

  // --- STEPPED STADIUM SEATING BOWL (CAVEA) ---
  const seatRows = 7;
  const seatPositions = [];
  for (let r = 0; r < seatRows; r++) {
    const rad = 8.4 + r * 1.15;
    const y = 0.45 + r * 0.68;
    const tierRing = new THREE.Mesh(
      new THREE.CylinderGeometry(rad + 0.58, rad + 0.66, 0.68, 48, 1, true),
      seatingMat
    );
    tierRing.position.set(0, y, 0);
    tierRing.material.side = THREE.DoubleSide;
    tierRing.receiveShadow = true;
    stadium.add(tierRing);

    const benchCap = new THREE.Mesh(
      new THREE.TorusGeometry(rad + 0.28, 0.16, 6, 48),
      stadiumMat
    );
    benchCap.rotation.x = Math.PI / 2;
    benchCap.position.set(0, y + 0.34, 0);
    benchCap.castShadow = benchCap.receiveShadow = true;
    stadium.add(benchCap);

    // Collect seat anchors for instanced spectators
    const seatsInRow = 48 + r * 8;
    for (let k = 0; k < seatsInRow; k++) {
      if (random() < 0.62) {
        const a = (k / seatsInRow) * Math.PI * 2 + (random() - 0.5) * 0.04;
        seatPositions.push({
          x: Math.cos(a) * (rad + 0.28),
          y: y + 0.58,
          z: Math.sin(a) * (rad + 0.28),
          rotY: -a - Math.PI / 2,
          color: [0xd9d2c5, 0x8f3b2e, 0x3b526b, 0xb88b4a, 0x5c5852][Math.floor(random() * 5)],
        });
      }
    }
  }

  // --- 3-TIER ARCHED COLOSSEUM FACADE + ATTIC WALL ---
  const bays = 36;
  const facadeR = 16.4;
  const tiers = [
    { baseY: -0.5, h: 3.1, r: facadeR, dropChance: 0.05 },
    { baseY: 2.6,  h: 2.9, r: facadeR + 0.25, dropChance: 0.18 },
    { baseY: 5.5,  h: 2.5, r: facadeR + 0.5, dropChance: 0.38 },
  ];

  const pierGeo = new THREE.BoxGeometry(1.05, 1, 1.45);
  const lintelGeo = new THREE.BoxGeometry(1.0, 0.45, 1.55);
  const alive = tiers.map(() => Array(bays).fill(false));

  for (let t = 0; t < tiers.length; t++) {
    const tier = tiers[t];
    for (let i = 0; i < bays; i++) {
      const a = (i / bays) * Math.PI * 2;
      const supported = t === 0 || alive[t - 1][i];
      if (!supported && random() < 0.8) continue;

      // Keep one dramatic broken curve on the upper-right arc like the Colosseum
      const inRuinedArc = t >= 1 && a > 0.2 && a < 1.35 && random() < tier.dropChance * 1.6;
      if (inRuinedArc || (t > 0 && random() < tier.dropChance * 0.5)) continue;

      alive[t][i] = true;

      const pier = new THREE.Mesh(pierGeo, stadiumMat);
      pier.scale.y = tier.h;
      pier.position.set(Math.cos(a) * tier.r, tier.baseY + tier.h * 0.5, Math.sin(a) * tier.r);
      pier.rotation.y = -a + Math.PI / 2;
      pier.castShadow = pier.receiveShadow = true;
      stadium.add(pier);

      // Warm amber arch glow inside every 2nd bay
      if (i % 2 === 0 && t < 2) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lampMat);
        lamp.position.set(Math.cos(a) * (tier.r - 0.65), tier.baseY + tier.h * 0.65, Math.sin(a) * (tier.r - 0.65));
        stadium.add(lamp);
      }

      const nextIdx = (i + 1) % bays;
      const nextA = (nextIdx / bays) * Math.PI * 2;
      const midA = (a + nextA) * 0.5;
      const spanLen = 2 * tier.r * Math.sin(Math.PI / bays);

      const lintel = new THREE.Mesh(lintelGeo, stadiumMat);
      lintel.scale.x = spanLen * 1.04;
      lintel.position.set(Math.cos(midA) * tier.r, tier.baseY + tier.h - 0.22, Math.sin(midA) * tier.r);
      lintel.rotation.y = -midA + Math.PI / 2;
      lintel.castShadow = lintel.receiveShadow = true;
      stadium.add(lintel);
    }
  }

  // Attic wall segments with warm stadium uplights
  for (let i = 0; i < bays; i++) {
    if (!alive[2][i]) continue;
    const a = (i / bays) * Math.PI * 2;
    const attic = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.55, 1.25), seatingMat);
    attic.position.set(Math.cos(a) * (facadeR + 0.62), 8.75, Math.sin(a) * (facadeR + 0.62));
    attic.rotation.y = -a + Math.PI / 2;
    attic.castShadow = attic.receiveShadow = true;
    stadium.add(attic);
  }

  // --- RADIAL STAIRWAYS & STADIUM PROPS ---
  for (let sIdx = 0; sIdx < 8; sIdx++) {
    const a = (sIdx / 8) * Math.PI * 2;
    const stair = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, 8.2), stadiumMat);
    stair.position.set(Math.cos(a) * 12.2, 2.55, Math.sin(a) * 12.2);
    stair.rotation.y = -a + Math.PI / 2;
    stair.rotation.x = -0.34;
    stadium.add(stair);
  }

  // Podium shields & standards around the chess arena
  const shieldGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12);
  const shieldMat = new THREE.MeshPhysicalMaterial({ color: 0x8f3428, metalness: 0.45, roughness: 0.32, clearcoat: 0.5 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const shield = new THREE.Mesh(shieldGeo, shieldMat);
    shield.position.set(Math.cos(a) * 7.22, 0.58, Math.sin(a) * 7.22);
    shield.rotation.z = Math.PI / 2;
    shield.rotation.y = -a;
    stadium.add(shield);
  }

  // --- INSTANCED MINI SPECTATORS ---
  let crowd = null;
  if (showCrowd && seatPositions.length > 0) {
    const bodyGeo = new THREE.CapsuleGeometry(0.11, 0.22, 3, 5);
    const bodyMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.05 });
    crowd = new THREE.InstancedMesh(bodyGeo, bodyMat, seatPositions.length);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    seatPositions.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, p.rotY, 0);
      dummy.updateMatrix();
      crowd.setMatrixAt(i, dummy.matrix);
      col.setHex(p.color);
      crowd.setColorAt(i, col);
    });
    crowd.instanceMatrix.needsUpdate = true;
    if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
    stadium.add(crowd);
  }

  // --- GREYISH CHESS BOARD WITH SUBTLE STONE SHINE ---
  arena.ring(s, 5.29, 0.036, 0xb8bec6, 0.01);
  arena.ring(s, 5.42, 0.028, 0x7c828a, -0.05);

  const baseTileTex = arena.tileTexture();
  const texture = makeGreyBoardTexture(baseTileTex);
  arena.texture = texture;

  const mats = [
    new THREE.MeshPhysicalMaterial({
      color: 0xc4c8c6,
      map: texture,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.04,
      roughness: 0.44,
      metalness: 0.16,
      clearcoat: 0.34,
      clearcoatRoughness: 0.32,
    }),
    new THREE.MeshPhysicalMaterial({
      color: 0x484e58,
      map: texture,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.04,
      roughness: 0.48,
      metalness: 0.2,
      clearcoat: 0.38,
      clearcoatRoughness: 0.3,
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
    ctx.fillStyle = '#e7ecf0'; ctx.font = 'bold 54px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(numerals[i], 48, 48);
    const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
    const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    const a = i * Math.PI / 4;
    mark.position.set(5.02 * Math.cos(a), 0.105, 5.02 * Math.sin(a));
    mark.scale.set(0.30, 0.30, 1);
    mark.renderOrder = 3;
    s.add(mark);
  }

  // Four corner arena braziers with warm point lights
  const brazierLights = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const x = 6.35 * Math.cos(a), z = 6.35 * Math.sin(a);
    arena.cone(s, 0.18, 0.3, 0.62, 0x6b6459, x, 0.14, z, 8, 0.3);
    const flame = arena.mesh(s, new THREE.OctahedronGeometry(0.16), lampMat);
    flame.position.set(x, 0.68, z);
    flame.name = 'Royal brazier flame';

    const glow = new THREE.PointLight(0xffa445, 2.2, 16, 1.4);
    glow.position.set(x, 1.15, z);
    s.add(glow);
    brazierLights.push(glow);
  }

  return { stadium, plaza, crowd, keyLight, moonRim, brazierLights };
}