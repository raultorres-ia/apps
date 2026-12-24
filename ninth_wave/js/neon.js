// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · el aspecto ciberpunk (Opciones › Pantalla › Aspecto de la ciudad): rótulos, luz de neón en el suelo, lluvia fina, vapor,
// cables y hologramas. Solo dibuja: nada choca, nada emite eventos y nada usa el azar de la ciudad. Con «La de siempre», uNeon vale 0
// y no se ve ninguna de sus mallas. Colores por barrio, en blender/ESTILO-CIUDAD.md.
'use strict';

const Neon = {
  // color principal y segundo de cada barrio. Ni rojo ni blanco vivos (avisos de ataque), ni oro (remate), ni el turquesa del objetivo
  BARRIOS: { lonja: ['#ff9a3c', '#3cb4ff'], agujas: ['#ff3cb4', '#8c50ff'], vergel: ['#46e69a', '#3cc8c8'], tejares: ['#ff7d38', '#ffb46e'], astillero: ['#8cc8ff', '#5a8cff'] },
  H: ['SALITRE', 'BAJAMARES', 'LA ANCHOA', 'NUDO 8', 'HIELO', 'REDES LEVA', 'BOYA 9', 'ULTRAMAR', 'TELAS ALISIO', 'VAPORES', 'TALLER QUILLA', 'NOCTILUCA', 'LA SONDA', 'CALA NORTE', 'CARACOLA', 'SAL Y LUZ'],
  V: ['MAREA', 'SAL', 'PUERTO', 'NIEBLA', 'ANCLA', 'FARO'],
  mallas: [], carteles: [], activo: false,

  barrio(x, z) { const b = Ciudad.barrioEn(x, z); return this.BARRIOS[b] ? b : x < -300 ? 'astillero' : 'lonja'; },
  azar(x, z, k = 0) { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); },

  empieza(escena) {
    this.mallas = []; if (!this.carteles.length) this._sitios();
    this._piel(); this._mapa(); this._rotulos(escena); this._cables(escena); this._lluvia(escena); this._vapor(escena); this._hologramas(escena);
    Kit.empieza(escena); this.pon(Opciones.ciudadNeon);
  },
  // enciende o apaga el aspecto; el cielo vuelve a leer su tabla de colores
  pon(si) {
    if (!this.mallas.length) return;
    const cambia = this.activo !== !!si; this.activo = !!si;
    for (const m of this.mallas) m.visible = this.activo;
    if (Dibujo.follaje) Dibujo.cambiaFollaje(this.activo);
    if (cambia) Cielo.hora(Cielo.id, 0);
  },
  // cada fotograma, antes de dibujar la ciudad
  cuadro() {
    U.uSalas.value = this.activo && this.conSalas ? 1 : 0;
    U.uPiel.value = this.activo && this.conPiel && Dibujo.calidad !== 'baja' ? 1 : 0;
    if (Interiores.fijo) { U.uNeon.value = U.uMojado.value = U.uBruma.value = 0; return; }
    const v = this.activo, cal = Dibujo.calidad, red = Opciones.movimientoReducido, t = U.uT.value, h = Cielo.id;
    U.uNeon.value = v ? CFG.neon.horas[h] : 0;
    // llueve en la tormenta y, de noche, a ratos
    const quiere = !v ? 0 : h === 6 ? 1 : h === 4 || h === 5 ? suave(Math.sin(t * 0.021 + 1.2), 0.1, 0.5) * 0.65 : 0;
    this.lluvia = quiere; U.uMojado.value = v ? CFG.neon.mojado[h] : 0;
    // la niebla, como la lluvia: a ratos y solo por zonas (Raül, v20261223z). «rato» sube y baja con dos ritmos lentos; «zona» son manchas
    // de unos 300 m que derivan despacio y se miran donde está la cámara. Lo que queda es CFG.neon.bruma[h] × rato × zona, suavizado
    { const c = U.uCam.value, B = CFG.neon.brumaAzar, rato = suave(Math.sin(t * B.ritmo + 4.1) + 0.35 * Math.sin(t * B.ritmo * 2.4 + 1.7), B.rato[0], B.rato[1]);
      const zx = c.x * B.escala + t * 0.004, zz = c.z * B.escala - t * 0.003, zona = suave(Math.sin(zx) * Math.cos(zz) + 0.5 * Math.sin(zx * 2.1 + zz * 1.3), B.zona[0], B.zona[1]);
      const meta = v ? CFG.neon.bruma[h] * (cal === 'baja' ? 0.6 : 1) * rato * zona : 0, dt = Math.min(0.1, Math.abs(t - (this._tB ?? t))); this._tB = t;
      this.bruma = this.bruma === undefined || !v ? meta : this.bruma + (meta - this.bruma) * Math.min(1, dt / B.tau); U.uBruma.value = this.bruma < 0.01 ? 0 : this.bruma; }
    if (!this.mLluvia) return;
    this.uT.value = red ? 0 : t; this.uSitio.value.copy(U.uCam.value);
    const cubierto = Interiores.vagon || AguaVista.k > 0;
    this.mLluvia.visible = v && !red && cal !== 'baja' && quiere > 0.02 && !cubierto; this.uLluvia.value = quiere;
    this.mVapor.visible = v && cal !== 'baja' && AguaVista.k <= 0;
    this.mCables.visible = v && AguaVista.k <= 0;
    if (v) for (const m of this.mRotulos) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(U.uCam.value) - s.radius < Dibujo.cal.detalle; m.geometry.setDrawRange(0, cal === 'baja' ? m.userData.corte : Infinity); }
    this.mHolo.visible = v && h !== 7 && AguaVista.k <= 0;
  },

  // ---- texturas de las superficies (modelos/piel.js): ocho tramos de 512 px. Hasta que se leen, y si faltan, queda el dibujo liso
  _salas() {
    const v = new THREE.DataArrayTexture(new Uint8Array([90, 80, 70, 255]), 1, 1, 1); v.needsUpdate = true; U.tSalas.value = v; this.conSalas = false;
    if (!window.NW || !NW.salas) return;
    const im = new Image(); im.onload = () => {
      const N = im.width, A = N * 3 / 4, L = document.createElement('canvas'); L.width = N; L.height = im.height; const c = L.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0);
      const t = new THREE.DataArrayTexture(new Uint8Array(c.getImageData(0, 0, N, im.height).data.buffer), N, A, Math.round(im.height / A)); t.format = THREE.RGBAFormat; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
      U.tSalas.value = t; this.conSalas = true; NW.salas = null;
    };
    im.src = 'data:image/webp;base64,' + NW.salas;
  },
  _piel() {
    this._salas();
    const vacia = new THREE.DataArrayTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, 1); vacia.needsUpdate = true; U.tPiel.value = U.tPielC.value = vacia; this.conPiel = false;
    if (!window.NW || !NW.piel) return;
    // dos imágenes de lado × lado cuadros (color y relieve). A 1024 en calidad alta y a 512 en las demás, para no llenar la gráfica
    const P = NW.piel, l = P.lado, k = l * l, N = Dibujo.calidad === 'alta' ? 1024 : 512; let faltan = 2; NW.piel = null;
    const lee = (b64, u) => { const im = new Image(); im.onload = () => {
      const d = new Uint8Array(N * N * 4 * k), L = document.createElement('canvas'); L.width = L.height = N; const c = L.getContext('2d', { willReadFrequently: true }), a = im.width / l;
      for (let i = 0; i < k; i++) { c.drawImage(im, i % l * a, Math.floor(i / l) * a, a, a, 0, 0, N, N); d.set(c.getImageData(0, 0, N, N).data, i * N * N * 4); }
      const t = new THREE.DataArrayTexture(d, N, N, k); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; };
      U[u].value = t; if (!--faltan) this.conPiel = true;
    }; im.src = 'data:image/webp;base64,' + b64; };
    lee(P.color, 'tPielC'); lee(P.relieve, 'tPiel');
  },

  // ---- dónde van los rótulos: caras de edificio con la calle libre delante, lejos de las tiendas y de las estaciones
  _sitios() {
    const l = this.carteles = [], T = [];
    for (const t of Destinos.tiendas) T.push([t.x, t.z]);
    const pilares = Ciudad.piezas.caja.concat(Ciudad.piezas.cilindro).filter(p => p.h > 4 && p.y < 5 && Math.min(p.w, p.d || p.w) <= 4 && Math.max(p.w, p.d || p.w) < 9).map(p => ({ x: p.x, z: p.z, y: p.y, h: p.h, w: p.w, d: p.d || p.w }));
    const libre = (x, z) => T.every(q => Math.hypot(q[0] - x, q[1] - z) > 16);
    for (const q of Ciudad.piezas.caja) {
      if (q.detalle || q.giro || q.y >= 1 || q.h <= 7 || q.w < 8 || q.d < 8 || ![EST.CRISTAL, EST.VENTANAS, EST.ENCALADO, EST.TERRAZA, EST.NAVE, EST.CALMA].includes(q.estilo)) continue;
      const b = this.barrio(q.x, q.z), C = this.BARRIOS[b];
      const estorbos = pilares.filter(p => p !== q && Math.abs(p.x - q.x) < q.w / 2 + 10 && Math.abs(p.z - q.z) < q.d / 2 + 10);
      for (const [nx, nz, L, D] of [[0, -1, q.w, q.d / 2], [0, 1, q.w, q.d / 2], [-1, 0, q.d, q.w / 2], [1, 0, q.d, q.w / 2]]) {
        const cx = q.x + nx * D, cz = q.z + nz * D, tx = nz, tz = -nx, s = this.azar(cx, cz);
        if (Mundo.dentro(cx + nx * 3, 3, cz + nz * 3, 1, 4) >= 0 || !libre(cx, cz)) continue;
        const pon = (o) => {
          const x = cx + tx * o.u, z = cz + tz * o.u; if (Mundo.dentro(x + nx * (o.sale + 0.6), o.y, z + nz * (o.sale + 0.6), 0.3, o.h) >= 0) return;
          // ni un pilar ni una pilastra delante de ninguna parte del rótulo, aunque no choquen
          if (o.tipo !== 1 && estorbos.some(p => { const dx = p.x - x, dz = p.z - z, d = dx * nx + dz * nz, u = Math.abs(dx * tx + dz * tz), r = nx ? p.d / 2 : p.w / 2, f = nx ? p.w / 2 : p.d / 2; return u < o.w / 2 + r + 0.1 && d + f > o.sale && d - f < 9 && p.y < o.y + o.h && p.y + p.h > o.y; })) return;
          l.push(Object.assign({ x, z, nx, nz, tx, tz, b }, o)); };
        // apaisado sobre el escaparate
        const n = Math.max(1, Math.floor(L / 13));
        for (let i = 0; i < n; i++) { const a = this.azar(cx, cz, 60 + i), H = L / n, w = Math.min(H * 0.7, 4.2 + 3.2 * this.azar(cx, cz, 70 + i)); if (a < 0.6) pon({ tipo: 0, u: -L / 2 + H * (i + 0.5) + (this.azar(cx, cz, 80 + i) - 0.5) * (H - w - 1), y: q.estilo === EST.NAVE ? 5 : 4.75, w, h: w / 4, sale: 0.16, k: Math.floor(this.azar(cx, cz, 90 + i) * 16), c: C[a < 0.36 ? 0 : 1], f: a }); }
        // banderola vertical, perpendicular a la fachada
        if (q.h > 11 && this.azar(cx, cz, 4) < 0.7) { const h = Math.min(q.h - 8, 5 + 4 * this.azar(cx, cz, 5)); pon({ tipo: 1, u: (this.azar(cx, cz, 6) < 0.5 ? -1 : 1) * (L / 2 - 1.6), y: 6.4, w: h / 5, h, sale: 0.25 + h / 5, k: Math.floor(this.azar(cx, cz, 7) * 12), c: C[this.azar(cx, cz, 8) < 0.5 ? 1 : 0], f: s }); }
        // pantalla grande en las torres y en algunas naves
        if (q.h > 34 && L > 16 && this.azar(cx, cz, 9) < 0.4) { const w = Math.min(L * 0.55, 14), h = w * 0.62; pon({ tipo: 2, u: 0, y: 12 + 10 * this.azar(cx, cz, 10), w, h, sale: 0.3, k: Math.floor(this.azar(cx, cz, 11) * 4), c: C[0], c2: C[1], f: s }); }
      }
    }
  },

  // ---- luz de color en el suelo, 2 m por téxel: rgb, lo que derraman los rótulos; a, cercanía de la orilla (para la espuma)
  _mapa() {
    const W = 690, H = 620, X0 = -680, Z0 = -620, Q = 2, F = new Float32Array(W * H * 3), d = new Uint8Array(W * H * 4);
    const suma = (x, z, c, k, R) => { const i0 = Math.floor((x - X0) / Q), j0 = Math.floor((z - Z0) / Q), n = Math.ceil(R / Q); for (let j = j0 - n; j <= j0 + n; j++) for (let i = i0 - n; i <= i0 + n; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const r2 = ((i - i0) ** 2 + (j - j0) ** 2) * Q * Q, v = k * Math.exp(-r2 / (0.32 * R * R)); if (r2 < R * R) { const o = (j * W + i) * 3; F[o] += c.r * v; F[o + 1] += c.g * v; F[o + 2] += c.b * v; } } };
    for (const q of this.carteles) { const c = lineal(q.c); for (let u = -q.w / 2 + 1; u <= q.w / 2; u += 3) suma(q.x + q.tx * (q.tipo === 1 ? 0 : u) + q.nx * 1.6, q.z + q.tz * (q.tipo === 1 ? 0 : u) + q.nz * 1.6, c, q.tipo === 2 ? 0.30 : 0.42, q.tipo === 2 ? 14 : 8); if (q.tipo === 1 && q.w < 2) suma(q.x + q.nx * 2, q.z + q.nz * 2, c, 0.4, 9); }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const o = j * W + i, a = -Mundo.orilla(X0 + (i + 0.5) * Q, Z0 + (j + 0.5) * Q);           // > 0 en el agua
      for (let k = 0; k < 3; k++) d[o * 4 + k] = 255 * Math.sqrt(Math.min(1, F[o * 3 + k]));
      d[o * 4 + 3] = a <= 0 ? 255 : Math.max(0, 255 * (1 - a / 16));
    }
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    U.tNeon.value = t;
    // color de cada barrio, para los tubos de las fachadas: 16 m por téxel
    const w = 88, h = 80, b = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = lineal(this.BARRIOS[this.barrio(-700 + (i + 0.5) * 16, -640 + (j + 0.5) * 16)][0]), o = (j * w + i) * 4; b[o] = c.r * 255; b[o + 1] = c.g * 255; b[o + 2] = c.b * 255; b[o + 3] = 255; }
    const g = new THREE.DataTexture(b, w, h, THREE.RGBAFormat); g.magFilter = g.minFilter = THREE.LinearFilter; g.needsUpdate = true; U.tBarrio.value = g;
  },

  // ---- lámina de rótulos (2048 × 2048): arriba 16 apaisados; en medio 12 banderolas; abajo 4 pantallas. Rojo, el tubo; verde, el marco
  _signo(c, k, x, y, s) {                       // escritura inventada: ondas, anzuelos, mareas, redes y boyas
    c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
    const onda = (y0) => { c.moveTo(-0.42, y0); c.quadraticCurveTo(-0.21, y0 - 0.26, 0, y0); c.quadraticCurveTo(0.21, y0 + 0.26, 0.42, y0); };
    if (k === 0) { onda(-0.2); onda(0.2); }
    else if (k === 1) { c.moveTo(0.1, -0.42); c.lineTo(0.1, 0.12); c.arc(-0.12, 0.12, 0.22, 0, Math.PI); c.lineTo(-0.2, 0); }
    else if (k === 2) { c.arc(0, 0, 0.36, 0.4, 5.2); c.moveTo(0.14, 0); c.arc(0, 0, 0.14, 0, 6.3); }
    else if (k === 3) { c.moveTo(-0.4, -0.4); c.lineTo(0.4, 0.4); c.moveTo(0.4, -0.4); c.lineTo(-0.4, 0.4); c.moveTo(-0.4, 0); c.lineTo(0.4, 0); }
    else if (k === 4) { c.moveTo(0, -0.44); c.lineTo(0.34, 0.1); c.lineTo(-0.34, 0.1); c.closePath(); onda(0.36); }
    else { c.moveTo(-0.36, -0.4); c.lineTo(-0.36, 0.4); c.moveTo(-0.36, -0.1); c.quadraticCurveTo(0.5, -0.4, 0.3, 0.4); }
    c.stroke(); c.restore();
  },
  _lamina() {
    const N = 2048, L = document.createElement('canvas'); L.width = L.height = N; const c = L.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, N, N); c.lineJoin = c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalCompositeOperation = 'lighter';
    const R = '#ff0000', G = '#00ff00', fuente = (p) => `700 ${p}px Bahnschrift, "Arial Narrow", "Roboto Condensed", sans-serif`;
    const cabe = (t, w, p) => { c.font = fuente(p); while (c.measureText(t).width > w && p > 20) c.font = fuente(p -= 3); };
    this.H.forEach((t, i) => {
      const x = (i % 4) * 512, y = Math.floor(i / 4) * 128; c.strokeStyle = G; c.lineWidth = 6;
      if (i % 3) c.strokeRect(x + 12, y + 12, 488, 104); else { c.beginPath(); c.moveTo(x + 20, y + 112); c.lineTo(x + 492, y + 112); c.stroke(); }
      c.strokeStyle = R; c.lineWidth = 0.09; this._signo(c, i % 6, x + 66, y + 64, 74);
      c.fillStyle = R; cabe(t, 350, 72); c.fillText(t, x + 300, y + 67);
    });
    for (let i = 0; i < 12; i++) {
      const x = i * 164 + 4, y = 520, t = i < 6 ? this.V[i] : null; c.strokeStyle = G; c.lineWidth = 6; c.strokeRect(x + 10, y + 10, 140, 780);
      if (t) { c.fillStyle = R; const p = Math.min(128, 740 / t.length); c.font = fuente(p); [...t].forEach((l, k) => c.fillText(l, x + 80, y + 400 + (k - (t.length - 1) / 2) * p)); }
      else for (let k = 0; k < 5; k++) { c.strokeStyle = R; c.lineWidth = 0.1; this._signo(c, (i * 5 + k * (1 + i % 4)) % 6, x + 80, y + 100 + k * 150, 104); }
    }
    for (let i = 0; i < 4; i++) {               // pantallas: ola, pez, faro y medusa, dibujados con trazos
      const x = i * 512, y = 1340, r = c; r.save(); r.translate(x + 256, y + 160); r.lineWidth = 7; r.strokeStyle = R; r.beginPath();
      if (i === 0) for (let k = 0; k < 6; k++) { r.moveTo(-230, 90 - k * 34); r.bezierCurveTo(-90, -10 - k * 34, -20, 150 - k * 24, 230, 60 - k * 30); }
      if (i === 1) { r.moveTo(-190, 0); r.quadraticCurveTo(-30, -150, 130, 0); r.quadraticCurveTo(-30, 150, -190, 0); r.moveTo(130, 0); r.lineTo(215, -85); r.lineTo(185, 0); r.lineTo(215, 85); r.closePath(); r.moveTo(-105, -18); r.arc(-117, -18, 12, 0, 6.3); for (let k = 0; k < 4; k++) { r.moveTo(-50 + k * 42, -62 + k * 6); r.quadraticCurveTo(-25 + k * 42, 0, -50 + k * 42, 62 - k * 6); } }
      if (i === 2) { r.moveTo(-46, 130); r.lineTo(-26, -60); r.lineTo(26, -60); r.lineTo(46, 130); r.closePath(); r.strokeRect(-32, -104, 64, 42); r.moveTo(-40, -106); r.lineTo(0, -140); r.lineTo(40, -106); for (const s of [-1, 1]) for (const a of [-40, 0, 40]) { r.moveTo(s * 54, -84); r.lineTo(s * 225, -84 + a * 1.6); } }
      if (i === 3) { r.moveTo(-120, 0); r.bezierCurveTo(-120, -170, 120, -170, 120, 0); for (let k = 0; k < 6; k++) { r.moveTo(120 - k * 40, 0); r.quadraticCurveTo(100 - k * 40, 26, 80 - k * 40, 0); } for (let k = 0; k < 5; k++) { const a = -88 + k * 44; r.moveTo(a, 16); r.bezierCurveTo(a - 34, 60, a + 34, 90, a - 8, 148); } }
      r.stroke(); r.strokeStyle = G; r.lineWidth = 8; r.strokeRect(-246, -150, 492, 300); r.restore();
    }
    const t = new THREE.CanvasTexture(L); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t;
  },
  // una malla por zona de la ciudad, con una sola textura y un solo material: solo se dibujan las que caben en la vista
  _rotulos(escena) {
    const mat = this._matRotulos(), zonas = new Map(); this.mRotulos = [];
    for (const q of this.carteles) { const k = Math.floor((q.x + 700) / 470) * 10 + Math.floor((q.z + 640) / 430); if (!zonas.has(k)) zonas.set(k, []); zonas.get(k).push(q); }
    for (const l of zonas.values()) this._zona(escena, l, mat);
  },
  _matRotulos() {
    const u = Object.assign({ tLamina: { value: this._lamina() } }, U);
    return new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
      vertexShader: 'attribute vec3 aColor; attribute vec2 aTipo; varying vec3 vP,vN,vC; varying vec2 vQ,vA; void main(){ vP=position; vN=normal; vC=aColor; vQ=uv; vA=aTipo; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: GLSL_COMUN + `uniform sampler2D tLamina; uniform vec3 uVera; varying vec3 vP,vN,vC; varying vec2 vQ,vA;
void main(){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D; float tr=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  { vec3 s=uVera-uCam; float h=dot(v,s)/dot(s,s); if((h>.03&&h<.95&&tr>smoothstep(.5,1.1,length(v-s*h)))||tr>smoothstep(.6,2.2,D)) discard; }   // no tapa a Vega
  vec3 n=normalize(vN); if(dot(n,V)>0.) n=-n; vec3 base=vec3(.012,.013,.02)*2.+vec3(.03)*(uAmbC+uSolColor*max(0.,dot(n,uLuz))); vec3 c=base;
  float vivo=(.35+.65*uNeon)*(1.-.10*(1.-uQuieto)*(.5+.5*sin(uT*1.3+vA.y*40.)));     // respira despacio, sin parpadeos
  if(vA.x>2.5) c=vC*1.1*vivo;
  else if(vA.x>.5){
    vec4 q=texture2D(tLamina,vQ); vec4 bl=texture2D(tLamina,vQ,3.5); vec3 otro=mix(vC.brg,vec3(.35,.75,1.),.45);
    if(vA.x>1.5){                                  // pantalla: fondo que se mueve despacio y dibujo de trazos
      float tq=uT*(1.-uQuieto)*.04; float o=texture2D(uRuido,vQ*vec2(3.,2.)+vec2(tq,vA.y)).r, l=.75+.25*smoothstep(.2,.5,abs(fract(vP.y*5.)-.5)); l=mix(l,.87,smoothstep(20.,70.,D));
      c+=(mix(otro*.10,vC*.26,smoothstep(.35,.7,o))+vC*bl.r*.5+vec3(1.)*q.r*.5+mix(vC,vec3(1.),.25)*q.r*.9)*l*vivo+otro*q.g*.9*vivo; }
    else c+=(vC*bl.r*.75+mix(vC,vec3(1.),.10)*q.r*2.1+otro*(q.g*1.2+bl.g*.3))*vivo;
  }
  gl_FragColor=vec4(conNiebla(c,vP),1.);
}` });
  },
  _zona(escena, lista, mat) {
    const P = [], N = [], UV = [], C = [], A = [], IX = [];
    // cara de cuatro puntos; m: 0 caja oscura, 1 rótulo, 2 pantalla
    const cara = (o, a, b, n, uv, c, m, f) => { const k = P.length / 3; for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(o[0] + a[0] * s + b[0] * t, o[1] + a[1] * s + b[1] * t, o[2] + a[2] * s + b[2] * t); N.push(...n); UV.push(s < 0 ? uv[0] : uv[2], t < 0 ? uv[1] : uv[3]); C.push(c.r, c.g, c.b); A.push(m, f); } IX.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const S = 2048;
    // primero la mitad que se queda en calidad baja (cuadro)
    const orden = lista.filter((_, i) => i % 2 === 0).concat(lista.filter((_, i) => i % 2)), medio = Math.ceil(lista.length / 2); let corte = 0;
    for (const [i, q] of orden.entries()) {
      if (i === medio) corte = IX.length;
      const c = lineal(q.c), y = q.y + q.h / 2, H = q.h / 2, W = q.w / 2, n = [q.nx, 0, q.nz], T = [q.tx, 0, q.tz];
      if (q.tipo === 1) {
        const x = (q.k * 164 + 6) / S, uv = [x, 1 - 1316 / S, x + 156 / S, 1 - 524 / S], cx = q.x + q.nx * (0.25 + W), cz = q.z + q.nz * (0.25 + W);
        for (const s of [1, -1]) cara([cx + T[0] * 0.09 * s, y, cz + T[2] * 0.09 * s], [-n[0] * W * s, 0, -n[2] * W * s], [0, H, 0], [T[0] * s, 0, T[2] * s], s > 0 ? uv : uv, c, 1, q.f);
        cara([cx + n[0] * W, y, cz + n[2] * W], [T[0] * 0.09, 0, T[2] * 0.09], [0, H, 0], n, [0, 0, 0, 0], c, 3, q.f);
      } else {
        const uv = q.tipo ? [(q.k * 512 + 4) / S, 1 - 1656 / S, (q.k * 512 + 508) / S, 1 - 1344 / S] : [(q.k % 4) / 4, 1 - (Math.floor(q.k / 4) + 1) / 16, (q.k % 4 + 1) / 4, 1 - Math.floor(q.k / 4) / 16];
        cara([q.x + n[0] * q.sale, y, q.z + n[2] * q.sale], [T[0] * W, 0, T[2] * W], [0, H, 0], n, uv, c, q.tipo ? 2 : 1, q.f);
      }
    }
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('uv', F(UV, 2)); g.setAttribute('aColor', F(C, 3)); g.setAttribute('aTipo', F(A, 2)); g.setIndex(IX);
    g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); this.mRotulos.push(m); m.userData.corte = corte || IX.length;
    m.matrixAutoUpdate = false; m.layers.enable(3); escena.add(m); this.mallas.push(m); (Dibujo.extras || (Dibujo.extras = [])).push(m);
  },

  FAROLILLOS: ['#ffb060', '#ff7a4a', '#d870c0', '#6f9cff'].map(lineal),
  // ---- cables entre fachadas enfrentadas: líneas finas, sin caras (nadie los toma por un sitio donde agarrarse)
  _cables(escena) {
    const P = [], caras = this.carteles.filter(q => q.tipo !== 2); let n = 0;
    for (const a of caras) {
      if (n > 230) break;
      let m = null, d0 = 27; for (const b of caras) if (b.nx === -a.nx && b.nz === -a.nz && (a.nx || a.nz) > 0) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > 7 && d < d0 && dx * a.nx + dz * a.nz > 6) { d0 = d; m = b; } }
      if (!m) continue;
      for (let k = 0; k < 3; k++) {
        const y0 = 9 + 7 * this.azar(a.x, a.z, 20 + k), y1 = 9 + 7 * this.azar(m.x, m.z, 30 + k), o = (k - 1) * 1.7, cae = d0 * (0.06 + 0.05 * k); let u = null; n++;
        for (let i = 0; i <= 10; i++) { const t = i / 10, p = [mezcla(a.x + a.tx * o, m.x + a.tx * o * 0.4, t), mezcla(y0, y1, t) - cae * 4 * t * (1 - t), mezcla(a.z + a.tz * o, m.z + a.tz * o * 0.4, t)]; if (u) P.push(...u, ...p); u = p;
          if (k === 1 && i > 1 && i < 9 && i % 2 && Kit.listo && this.azar(a.x, a.z, 40) < 0.62) Kit._pon('farolillo', p[0], p[1], p[2], 0, 1, 1, 1, this.FAROLILLOS[Math.floor(this.azar(a.x, a.z, 41 + i) * 4)]); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    const m = this.mCables = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: GLSL_COMUN + 'varying vec3 vP; void main(){ gl_FragColor=vec4(conNiebla(vec3(.006,.007,.012),vP),1.); }' }));
    m.frustumCulled = false; m.matrixAutoUpdate = false; escena.add(m); this.mallas.push(m); Dibujo.extras.push(m);
  },

  // ---- lluvia fina alrededor de la cámara: una sola malla que se envuelve sobre sí misma
  _lluvia(escena) {
    const n = CFG.neon.gotas, g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4), r = azar(9091); for (let i = 0; i < n * 4; i++) a[i] = r();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aG', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.uT = { value: 0 }; this.uLluvia = { value: 0 }; this.uSitio = { value: new THREE.Vector3() };
    const m = this.mLluvia = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({ uTG: this.uT, uLluvia: this.uLluvia }, U), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aG; uniform float uTG,uLluvia; uniform vec3 uCam; varying float vA; varying vec3 vP;
void main(){ vec3 B=vec3(34.,22.,34.); vec3 p=aG.xyz*B; p.y-=uTG*(15.+5.*aG.w); p.x+=uTG*1.6; p=mod(p-uCam+B*.5,B)-B*.5+uCam; vec3 v=normalize(vec3(uCam.x-p.x,0.,uCam.z-p.z)+vec3(1e-4)); vec3 l=vec3(v.z,0.,-v.x);
  float D=distance(p,uCam); vA=step(aG.w,uLluvia)*smoothstep(17.,9.,D)*smoothstep(1.2,3.,D); p+=l*position.x*(.004+.0006*D)+vec3(-.08,.8,0.)*position.y*(.6+.4*aG.w); vP=p; gl_Position=vA>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.); }`,
      fragmentShader: GLSL_COMUN + 'varying float vA; varying vec3 vP; void main(){ vec3 g=texture2D(tNeon,(vP.xz-uCalleM.xy)*uCalleM.zw).rgb; gl_FragColor=vec4((uAmbC*.35+uHorizonte*.25+g*g*1.3)*vA*.42,1.); }' }));
    m.frustumCulled = false; m.renderOrder = 60; escena.add(m); this.mallas.push(m); Dibujo.extras.push(m);
  },
  // ---- vapor que sale de las rejillas de la calle
  _vapor(escena) {
    const s = this.carteles.filter(q => q.tipo === 0 && this.azar(q.x, q.z, 50) < 0.3).slice(0, 70), co = [], K = Kit.piezas.conducto || [];
    for (let i = 0; i < K.length; i += Kit.N) co.push([K[i] + Math.cos(K[i + 3]) * 1.8, K[i + 1] + 2.2, K[i + 2] - Math.sin(K[i + 3]) * 1.8]);     // y de las salidas de humos de las azoteas
    const n = (s.length + co.length) * 3, g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4);
    s.forEach((q, i) => { for (let k = 0; k < 3; k++) a.set([q.x + q.nx * 2.6 + q.tx * q.w * 0.6, 0.15, q.z + q.nz * 2.6 + q.tz * q.w * 0.6, this.azar(q.x, q.z, 51) + k / 3], (i * 3 + k) * 4); });
    co.forEach(([x, y, z], i) => { for (let k = 0; k < 3; k++) a.set([x, y, z, this.azar(x, z, 52) + k / 3], ((s.length + i) * 3 + k) * 4); });
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aG', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = this.mVapor = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({ uTG: this.uT }, U), transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aG; uniform float uTG; uniform vec3 uCam; varying vec3 vP; varying vec2 vQ; varying float vA;
void main(){ float u=fract(uTG*.11+aG.w); vec3 p=aG.xyz+vec3(.9*u,u*4.2,.3*u); vec2 v=normalize(uCam.xz-p.xz+vec2(1e-4)); float R=.5+u*1.7; float D=distance(p,uCam); vA=smoothstep(0.,.2,u)*(1.-u)*smoothstep(130.,70.,D)*smoothstep(1.5,5.,D); vQ=vec2(position.x,position.y*2.-1.); p+=vec3(v.y,0.,-v.x)*position.x*R+vec3(0.,(position.y-.3)*2.*R,0.); vP=p; gl_Position=vA>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.); }`,
      fragmentShader: GLSL_COMUN + 'varying vec3 vP; varying vec2 vQ; varying float vA; void main(){ float r=length(vQ), k=texture2D(uRuido,vQ*.13+vP.xz*.02-vec2(0.,uT*.02*(1.-uQuieto))).r; vec3 g=texture2D(tNeon,(vP.xz-uCalleM.xy)*uCalleM.zw).rgb; vec3 c=uAmbC*.5+uAmbS*.3+g*g*1.6; gl_FragColor=vec4(conNiebla(c,vP),vA*.34*smoothstep(1.,.25,r)*smoothstep(.25,.7,k)); }' }));
    m.frustumCulled = false; m.renderOrder = 55; escena.add(m); this.mallas.push(m); Dibujo.extras.push(m);
  },
  // ---- hologramas sobre la ciudad: medusas, peces y olas de luz, altos y lejos de los recorridos
  _hologramas(escena) {
    const S = [[430, 52, -190, 1, 'lonja'], [430, 54, 330, 3, 'lonja'], [75, 128, -140, 3, 'agujas'], [75, 120, 140, 0, 'agujas'], [-60, 62, 430, 3, 'vergel'], [-120, 58, -440, 1, 'tejares'], [-480, 70, 120, 2, 'astillero']], P = [], O = [], UV = [], C = [], IX = [];
    for (const [x, y, z, k, b] of S) { const v = P.length / 3, c = lineal(this.BARRIOS[b][1]); for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, y, z); O.push(s * 15, t * 9.4); UV.push((k * 512 + 256 + s * 238) / 2048, 1 - (1500 - t * 142) / 2048); C.push(c.r, c.g, c.b); } IX.push(v, v + 1, v + 2, v, v + 2, v + 3); }
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(P, 3)); g.setAttribute('aO', F(O, 2)); g.setAttribute('uv', F(UV, 2)); g.setAttribute('aColor', F(C, 3)); g.setIndex(IX);
    const m = this.mHolo = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({ tLamina: this.mRotulos[0].material.uniforms.tLamina, uTG: this.uT }, U), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'attribute vec2 aO; attribute vec3 aColor; uniform vec3 uCam; uniform float uTG; varying vec3 vP,vC; varying vec2 vQ; void main(){ vec3 p=position; p.y+=sin(uTG*.35+p.x)*1.4; vec2 v=normalize(uCam.xz-p.xz+vec2(1e-4)); p+=vec3(v.y,0.,-v.x)*aO.x; p.y+=aO.y; vP=p; vQ=uv; vC=aColor; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader: GLSL_COMUN + 'uniform sampler2D tLamina; varying vec3 vP,vC; varying vec2 vQ; void main(){ vec2 q=vQ; q.x+=sin(vP.y*.5+uT*.6*(1.-uQuieto))*.0016; float a=texture2D(tLamina,q).r, b=texture2D(tLamina,q,4.).r, D=length(vP-uCam); float l=mix(.6+.4*step(.4,fract(vP.y*2.2-uT*.25*(1.-uQuieto))),.8,smoothstep(60.,160.,D)); gl_FragColor=vec4(vC*(a*1.1+b*.4)*l*uNeon*exp(-D*.0016)*smoothstep(8.,30.,D),1.); }' }));
    m.frustumCulled = false; m.renderOrder = 58; escena.add(m); this.mallas.push(m); Dibujo.extras.push(m);
  },
};
