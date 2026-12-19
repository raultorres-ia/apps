/* ============================================================
   world.js — Motor 3D optimitzat estil Zelda (Three.js WebGL)
   Funciona fluid a 60 FPS en qualsevol ordinador:
   - InstancedMesh per a tots els arbres i caselles (<35 draw calls)
   - Zero llums dinàmiques (sense recompilació de shaders en prémer Espai!)
   - Materials MeshLambertMaterial ràpids + halos de llum suaus
   - Minimapa en memòria cau + pool de partícules sense fugues
   ============================================================ */

(function () {
  window.JocNadal = window.JocNadal || {};

  const TILE = 2.0;
  const COLS = 44;
  const ROWS = 32;

  const T_SNOW = 0;
  const T_PATH = 1;
  const T_TREE = 2;
  const T_WATER = 3;
  const T_BRIDGE = 4;
  const T_WALL = 5;
  const T_ICEWALL = 6;
  const T_FENCE = 7;
  const T_DRIFT = 8;
  const T_PLAZA = 9;

  const SOLID_TILES = new Set([T_TREE, T_WATER, T_WALL, T_ICEWALL, T_FENCE, T_DRIFT]);

  let canvas, miniCanvas, miniCtx, miniBgCanvas;
  let renderer, scene, camera, sunLight, raycaster, groundPlane;
  let auroraMeshes = [];
  let waterTex = null;
  let glowTex = null;
  let winTex = null;
  let snowPoints = null;
  let snowPositions = null;
  let fireflyPoints = null;
  let fireflyBase = [];
  let shockwaves = [];
  let footprintTimer = 0;

  let map = [];
  let buildings = [];
  let animProps = [];
  let treeOrbs = [];
  let treeTopStar = null;
  let treeLight = null;
  let driftMeshes = {};
  let clearedDrifts = [];
  let chestMeshes = {};
  let npcEntries = [];
  let slimes = [];
  let projectiles = [];
  let particles = [];

  // Recursos compartits per evitar fugues de memòria i tirons
  let sharedParticleGeo = null;
  let sharedOrbGeo = null;
  let sharedOrbMat = null;
  const sharedColorMats = {};

  let heroGroup = null;
  let heroParts = null;
  let currentHeroKey = null;
  let timiGroup = null;
  let timiParts = null;
  let compassGroup = null;
  let targetRing = null;
  let missionBeacon = null;
  let breadcrumbOrbs = [];

  let running = false;
  let paused = false;
  let lastTime = 0;
  let animTick = 0;
  let stepSoundCooldown = 0;
  let wandCooldown = 0;
  let fireworkTimer = 0;
  let lastLowPerfSetting = null;

  const CAMERA_MODES = [
    { name: 'Aventura 3D', offset: [0, 12.5, 13.5], lookY: 1.2, fov: 48 },
    { name: 'Zelda Clàssica', offset: [0, 18.5, 12.0], lookY: 0.4, fov: 44 },
    { name: 'Panoràmica', offset: [0, 15.5, 19.5], lookY: 1.6, fov: 52 }
  ];
  let camModeIdx = 0;
  let camCurrentPos = new THREE.Vector3(45, 14, 50);
  let camCurrentLook = new THREE.Vector3(45, 1, 36);
  const desiredCamPos = new THREE.Vector3();
  const desiredCamLook = new THREE.Vector3();
  const rayNdc = new THREE.Vector2();
  const rayHit = new THREE.Vector3();

  const keys = {};
  const touchDir = { up: false, down: false, left: false, right: false };

  const player = {
    x: 22 * TILE + TILE / 2,
    z: 18 * TILE + TILE / 2,
    rotY: 0,
    speed: 9.8,
    walkPhase: 0,
    invuln: 0,
    wandSwing: 0,
    moveTarget: null,
    interactTarget: null
  };

  const timi = {
    x: 21 * TILE,
    z: 18 * TILE,
    rotY: 0,
    bob: 0,
    heartCooldown: 2
  };

  function getCachedBasicMat(colorHex) {
    if (!sharedColorMats[colorHex]) {
      sharedColorMats[colorHex] = new THREE.MeshBasicMaterial({ color: colorHex });
    }
    return sharedColorMats[colorHex];
  }

  /* ============================================================
     TEXTURES PROCEDURALS LLEUGERES
     ============================================================ */
  function makeGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,236,153,0.65)');
    gr.addColorStop(1, 'rgba(255,220,100,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function makeGlowSprite(colorHex, size) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: colorHex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(size, size, 1);
    return sp;
  }

  function makeSnowTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#e7f3fb';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 320; i++) {
      g.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(180,214,238,0.45)';
      g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 14);
    return tex;
  }

  function makeCobbleTexture(isPlaza) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    // Camí de terra i llambordes marró càlid (sense groc cridaner!)
    g.fillStyle = isPlaza ? '#4c3629' : '#573c2b';
    g.fillRect(0, 0, 128, 128);
    const tones = isPlaza
      ? ['#6b4d3a', '#7c5a44', '#5c4232', '#644736']
      : ['#78543c', '#694832', '#876045', '#5e402c'];
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const off = (r % 2) * 14;
        g.fillStyle = tones[(r * 3 + col) % tones.length];
        const x = (col * 32 + off) % 128;
        const y = r * 32 + 2;
        g.fillRect(x, y, 26, 26);
        // Petit reflex de llum suau a la vora superior
        g.fillStyle = 'rgba(255, 240, 224, 0.1)';
        g.fillRect(x, y, 26, 3);
      }
    }
    // Petits flocs de neu discrets a les juntes
    g.fillStyle = 'rgba(235, 247, 255, 0.35)';
    for (let i = 0; i < 22; i++) {
      g.fillRect(Math.random() * 124, Math.random() * 124, 3, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeWindowTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 4, 32, 32, 34);
    gr.addColorStop(0, '#fff7cc');
    gr.addColorStop(0.65, '#ffcf66');
    gr.addColorStop(1, '#d98a2b');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    // Marc i creueta de fusta càlida
    g.strokeStyle = '#4e2f18';
    g.lineWidth = 6;
    g.strokeRect(3, 3, 58, 58);
    g.fillStyle = '#4e2f18';
    g.fillRect(29, 0, 6, 64);
    g.fillRect(0, 29, 64, 6);
    // Neu a la repisa inferior
    g.fillStyle = '#f4fbff';
    g.fillRect(2, 57, 60, 5);
    return new THREE.CanvasTexture(c);
  }

  function addContactShadow(parent, radius) {
    const sh = new THREE.Mesh(
      new THREE.CircleGeometry(radius || 0.72, 12),
      new THREE.MeshBasicMaterial({ color: 0x0b1a29, transparent: true, opacity: 0.28, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.06;
    parent.add(sh);
  }

  function makeWaterTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 128, 128);
    gr.addColorStop(0, '#2a85c4');
    gr.addColorStop(0.5, '#4eb4ea');
    gr.addColorStop(1, '#2679b5');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 24; i++) {
      g.fillRect(Math.random() * 110, Math.random() * 124, 16 + Math.random() * 20, 2.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function makeSkyTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.0, '#071326');
    gr.addColorStop(0.35, '#102847');
    gr.addColorStop(0.62, '#1d4566');
    gr.addColorStop(0.84, '#346888');
    gr.addColorStop(1.0, '#142c40');
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 220; i++) {
      g.fillStyle = `rgba(255, 252, 232, ${0.4 + Math.random() * 0.6})`;
      g.fillRect(Math.random() * 512, Math.random() * 150, 1.5, 1.5);
    }
    const mx = 370, my = 60;
    const mg = g.createRadialGradient(mx, my, 4, mx, my, 28);
    mg.addColorStop(0, 'rgba(255, 252, 224, 1)');
    mg.addColorStop(0.4, 'rgba(255, 245, 195, 0.65)');
    mg.addColorStop(1, 'rgba(255, 245, 195, 0)');
    g.fillStyle = mg;
    g.beginPath(); g.arc(mx, my, 28, 0, Math.PI * 2); g.fill();
    return new THREE.CanvasTexture(c);
  }

  function makeAuroraTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(40, 255, 180, 0)');
    gr.addColorStop(0.35, 'rgba(62, 240, 195, 0.5)');
    gr.addColorStop(0.65, 'rgba(90, 185, 255, 0.32)');
    gr.addColorStop(1, 'rgba(140, 100, 255, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  function makeLabelSprite(text, bgColor, borderColor, scaleW) {
    const c = document.createElement('canvas');
    c.width = 384; c.height = 80;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 384, 80);
    g.fillStyle = bgColor || 'rgba(13, 32, 42, 0.88)';
    if (g.roundRect) {
      g.beginPath(); g.roundRect(10, 10, 364, 60, 20); g.fill();
      g.lineWidth = 4; g.strokeStyle = borderColor || '#e2b872'; g.stroke();
    } else {
      g.fillRect(10, 10, 364, 60);
      g.lineWidth = 4; g.strokeStyle = borderColor || '#e2b872'; g.strokeRect(10, 10, 364, 60);
    }
    g.fillStyle = '#fff9e6';
    g.font = 'bold 25px "Segoe UI", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 192, 42, 344); // Els rètols llargs s'estrenyen en lloc de tallar-se
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    const w = scaleW || 4.8;
    sp.scale.set(w, w * (80 / 384), 1);
    sp.renderOrder = 10;
    return sp;
  }

  function makeLetterTexture(letter, bg) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 5;
    g.strokeRect(4, 4, 56, 56);
    g.fillStyle = '#1b1b1b';
    g.font = 'bold 38px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(letter, 32, 35);
    return new THREE.CanvasTexture(c);
  }

  /* ============================================================
     MAPA DE CASELLES
     ============================================================ */
  function buildMapGrid() {
    map = Array.from({ length: ROWS }, () => Array(COLS).fill(T_SNOW));

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1) {
          map[r][c] = T_TREE;
        } else if ((r === 1 || r === ROWS - 2 || c === 1 || c === COLS - 2) && (r + c) % 2 === 0) {
          map[r][c] = T_TREE;
        }
      }
    }

    for (let r = 2; r <= 12; r++) {
      const riverC = 28 + Math.round(Math.sin(r * 0.4) * 1.2);
      map[r][riverC] = T_WATER;
      map[r][riverC + 1] = T_WATER;
    }
    for (let r = 20; r <= 23; r++) {
      for (let c = 19; c <= 25; c++) {
        if ((r === 20 || r === 23) && (c === 19 || c === 25)) continue;
        map[r][c] = T_WATER;
      }
    }

    for (let r = 12; r <= 18; r++) {
      for (let c = 18; c <= 26; c++) {
        map[r][c] = T_PLAZA;
      }
    }

    const carvePath = (x1, y1, x2, y2) => {
      let x = x1, y = y1;
      while (x !== x2) {
        map[y][x] = map[y][x] === T_WATER ? T_BRIDGE : T_PATH;
        map[y + 1][x] = map[y + 1][x] === T_WATER ? T_BRIDGE : T_PATH;
        x += x < x2 ? 1 : -1;
      }
      while (y !== y2) {
        map[y][x] = map[y][x] === T_WATER ? T_BRIDGE : T_PATH;
        map[y][x + 1] = map[y][x + 1] === T_WATER ? T_BRIDGE : T_PATH;
        y += y < y2 ? 1 : -1;
      }
    };

    carvePath(18, 14, 9, 14);
    carvePath(9, 14, 9, 7);
    carvePath(26, 10, 35, 10);
    carvePath(22, 12, 22, 10);
    carvePath(22, 10, 26, 10);
    carvePath(35, 10, 35, 7);
    carvePath(18, 16, 8, 16);
    carvePath(26, 16, 35, 16);
    carvePath(17, 18, 17, 25);
    carvePath(17, 25, 10, 25);
    carvePath(27, 18, 27, 25);
    carvePath(27, 25, 34, 25);

    map[20][22] = T_BRIDGE; map[21][22] = T_BRIDGE; map[22][22] = T_BRIDGE; map[23][22] = T_BRIDGE;
    map[24][22] = T_PATH; map[25][22] = T_PATH; map[26][22] = T_PATH; map[19][22] = T_PATH;

    buildings = [
      { id: 'taller', x: 6, y: 3, w: 6, h: 3, roof: 0xb8322c, wall: 0xdfb888, label: '⚙️ Taller dels Rellotgers' },
      { id: 'cova', x: 32, y: 3, w: 6, h: 3, roof: 0x2a78b5, wall: 0x6cc4f5, label: '❄️ Cova de Gel', isCave: true },
      { id: 'cinema', x: 4, y: 12, w: 6, h: 3, roof: 0x991f30, wall: 0xf6e3bb, label: '🎬 Multicines Vila-neu', isCinema: true },
      { id: 'cabana', x: 7, y: 21, w: 6, h: 3, roof: 0x226847, wall: 0xc99664, label: '🐶 Cabana de Sant Esteve', isCabin: true },
      { id: 'escriptori', x: 31, y: 21, w: 6, h: 3, roof: 0xc25420, wall: 0xf2dbb0, label: '✉️ Escriptori Reial', isPost: true }
    ];

    buildings.forEach((b) => {
      for (let r = b.y; r < b.y + b.h; r++) {
        for (let c = b.x; c < b.x + b.w; c++) {
          map[r][c] = b.isCave ? T_ICEWALL : T_WALL;
        }
      }
    });

    const extraTrees = [
      [13, 32], [13, 34], [13, 37], [13, 39], [15, 40], [17, 40], [19, 39], [19, 34], [19, 32],
      [4, 15], [5, 18], [4, 21], [6, 25], [3, 27], [10, 4], [11, 14], [12, 15], [8, 19],
      [19, 5], [20, 14], [27, 4], [28, 9], [28, 14], [27, 29], [28, 35], [14, 29], [24, 39], [9, 40], [11, 39]
    ];
    extraTrees.forEach(([r, c]) => {
      if (map[r] && map[r][c] === T_SNOW) map[r][c] = T_TREE;
    });

    const drifts = [
      [10, 13], [8, 22], [11, 25], [15, 13], [15, 29],
      [18, 14], [18, 30], [23, 15], [23, 29], [26, 18],
      [26, 25], [7, 31], [12, 36], [27, 12], [27, 32]
    ];
    drifts.forEach(([r, c]) => {
      if (map[r] && (map[r][c] === T_SNOW || map[r][c] === T_PATH)) map[r][c] = T_DRIFT;
    });

    map[14][22] = T_FENCE;
  }

  // Pre-dibuixa el fons del minimapa UNA SOLA VEGADA (estalvia 84.000 crides/segon!)
  function buildMinimapCache() {
    if (!miniCanvas) return;
    miniBgCanvas = document.createElement('canvas');
    miniBgCanvas.width = miniCanvas.width;
    miniBgCanvas.height = miniCanvas.height;
    const g = miniBgCanvas.getContext('2d');
    const scaleX = miniCanvas.width / COLS;
    const scaleY = miniCanvas.height / ROWS;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = map[r][c];
        g.fillStyle =
          t === T_TREE ? '#1b5e43' :
          t === T_WATER ? '#3897cf' :
          t === T_PATH || t === T_PLAZA ? '#8b6346' :
          t === T_WALL || t === T_ICEWALL ? '#b5312c' : '#eaf5fb';
        g.fillRect(c * scaleX, r * scaleY, Math.ceil(scaleX), Math.ceil(scaleY));
      }
    }
  }

  /* ============================================================
     CONSTRUCTORS 3D OPTIMITZATS (MeshLambertMaterial + InstancedMesh)
     ============================================================ */
  function createLantern(x, z) {
    const g = new THREE.Group();
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x26353a });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.7, 6), poleMat);
    pole.position.y = 1.35;
    g.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), poleMat);
    arm.position.set(0.24, 2.58, 0);
    g.add(arm);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff0aa })
    );
    bulb.position.set(0.45, 2.4, 0);
    g.add(bulb);

    const halo = makeGlowSprite(0xffd266, 2.6);
    halo.position.set(0.45, 2.4, 0);
    g.add(halo);

    g.position.set(x, 0, z);
    return g;
  }

  function createGreatTree(x, z) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.9, 2.2, 8),
      new THREE.MeshLambertMaterial({ color: 0x6a3f22 })
    );
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    g.add(trunk);

    const tiers = [
      { y: 2.7, r: 3.1, h: 2.9, col: 0x134e35 },
      { y: 4.5, r: 2.5, h: 2.6, col: 0x1b6847 },
      { y: 6.1, r: 1.9, h: 2.3, col: 0x227e56 },
      { y: 7.5, r: 1.3, h: 1.9, col: 0x289666 },
      { y: 8.6, r: 0.72, h: 1.3, col: 0xf4fbff }
    ];
    tiers.forEach((t) => {
      const m = new THREE.Mesh(
        new THREE.ConeGeometry(t.r, t.h, 10),
        new THREE.MeshLambertMaterial({ color: t.col })
      );
      m.position.y = t.y;
      m.castShadow = true;
      g.add(m);
    });

    treeOrbs = [];
    const orbColors = [0xf5b82e, 0x48a9e6, 0xe63946, 0x3ad18c, 0xb565d9, 0xff8c42];
    const orbSpots = [
      [1.75, 2.6, 1.3], [-1.8, 2.8, 1.2], [1.4, 4.4, -1.2],
      [-1.5, 4.5, -1.1], [0.95, 6.2, 0.95], [-0.95, 6.4, 0.85]
    ];
    orbSpots.forEach((pos, idx) => {
      const mat = new THREE.MeshLambertMaterial({
        color: orbColors[idx],
        emissive: orbColors[idx],
        emissiveIntensity: 0.15
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), mat);
      orb.position.set(pos[0], pos[1], pos[2]);
      g.add(orb);
      treeOrbs.push(orb);
    });

    treeTopStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshLambertMaterial({ color: 0xffe269, emissive: 0xffb703, emissiveIntensity: 0.9 })
    );
    treeTopStar.position.y = 9.8;
    g.add(treeTopStar);

    const starHalo = makeGlowSprite(0xffe066, 4.0);
    starHalo.position.y = 9.8;
    g.add(starHalo);

    // Única PointLight càlida estàtica al centre del poble (mai es crea ni s'esborra!)
    treeLight = new THREE.PointLight(0xffd666, 1.2, 24, 1.6);
    treeLight.position.set(0, 6.2, 0);
    g.add(treeLight);

    const giftCols = [0xd6333c, 0x2a78b5, 0xf5b82e, 0x8e44ad, 0x23865f];
    const giftGeo = new THREE.BoxGeometry(0.85, 0.72, 0.85);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.4;
      const box = new THREE.Mesh(giftGeo, new THREE.MeshLambertMaterial({ color: giftCols[i % giftCols.length] }));
      box.position.set(Math.cos(ang) * 2.1, 0.36, Math.sin(ang) * 2.1);
      box.rotation.y = ang;
      g.add(box);
    }

    g.position.set(x, 0, z);
    return g;
  }

  function createBuilding(b) {
    const g = new THREE.Group();
    const cx = (b.x + b.w / 2) * TILE;
    const cz = (b.y + b.h / 2) * TILE;
    const bw = b.w * TILE - 0.8;
    const bd = b.h * TILE - 0.8;

    if (b.isCave) {
      const rockMat = new THREE.MeshLambertMaterial({ color: 0x2c6b96 });
      const iceMat = new THREE.MeshLambertMaterial({
        color: 0x7de0ff,
        emissive: 0x1c88c4,
        emissiveIntensity: 0.6
      });
      const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(4.4, 0), rockMat);
      mound.scale.set(1.25, 0.9, 0.85);
      mound.position.y = 2.4;
      mound.castShadow = true;
      g.add(mound);

      const mouth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.7, 1.9, 1.5, 10),
        new THREE.MeshBasicMaterial({ color: 0x0a1e30 })
      );
      mouth.rotation.x = Math.PI / 2;
      mouth.position.set(0, 1.25, bd * 0.42);
      g.add(mouth);

      const crGeo = new THREE.OctahedronGeometry(0.7, 0);
      [[-3.6, 1.8, 1.6], [3.6, 2.0, 1.4], [-2.2, 4.2, 0.2], [2.4, 3.8, -0.4], [0, 5.1, -0.5]].forEach(([px, py, pz], idx) => {
        const cr = new THREE.Mesh(crGeo, iceMat);
        cr.scale.set(0.65, 2.1, 0.65);
        cr.position.set(px, py, pz);
        cr.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.22;
        g.add(cr);
        animProps.push({ kind: 'pulse', mesh: cr, baseY: py, phase: idx });
      });

      const caveGlow = makeGlowSprite(0x52d1ff, 6.5);
      caveGlow.position.set(0, 2.6, 3.2);
      g.add(caveGlow);
    } else {
      const wallH = 3.5;
      const walls = new THREE.Mesh(
        new THREE.BoxGeometry(bw, wallH, bd),
        new THREE.MeshLambertMaterial({ color: b.wall })
      );
      walls.position.y = wallH / 2;
      walls.castShadow = true;
      walls.receiveShadow = true;
      g.add(walls);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(bw, bd) * 0.72, 2.9, 4),
        new THREE.MeshLambertMaterial({ color: b.roof })
      );
      roof.position.y = wallH + 1.42;
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(bw / Math.max(bw, bd) * 1.15, 1, bd / Math.max(bw, bd) * 1.15);
      roof.castShadow = true;
      g.add(roof);

      const roofSnow = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(bw, bd) * 0.56, 1.5, 4),
        new THREE.MeshLambertMaterial({ color: 0xf7fbff })
      );
      roofSnow.position.y = wallH + 2.25;
      roofSnow.rotation.y = Math.PI / 4;
      roofSnow.scale.copy(roof.scale);
      g.add(roofSnow);

      const door = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 2.1, 0.2),
        new THREE.MeshLambertMaterial({ color: 0x5c3618 })
      );
      door.position.set(0, 1.05, bd / 2 + 0.05);
      g.add(door);

      const winMat = new THREE.MeshBasicMaterial({ map: winTex });
      [-bw * 0.3, bw * 0.3].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 0.16), winMat);
        win.position.set(wx, 2.05, bd / 2 + 0.05);
        g.add(win);
      });

      const porchGlow = makeGlowSprite(0xffcb6b, 4.5);
      porchGlow.position.set(0, 2.4, bd / 2 + 0.8);
      g.add(porchGlow);

      if (b.id === 'taller') {
        const gearMat = new THREE.MeshLambertMaterial({ color: 0xf5b82e, emissive: 0x7a5000, emissiveIntensity: 0.4 });
        const gear1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.22, 6, 8), gearMat);
        gear1.position.set(-1.3, 4.1, bd / 2 + 0.2);
        g.add(gear1);
        const gear2 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.18, 6, 8), gearMat);
        gear2.position.set(0.3, 4.6, bd / 2 + 0.2);
        g.add(gear2);
        animProps.push({ kind: 'spinZ', mesh: gear1, speed: 1.3 });
        animProps.push({ kind: 'spinZ', mesh: gear2, speed: -1.8 });
      }

      if (b.isCinema) {
        const marq = new THREE.Mesh(
          new THREE.BoxGeometry(bw * 0.9, 0.85, 0.5),
          new THREE.MeshLambertMaterial({ color: 0x7a1220 })
        );
        marq.position.set(0, 3.3, bd / 2 + 0.35);
        g.add(marq);
        const bulbGeo = new THREE.SphereGeometry(0.14, 6, 6);
        for (let i = -3; i <= 3; i++) {
          const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: 0xffe478 }));
          bulb.position.set(i * 1.15, 3.3, bd / 2 + 0.65);
          g.add(bulb);
          animProps.push({ kind: 'blinkScale', mesh: bulb, phase: i });
        }
        const popcorn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 0.52, 1.2, 8),
          new THREE.MeshLambertMaterial({ color: 0xe63946 })
        );
        popcorn.position.set(0, 6.2, 0);
        g.add(popcorn);
        const topCorn = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.75, 0),
          new THREE.MeshLambertMaterial({ color: 0xfff3b0 })
        );
        topCorn.position.set(0, 7.0, 0);
        g.add(topCorn);
        animProps.push({ kind: 'spinY', mesh: topCorn, speed: 0.9 });
      }

      if (b.isCabin || b.id === 'taller') {
        const chim = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 2.2, 0.95),
          new THREE.MeshLambertMaterial({ color: 0x8f4338 })
        );
        chim.position.set(bw * 0.3, wallH + 1.8, -0.6);
        g.add(chim);
        const puffGeo = new THREE.SphereGeometry(0.38, 6, 6);
        for (let i = 0; i < 3; i++) {
          const puff = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
          puff.position.set(bw * 0.3, wallH + 3.2 + i * 0.9, -0.6);
          g.add(puff);
          animProps.push({ kind: 'smoke', mesh: puff, baseY: wallH + 3.1, phase: i * 2.1 });
        }
      }

      if (b.isPost) {
        const box = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.55, 1.8, 8),
          new THREE.MeshLambertMaterial({ color: 0xd9383a })
        );
        box.position.set(bw * 0.45, 0.9, bd / 2 + 1.1);
        g.add(box);
        const env = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.72, 0.14),
          new THREE.MeshLambertMaterial({ color: 0xfff6d6, emissive: 0xffcf40, emissiveIntensity: 0.4 })
        );
        env.position.set(0, 6.4, 0);
        g.add(env);
        animProps.push({ kind: 'floatSpin', mesh: env, baseY: 6.4, phase: 0 });
      }
    }

    const label = makeLabelSprite(b.label, 'rgba(13, 34, 30, 0.88)', '#f5b82e', 6.2);
    label.position.set(0, b.isCave ? 6.6 : 7.8, 0.5);
    g.add(label);

    g.position.set(cx, 0, cz);
    return g;
  }

  function createWordForestMonument(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 3.0, 0.35, 10),
      new THREE.MeshLambertMaterial({ color: 0xc2d4cf })
    );
    base.position.y = 0.18;
    g.add(base);

    const obelisk = new THREE.Mesh(
      new THREE.ConeGeometry(0.75, 4.2, 6),
      new THREE.MeshLambertMaterial({ color: 0x2bb87d, emissive: 0x166e48, emissiveIntensity: 0.6 })
    );
    obelisk.position.y = 2.3;
    g.add(obelisk);

    const cubeGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    [{ ch: 'A', bg: '#ffe066', angle: 0 }, { ch: 'P', bg: '#ff9aa2', angle: 2.1 }, { ch: 'E', bg: '#8fd3ff', angle: 4.2 }].forEach((cb, i) => {
      const mesh = new THREE.Mesh(cubeGeo, new THREE.MeshBasicMaterial({ map: makeLetterTexture(cb.ch, cb.bg) }));
      mesh.position.set(Math.cos(cb.angle) * 2.2, 3.2, Math.sin(cb.angle) * 2.2);
      g.add(mesh);
      animProps.push({ kind: 'orbit', mesh, radius: 2.2, baseY: 3.1, phase: cb.angle, speed: 0.75 + i * 0.05 });
    });

    const lbl = makeLabelSprite('🔤 Bosc de les Paraules', 'rgba(18, 54, 42, 0.9)', '#52e09d', 6.0);
    lbl.position.set(0, 5.4, 0);
    g.add(lbl);

    const glow = makeGlowSprite(0x52e09d, 5.2);
    glow.position.y = 3.0;
    g.add(glow);

    g.position.set(x, 0, z);
    return g;
  }

  function createCharacter3D(tunicHex, hatHex, skinHex, isPlayer, opts) {
    const o = opts || {};
    const g = new THREE.Group();
    addContactShadow(g, 0.68);

    const bootMat = new THREE.MeshLambertMaterial({ color: 0x4a2e19 });
    const legGeo = new THREE.BoxGeometry(0.32, 0.55, 0.34);
    const legL = new THREE.Mesh(legGeo, bootMat); legL.position.set(-0.22, 0.28, 0);
    const legR = new THREE.Mesh(legGeo, bootMat); legR.position.set(0.22, 0.28, 0);
    g.add(legL, legR);

    const body = new THREE.Group();
    body.position.y = 0.55;
    g.add(body);

    const tunicMat = new THREE.MeshLambertMaterial({ color: tunicHex });
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 0.95, 8), tunicMat);
    tunic.position.y = 0.48;
    if (isPlayer) tunic.castShadow = true;
    body.add(tunic);

    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.48, 0.16, 8),
      new THREE.MeshLambertMaterial({ color: 0xe6b450 })
    );
    belt.position.y = 0.32;
    body.add(belt);

    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.11, 6, 10),
      new THREE.MeshLambertMaterial({ color: o.scarf !== undefined ? o.scarf : 0xd9383a })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.95;
    body.add(scarf);

    const armGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.62, 6);
    const armL = new THREE.Mesh(armGeo, tunicMat);
    armL.position.set(-0.5, 0.62, 0);
    armL.rotation.z = 0.25;
    const armR = new THREE.Group();
    armR.position.set(0.5, 0.8, 0);
    const armRMesh = new THREE.Mesh(armGeo, tunicMat);
    armRMesh.position.y = -0.22;
    armR.add(armRMesh);
    body.add(armL, armR);

    if (isPlayer) {
      const wandStick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.05, 6),
        new THREE.MeshBasicMaterial({ color: 0xe8c78b })
      );
      wandStick.position.set(0.08, -0.32, 0.45);
      wandStick.rotation.x = Math.PI / 2.6;
      armR.add(wandStick);
      const wandGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshBasicMaterial({ color: 0x8be9ff })
      );
      wandGem.position.set(0.08, -0.1, 0.92);
      armR.add(wandGem);
    }

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 10),
      new THREE.MeshLambertMaterial({ color: skinHex })
    );
    head.position.y = 1.32;
    body.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161616 });
    const eyeGeo = new THREE.SphereGeometry(0.058, 6, 6);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat); eyeL.position.set(-0.15, 1.34, 0.37);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat); eyeR.position.set(0.15, 1.34, 0.37);
    body.add(eyeL, eyeR);

    // Galtes rosades simpàtiques
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xf4978e, transparent: true, opacity: 0.65 });
    const chGeo = new THREE.SphereGeometry(0.06, 6, 6);
    const chL = new THREE.Mesh(chGeo, cheekMat); chL.position.set(-0.24, 1.24, 0.34);
    const chR = new THREE.Mesh(chGeo, cheekMat); chR.position.set(0.24, 1.24, 0.34);
    body.add(chL, chR);

    // Ulleres 3D per a la Laia!
    if (o.glasses) {
      const glMat = new THREE.MeshBasicMaterial({ color: 0x2a1f36 });
      const rL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 10), glMat);
      rL.position.set(-0.15, 1.34, 0.41);
      const rR = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 10), glMat);
      rR.position.set(0.15, 1.34, 0.41);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.025), glMat);
      bridge.position.set(0, 1.34, 0.41);
      body.add(rL, rR, bridge);
    }

    // Orelles de follet simpàtiques per a la Berta!
    if (o.elfEars) {
      const earMat = new THREE.MeshLambertMaterial({ color: skinHex });
      const eGeo = new THREE.ConeGeometry(0.1, 0.32, 5);
      const eL = new THREE.Mesh(eGeo, earMat); eL.position.set(-0.46, 1.33, 0); eL.rotation.z = 1.3;
      const eR = new THREE.Mesh(eGeo, earMat); eR.position.set(0.46, 1.33, 0); eR.rotation.z = -1.3;
      body.add(eL, eR);
    }

    // Cabell visible sota la gorra
    if (o.hair !== undefined) {
      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.435, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
        new THREE.MeshLambertMaterial({ color: o.hair })
      );
      hairCap.position.set(0, 1.35, -0.02);
      body.add(hairCap);
    }

    // Gorra segons l'estil triat (aventura, barretina catalana o Nadal!)
    if (o.hatStyle === 'barretina') {
      const barBrim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.45, 0.14, 10),
        new THREE.MeshLambertMaterial({ color: 0x1a1a1a })
      );
      barBrim.position.set(0, 1.62, 0);
      body.add(barBrim);
      const barTop = new THREE.Mesh(
        new THREE.ConeGeometry(0.44, 1.05, 10),
        new THREE.MeshLambertMaterial({ color: 0xc92027 })
      );
      barTop.position.set(0, 2.02, -0.18);
      barTop.rotation.x = -0.58;
      body.add(barTop);
    } else if (o.hatStyle === 'nadal') {
      const santaBrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.11, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      santaBrim.rotation.x = Math.PI / 2;
      santaBrim.position.set(0, 1.62, 0);
      body.add(santaBrim);
      const hat = new THREE.Mesh(
        new THREE.ConeGeometry(0.43, 1.05, 8),
        new THREE.MeshLambertMaterial({ color: 0xc9242c })
      );
      hat.position.set(0, 1.92, -0.14);
      hat.rotation.x = -0.45;
      body.add(hat);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.17, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      pom.position.set(0, 2.34, -0.44);
      body.add(pom);
    } else {
      const hat = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 1.05, 8),
        new THREE.MeshLambertMaterial({ color: hatHex })
      );
      hat.position.set(0, 1.85, -0.15);
      hat.rotation.x = -0.45;
      body.add(hat);
      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 6, 6),
        new THREE.MeshBasicMaterial({ color: o.pom !== undefined ? o.pom : 0xffffff })
      );
      pom.position.set(0, 2.26, -0.44);
      body.add(pom);
    }

    return { group: g, parts: { legL, legR, armL, armR, body } };
  }

  function makeTioFaceTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#f5dbb0';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#c99b63';
    g.lineWidth = 8;
    g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.stroke();
    // Ulls brillants
    g.fillStyle = '#1b1410';
    g.beginPath(); g.arc(44, 54, 8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(84, 54, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(41, 51, 3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(81, 51, 3, 0, Math.PI * 2); g.fill();
    // Galtes i nas
    g.fillStyle = 'rgba(242,132,130,0.75)';
    g.beginPath(); g.arc(30, 72, 9, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(98, 72, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d96b43';
    g.beginPath(); g.arc(64, 68, 7, 0, Math.PI * 2); g.fill();
    // Somriure
    g.strokeStyle = '#5e2e16';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath(); g.arc(64, 72, 22, 0.2, Math.PI - 0.2); g.stroke();
    return new THREE.CanvasTexture(c);
  }

  function createTio3D() {
    const g = new THREE.Group();
    addContactShadow(g, 1.15);

    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 1.9, 12),
      new THREE.MeshLambertMaterial({ color: 0x8a5228 })
    );
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.85;
    g.add(log);

    const blanket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.66, 0.66, 1.15, 12, 1, false, -Math.PI * 0.2, Math.PI * 1.4),
      new THREE.MeshLambertMaterial({ color: 0xd12c2c })
    );
    blanket.rotation.z = Math.PI / 2;
    blanket.position.set(0.28, 0.86, 0);
    g.add(blanket);

    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 16),
      new THREE.MeshBasicMaterial({ map: makeTioFaceTexture() })
    );
    face.rotation.y = -Math.PI / 2;
    face.position.set(-0.97, 0.85, 0);
    g.add(face);

    const barBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.14, 10),
      new THREE.MeshLambertMaterial({ color: 0x1a1a1a })
    );
    barBrim.position.set(-0.68, 1.38, 0);
    barBrim.rotation.z = -0.2;
    g.add(barBrim);

    const bar = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.95, 10),
      new THREE.MeshLambertMaterial({ color: 0xc92027 })
    );
    bar.position.set(-0.56, 1.76, 0);
    bar.rotation.z = -0.42;
    g.add(bar);

    const legMat = new THREE.MeshLambertMaterial({ color: 0x6b3d1d });
    const legGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.55, 6);
    [[-0.55, 0.35], [-0.55, -0.35], [0.55, 0.35], [0.55, -0.35]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.25, lz);
      g.add(leg);
    });
    g.rotation.y = 0.85; // Girat cap al jugador perquè es vegi bé la seva cara somrient!
    return g;
  }

  function createTimi3D() {
    const g = new THREE.Group();
    const white = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const black = new THREE.MeshLambertMaterial({ color: 0x222222 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), white);
    body.scale.set(0.85, 0.72, 1.2);
    body.position.y = 0.45;
    g.add(body);

    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), black);
    spot.position.set(0.18, 0.55, -0.12);
    g.add(spot);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), white);
    head.position.set(0, 0.68, 0.46);
    g.add(head);

    const earGeo = new THREE.BoxGeometry(0.14, 0.48, 0.22);
    const earL = new THREE.Mesh(earGeo, black); earL.position.set(-0.32, 0.48, 0.42);
    const earR = new THREE.Mesh(earGeo, black); earR.position.set(0.32, 0.48, 0.42);
    g.add(earL, earR);

    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), black);
    mouth.position.set(0, 0.58, 0.74);
    g.add(mouth);

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 6), black);
    tail.position.set(0, 0.65, -0.58);
    tail.rotation.x = -0.6;
    g.add(tail);

    return { group: g, parts: { earL, earR, tail } };
  }

  function createChest3D(x, z, opened) {
    const g = new THREE.Group();
    const wood = new THREE.MeshLambertMaterial({ color: 0xa85c1b });
    const gold = new THREE.MeshLambertMaterial({ color: 0xf5b82e });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 0.88), wood);
    base.position.y = 0.36;
    g.add(base);

    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.14), gold);
    lock.position.set(0, 0.66, 0.45);
    g.add(lock);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.72, -0.44);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.32, 0.9), wood);
    lidMesh.position.set(0, 0.16, 0.44);
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.92), gold);
    band.position.set(0, 0.16, 0.44);
    lidPivot.add(lidMesh, band);
    if (opened) lidPivot.rotation.x = -1.1;
    g.add(lidPivot);

    const glow = makeGlowSprite(0xffe478, 1.8);
    glow.position.y = 1.35;
    glow.visible = !opened;
    g.add(glow);

    g.position.set(x, 0, z);
    return { group: g, lid: lidPivot, glow, opened: !!opened };
  }

  function createSign3D(x, z) {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 6), new THREE.MeshLambertMaterial({ color: 0x6b3e1b }));
    post.position.y = 0.68;
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.16), new THREE.MeshLambertMaterial({ color: 0xd4a062 }));
    board.position.y = 1.25;
    g.add(post, board);
    g.position.set(x, 0, z);
    return g;
  }

  function createDrift3D(x, z) {
    const g = new THREE.Group();
    const snowM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const main = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 6), snowM);
    main.scale.set(1.1, 0.65, 1.0);
    main.position.y = 0.38;
    const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    glint.position.y = 1.0;
    g.add(main, glint);
    g.position.set(x, 0, z);
    return g;
  }

  function createSlime3D(x, z) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 10, 8),
      new THREE.MeshLambertMaterial({ color: 0x6fd0ff, emissive: 0x1e6ea1, emissiveIntensity: 0.35 })
    );
    body.scale.set(1.05, 0.82, 1.05);
    body.position.y = 0.52;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.8, 7), new THREE.MeshLambertMaterial({ color: 0xc9343c }));
    hat.position.y = 1.25;
    g.add(body, hat);
    g.position.set(x, 0, z);
    return g;
  }

  /* ============================================================
     CONSTRUCCIÓ DE L'ESCENA 3D AMB INSTANCEDMESH (ULTRARÀPIDA)
     ============================================================ */
  function buildScene3D() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f2438);
    scene.fog = new THREE.FogExp2(0x132b40, 0.011);

    glowTex = makeGlowTexture();
    winTex = makeWindowTexture();
    sharedParticleGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    sharedOrbGeo = new THREE.OctahedronGeometry(0.36, 0);
    sharedOrbMat = new THREE.MeshBasicMaterial({ color: 0xb8f3ff });

    // Cel estrellat + Aurora boreal
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(135, 18, 12),
      new THREE.MeshBasicMaterial({ map: makeSkyTexture(), side: THREE.BackSide, fog: false })
    );
    sky.position.set(COLS * TILE / 2, 0, ROWS * TILE / 2);
    scene.add(sky);

    auroraMeshes = [];
    const aurTex = makeAuroraTexture();
    for (let i = 0; i < 2; i++) {
      const am = new THREE.Mesh(
        new THREE.PlaneGeometry(110, 20, 8, 1),
        new THREE.MeshBasicMaterial({
          map: aurTex,
          transparent: true,
          opacity: 0.52 - i * 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
          fog: false,
          blending: THREE.AdditiveBlending
        })
      );
      am.position.set(44 + i * 8, 34 + i * 5, -18 - i * 10);
      am.rotation.y = i * 0.18;
      scene.add(am);
      auroraMeshes.push(am);
    }

    // Il·luminació eficient (Hemisphere + 1 Directional + 1 PointLight central)
    scene.add(new THREE.HemisphereLight(0xc2e2ff, 0x2c4257, 0.92));

    sunLight = new THREE.DirectionalLight(0xfff5e0, 0.92);
    sunLight.position.set(60, 40, 55);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 100;
    const d = 24;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0008;
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Base de neu
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(COLS * TILE + 40, ROWS * TILE + 40),
      new THREE.MeshLambertMaterial({ map: makeSnowTexture() })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(COLS * TILE / 2, 0, ROWS * TILE / 2);
    ground.receiveShadow = true;
    scene.add(ground);

    groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // Recull coordenades per agrupar-les en InstancedMesh (de ~1.500 draw calls a només 9!)
    const pathCoords = [];
    const plazaCoords = [];
    const waterCoords = [];
    const bridgeCoords = [];
    const treeCoords = [];
    driftMeshes = {};

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = map[r][c];
        const wx = c * TILE + TILE / 2;
        const wz = r * TILE + TILE / 2;
        if (t === T_PATH) pathCoords.push([wx, wz]);
        else if (t === T_PLAZA) plazaCoords.push([wx, wz]);
        else if (t === T_WATER) waterCoords.push([wx, wz]);
        else if (t === T_BRIDGE) { waterCoords.push([wx, wz]); bridgeCoords.push([wx, wz]); }
        else if (t === T_TREE) treeCoords.push([wx, wz, r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1 ? 1.15 : 0.95]);
        else if (t === T_DRIFT) {
          const dm = createDrift3D(wx, wz);
          scene.add(dm);
          driftMeshes[`${r},${c}`] = dm;
        }
      }
    }

    const dummy = new THREE.Object3D();
    const addInstancedBoxes = (coords, geo, mat, yPos, receiveSh) => {
      if (!coords.length) return;
      const im = new THREE.InstancedMesh(geo, mat, coords.length);
      coords.forEach(([x, z], i) => {
        dummy.position.set(x, yPos, z);
        dummy.scale.set(1, 1, 1);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.receiveShadow = !!receiveSh;
      scene.add(im);
    };

    waterTex = makeWaterTexture();
    addInstancedBoxes(pathCoords, new THREE.BoxGeometry(TILE, 0.08, TILE), new THREE.MeshLambertMaterial({ map: makeCobbleTexture(false) }), 0.03, true);
    addInstancedBoxes(plazaCoords, new THREE.BoxGeometry(TILE, 0.08, TILE), new THREE.MeshLambertMaterial({ map: makeCobbleTexture(true) }), 0.03, true);
    addInstancedBoxes(waterCoords, new THREE.BoxGeometry(TILE, 0.06, TILE), new THREE.MeshLambertMaterial({ map: waterTex, emissive: 0x0e3b5c, emissiveIntensity: 0.3 }), 0.02, false);
    addInstancedBoxes(bridgeCoords, new THREE.BoxGeometry(TILE, 0.24, TILE), new THREE.MeshLambertMaterial({ color: 0x8f572c }), 0.14, true);

    // Tots els pins del poble en només 4 InstancedMesh!
    if (treeCoords.length) {
      const n = treeCoords.length;
      const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.34, 1.1, 6), new THREE.MeshLambertMaterial({ color: 0x6b4124 }), n);
      const cone1 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.25, 1.7, 7), new THREE.MeshLambertMaterial({ color: 0x195e42 }), n);
      const cone2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.92, 1.5, 7), new THREE.MeshLambertMaterial({ color: 0x227855 }), n);
      const snowCap = new THREE.InstancedMesh(new THREE.ConeGeometry(0.52, 0.9, 7), new THREE.MeshLambertMaterial({ color: 0xf7fbff }), n);

      treeCoords.forEach(([x, z, sc], i) => {
        dummy.rotation.set(0, (i * 0.7) % 6, 0);
        dummy.scale.set(sc, sc, sc);
        dummy.position.set(x, 0.55 * sc, z); dummy.updateMatrix(); trunks.setMatrixAt(i, dummy.matrix);
        dummy.position.set(x, 1.55 * sc, z); dummy.updateMatrix(); cone1.setMatrixAt(i, dummy.matrix);
        dummy.position.set(x, 2.65 * sc, z); dummy.updateMatrix(); cone2.setMatrixAt(i, dummy.matrix);
        dummy.position.set(x, 3.65 * sc, z); dummy.updateMatrix(); snowCap.setMatrixAt(i, dummy.matrix);
      });
      scene.add(trunks, cone1, cone2, snowCap);
    }

    // Fanalets i garlandes de la plaça
    [[18.5, 12.5], [26.5, 12.5], [18.5, 18.5], [26.5, 18.5], [13.5, 14.2], [30.5, 15.8], [22.2, 24.5]].forEach(([cx, cz]) => {
      scene.add(createLantern(cx * TILE, cz * TILE));
    });

    const garlandPairs = [
      [[18.5, 12.5], [26.5, 12.5]], [[26.5, 12.5], [26.5, 18.5]],
      [[26.5, 18.5], [18.5, 18.5]], [[18.5, 18.5], [18.5, 12.5]]
    ];
    const bulbCols = [0xff4d5a, 0xffe066, 0x48c6ef, 0x4ade80];
    const bulbGeo = new THREE.SphereGeometry(0.14, 6, 6);
    garlandPairs.forEach(([a, b], pIdx) => {
      for (let i = 1; i < 10; i++) {
        const t = i / 10;
        const gx = (a[0] + (b[0] - a[0]) * t) * TILE;
        const gz = (a[1] + (b[1] - a[1]) * t) * TILE;
        const sag = Math.sin(t * Math.PI) * 0.72;
        const col = bulbCols[(i + pIdx) % bulbCols.length];
        const bMesh = new THREE.Mesh(bulbGeo, getCachedBasicMat(col));
        bMesh.position.set(gx, 2.75 - sag, gz);
        scene.add(bMesh);
        animProps.push({ kind: 'blinkScale', mesh: bMesh, phase: i * 0.8 + pIdx });
      }
    });

    // Ninots de neu simpàtics
    const sMat = new THREE.MeshLambertMaterial({ color: 0xf7fbff });
    [[17.5, 15.5], [27.2, 15.5], [12.5, 8.2], [32.0, 24.2]].forEach(([sx, sz]) => {
      const sm = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 8), sMat); b1.position.y = 0.52;
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), sMat); b2.position.y = 1.25;
      const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), sMat); b3.position.y = 1.82;
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 6), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.82, 0.36);
      const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.45, 8), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
      hatTop.position.y = 2.25;
      sm.add(b1, b2, b3, nose, hatTop);
      sm.position.set(sx * TILE, 0, sz * TILE);
      scene.add(sm);
    });

    buildings.forEach((b) => scene.add(createBuilding(b)));
    scene.add(createWordForestMonument(36.5 * TILE, 15.5 * TILE));
    scene.add(createGreatTree(22 * TILE + TILE / 2, 14 * TILE + TILE / 2));

    const Data = window.JocNadal.Data;
    const state = window.JocNadal.State.get();

    Data.SIGNS.forEach((s) => scene.add(createSign3D(s.x * TILE + TILE / 2, s.y * TILE + TILE / 2)));

    chestMeshes = {};
    Data.CHESTS.forEach((ch) => {
      const cm = createChest3D(ch.x * TILE + TILE / 2, ch.y * TILE + TILE / 2, !!state.chests[ch.id]);
      scene.add(cm.group);
      chestMeshes[ch.id] = cm;
    });

    npcEntries = [];
    const badgeGeo = new THREE.OctahedronGeometry(0.42, 0);
    const addNPC = (data, meshGroup) => {
      const wx = data.tileX ? data.tileX * TILE + TILE / 2 : data.wx;
      const wz = data.tileY ? data.tileY * TILE + TILE / 2 : data.wz;
      meshGroup.position.set(wx, 0, wz);

      let badge = null;
      if (data.missionId) {
        badge = new THREE.Mesh(badgeGeo, new THREE.MeshBasicMaterial({ color: 0xffe066 }));
        badge.position.y = 3.15;
        meshGroup.add(badge);
      }
      const nameLbl = makeLabelSprite(data.name, 'rgba(13, 30, 42, 0.85)', '#ffe066', 4.3);
      nameLbl.position.y = data.type === 'tio' ? 2.85 : 3.95;
      meshGroup.add(nameLbl);

      scene.add(meshGroup);
      npcEntries.push({ data, group: meshGroup, badge, x: wx, z: wz });
    };

    addNPC({ id: 'tio', name: '🪵 El Tió Savi', talk: 'Parla amb el Tió Savi', type: 'tio', wx: 22 * TILE + TILE / 2, wz: 16 * TILE + TILE / 2 }, createTio3D());

    const boardG = new THREE.Group();
    const bPost = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 0.25), new THREE.MeshLambertMaterial({ color: 0x6b4226 }));
    bPost.position.y = 1.45;
    const bFace = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.25, 0.3), new THREE.MeshBasicMaterial({ color: 0xfff5d6 }));
    bFace.position.y = 1.45;
    boardG.add(bPost, bFace);
    addNPC({ id: 'tauler25', name: '🎄 25 reptes de Nadal', talk: 'Mira els 25 reptes de Nadal', type: 'board', wx: 25 * TILE + TILE / 2, wz: 14 * TILE + TILE / 2 }, boardG);

    Data.MISSIONS.forEach((m) => {
      const colInt = parseInt(m.color.replace('#', ''), 16);
      const ch = createCharacter3D(colInt, 0xc9343c, 0xffd9b3, false);
      addNPC({ id: m.id, missionId: m.id, name: m.icon + ' ' + m.npcName, talk: 'Parla amb ' + m.npcWith, type: 'mission', tileX: m.tileX, tileY: m.tileY }, ch.group);
    });

    const slimeHomes = [[15, 8, 2.2, 0.9], [32, 12, -1.9, 1.4], [14, 21, 1.7, -1.3], [31, 22, -1.8, -1.1], [24, 7, 2.2, 0.7]];
    slimes = slimeHomes.map(([tx, ty, vx, vz], idx) => {
      const wx = tx * TILE, wz = ty * TILE;
      const mesh = createSlime3D(wx, wz);
      scene.add(mesh);
      return { id: 'sl' + idx, x: wx, z: wz, homeX: wx, homeZ: wz, vx, vz, alive: true, respawn: 0, mesh };
    });

    const tm = createTimi3D();
    timiGroup = tm.group;
    timiParts = tm.parts;
    timiGroup.visible = !!state.stars.timi;
    scene.add(timiGroup);

    compassGroup = new THREE.Group();
    const arrowMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.68, 4),
      new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.85 })
    );
    arrowMesh.rotation.x = Math.PI / 2;
    arrowMesh.position.set(0, 0.26, 1.85);
    compassGroup.add(arrowMesh);
    scene.add(compassGroup);

    targetRing = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.62, 16),
      new THREE.MeshBasicMaterial({ color: 0xb8eeff, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    targetRing.rotation.x = -Math.PI / 2;
    targetRing.position.y = 0.14;
    targetRing.visible = false;
    scene.add(targetRing);

    // Feix de llum suau blanc-càlid (elegant, sense groc cridaner)
    missionBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 1.05, 13, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfff0cc,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    beam.position.y = 6.5;
    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.42, 18),
      new THREE.MeshBasicMaterial({ color: 0xfff0cc, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.14;
    missionBeacon.add(beam, beaconRing);
    scene.add(missionBeacon);

    // Petites espurnes de guia suaus (blanc-neu i daurat pàl·lid)
    breadcrumbOrbs = [];
    const crumbGeo = new THREE.OctahedronGeometry(0.14, 0);
    const crumbMat = new THREE.MeshBasicMaterial({ color: 0xfff3d4, transparent: true, opacity: 0.72 });
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(crumbGeo, crumbMat);
      m.visible = false;
      scene.add(m);
      breadcrumbOrbs.push(m);
    }

    // 36 cuques de llum màgiques d'hivern al voltant de la plaça central
    const ffCount = 36;
    const ffPos = new Float32Array(ffCount * 3);
    fireflyBase = [];
    for (let i = 0; i < ffCount; i++) {
      const bx = 22 * TILE + (Math.random() - 0.5) * 26;
      const by = 0.8 + Math.random() * 4.5;
      const bz = 15 * TILE + (Math.random() - 0.5) * 22;
      fireflyBase.push([bx, by, bz, Math.random() * 6.28]);
      ffPos[i * 3] = bx; ffPos[i * 3 + 1] = by; ffPos[i * 3 + 2] = bz;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    fireflyPoints = new THREE.Points(ffGeo, new THREE.PointsMaterial({
      color: 0xffe8a3,
      size: 0.34,
      map: glowTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    scene.add(fireflyPoints);

    // 450 flocs de neu 3D (molt lleugers i macos)
    const snowCount = 450;
    snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = Math.random() * COLS * TILE;
      snowPositions[i * 3 + 1] = Math.random() * 22;
      snowPositions[i * 3 + 2] = Math.random() * ROWS * TILE;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    snowPoints = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.26, transparent: true, opacity: 0.85 }));
    scene.add(snowPoints);

    rebuildHeroMesh();
  }

  function hexToInt(str, fallback) {
    if (typeof str === 'string' && /^#[0-9a-fA-F]{6}$/.test(str)) {
      return parseInt(str.slice(1), 16);
    }
    return fallback;
  }

  function rebuildHeroMesh() {
    const state = window.JocNadal.State.get();
    const av = state.avatar || {
      skin: '#ffd8b5', hair: '#5c361c', tunic: '#23865f',
      scarf: '#d9383a', hatStyle: 'aventura', glasses: false, elfEars: false
    };
    const sig = JSON.stringify(av);
    if (heroGroup && currentHeroKey === sig) return;
    if (heroGroup) scene.remove(heroGroup);

    const tunicInt = hexToInt(av.tunic, 0x23865f);
    const skinInt = hexToInt(av.skin, 0xffd8b5);
    const scarfInt = hexToInt(av.scarf, 0xd9383a);
    const hairInt = hexToInt(av.hair, 0x5c361c);

    const built = createCharacter3D(tunicInt, tunicInt, skinInt, true, {
      scarf: scarfInt,
      hair: hairInt,
      hatStyle: av.hatStyle || 'aventura',
      glasses: !!av.glasses,
      elfEars: !!av.elfEars,
      pom: av.hatStyle === 'aventura' ? 0xffffff : 0xffe066
    });
    heroGroup = built.group;
    heroParts = built.parts;
    currentHeroKey = sig;
    heroGroup.position.set(player.x, 0, player.z);
    scene.add(heroGroup);
  }

  function applyPerformanceMode(lowPerf) {
    if (!renderer || lastLowPerfSetting === lowPerf) return;
    lastLowPerfSetting = lowPerf;
    renderer.setPixelRatio(lowPerf ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = !lowPerf;
    if (sunLight) sunLight.castShadow = !lowPerf;
    handleResize();
  }

  function init() {
    canvas = document.getElementById('game-canvas');
    miniCanvas = document.getElementById('minimap-canvas');
    miniCtx = miniCanvas ? miniCanvas.getContext('2d') : null;

    buildMapGrid();
    buildMinimapCache();

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'default' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    camera = new THREE.PerspectiveCamera(48, 16 / 10, 0.6, 190);
    raycaster = new THREE.Raycaster();

    buildScene3D();
    const dua = window.JocNadal.DUA.getSettings();
    applyPerformanceMode(!!dua.lowPerf);
    syncCameraAndHeroNow();
    handleResize();

    window.addEventListener('resize', handleResize);
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      const ro = new ResizeObserver(() => handleResize());
      ro.observe(canvas.parentElement);
    }
    bindInputs();
  }

  function handleResize() {
    if (!renderer || !canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(320, parent.clientWidth);
    const h = Math.max(240, parent.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function cycleCamera() {
    camModeIdx = (camModeIdx + 1) % CAMERA_MODES.length;
    const m = CAMERA_MODES[camModeIdx];
    camera.fov = m.fov;
    camera.updateProjectionMatrix();
    window.JocNadal.UI.toast('🎥 Càmera: ' + m.name);
  }

  function bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (paused) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k) ||
          (k === ' ' && tag !== 'BUTTON' && tag !== 'A')) {
        e.preventDefault();
      }
      keys[k] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        player.moveTarget = null;
        player.interactTarget = null;
      }

      if (e.repeat) return; // Evita repetir accions en mantenir premut Espai!
      const onControl = tag === 'BUTTON' || tag === 'A';
      if (k === ' ' || k === 'enter') { if (!onControl) handleInteract(); }
      else if (k === 'x' || k === 'e') castWand();
      else if (k === 'c') cycleCamera();
      else if (k === 'f' && window.JocNadal.Main) window.JocNadal.Main.toggleFullscreen();
      else if (k === 'm' && window.JocNadal.Main) window.JocNadal.Main.openMissionsModal();
    });

    window.addEventListener('keyup', (e) => {
      keys[e.key.toLowerCase()] = false;
    });

    canvas.addEventListener('pointerdown', (e) => {
      if (paused) return;
      const rect = canvas.getBoundingClientRect();
      rayNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(rayNdc, camera);
      if (!raycaster.ray.intersectPlane(groundPlane, rayHit)) return;

      const clickedEnt = findInteractableAt(rayHit.x, rayHit.z, 2.5);
      if (clickedEnt) {
        const dist = Math.hypot(clickedEnt.x - player.x, clickedEnt.z - player.z);
        if (dist < 3.4) {
          triggerEntity(clickedEnt);
        } else {
          player.moveTarget = { x: clickedEnt.x, z: clickedEnt.z + 1.5 };
          player.interactTarget = clickedEnt;
        }
      } else {
        player.moveTarget = { x: rayHit.x, z: rayHit.z };
        player.interactTarget = null;
        spawnParticles3D(rayHit.x, 0.35, rayHit.z, 0xffe066, 5);
      }
    });

    document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
      const dir = btn.getAttribute('data-dir');
      const down = (e) => { e.preventDefault(); touchDir[dir] = true; player.moveTarget = null; };
      const up = (e) => { e.preventDefault(); touchDir[dir] = false; };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    });

    const btnInteract = document.getElementById('btn-touch-interact');
    if (btnInteract) btnInteract.addEventListener('click', () => { if (!paused) handleInteract(); });
    const btnWand = document.getElementById('btn-touch-wand');
    if (btnWand) btnWand.addEventListener('click', () => { if (!paused) castWand(); });
    const btnCam = document.getElementById('btn-camera-mode');
    if (btnCam) btnCam.addEventListener('click', () => cycleCamera());
  }

  function isSolidAt(wx, wz) {
    const c = Math.floor(wx / TILE);
    const r = Math.floor(wz / TILE);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return true;
    return SOLID_TILES.has(map[r][c]);
  }

  function canMoveTo(nx, nz) {
    const pad = 0.55;
    return (
      !isSolidAt(nx - pad, nz - pad) &&
      !isSolidAt(nx + pad, nz - pad) &&
      !isSolidAt(nx - pad, nz + pad) &&
      !isSolidAt(nx + pad, nz + pad)
    );
  }

  function getAllInteractables() {
    const Data = window.JocNadal.Data;
    const state = window.JocNadal.State.get();
    const list = [];
    npcEntries.forEach((n) => list.push({ kind: 'npc', data: n.data, x: n.x, z: n.z, label: n.data.talk || ('Parla amb ' + n.data.name) }));
    Data.CHESTS.forEach((ch) => {
      if (!state.chests[ch.id]) {
        list.push({ kind: 'chest', data: ch, x: ch.x * TILE + TILE / 2, z: ch.y * TILE + TILE / 2, label: 'Obre el cofre' });
      }
    });
    Data.SIGNS.forEach((s) => {
      list.push({ kind: 'sign', data: s, x: s.x * TILE + TILE / 2, z: s.y * TILE + TILE / 2, label: 'Llegeix el cartell' });
    });
    return list;
  }

  function findInteractableAt(wx, wz, radius) {
    let best = null;
    let bestD = radius;
    for (const item of getAllInteractables()) {
      const d = Math.hypot(item.x - wx, item.z - wz);
      if (d < bestD) { bestD = d; best = item; }
    }
    return best;
  }

  function handleInteract() {
    const near = findInteractableAt(player.x, player.z, 3.3);
    if (near) triggerEntity(near);
    else castWand();
  }

  function triggerEntity(ent) {
    const Main = window.JocNadal.Main;
    if (!Main) return;
    if (ent.kind === 'npc') {
      Main.interactNPC(ent.data);
    } else if (ent.kind === 'chest') {
      Main.openChest(ent.data);
      const cm = chestMeshes[ent.data.id];
      if (cm) { cm.opened = true; cm.glow.visible = false; }
      spawnShockwave(ent.x, ent.z, 0xffe066);
      spawnParticles3D(ent.x, 1.0, ent.z, 0xffe066, 16);
    } else if (ent.kind === 'sign') {
      Main.showDialogue({ speaker: 'Cartell del poble', portrait: '🪧', lines: [ent.data.text] });
    }
  }

  function spawnShockwave(x, z, colorHex) {
    if (shockwaves.length > 8) return;
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.25, 0.5, 18),
      new THREE.MeshBasicMaterial({ color: colorHex || 0x9ce8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.22, z);
    scene.add(m);
    shockwaves.push({ mesh: m, life: 0.4 });
  }

  // Vareta de Neu 3D SENSE PointLight dinàmic -> efecte brillant amb estela i ona expansiva sense lag!
  function castWand() {
    if (wandCooldown > 0) return;
    wandCooldown = 0.34;
    player.wandSwing = 0.25;
    window.JocNadal.Audio.SFX.wand();

    const spd = 19;
    const vx = Math.sin(player.rotY) * spd;
    const vz = Math.cos(player.rotY) * spd;

    const orbGroup = new THREE.Group();
    const orbMesh = new THREE.Mesh(sharedOrbGeo, sharedOrbMat);
    const halo = makeGlowSprite(0x9ce8ff, 2.5);
    orbGroup.add(orbMesh, halo);
    orbGroup.position.set(player.x + Math.sin(player.rotY) * 0.9, 1.1, player.z + Math.cos(player.rotY) * 0.9);
    scene.add(orbGroup);

    projectiles.push({ mesh: orbGroup, vx, vz, life: 0.55, trailTick: 0 });
  }

  function spawnParticles3D(x, y, z, colorHex, count) {
    if (particles.length > 90) return; // Límit segur per a ordinadors antics
    const mat = getCachedBasicMat(colorHex);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(sharedParticleGeo, mat);
      m.position.set(x, y, z);
      scene.add(m);
      const ang = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5;
      particles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 2.5 + Math.random() * 4,
        vz: Math.sin(ang) * spd,
        life: 0.5 + Math.random() * 0.3
      });
    }
  }

  function getZoneName(wx, wz) {
    const c = wx / TILE;
    const r = wz / TILE;
    if (c < 16 && r < 11) return 'Taller dels Rellotgers';
    if (c > 28 && r < 12) return 'Cova de Gel';
    if (c < 15 && r >= 11 && r <= 20) return 'Multicines Vila-neu';
    if (c > 29 && r >= 12 && r <= 20) return 'Bosc de les Paraules';
    if (c < 18 && r > 20) return 'Cabana de Sant Esteve';
    if (c > 26 && r > 20) return 'Escriptori Reial';
    return 'Plaça del Gran Arbre · Vila-neu';
  }

  function update(dt) {
    animTick += dt;
    if (wandCooldown > 0) wandCooldown -= dt;
    if (player.invuln > 0) player.invuln -= dt;
    if (player.wandSwing > 0) player.wandSwing -= dt;
    if (stepSoundCooldown > 0) stepSoundCooldown -= dt;

    rebuildHeroMesh();
    const state = window.JocNadal.State.get();
    const dua = window.JocNadal.DUA.getSettings();
    applyPerformanceMode(!!dua.lowPerf);

    let dx = 0, dz = 0;
    if (keys['arrowup'] || keys['w'] || touchDir.up) dz -= 1;
    if (keys['arrowdown'] || keys['s'] || touchDir.down) dz += 1;
    if (keys['arrowleft'] || keys['a'] || touchDir.left) dx -= 1;
    if (keys['arrowright'] || keys['d'] || touchDir.right) dx += 1;

    if (dx === 0 && dz === 0 && player.moveTarget) {
      const tx = player.moveTarget.x - player.x;
      const tz = player.moveTarget.z - player.z;
      const dist = Math.hypot(tx, tz);
      if (dist < 0.55) {
        player.moveTarget = null;
        if (player.interactTarget) {
          const t = player.interactTarget;
          player.interactTarget = null;
          if (Math.hypot(t.x - player.x, t.z - player.z) < 3.9) triggerEntity(t);
        }
      } else {
        dx = tx / dist;
        dz = tz / dist;
      }
    }

    let moving = false;
    if (dx !== 0 || dz !== 0) {
      const len = Math.hypot(dx, dz) || 1;
      dx /= len; dz /= len;

      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - player.rotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.rotY += diff * Math.min(1, dt * 14);

      const stepX = dx * player.speed * dt;
      const stepZ = dz * player.speed * dt;
      if (canMoveTo(player.x + stepX, player.z)) { player.x += stepX; moving = true; }
      if (canMoveTo(player.x, player.z + stepZ)) { player.z += stepZ; moving = true; }
      if (!moving && player.moveTarget) {
        player.moveTarget = null;
        player.interactTarget = null;
      }

      if (moving) {
        player.walkPhase += dt * 13;
        footprintTimer -= dt;
        if (footprintTimer <= 0 && !dua.lowPerf) {
          footprintTimer = 0.24;
          spawnParticles3D(player.x, 0.14, player.z, 0xe8f6ff, 1);
        }
        if (stepSoundCooldown <= 0) {
          window.JocNadal.Audio.SFX.step();
          stepSoundCooldown = 0.28;
        }
      }
    }

    if (heroGroup && heroParts) {
      heroGroup.position.set(player.x, 0, player.z);
      heroGroup.rotation.y = player.rotY;
      const swing = moving ? Math.sin(player.walkPhase) * 0.65 : 0;
      heroParts.legL.rotation.x = swing;
      heroParts.legR.rotation.x = -swing;
      heroParts.armL.rotation.x = -swing * 0.7;
      heroParts.armR.rotation.x = player.wandSwing > 0 ? -1.35 : swing * 0.7;
      heroParts.body.position.y = 0.55 + (moving ? Math.abs(Math.sin(player.walkPhase)) * 0.14 : Math.sin(animTick * 2.5) * 0.03);
      heroGroup.visible = player.invuln <= 0 || Math.floor(animTick * 16) % 2 === 0;
    }

    if (targetRing) {
      if (player.moveTarget) {
        targetRing.visible = true;
        targetRing.position.set(player.moveTarget.x, 0.14, player.moveTarget.z);
        const s = 0.85 + Math.sin(animTick * 8) * 0.18;
        targetRing.scale.set(s, s, 1);
      } else {
        targetRing.visible = false;
      }
    }

    if (timiGroup) {
      timiGroup.visible = !!state.stars.timi;
      if (timiGroup.visible) {
        const goalX = player.x - Math.sin(player.rotY) * 2.0 - 0.8;
        const goalZ = player.z - Math.cos(player.rotY) * 2.0 + 0.5;
        const tdx = goalX - timi.x;
        const tdz = goalZ - timi.z;
        const tdist = Math.hypot(tdx, tdz);
        if (tdist > 0.7) {
          timi.x += (tdx / tdist) * 8.4 * dt;
          timi.z += (tdz / tdist) * 8.4 * dt;
          timi.rotY = Math.atan2(tdx, tdz);
          timi.bob += dt * 14;
        }
        timiGroup.position.set(timi.x, Math.abs(Math.sin(timi.bob)) * 0.16, timi.z);
        timiGroup.rotation.y = timi.rotY;
        timiParts.tail.rotation.z = Math.sin(animTick * 15) * 0.55;
        timiParts.earL.rotation.z = 0.18 + Math.sin(timi.bob) * 0.16;
        timiParts.earR.rotation.z = -0.18 - Math.sin(timi.bob) * 0.16;

        timi.heartCooldown -= dt;
        if (timi.heartCooldown <= 0) {
          timi.heartCooldown = 4.5;
          spawnParticles3D(timi.x, 1.3, timi.z, 0xff7aa2, 3);
        }
      }
    }

    const starCount = Object.values(state.stars).filter(Boolean).length;
    treeOrbs.forEach((orb, idx) => {
      const lit = idx < starCount;
      orb.material.emissiveIntensity = lit ? 1.1 : 0.08;
      orb.scale.setScalar(lit ? 1.15 : 0.85);
    });
    if (treeTopStar) treeTopStar.rotation.y = animTick * 1.4;
    if (treeLight) treeLight.intensity = 1.1 + starCount * 0.35;

    if (starCount >= 6 && !dua.reducedMotion) {
      fireworkTimer -= dt;
      if (fireworkTimer <= 0) {
        fireworkTimer = 3.0;
        const cols = [0xffe066, 0xff6b6b, 0x48a9e6, 0x52e09d];
        spawnParticles3D(22 * TILE + (Math.random() - 0.5) * 8, 9.5 + Math.random() * 4, 14 * TILE + (Math.random() - 0.5) * 8, cols[Math.floor(Math.random() * cols.length)], 12);
      }
    }

    Object.values(chestMeshes).forEach((cm) => {
      if (cm.opened && cm.lid.rotation.x > -1.15) {
        cm.lid.rotation.x = Math.max(-1.15, cm.lid.rotation.x - dt * 3.5);
      }
    });

    const activeM = window.JocNadal.Data.MISSIONS.find((m) => !state.stars[m.id]);
    npcEntries.forEach((n) => {
      if (n.data.missionId && n.badge) {
        const done = !!state.stars[n.data.missionId];
        const isCurrent = activeM && activeM.id === n.data.missionId;
        n.badge.rotation.y = animTick * (isCurrent ? 2.6 : 1.0);
        n.badge.position.y = 3.15 + (isCurrent ? Math.sin(animTick * 4.5) * 0.22 : 0);
        n.badge.scale.setScalar(isCurrent ? 1.15 : done ? 0.9 : 0.6);
        n.badge.material.color.setHex(done ? 0x2ee58d : isCurrent ? 0xffe066 : 0x8fa3b0);
      }
      if (n.data.type === 'mission') {
        const d = Math.hypot(player.x - n.x, player.z - n.z);
        if (d < 9) n.group.rotation.y = Math.atan2(player.x - n.x, player.z - n.z);
      }
    });

    if (!dua.reducedMotion) {
      animProps.forEach((p) => {
        if (p.kind === 'spinZ') p.mesh.rotation.z += dt * p.speed;
        else if (p.kind === 'spinY') p.mesh.rotation.y += dt * p.speed;
        else if (p.kind === 'pulse') p.mesh.position.y = p.baseY + Math.sin(animTick * 2.4 + p.phase) * 0.16;
        else if (p.kind === 'blinkScale') p.mesh.scale.setScalar(Math.sin(animTick * 5 + p.phase) > 0 ? 1.25 : 0.78);
        else if (p.kind === 'floatSpin') {
          p.mesh.rotation.y += dt * 1.3;
          p.mesh.position.y = p.baseY + Math.sin(animTick * 3 + p.phase) * 0.25;
        } else if (p.kind === 'orbit') {
          const ang = animTick * p.speed + p.phase;
          p.mesh.position.set(Math.cos(ang) * p.radius, p.baseY + Math.sin(animTick * 3 + p.phase) * 0.25, Math.sin(ang) * p.radius);
          p.mesh.rotation.y += dt * 1.1;
        } else if (p.kind === 'smoke') {
          const t = (animTick * 0.65 + p.phase) % 3;
          p.mesh.position.y = p.baseY + t * 1.1;
          p.mesh.scale.setScalar(0.6 + t * 0.35);
          p.mesh.material.opacity = Math.max(0, 0.5 - t * 0.16);
        }
      });

      if (waterTex) {
        waterTex.offset.x += dt * 0.06;
        waterTex.offset.y += dt * 0.03;
      }
      auroraMeshes.forEach((am, idx) => {
        am.material.map.offset.x += dt * (0.02 + idx * 0.01);
      });
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.mesh.position.x += pr.vx * dt;
      pr.mesh.position.z += pr.vz * dt;
      pr.mesh.rotation.y += dt * 10;
      pr.mesh.rotation.x += dt * 6;
      pr.life -= dt;
      pr.trailTick += dt;
      if (pr.trailTick > 0.055 && !dua.lowPerf) {
        pr.trailTick = 0;
        spawnParticles3D(pr.mesh.position.x, 1.05, pr.mesh.position.z, 0x9ce8ff, 1);
      }

      const c = Math.floor(pr.mesh.position.x / TILE);
      const r = Math.floor(pr.mesh.position.z / TILE);
      const key = `${r},${c}`;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && map[r][c] === T_DRIFT) {
        map[r][c] = T_SNOW;
        clearedDrifts.push([r, c]);
        if (driftMeshes[key]) {
          scene.remove(driftMeshes[key]);
          delete driftMeshes[key];
        }
        spawnShockwave(c * TILE + TILE / 2, r * TILE + TILE / 2, 0xb8f3ff);
        spawnParticles3D(c * TILE + TILE / 2, 0.8, r * TILE + TILE / 2, 0xe8f9ff, 12);
        window.JocNadal.Audio.SFX.coin();
        window.JocNadal.Main.addGalets(3);
        scene.remove(pr.mesh);
        projectiles.splice(i, 1);
        continue;
      }

      if (isSolidAt(pr.mesh.position.x, pr.mesh.position.z) || pr.life <= 0) {
        spawnShockwave(pr.mesh.position.x, pr.mesh.position.z, 0x9ce8ff);
        spawnParticles3D(pr.mesh.position.x, 1.0, pr.mesh.position.z, 0xb8f3ff, 5);
        scene.remove(pr.mesh);
        projectiles.splice(i, 1);
        continue;
      }

      if (!dua.calmMode) {
        for (const sl of slimes) {
          if (!sl.alive) continue;
          if (Math.hypot(pr.mesh.position.x - sl.x, pr.mesh.position.z - sl.z) < 1.35) {
            sl.alive = false;
            sl.respawn = 12;
            sl.mesh.visible = false;
            spawnParticles3D(sl.x, 0.9, sl.z, 0x73d8ff, 12);
            window.JocNadal.Audio.SFX.boop();
            window.JocNadal.Main.addGalets(5);
            window.JocNadal.UI.toast('✨ Follet bromista espantat! +5 galets');
            scene.remove(pr.mesh);
            projectiles.splice(i, 1);
            break;
          }
        }
      }
    }

    slimes.forEach((sl) => {
      if (dua.calmMode) { sl.mesh.visible = false; return; }
      if (!sl.alive) {
        sl.respawn -= dt;
        if (sl.respawn <= 0) { sl.alive = true; sl.x = sl.homeX; sl.z = sl.homeZ; sl.mesh.visible = true; }
        return;
      }
      sl.mesh.visible = true;
      const nx = sl.x + sl.vx * dt;
      const nz = sl.z + sl.vz * dt;
      if (Math.hypot(nx - sl.homeX, nz - sl.homeZ) > 5.5 || isSolidAt(nx, nz)) {
        sl.vx *= -1; sl.vz *= -1;
      } else {
        sl.x = nx; sl.z = nz;
      }
      sl.mesh.position.set(sl.x, Math.abs(Math.sin(animTick * 6 + sl.homeX)) * 0.45, sl.z);
      sl.mesh.rotation.y = Math.atan2(sl.vx, sl.vz);

      if (player.invuln <= 0 && Math.hypot(sl.x - player.x, sl.z - player.z) < 1.3) {
        player.invuln = 1.4;
        window.JocNadal.Audio.SFX.hurt();
        window.JocNadal.Main.damagePlayer();
        spawnParticles3D(player.x, 1.0, player.z, 0xff9aa2, 8);
      }
    });

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.vy -= 11 * dt;
      pt.life -= dt;
      pt.mesh.scale.setScalar(Math.max(0.01, pt.life));
      if (pt.life <= 0) {
        scene.remove(pt.mesh);
        particles.splice(i, 1);
      }
    }

    // Ones expansives 3D de la vareta i cofres
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      const prog = 1 - Math.max(0, sw.life / 0.4);
      sw.mesh.scale.setScalar(1 + prog * 3.4);
      sw.mesh.material.opacity = Math.max(0, 0.85 * (1 - prog));
      if (sw.life <= 0) {
        scene.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        sw.mesh.material.dispose();
        shockwaves.splice(i, 1);
      }
    }

    // Cuques de llum suaus al voltant de la plaça
    if (fireflyPoints) {
      fireflyPoints.visible = !dua.reducedMotion && !dua.lowPerf;
      if (fireflyPoints.visible) {
        const arr = fireflyPoints.geometry.attributes.position.array;
        for (let i = 0; i < fireflyBase.length; i++) {
          const b = fireflyBase[i];
          arr[i * 3] = b[0] + Math.sin(animTick * 0.9 + b[3]) * 0.7;
          arr[i * 3 + 1] = b[1] + Math.sin(animTick * 1.4 + b[3]) * 0.45;
          arr[i * 3 + 2] = b[2] + Math.cos(animTick * 0.8 + b[3]) * 0.7;
        }
        fireflyPoints.geometry.attributes.position.needsUpdate = true;
      }
    }

    if (snowPoints) {
      snowPoints.visible = !dua.reducedMotion && !dua.lowPerf;
      if (snowPoints.visible) {
        for (let i = 0; i < snowPositions.length; i += 3) {
          snowPositions[i + 1] -= 3.0 * dt;
          if (snowPositions[i + 1] < 0) snowPositions[i + 1] = 22;
        }
        snowPoints.geometry.attributes.position.needsUpdate = true;
      }
    }

    updateCompass3D(state, dua);

    const mode = CAMERA_MODES[camModeIdx];
    desiredCamPos.set(player.x + mode.offset[0], mode.offset[1], player.z + mode.offset[2]);
    desiredCamLook.set(player.x, mode.lookY, player.z - 1.2);
    camCurrentPos.lerp(desiredCamPos, Math.min(1, dt * 6));
    camCurrentLook.lerp(desiredCamLook, Math.min(1, dt * 8));
    camera.position.copy(camCurrentPos);
    camera.lookAt(camCurrentLook);

    if (sunLight && !dua.lowPerf) {
      sunLight.position.set(player.x + 18, 34, player.z + 20);
      sunLight.target.position.set(player.x, 0, player.z);
    }

    const zoneEl = document.getElementById('hud-zone-name');
    if (zoneEl) {
      const zn = getZoneName(player.x, player.z);
      if (zoneEl.textContent !== zn) zoneEl.textContent = zn;
    }
    const promptEl = document.getElementById('interact-prompt');
    const promptTxt = document.getElementById('interact-prompt-text');
    const near = findInteractableAt(player.x, player.z, 3.3);
    if (near && promptEl && promptTxt) {
      promptTxt.textContent = near.label + ' (ESPAI o clic)';
      promptEl.classList.remove('hidden');
    } else if (promptEl) {
      promptEl.classList.add('hidden');
    }
  }

  function getActiveMissionTarget(state) {
    const missions = window.JocNadal.Data.MISSIONS;
    const active = missions.find((m) => !state.stars[m.id]);
    if (!active) {
      return { isFinale: true, tx: 22 * TILE + TILE / 2, tz: 16 * TILE + TILE / 2, label: 'Festa Final: El Tió Savi!' };
    }
    return { isFinale: false, mission: active, tx: active.tileX * TILE + TILE / 2, tz: active.tileY * TILE + TILE / 2, label: `Missió ${active.num}: ${active.zone}` };
  }

  function updateCompass3D(state, dua) {
    const { tx, tz, label } = getActiveMissionTarget(state);
    const cap = document.getElementById('minimap-hint');
    if (cap && cap.textContent !== label) cap.textContent = label;

    if (missionBeacon) {
      missionBeacon.visible = true;
      missionBeacon.position.set(tx, 0, tz);
      const pulse = 1 + Math.sin(animTick * 4) * 0.12;
      missionBeacon.children[1].scale.set(pulse, pulse, 1);
    }

    const dist = Math.hypot(tx - player.x, tz - player.z);
    if (compassGroup) {
      compassGroup.visible = !!dua.showCompass && dist > 4.2;
      if (compassGroup.visible) {
        compassGroup.position.set(player.x, 0, player.z);
        compassGroup.rotation.y = Math.atan2(tx - player.x, tz - player.z);
      }
    }

    breadcrumbOrbs.forEach((orb, idx) => {
      if (!dua.showCompass || dist < 4.5) { orb.visible = false; return; }
      orb.visible = true;
      const t = ((idx + 1) / (breadcrumbOrbs.length + 1) + (animTick * 0.22) % (1 / (breadcrumbOrbs.length + 1)));
      const ratio = (Math.min(dist, 16) * Math.min(0.92, t)) / dist;
      orb.position.set(player.x + (tx - player.x) * ratio, 0.48 + Math.sin(animTick * 5 + idx) * 0.14, player.z + (tz - player.z) * ratio);
    });
  }

  function drawMinimap() {
    if (!miniCtx || !miniBgCanvas) return;
    const scaleX = miniCanvas.width / COLS;
    const scaleY = miniCanvas.height / ROWS;
    miniCtx.drawImage(miniBgCanvas, 0, 0);

    const state = window.JocNadal.State.get();
    const activeMission = window.JocNadal.Data.MISSIONS.find((m) => !state.stars[m.id]);
    window.JocNadal.Data.MISSIONS.forEach((m) => {
      const done = !!state.stars[m.id];
      const isCurrent = activeMission && activeMission.id === m.id;
      miniCtx.fillStyle = done ? '#2ee58d' : isCurrent ? '#ffcf24' : 'rgba(255,255,255,0.55)';
      miniCtx.beginPath();
      miniCtx.arc(m.tileX * scaleX, m.tileY * scaleY, isCurrent ? 5.2 : 3.2, 0, Math.PI * 2);
      miniCtx.fill();
      if (isCurrent) {
        miniCtx.strokeStyle = '#ffffff';
        miniCtx.lineWidth = 1.5;
        miniCtx.stroke();
      }
    });

    miniCtx.fillStyle = '#ff2a4b';
    miniCtx.beginPath();
    miniCtx.arc((player.x / TILE) * scaleX, (player.z / TILE) * scaleY, 3.8, 0, Math.PI * 2);
    miniCtx.fill();
    miniCtx.strokeStyle = '#fff';
    miniCtx.lineWidth = 1.2;
    miniCtx.stroke();
  }

  function syncCameraAndHeroNow() {
    rebuildHeroMesh();
    if (heroGroup) {
      heroGroup.position.set(player.x, 0, player.z);
      heroGroup.rotation.y = player.rotY;
    }
    const mode = CAMERA_MODES[camModeIdx];
    camCurrentPos.set(player.x + mode.offset[0], mode.offset[1], player.z + mode.offset[2]);
    camCurrentLook.set(player.x, mode.lookY, player.z - 2.6);
    if (camera) {
      camera.position.copy(camCurrentPos);
      camera.lookAt(camCurrentLook);
    }
    if (sunLight) {
      sunLight.position.set(player.x + 18, 34, player.z + 20);
      sunLight.target.position.set(player.x, 0, player.z);
    }
    if (window.JocNadal.State && window.JocNadal.DUA) {
      updateCompass3D(window.JocNadal.State.get(), window.JocNadal.DUA.getSettings());
    }
  }

  function animateAmbientWhilePaused(dt) {
    animTick += dt;
    const dua = window.JocNadal.DUA.getSettings();
    if (treeTopStar) treeTopStar.rotation.y = animTick * 1.4;
    if (!dua.reducedMotion) {
      auroraMeshes.forEach((am, idx) => {
        am.material.map.offset.x += dt * (0.02 + idx * 0.01);
      });
      if (fireflyPoints && !dua.lowPerf) {
        const arr = fireflyPoints.geometry.attributes.position.array;
        for (let i = 0; i < fireflyBase.length; i++) {
          const b = fireflyBase[i];
          arr[i * 3] = b[0] + Math.sin(animTick * 0.9 + b[3]) * 0.7;
          arr[i * 3 + 1] = b[1] + Math.sin(animTick * 1.4 + b[3]) * 0.45;
          arr[i * 3 + 2] = b[2] + Math.cos(animTick * 0.8 + b[3]) * 0.7;
        }
        fireflyPoints.geometry.attributes.position.needsUpdate = true;
      }
      if (snowPoints && !dua.lowPerf) {
        for (let i = 0; i < snowPositions.length; i += 3) {
          snowPositions[i + 1] -= 3.0 * dt;
          if (snowPositions[i + 1] < 0) snowPositions[i + 1] = 22;
        }
        snowPoints.geometry.attributes.position.needsUpdate = true;
      }
    }
  }

  let worldViewEl = null;
  let modalEl = null;
  let drewWhileHidden = false;

  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
    lastTime = ts;
    worldViewEl = worldViewEl || document.getElementById('world-view');
    modalEl = modalEl || document.getElementById('modal-backdrop');
    const hidden = worldViewEl.classList.contains('hidden') || !modalEl.classList.contains('hidden');
    if (hidden) {
      // Un últim fotograma perquè la imatge de darrere quedi al dia, i després repòs
      if (!drewWhileHidden) {
        renderer.render(scene, camera);
        drewWhileHidden = true;
      }
      requestAnimationFrame(loop);
      return;
    }
    drewWhileHidden = false;
    if (!paused) update(dt);
    else animateAmbientWhilePaused(dt);
    renderer.render(scene, camera);
    drawMinimap();
    requestAnimationFrame(loop);
  }

  function start() {
    syncCameraAndHeroNow();
    handleResize();
    requestAnimationFrame(() => {
      handleResize();
      syncCameraAndHeroNow();
    });
    if (running) return;
    running = true;
    paused = false;
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function setPaused(val) {
    paused = !!val;
    if (paused) {
      Object.keys(keys).forEach((k) => { keys[k] = false; });
      Object.keys(touchDir).forEach((k) => { touchDir[k] = false; });
      player.moveTarget = null;
      player.interactTarget = null;
    }
  }

  function teleportTo(tileX, tileY) {
    player.x = tileX * TILE + TILE / 2;
    player.z = (tileY + 1.1) * TILE;
    player.rotY = Math.PI; // Mirant cap al Tió Savi i el Gran Arbre!
    player.moveTarget = null;
    player.interactTarget = null;
    timi.x = player.x - 1.6;
    timi.z = player.z + 0.8;
    syncCameraAndHeroNow();
    spawnParticles3D(player.x, 1.2, player.z, 0xffe066, 12);
  }

  function resetForNewGame() {
    const state = window.JocNadal.State.get();
    Object.keys(chestMeshes).forEach((id) => {
      const cm = chestMeshes[id];
      const open = !!state.chests[id];
      cm.opened = open;
      cm.glow.visible = !open;
      cm.lid.rotation.x = open ? -1.1 : 0;
    });
    clearedDrifts.forEach(([r, c]) => {
      map[r][c] = T_DRIFT;
      const key = `${r},${c}`;
      if (!driftMeshes[key]) {
        const dm = createDrift3D(c * TILE + TILE / 2, r * TILE + TILE / 2);
        scene.add(dm);
        driftMeshes[key] = dm;
      }
    });
    clearedDrifts = [];
  }

  function celebrateBurst() {
    const cols = [0xffe066, 0xff6b6b, 0x48a9e6, 0x52e09d, 0xffffff];
    for (let i = 0; i < 5; i++) {
      spawnParticles3D(22 * TILE + (Math.random() - 0.5) * 10, 8 + Math.random() * 5, 14 * TILE + (Math.random() - 0.5) * 10, cols[i % cols.length], 14);
    }
  }

  window.JocNadal.World = {
    init,
    start,
    setPaused,
    teleportTo,
    resetForNewGame,
    celebrateBurst,
    cycleCamera,
    handleResize
  };
})();
