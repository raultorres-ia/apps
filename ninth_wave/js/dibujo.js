// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · dibujo: hornea la ciudad por sectores, sombras, reflejo del mar, brillo y revelado final.
'use strict';
const CALZADA = 14, ESCOLLERA = 15;

// Junta piezas en un solo búfer por sector (una llamada de dibujo por sector)
class Horno {
  constructor(v, i) { this.p = new Float32Array(v * 3); this.n = new Int8Array(v * 4); this.uv = new Float32Array(v * 4); this.c = new Uint8Array(v * 4); this.d = new Uint8Array(v * 4); this.ix = new Uint32Array(i); this.v = this.i = 0; }
  color(hex, brillo) { const c = lineal(hex); this.cr = Math.round(Math.sqrt(c.r) * 255); this.cg = Math.round(Math.sqrt(c.g) * 255); this.cb = Math.round(Math.sqrt(c.b) * 255); this.ca = Math.round(Math.min(1, brillo / 10) * 255); }
  vert(x, y, z, nx, ny, nz, u, v, w, h, e, s) {
    const k = this.v++, a = k * 3, b = k * 4;
    this.p[a] = x; this.p[a + 1] = y; this.p[a + 2] = z; this.n[b] = nx * 127; this.n[b + 1] = ny * 127; this.n[b + 2] = nz * 127;
    this.uv[b] = u; this.uv[b + 1] = v; this.uv[b + 2] = w; this.uv[b + 3] = h; this.c[b] = this.cr; this.c[b + 1] = this.cg; this.c[b + 2] = this.cb; this.c[b + 3] = this.ca; this.d[b] = e; this.d[b + 1] = s * 255;
    return k;
  }
  tri(a, b, c) { this.ix[this.i++] = a; this.ix[this.i++] = b; this.ix[this.i++] = c; }
  malla(material) {
    const g = new THREE.BufferGeometry(), f = (n, a, t, norm) => g.setAttribute(n, new THREE.BufferAttribute(a.subarray(0, this.v * t), t, norm));
    f('position', this.p, 3); f('normal', this.n, 4, true); f('aUV', this.uv, 4); f('aCol', this.c, 4, true); f('aDat', this.d, 4);
    g.setIndex(new THREE.BufferAttribute(this.ix.subarray(0, this.i), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    const m = new THREE.Mesh(g, material); m.matrixAutoUpdate = false; return m;
  }
}
const _hornea = {
  caja(h, q) {
    const c = Math.cos(q.giro), s = Math.sin(q.giro), W = q.w / 2, D = q.d / 2, e = q.estilo, sm = q.semilla;
    const cara = (nx, ny, nz, ps, w, a) => {
      const N = [nx * c + nz * s, ny, -nx * s + nz * c], k = h.v;
      for (const [x, y, z, u, v] of ps) h.vert(q.x + x * c + z * s, q.y + y, q.z - x * s + z * c, N[0], N[1], N[2], u, v, w, a, e, sm);
      h.tri(k, k + 1, k + 2); h.tri(k, k + 2, k + 3);
    };
    const H = q.h, w = q.w, d = q.d;
    cara(0, 0, 1, [[-W, 0, D, 0, 0], [W, 0, D, w, 0], [W, H, D, w, H], [-W, H, D, 0, H]], w, H);
    cara(0, 0, -1, [[W, 0, -D, 0, 0], [-W, 0, -D, w, 0], [-W, H, -D, w, H], [W, H, -D, 0, H]], w, H);
    cara(1, 0, 0, [[W, 0, D, 0, 0], [W, 0, -D, d, 0], [W, H, -D, d, H], [W, H, D, 0, H]], d, H);
    cara(-1, 0, 0, [[-W, 0, -D, 0, 0], [-W, 0, D, d, 0], [-W, H, D, d, H], [-W, H, -D, 0, H]], d, H);
    cara(0, 1, 0, [[-W, H, D, 0, 0], [W, H, D, w, 0], [W, H, -D, w, d], [-W, H, -D, 0, d]], w, d);
    if (q.y > 0.6) cara(0, -1, 0, [[-W, 0, -D, 0, 0], [W, 0, -D, w, 0], [W, 0, D, w, d], [-W, 0, D, 0, d]], w, d);
  },
  cilindro(h, q) {
    const N = q.w > 10 ? 28 : 14, R = q.w / 2, L = TAU * R, k = h.v;
    for (let i = 0; i <= N; i++) { const a = i / N * TAU, x = Math.cos(a), z = -Math.sin(a); for (const y of [0, 1]) h.vert(q.x + x * R, q.y + y * q.h, q.z + z * R, x, 0, z, i / N * L, y * q.h, L, q.h, q.estilo, q.semilla); }
    for (let i = 0; i < N; i++) { const a = k + i * 2; h.tri(a, a + 2, a + 3); h.tri(a, a + 3, a + 1); }
    for (const t of q.y > 0.6 ? [1, 0] : [1]) {
      const m = h.vert(q.x, q.y + t * q.h, q.z, 0, t ? 1 : -1, 0, R, R, q.w, q.w, q.estilo, q.semilla);
      for (let i = 0; i <= N; i++) { const a = i / N * TAU, x = Math.cos(a), z = -Math.sin(a); h.vert(q.x + x * R, q.y + t * q.h, q.z + z * R, 0, t ? 1 : -1, 0, R + x * R, R - z * R, q.w, q.w, q.estilo, q.semilla); }
      for (let i = 1; i <= N; i++) t ? h.tri(m, m + i, m + i + 1) : h.tri(m, m + i + 1, m + i);
    }
  },
  prisma(h, q) {                                // cumbrera a lo largo del eje local x
    const c = Math.cos(q.giro), s = Math.sin(q.giro), W = q.w / 2, D = q.d / 2, H = q.h, L = Math.hypot(D, H), ny = D / L, nz = H / L, e = q.estilo, sm = q.semilla, g = 0.18;
    const P = (x, y, z, n, u, v, w, a) => h.vert(q.x + x * c + z * s, q.y + y, q.z - x * s + z * c, n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c, u, v, w, a, e, sm);
    let k;
    for (const t of [1, -1]) {
      k = h.v; const n = [0, ny, nz * t], A = t > 0 ? -W : W;
      P(A, 0, D * t, n, 0, 0, q.w, L); P(-A, 0, D * t, n, q.w, 0, q.w, L); P(-A, H, 0, n, q.w, L, q.w, L); P(A, H, 0, n, 0, L, q.w, L); h.tri(k, k + 1, k + 2); h.tri(k, k + 2, k + 3);
      k = h.v; const m = [t, 0, 0], X = (W - g) * t; P(X, 0, (D - 0.4) * t, m, 0, 0, 1, 1); P(X, 0, -(D - 0.4) * t, m, 1, 0, 1, 1); P(X, H * 0.95, 0, m, 0.5, 1, 1, 1); h.tri(k, k + 1, k + 2);
    }
    k = h.v; P(-W, 0, -D, [0, -1, 0], 0, 0, 1, 1); P(W, 0, -D, [0, -1, 0], 1, 0, 1, 1); P(W, 0, D, [0, -1, 0], 1, 1, 1, 1); P(-W, 0, D, [0, -1, 0], 0, 1, 1, 1); h.tri(k, k + 1, k + 2); h.tri(k, k + 2, k + 3);
  },
  medida: { caja: [24, 36], cilindro: [120, 400], prisma: [18, 30] },
};

// Geometría suelta con color por vértice: para árboles, coches, peatones, gaviotas
class Moldes {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.ix = []; }
  color(hex, a = 1) { const c = lineal(hex); this.col = [Math.sqrt(c.r) * 255, Math.sqrt(c.g) * 255, Math.sqrt(c.b) * 255, a * 255]; return this; }
  v(x, y, z, nx, ny, nz, m = 0) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(this.col[0], this.col[1], this.col[2], this.col[3]); this.m.push(m); return this.p.length / 3 - 1; }
  cara(a, b, c, d, n, m) { const k = [a, b, c, d].map(q => this.v(q[0], q[1], q[2], n[0], n[1], n[2], m)); this.ix.push(k[0], k[1], k[2], k[0], k[2], k[3]); }
  caja(x, y, z, w, h, d, m) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h;
    this.cara([a, y, f], [b, y, f], [b, t, f], [a, t, f], [0, 0, 1], m); this.cara([b, y, e], [a, y, e], [a, t, e], [b, t, e], [0, 0, -1], m); this.cara([b, y, f], [b, y, e], [b, t, e], [b, t, f], [1, 0, 0], m); this.cara([a, y, e], [a, y, f], [a, t, f], [a, t, e], [-1, 0, 0], m); this.cara([a, t, f], [b, t, f], [b, t, e], [a, t, e], [0, 1, 0], m);
  }
  bola(x, y, z, a, b, c, N = 8, M = 5, m = 0) {
    const k = this.p.length / 3;
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const u = i / N * TAU, w = j / M * PI, s = Math.sin(w), X = s * Math.cos(u), Y = Math.cos(w), Z = s * Math.sin(u), l = Math.hypot(X / a, Y / b, Z / c); this.v(x + X * a, y + Y * b, z + Z * c, X / a / l, Y / b / l, Z / c / l, m); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const q = k + j * (N + 1) + i; if (j) this.ix.push(q, q + 1, q + N + 2); if (j < M - 1) this.ix.push(q, q + N + 2, q + N + 1); }
  }
  // loft: secciones redondeadas a lo largo de x — {x, y, w, h} ; para carrocerías
  jabon(sec, m = 0, N = 12) {
    const k = this.p.length / 3;
    for (const s of sec) for (let i = 0; i <= N; i++) { const a = i / N * TAU, c = Math.cos(a), t = Math.sin(a), e = 0.55, X = Math.sign(c) * Math.pow(Math.abs(c), e), Y = Math.sign(t) * Math.pow(Math.abs(t), e); this.v(s.x, s.y + Y * s.h, X * s.w, s.nx || 0, Math.sign(t) * Math.pow(Math.abs(t), 1.4), Math.sign(c) * Math.pow(Math.abs(c), 1.4), m); }
    for (let j = 0; j < sec.length - 1; j++) for (let i = 0; i < N; i++) { const q = k + j * (N + 1) + i; this.ix.push(q, q + 1, q + N + 2, q, q + N + 2, q + N + 1); }
    for (const [j, s] of [[0, -1], [sec.length - 1, 1]]) { const q = sec[j], o = this.v(q.x, q.y, 0, s, 0, 0, m), b = this.p.length / 3; for (let i = 0; i <= N; i++) { const f = (k + j * (N + 1) + i) * 3; this.v(this.p[f], this.p[f + 1], this.p[f + 2], s, 0, 0, m); } for (let i = 0; i < N; i++) this.ix.push(o, b + i, b + i + 1); }
  }
  geometria(copias) {
    const g = copias ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(Uint8Array.from(this.c), 4, true)); g.setAttribute('aModo', new THREE.Float32BufferAttribute(this.m, 1)); g.setIndex(this.ix);
    return g;
  }
}

const Dibujo = {
  r: null, escena: null, camara: null, calidad: 'alta', cal: null, sectores: [], detalles: [], verdes: [], verdesLejos: [], sombraVieja: true, nSombra: 3, ms: [], automatica: false,
  llamadas: 0, triangulos: 0,

  empieza(lienzo) { const p = this.monta(lienzo); let r; do r = p.next(); while (!r.done); return r.value; },
  // por partes, para que la pantalla de carga pueda moverse entre una y otra: cada «yield» dice cuánto sube la ola (Juego._monta)
  *monta(lienzo) {
    let gl = null;
    try { gl = lienzo.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) return false;
    const r = this.r = new THREE.WebGLRenderer({ canvas: lienzo, context: gl, antialias: false });
    r.autoClear = false; r.info.autoReset = false; r.outputEncoding = THREE.LinearEncoding; r.toneMapping = THREE.NoToneMapping; r.sortObjects = true;
    this.flotante = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
    this.escena = new THREE.Scene(); this.escena.matrixAutoUpdate = false;
    this.camara = new THREE.PerspectiveCamera(62, 16 / 9, 0.15, 7000); this.camara.layers.enable(1); this.camara.layers.enable(2);
    this.escena.add(Cielo.empieza());
    Materiales.empieza();
    yield 1; this._ciudad(); yield 9; this._verde(); yield 5; this._mar(); this._moviles(); this._sombras(); this._revelado(); yield 1;
    Vera.empieza(this.escena); yield 3;
    this.automatica = Opciones.calidad === 'auto';
    this.ponCalidad(this.automatica ? 'alta' : Opciones.calidad);
    addEventListener('resize', () => this.tamano());
    return true;
  },
  ponCalidad(n) {
    this.calidad = n; Vida.ajustaBarcas(); const c = this.cal = Object.assign({}, CFG.dibujo.calidades[n]);
    U.uDetalle.value = c.detalle;
    const m = c.interior ? Materiales.edificio : Materiales.edificioSimple; for (const s of this.sectores.concat(this.detalles)) s.material = s.escollera ? Materiales.escollera : s.suplida ? m.suplida : m;
    this.sombraVieja = true; this.tamano(); this.tMide = 0; this.nMide = 0; this.calma = 3;
  },

  // ---- mundo
  _sector(x, z) { return (Math.floor((z + 1400) / CFG.dibujo.sector)) * 100 + Math.floor((x + 1400) / CFG.dibujo.sector); },
  _ciudad() {
    Kit.prepara(); const supl = Kit.suplidas;
    const P = Ciudad.piezas, grupos = new Map(), da = (q, cl, det, cen = supl.get(q)) => { if (cen) q = Object.assign({ cen }, q); const k = cen ? 1e6 + Math.floor((q.x + 700) / 700) * 20 + Math.floor((q.z + 700) / 700) * 400 + (det ? 1 : 0) : this._sector(q.x, q.z) * 2 + (det ? 1 : 0); let g = grupos.get(k); if (!g) grupos.set(k, g = { det, l: [], v: 0, i: 0 }); const m = _hornea.medida[cl]; g.l.push([cl, q]); g.v += m[0]; g.i += m[1]; };
    for (const cl of ['caja', 'cilindro', 'prisma']) for (const q of P[cl]) da(q, cl, q.detalle);
    for (const f of P.farola) {                  // poste, brazo y lámpara
      const s = Math.sin(f.giro), c = Math.cos(f.giro), o = { estilo: 0, color: '#3c4650', giro: 0, semilla: 0, brillo: 0 };
      da(Object.assign({}, o, { x: f.x, y: f.y, z: f.z, w: 0.16, h: f.h, d: 0.16 }), 'caja', true, supl.get(f));
      da(Object.assign({}, o, { x: f.x + s * 0.7, y: f.y + f.h, z: f.z + c * 0.7, w: 0.12 + Math.abs(s) * 1.5, h: 0.1, d: 0.12 + Math.abs(c) * 1.5 }), 'caja', true, supl.get(f));
      da(Object.assign({}, o, { x: f.x + s * 1.3, y: f.y + f.h - 0.16, z: f.z + c * 1.3, w: 0.5, h: 0.16, d: 0.5, estilo: EST.LUZ, color: f.color, brillo: 4.5 }), 'caja', false, supl.get(f));
    }
    // Pasamanos donde descansan las gaviotas. Se hornean en los sectores de los muelles.
    for (let i = 0; i < Vida.posadas.length; i += 3) {
      const g = Vida.posadas[i], pieza = (x, y, w, h) => da({ x, y, z: g.z, w, h, d: 0.1, giro: 0,
        estilo: EST.LISO, color: '#42616a', semilla: 0, brillo: 0 }, 'caja', true);
      pieza(g.x + 4, 1, 10, 0.1);
      for (let k = -1; k <= 9; k += 5) pieza(g.x + k, 0.05, 0.1, 0.95);
    }
    for (const g of grupos.values()) {
      const h = new Horno(g.v, g.i);
      const cen = g.l[0][1].cen ? new Float32Array(g.v * 2) : null;
      for (const [cl, q] of g.l) { const a = h.v; h.color(q.color, q.brillo); _hornea[cl](h, q); if (cen) for (let i = a; i < h.v; i++) { cen[i * 2] = q.cen[0]; cen[i * 2 + 1] = q.cen[1]; } }
      const m = h.malla(cen ? Materiales.edificio.suplida : Materiales.edificio); if (cen) { m.suplida = true; m.geometry.setAttribute('aCen', new THREE.BufferAttribute(cen.subarray(0, h.v * 2), 2)); } this.escena.add(m); (g.det ? this.detalles : this.sectores).push(m);
      if (!g.det && !cen) m.layers.enable(3);            // sale en el reflejo
    }
    // isla: contorno recto, plano arriba y talud de escollera. Desde el H5.1, dos polígonos: el Canal de la Lonja la parte de norte a sur
    // (x 420-440). Sus orillas son los muros del canal (ciudad.js, _canal): sin meter el borde, sin acera y sin talud
    const PL = [[-665, -275], [-465, -275], [-465, -605], [316, -605], [316, -515], [625, -515], [625, -45], [690, -45], [690, 45], [625, 45], [625, 515], [316, 515], [316, 605], [-465, 605], [-465, 275], [-665, 275]];
    const mete = (pl, canal) => { const n = pl.length, N = (u, v, i) => { if (canal[i]) return [0, 0]; const dx = v[0] - u[0], dz = v[1] - u[1], l = Math.hypot(dx, dz); return [-dz / l, dx / l]; }; return pl.map((p, i) => { const q = N(pl[(i + n - 1) % n], p, (i + n - 1) % n), w = N(p, pl[(i + 1) % n], i); return [p[0] + (q[0] + w[0]) * 4, p[1] + (q[1] + w[1]) * 4]; }); };
    const h = new Horno(600, 1800); h.color('#ffffff', 0);
    const islote = (pl, canal) => {
      const n = pl.length, dentro = mete(pl, canal), fuera = pl.map((p, i) => [p[0] * 2 - dentro[i][0], p[1] * 2 - dentro[i][1]]);
      const fo = new THREE.Shape(dentro.map(p => new THREE.Vector2(p[0], -p[1]))), tr = THREE.ShapeUtils.triangulateShape(fo.getPoints().slice(0, n), []);
      const b0 = h.v; for (const p of dentro) h.vert(p[0], 0, p[1], 0, 1, 0, 0, 0, 1, 1, CALZADA, 0);
      for (const t of tr) { const [a, b, c] = t, A = dentro[a], B = dentro[b], C = dentro[c], cr = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); cr < 0 ? h.tri(b0 + a, b0 + b, b0 + c) : h.tri(b0 + a, b0 + c, b0 + b); }
      // paseo marítimo: acera junto al mar y, en el canto, una franja de piedra clara
      const anillo = (t0, t1, y, estilo, color) => {
        h.color(color, 0); const q = (i, t) => [pl[i][0] + (dentro[i][0] - pl[i][0]) * t, pl[i][1] + (dentro[i][1] - pl[i][1]) * t];
        for (let i = 0; i < n; i++) { if (canal[i]) continue; const k = (i + 1) % n, A = q(i, t0), B = q(k, t0), C = q(k, t1), D = q(i, t1), v = h.v, dx = Math.abs(B[0] - A[0]) > 1; for (const p of [A, B, C, D]) h.vert(p[0], y, p[1], 0, 1, 0, dx ? p[0] + 700 : p[1] + 700, dx ? p[1] + 700 : p[0] + 700, 1400, 1400, estilo, 0); const cr = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); cr < 0 ? (h.tri(v, v + 1, v + 2), h.tri(v, v + 2, v + 3)) : (h.tri(v, v + 2, v + 1), h.tri(v, v + 3, v + 2)); }
        h.color('#ffffff', 0);
      };
      anillo(1.22, 4.6, 0.05, EST.ACERA, '#a8897c'); anillo(0.98, 1.22, 0.16, EST.LISO, '#e6cbb2');
      for (let i = 0; i < n; i++) {
        if (canal[i]) continue;
        const k = (i + 1) % n, a = dentro[i], b = dentro[k], c = fuera[i], d = fuera[k], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = dz / l * 0.45, nz = -dx / l * 0.45, v = h.v;
        h.vert(a[0], 0, a[1], nx, 0.89, nz, 0, 8, l, 8, ESCOLLERA, 0); h.vert(b[0], 0, b[1], nx, 0.89, nz, l, 8, l, 8, ESCOLLERA, 0); h.vert(d[0], -4, d[1], nx, 0.89, nz, l, 0, l, 8, ESCOLLERA, 0); h.vert(c[0], -4, c[1], nx, 0.89, nz, 0, 0, l, 8, ESCOLLERA, 0);
        h.tri(v, v + 1, v + 2); h.tri(v, v + 2, v + 3);
      }
    };
    islote([[-665, -275], [-465, -275], [-465, -605], [316, -605], [316, -515], [420, -515], [420, 515], [316, 515], [316, 605], [-465, 605], [-465, 275], [-665, 275]], [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]);
    islote([[440, -515], [625, -515], [625, -45], [690, -45], [690, 45], [625, 45], [625, 515], [440, 515]], [0, 0, 0, 0, 0, 0, 0, 1]);
    // la escollera sigue el contorno de antes (mismas llamadas al azar: no cambia ningún bloque), pero sin bloques en el canal
    const pl = PL, n = pl.length, fuera = (() => { const d = mete(pl, []); return pl.map((p, i) => [p[0] * 2 - d[i][0], p[1] * 2 - d[i][1]]); })();
    const isla = h.malla(Materiales.edificio); isla.material.side = THREE.FrontSide; this.sectores.push(isla); this.escena.add(isla); this.isla = isla;
    isla.geometry.index.needsUpdate = true;
    // bloques de escollera: rompen el corte recto entre el muelle y el agua. Cuatro mallas, una por cuadrante
    const R = azar(6161), V = [[0.62, 0.7, 0.12], [-0.28, 0.9, 0.58], [-0.36, 0.78, -0.5], [1.05, -0.6, -0.35], [0.95, -0.7, 0.75], [0.1, -0.6, 1.15], [-0.95, -0.7, 0.7], [-1.1, -0.6, -0.25], [-0.15, -0.7, -1.05]], T = [[0, 1, 2], [0, 4, 3], [0, 5, 4], [0, 1, 5], [1, 6, 5], [1, 7, 6], [1, 2, 7], [2, 8, 7], [2, 3, 8], [2, 0, 3]], Q = [0, 1, 2, 3].map(() => new Horno(60000, 60000)), C = ['#a2928a', '#8d8480', '#b5a396', '#7d7677'];
    for (let i = 0; i < n; i++) {
      const a = pl[i], b = pl[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, gx = fuera[i][0] - a[0] + fuera[(i + 1) % n][0] - b[0], gz = fuera[i][1] - a[1] + fuera[(i + 1) % n][1] - b[1], ox = Math.abs(dz) > 1 ? Math.sign(gx) : 0, oz = Math.abs(dx) > 1 ? Math.sign(gz) : 0;
      for (const [f, y, sep, r0] of [[-1.6, -1.25, 3.1, 1.25], [0.6, -2.0, 2.9, 1.5], [2.8, -2.8, 4.2, 1.7]]) for (let s = R() * 3; s < l; s += sep * (0.7 + R() * 0.6)) {
        const w = f + (R() - 0.5) * 1.6, x = a[0] + ux * s + ox * w, z = a[1] + uz * s + oz * w, r = r0 * (0.65 + R() * 0.75), g = R() * TAU, cg = Math.cos(g), sg = Math.sin(g), al = 0.55 + R() * 0.35, e = 0.8 + R() * 0.7, o = Q[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)], Y = y + (R() - 0.5) * 0.5, P = V.map(q => { const X = q[0] * r * e, Z = q[2] * r; return [x + X * cg - Z * sg, Math.min(0.12, Y + q[1] * r * al), z + X * sg + Z * cg]; }); o.color(C[Math.floor(R() * 4)], 0);
        if (x > 416 && x < 444) continue;          // la boca del canal (el azar ya está tirado)
        for (const t of T) { const [A, B, D] = t.map(k => P[k]), ax = B[0] - A[0], ay = B[1] - A[1], az = B[2] - A[2], bx = D[0] - A[0], by = D[1] - A[1], bz = D[2] - A[2]; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const m = Math.hypot(nx, ny, nz) || 1; const u = ny < -0.01 * m ? -1 : 1; nx /= m; ny /= m; nz /= m; const v = o.v; for (const p of [A, B, D]) o.vert(p[0], p[1], p[2], nx * u, ny * u, nz * u, 0, 0, 1, 1, EST.LISO, 0); u < 0 ? o.tri(v, v + 2, v + 1) : o.tri(v, v + 1, v + 2); }
      }
    }
    // con su material (Materiales.escollera): no chocan, y si la cámara queda detrás de un bloque, el bloque se trama donde tapa a Vega
    for (const q of Q) { const m = q.malla(Materiales.escollera); m.escollera = true; this.escena.add(m); this.detalles.push(m); }
    this._luzCalle();
  },
  // De noche, la luz de calle en el suelo: R, charcos de las farolas; G, lo que derraman los escaparates. 2 m por téxel.
  // Se hace una vez al cargar y lo leen los sombreadores del suelo, las fachadas bajas y los árboles (luzCalle en cielo.js).
  _luzCalle() {
    const t0 = performance.now(), { datos, W, H, X0, Z0, Q } = Ciudad.luzCalle();
    const t = new THREE.DataTexture(datos, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    U.tCalle.value = t; U.uCalleM.value.set(X0, Z0, 1 / (W * Q), 1 / (H * Q)); this.msLuzCalle = performance.now() - t0;
  },
  // cada grupo de árboles va dos veces: entero para cerca y con menos caras para lejos (CFG.dibujo.verdeLejos); cuadro() enseña una
  _verde() {
    const cerca = this._moldesVerdes(1), lejos = this._moldesVerdes(0);
    this._verdes(cerca, true); this._verdes(lejos, false);
    // follaje nuevo, con la ciudad ciberpunk: Neon.pon cambia un juego por el otro
    this.follaje = [[this.verdes, this.verdesLejos]]; this.verdes = []; this.verdesLejos = [];
    this._verdes(this._moldesVerdes(1, true), true); this._verdes(this._moldesVerdes(0, true), false); this.follaje.push([this.verdes, this.verdesLejos]); this.cambiaFollaje(false);
  },
  cambiaFollaje(nuevo) {
    for (const j of this.follaje) for (const l of j) for (const m of l) m.visible = false;
    [this.verdes, this.verdesLejos] = this.follaje[nuevo ? 1 : 0]; for (const m of this.verdes) m.visible = true;
  },
  // el canal alfa dice al sombreador qué es cada cara: 0 lo de siempre, 0,2-0,8 hoja de palmera (del nervio al borde), 0,9 su tronco y 1 árbol
  _moldesNuevos(fino) {
    const arbol = new Moldes(), palma = new Moldes(), r = azar(5);
    const palo = (m, a, b, R, q, N) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), u = Math.abs(d[1]) > l * 0.9 ? [1, 0, 0] : [d[2] / l, 0, -d[0] / l], k = Math.hypot(...u), U = u.map(e => e / k), W = [(d[1] * U[2] - d[2] * U[1]) / l, (d[2] * U[0] - d[0] * U[2]) / l, (d[0] * U[1] - d[1] * U[0]) / l];
      for (let i = 0; i < N; i++) { const e = i / N * TAU, f = (i + 1) / N * TAU, p = (o, g, s) => [0, 1, 2].map(n => o[n] + (U[n] * Math.cos(g) + W[n] * Math.sin(g)) * s), n = p([0, 0, 0], (e + f) / 2, 1); m.cara(p(a, f, R), p(a, e, R), p(b, e, q), p(b, f, q), n, 0); } };
    arbol.color('#5a4438'); const cima = [0.02, 0.4, 0.01]; palo(arbol, [0, 0, 0], cima, 0.034, 0.02, fino ? 7 : 4);
    if (fino) for (const [x, y, z] of [[0.17, 0.56, 0.1], [-0.17, 0.58, -0.12], [0.03, 0.72, -0.04], [-0.09, 0.54, 0.17]]) palo(arbol, cima, [x, y, z], 0.017, 0.006, 4);
    arbol.color('#ffffff', 1); for (const [x, y, z, a, b] of [[0, 0.68, 0, 0.4, 0.23], [0.22, 0.55, 0.13, 0.27, 0.15], [-0.21, 0.58, -0.15, 0.28, 0.16], [0.05, 0.85, -0.05, 0.25, 0.15], [-0.12, 0.53, 0.21, 0.22, 0.13], [0.12, 0.62, -0.24, 0.21, 0.13]].slice(0, fino ? 6 : 4)) {
      const q0 = arbol.p.length / 3; arbol.bola(x, y, z, a, b, a, fino ? 9 : 5, fino ? 5 : 3, 1); for (let q = q0; q < arbol.p.length / 3; q++) { const X = arbol.p[q * 3], Y = arbol.p[q * 3 + 1], Z = arbol.p[q * 3 + 2], g = 1 + 0.13 * Math.sin(X * 23 + Z * 17) * Math.cos(Y * 29 + X * 11); arbol.p[q * 3] = x + (X - x) * g; arbol.p[q * 3 + 1] = y + (Y - y) * g; arbol.p[q * 3 + 2] = z + (Z - z) * g; }
    }
    palma.color('#8a6f58', 0.9); const NT = fino ? 8 : 3, JT = fino ? 1 : 2.5, o = k => Math.sin(k * 0.35) * 0.5, w = k => 0.2 + 0.13 * Math.exp(-k * 2.2) + (k > 4.5 ? 0.09 : 0);
    for (let j = 0; j < 5; j += JT) palo(palma, [o(j), j / 5, 0], [o(j + JT), (j + JT) / 5, 0], w(j), w(j + JT), NT);
    const cx = Math.sin(5 * 0.35) * 0.5, NH = fino ? 18 : 11, K = fino ? 6 : 2; palma.hoja = [];
    for (let i = 0; i < NH; i++) {               // tres coronas: las de arriba suben, las de abajo cuelgan
      const co = i % 3, a = i / NH * TAU * 1.0 + r() * 0.25, L = 3.3 + r() * 0.9, al = [1.55, 0.8, 0.05][co] + r() * 0.25, cae = [1.5, 2.3, 2.6][co], c = Math.cos(a), s = Math.sin(a), pts = [];
      for (let k = 0; k <= K; k++) { const t = k / K, d = L * (t - 0.16 * t * t * t); pts.push([d, al * Math.sin(t * 2) - t * t * cae + 0.1, 0.66 * Math.pow(Math.sin(Math.min(1, t * 0.86 + 0.14) * PI), 0.7) + 0.04, t]); }
      for (let k = 0; k < K; k++) for (const l of [-1, 1]) {
        const P = (q, W) => { const y = q[1] - W * W * 0.75; palma.color('#ffffff', 0.2 + 0.6 * W / Math.max(q[2], 0.01)); const v = palma.v(cx + c * q[0] - s * W * l, 1 + y * 0.1, s * q[0] + c * W * l, -s * l * 0.5, 0.8, c * l * 0.5, 1 + 3 * q[3]); palma.hoja[v] = y; return v; };
        const A = P(pts[k], 0), B = P(pts[k], pts[k][2]), C = P(pts[k + 1], pts[k + 1][2]), E = P(pts[k + 1], 0); palma.ix.push(A, B, C, A, C, E);
      }
    }
    arbol.nuevo = palma.nuevo = true; return { arbol, palma };
  },
  _moldesVerdes(fino, nuevo) {
    if (nuevo) return this._moldesNuevos(fino);
    const arbol = new Moldes(), palma = new Moldes(), r = azar(5);
    arbol.color('#5a4438'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = (i + 1) / 6 * TAU, R = 0.035, q = 0.022; arbol.cara([Math.cos(b) * R, 0, Math.sin(b) * R], [Math.cos(a) * R, 0, Math.sin(a) * R], [Math.cos(a) * q, 0.55, Math.sin(a) * q], [Math.cos(b) * q, 0.55, Math.sin(b) * q], [Math.cos(a), 0, Math.sin(a)], 0); }
    arbol.color('#ffffff', 1); for (const [x, y, z, a, b] of [[0, 0.66, 0, 0.42, 0.25], [0.2, 0.52, 0.13, 0.28, 0.17], [-0.19, 0.55, -0.15, 0.3, 0.18], [0.04, 0.83, -0.05, 0.27, 0.16], [-0.1, 0.5, 0.2, 0.22, 0.13]]) arbol.bola(x, y, z, a, b, a, fino ? 7 : 5, fino ? 4 : 3, 1);
    palma.color('#8a6f58'); const NT = fino ? 6 : 3, JT = fino ? 1 : 2.5; for (let j = 0; j < 5; j += JT) for (let i = 0; i < NT; i++) { const a = i / NT * TAU, b = (i + 1) / NT * TAU, w = k => (0.26 - k * 0.022), o = k => Math.sin(k * 0.35) * 0.5, y = k => k / 5, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)]; palma.cara([B[0] * w(j) + o(j), y(j), B[1] * w(j)], [A[0] * w(j) + o(j), y(j), A[1] * w(j)], [A[0] * w(j + JT) + o(j + JT), y(j + JT), A[1] * w(j + JT)], [B[0] * w(j + JT) + o(j + JT), y(j + JT), B[1] * w(j + JT)], [A[0], 0, A[1]], 0); }
    palma.color('#ffffff', 1); const cx = Math.sin(5 * 0.35) * 0.5;
    for (let i = 0; i < 13; i++) {               // hojas arqueadas, en dos planos
      const a = i / 13 * TAU + r() * 0.3, L = 3 + r() * 1, al = 0.5 + r() * 0.5, c = Math.cos(a), s = Math.sin(a), pts = [];
      for (let k = 0; k <= 6; k++) { const t = k / 6, d = t * L, y = al * Math.sin(t * 2.1) * 1.4 - t * t * 2.1; pts.push([d, y, 0.62 * Math.sin(Math.min(1, t * 1.25 + 0.12) * PI) + 0.03]); }
      const pk = fino ? 1 : 3; for (let k = 0; k < 6; k += pk) for (const l of [-1, 1]) {
        const [d, y, w] = pts[k], [e, f, g] = pts[k + pk], P = (D, Y, W) => [cx + c * D - s * W * l, 1 + (Y - Math.abs(W) * 0.45) * 0.1, s * D + c * W * l, Y - Math.abs(W) * 0.45];
        const A = P(d, y, 0), B = P(d, y, w), C = P(e, f, g), E = P(e, f, 0); palma.cara(A, B, C, E, [-s * l * 0.5, 0.8, c * l * 0.5], 1 + k * 0.5); const n = palma.p.length / 3; for (const [q, z] of [[n - 4, A], [n - 3, B], [n - 2, C], [n - 1, E]]) palma.hoja = (palma.hoja || []), palma.hoja[q] = z[3];
      }
    }
    return { arbol, palma };
  },
  _verdes({ arbol, palma }, cerca) {
    const Q = cerca ? 200 : 250, grupos = new Map(); for (const [cl, mol] of [['arbol', arbol], ['palmera', palma]]) for (const q of Ciudad.piezas[cl]) { const k = Math.floor((q.x + 1200) / Q) * 20 + Math.floor((q.z + 1200) / Q); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push([q, mol]); }
    for (const l of grupos.values()) {
      let nv = 0, ni = 0; for (const [, m] of l) { nv += m.p.length / 3; ni += m.ix.length; }
      const p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), c = new Uint8Array(nv * 4), w = new Float32Array(nv), cen = new Float32Array(nv * 2), ix = new Uint32Array(ni); let v = 0, i = 0;
      for (const [q, m] of l) {
        const K = lineal(q.color), pal = m === palma, s = Math.sin(q.giro), co = Math.cos(q.giro), sx = pal ? 1 : q.w, sy = q.h, N = m.p.length / 3, tono = 0.85 + (q.semilla * 7 % 1) * 0.3;
        for (let k = 0; k < N; k++) {
          const x = m.p[k * 3] * sx, z = m.p[k * 3 + 2] * sx, y = pal && m.hoja[k] !== undefined ? sy + m.hoja[k] : m.p[k * 3 + 1] * sy, h = m.m[k];
          p[v * 3] = q.x + x * co + z * s; p[v * 3 + 1] = q.y + y; p[v * 3 + 2] = q.z - x * s + z * co;
          const nx = m.n[k * 3], nz = m.n[k * 3 + 2]; n[v * 4] = (nx * co + nz * s) * 127; n[v * 4 + 1] = m.n[k * 3 + 1] * 127; n[v * 4 + 2] = (-nx * s + nz * co) * 127;
          if (h > 0) { c[v * 4] = Math.sqrt(K.r * tono) * 255; c[v * 4 + 1] = Math.sqrt(K.g * tono) * 255; c[v * 4 + 2] = Math.sqrt(K.b * tono) * 255; } else { c[v * 4] = m.c[k * 4]; c[v * 4 + 1] = m.c[k * 4 + 1]; c[v * 4 + 2] = m.c[k * 4 + 2]; }
          if (m.nuevo) c[v * 4 + 3] = m.c[k * 4 + 3];
          w[v] = h; cen[v * 2] = q.x; cen[v * 2 + 1] = q.z; v++;
        }
        for (let k = 0; k < m.ix.length; k++) ix[i++] = m.ix[k] + v - N;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('aCol', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('aMece', new THREE.BufferAttribute(w, 1)); g.setAttribute('aCen', new THREE.BufferAttribute(cen, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
      const m = new THREE.Mesh(g, cerca ? Materiales.vegetal : Materiales.vegetalLejos); m.matrixAutoUpdate = false; m.cerca = cerca; m.visible = cerca; this.escena.add(m); (cerca ? this.verdes : this.verdesLejos).push(m);
    }
  },
  _mar() {
    const g = new THREE.PlaneGeometry(12000, 12000, 24, 24); g.rotateX(-PI / 2); g.translate(0, CFG.mar.nivel, 0);
    this.mar = new THREE.Mesh(g, Materiales.mar); this.mar.frustumCulled = false; this.mar.renderOrder = 10; this.escena.add(this.mar);
    // fondo del mar (H5.1): rejilla de 15 m que sigue Mundo.fondo; bajo la isla, a −4,5 (tapada). Solo se dibuja con la cámara bajo el agua.
    // Junto al canal (tierra adentro), un metro por debajo de su fondo, que ya dibuja Ciudad._canal: a −4,5 cruzaba el canal como una
    // lámina y tapaba a Vera buceando por debajo con la cámara por encima (2026-12-20)
    { const X0 = -965, Z0 = -905, P = 15, NX = 131, NZ = 121, f = new Horno((NX + 1) * (NZ + 1), NX * NZ * 6); f.color('#5d6a62', 0);
      const isla = (x, z) => { for (const r of Mundo.aguas) if (x > r.x0 - P && x < r.x1 + P && z > r.z0 - P && z < r.z1 + P) return r.fondo - 1; return -4.5; };
      for (let i = 0; i <= NZ; i++) for (let k = 0; k <= NX; k++) { const x = X0 + k * P, z = Z0 + i * P, y = Mundo.orilla(x, z) > 0 ? isla(x, z) : Mundo.fondo(x, z); f.vert(x, y, z, 0, 1, 0, x, z, 8, 8, EST.LISO, 0); }
      for (let i = 0; i < NZ; i++) for (let k = 0; k < NX; k++) { const q = i * (NX + 1) + k; f.tri(q, q + NX + 2, q + 1); f.tri(q, q + NX + 1, q + NX + 2); }
      this.lecho = f.malla(Materiales.edificio); this.lecho.visible = false; this.escena.add(this.lecho); }
    // disco de mar con relieve alrededor de la cámara, más fino cerca: solo cuando vuelven las olas
    const A = 160, B = 110, p = [], ix = []; for (let i = 0; i <= B; i++) for (let k = 0; k <= A; k++) { const R = Math.pow(i / B, 1.7) * 300, a = k / A * TAU; p.push(Math.cos(a) * R, CFG.mar.nivel, Math.sin(a) * R); } for (let i = 0; i < B; i++) for (let k = 0; k < A; k++) { const q = i * (A + 1) + k; ix.push(q, q + 1, q + A + 2, q, q + A + 2, q + A + 1); }
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setIndex(ix); this.parche = new THREE.Mesh(h, Materiales.parche); this.parche.frustumCulled = false; this.parche.renderOrder = 10; this.parche.visible = false; this.escena.add(this.parche);
  },

  // ---- lo que se mueve
  _copias(g, n, sombra = true) {
    const m = new THREE.InstancedMesh(g, Materiales.movil, n); m.frustumCulled = false; m.count = 0;
    const c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4).fill(1), 4); c.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iCol', c); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (sombra) m.layers.enable(4); this.escena.add(m); return m;
  },
  _puerto() {
    // Casco, bordas, banco y barquero sentado en una única copia. El modo 6 agacha al barquero bajo los puentes.
    const b = new Moldes(), c = new Moldes();
    b.color('#175568', 0.7).jabon([{ x: -2.5, y: 0.72, w: 0.63, h: 0.46 }, { x: -1.6, y: 0.6, w: 0.87, h: 0.6 },
      { x: 1, y: 0.6, w: 0.9, h: 0.6 }, { x: 2, y: 0.76, w: 0.58, h: 0.48 }, { x: 2.5, y: 1.04, w: 0.06, h: 0.25 }]);
    b.color('#bf8250', 0.7).caja(-0.2, 1.17, 0, 3.8, 0.04, 1.41);
    for (const s of [-1, 1]) {
      b.color('#f6e1ba', 0.7).caja(-0.3, 1.11, s * 0.82, 3.3, 0.17, 0.12);
      b.color('#ab4933', 0.7).caja(-0.3, 1.04, s * 0.86, 3.3, 0.075, 0.1);
    }
    b.color('#85452e', 0.7).caja(-1.41, 1.21, 0, 0.5, 0.22, 1.54);
    b.color('#e29738', 0.7).bola(-1.37, 1.68, 0, 0.19, 0.32, 0.25, 8, 5, 6);
    b.color('#ad6b4a', 0.7).bola(-1.31, 2.08, 0, 0.135, 0.17, 0.14, 8, 5, 6);
    b.color('#15364a', 0.7).bola(-1.31, 2.19, 0, 0.16, 0.09, 0.16, 8, 4, 6);
    b.caja(-1.16, 2.17, 0, 0.17, 0.03, 0.26, 6);
    for (const s of [-1, 1]) {
      b.color('#233a50', 0.7).bola(-1.18, 1.46, s * 0.14, 0.28, 0.1, 0.095, 6, 4);
      b.caja(-0.98, 1.22, s * 0.14, 0.15, 0.25, 0.15);
      b.color('#e29738', 0.7).bola(-1.34, 1.74, s * 0.24, 0.095, 0.19, 0.085, 6, 4, 6);
      b.bola(-1.18, 1.59, s * 0.24, 0.2, 0.08, 0.08, 6, 4, 6);
      b.color('#ad6b4a', 0.7).bola(-0.99, 1.58, s * 0.23, 0.08, 0.08, 0.075, 6, 4, 6);
    }
    this.mBarca = this._copias(b.geometria(), CFG.barcas.alta, false);
    c.color('#633922', 0.7).caja(0, 0, 0, 1.28, 0.59, 0.8);
    c.color('#d59445', 0.7).jabon([{ x: -0.65, y: 0.6, w: 0.41, h: 0.2 }, { x: 0.65, y: 0.6, w: 0.41, h: 0.2 }]);
    for (const s of [-1, 1]) {
      c.color('#ffd584', 0.7).caja(s * 0.48, 0, 0, 0.105, 0.79, 0.84);
      c.color('#2affdd', 0.22).caja(0, 0.35, s * 0.42, 0.23, 0.21, 0.06, 7);
    }
    c.bola(0, 1.06, 0, 0.1, 0.25, 0.1, 8, 4, 7);
    this.mCofre = this._copias(c.geometria(), 1, false);
  },
  _moviles() {
    this._puerto();
    const coche = new Moldes(), bus = new Moldes(), vagon = new Moldes(), gav = new Moldes();   // la gente, en gente.js
    coche.color('#ffffff', 1); coche.jabon([{ x: -2.1, y: 0.62, w: 0.72, h: 0.22 }, { x: -1.95, y: 0.6, w: 0.9, h: 0.34 }, { x: -0.6, y: 0.6, w: 0.95, h: 0.38 }, { x: 1.1, y: 0.58, w: 0.95, h: 0.35 }, { x: 1.9, y: 0.54, w: 0.86, h: 0.28 }, { x: 2.1, y: 0.52, w: 0.7, h: 0.18 }]);
    coche.color('#1c2832', 0.7); coche.jabon([{ x: -1.75, y: 0.95, w: 0.7, h: 0.1 }, { x: -1.2, y: 1.12, w: 0.76, h: 0.33 }, { x: 0.25, y: 1.12, w: 0.76, h: 0.34 }, { x: 1.05, y: 0.94, w: 0.74, h: 0.08 }]);
    coche.color('#ffffff', 1); coche.jabon([{ x: -1.15, y: 1.46, w: 0.66, h: 0.04 }, { x: 0.2, y: 1.47, w: 0.66, h: 0.04 }]);
    coche.color('#14181c', 0.7); for (const x of [-1.3, 1.3]) for (const z of [-0.86, 0.86]) coche.bola(x, 0.34, z, 0.34, 0.34, 0.13, 8, 4);
    coche.color('#ffd9a0', 0.3); for (const z of [-0.55, 0.55]) coche.caja(2.06, 0.5, z, 0.08, 0.14, 0.3); coche.color('#e23d4b', 0.2); for (const z of [-0.6, 0.6]) coche.caja(-2.06, 0.62, z, 0.08, 0.12, 0.26);
    bus.color('#ffffff', 1); bus.jabon([{ x: -4.2, y: 1.5, w: 1.1, h: 1.15 }, { x: -4.05, y: 1.55, w: 1.22, h: 1.3 }, { x: 4.0, y: 1.55, w: 1.22, h: 1.3 }, { x: 4.2, y: 1.45, w: 1.1, h: 1.1 }]); bus.color('#ffc783', 0.12); for (let x = -3.4; x < 3.2; x += 1.35) for (const z of [-1, 1]) bus.caja(x + 0.3, 1.5, z * 1.2, 1.1, 0.8, 0.06); bus.color('#14181c', 0.7); for (const x of [-2.7, 2.7]) for (const z of [-1.1, 1.1]) bus.bola(x, 0.45, z, 0.45, 0.45, 0.15, 8, 4); bus.color('#ffd9a0', 0.3); for (const z of [-0.8, 0.8]) bus.caja(4.2, 0.7, z, 0.06, 0.2, 0.36);
    const S = [{ x: -7.5, y: 1.75, w: 1.3, h: 1.35 }, { x: -7.2, y: 1.75, w: 1.55, h: 1.65 }, { x: 7.2, y: 1.75, w: 1.55, h: 1.65 }, { x: 7.5, y: 1.75, w: 1.3, h: 1.35 }]; vagon.color('#eee8dc', 0.7); vagon.jabon(S);
    vagon.color('#ffc783', 0.15); for (let x = -6; x < 6.5; x += 2) for (const z of [-1, 1]) vagon.caja(x, 1.75, z * 1.53, 1.5, 0.85, 0.08); vagon.color('#e23d4b', 0.7); for (const z of [-1, 1]) vagon.caja(0, 1, z * 1.54, 14.4, 0.22, 0.07); vagon.color('#59636a', 0.7); vagon.caja(0, 0, 0, 13, 0.3, 2.2); vagon.caja(0, 3.36, 0, 8, 0.12, 1.3);
    gav.color('#f4f1e6', 0.7); gav.bola(0, 0, 0, 0.3, 0.09, 0.09, 6, 5); for (const z of [-1, 1]) { const A = [0.12, 0.03, 0], B = [-0.12, 0.03, 0], C = [-0.1, 0.06, z * 0.45], D = [0.1, 0.06, z * 0.45], E = [-0.16, 0, z * 0.98]; gav.cara(A, B, C, D, [0, 1, 0], 5); gav.color('#aeb8bd', 0.7); gav.cara(D, C, E, E, [0, 1, 0], 5); gav.color('#f4f1e6', 0.7); }
    const n = Vida.coches.length;
    this.mCoche = this._copias(coche.geometria(), n); this.mCocheL = this._copias(coche.geometria(), n); this.mCocheL.layers.enable(3); this.mBus = this._copias(bus.geometria(), 20); this.mVagon = this._copias(vagon.geometria(), 12); this.mGav = this._copias(gav.geometria(), CFG.gaviotas.alta + CFG.gaviotas.posadas + 12, false);
    this.mCoche.layers.enable(3); this.coloresCoche = ['#d9694a', '#2f7f86', '#e3b04f', '#e9dcc3', '#a8483f', '#4f6a86'].map(lineal);
    const r = azar(88); this.gaviotas = Array.from({ length: CFG.gaviotas.alta }, (_, i) => ({ g: i < 48 ? Math.floor(i / 8) : 6 + i % 3, a: r() * 6, R: r.entre(10, 32), h: r.entre(-5, 7), v: r.entre(0.16, 0.3), f: r() * 6 }));
    this.bandadas = [[596, 168, -14], [300, 60, 8], [520, 44, 240], [40, 130, 30], [-260, 70, 0], [-80, 62, 430], [430, 30, -240], [432, 22, 534], [135, 38, -470]];
  },
  espanta(x, y, z) {
    const r = azar(412); this.vuelo = { t: Juego.t, x, y, z, l: Array.from({ length: 12 }, (_, i) => ({ x: r.entre(-9, 9), y: r.entre(-3, 4), z: r.entre(-11, 11), vx: r.entre(-16, -6), vy: r.entre(1, 6), vz: (i % 2 ? 1 : -1) * r.entre(1.5, 7) })) };
  },
  _pon(m, i, x, y, z, a, e, c, f, inclina) {
    const M = m.instanceMatrix.array, o = i * 16, co = Math.cos(a) * e, s = Math.sin(a) * e;
    M[o] = co; M[o + 1] = inclina || 0; M[o + 2] = s; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = e; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = -s; M[o + 9] = 0; M[o + 10] = co; M[o + 11] = 0; M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1;
    const C = m.geometry.attributes.iCol.array, k = i * 4; if (c) { C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b; } C[k + 3] = f;
  },
  _mueve() {
    const a = Juego.alfa, cx = Camara.x, cz = Camara.z, R = CFG.dibujo.vida, K = (m) => [mezcla(m.xa, m.x, a), mezcla(m.za, m.z, a)]; let n = 0, nl = 0, b = 0;
    for (const q of Vida.coches) { const m = q.m; if (m.y < 0 || Math.abs(m.x - cx) > R || Math.abs(m.z - cz) > R) continue; const x = mezcla(m.xa, m.x, a), z = mezcla(m.za, m.z, a); if (q.bus) { if (b < 20) this._pon(this.mBus, b++, x, 0.02, z, m.a, 1, this.coloresCoche[q.color], 0); } else if (Math.abs(x - cx) + Math.abs(z - cz) > 52) this._pon(this.mCocheL, nl++, x, 0.02, z, m.a, 1, this.coloresCoche[q.color], 0); else this._pon(this.mCoche, n++, x, 0.02, z, m.a, 1, this.coloresCoche[q.color], 0); }
    this.mCoche.count = n; this.mCocheL.count = nl; this.mBus.count = b; n = 0;
    for (const t of Vida.trenes) for (const m of t.vagones) if (!m.hueco) this._pon(this.mVagon, n++, mezcla(m.xa, m.x, a), m.y, mezcla(m.za, m.z, a), m.a, 1, null, 0);   // los huecos, en Estaciones
    this.mVagon.count = n; n = 0;
    Estaciones.cuadro(); Galerna.cuadro();
    const t = U.uT.value;
    if (Camara.y <= CFG.barcas.altura) for (let i = 0; i < CFG.barcas[this.calidad]; i++) {
      const m = Vida.barcas[i];
      if (Math.hypot(m.x - cx, m.z - cz) > R) continue;
      let d = 10;
      for (const puente of Ciudad.PUENTES) d = Math.min(d, Math.max(puente[0] - m.z, m.z - puente[1]));
      this._pon(this.mBarca, n++, mezcla(m.xa, m.x, a), m.y, mezcla(m.za, m.z, a), m.a, 1, null, suave(d, 2, 5));
    }
    this.mBarca.count = n; n = 0;
    const c = Calle.cofre;
    this.mCofre.count = c && Math.hypot(c.x - cx, c.y - Camara.y, c.z - cz) < CFG.calle.veCofre ? 1 : 0;
    if (this.mCofre.count) this._pon(this.mCofre, 0, c.x, c.y, c.z, 0, 1, null, Opciones.movimientoReducido ? 1 : 1 + 0.38 * Math.sin(t * 3));
    const G = CFG.gaviotas;
    for (let i = 0; i < G[this.calidad]; i++) { const g = this.gaviotas[i], B = this.bandadas[g.g]; if (Math.hypot(B[0] - cx, B[2] - cz) > G.lejos) continue; const an = g.a + t * g.v; this._pon(this.mGav, n++, B[0] + Math.cos(an) * g.R, B[1] + g.h + Math.sin(t * 0.5 + g.f) * 1.5, B[2] + Math.sin(an) * g.R * 0.7, an + PI / 2, 1.15, null, Math.sin(t * 0.7 + g.f) > 0.1 ? t * 9 + g.f : 0.5 + g.f * 0.05); }
    for (const g of Vida.posadas) {
      if (Math.hypot(g.x - cx, g.z - cz) > G.muelles) continue;
      const u = (12 - g.vuelo) / 12, vuelo = Math.sin(PI * u), a = u * TAU;
      this._pon(this.mGav, n++, g.x + 16 * (1 - Math.cos(a)), g.y + vuelo * (11 + Math.sin(g.fase)),
        g.z + 13 * Math.sin(a), a - PI / 2, 1, null, g.vuelo ? g.fase + t * 10 : -100);
    }
    // la bandada que echa a volar en la secuencia inicial
    const b0 = this.vuelo; if (b0 && Juego.t >= b0.t && Juego.t - b0.t < 7 && Math.hypot(b0.x - cx, b0.z - cz) <= G.lejos) for (let i = 0; i < 12; i++) { const u = Juego.t - b0.t, g = b0.l[i], s = u * (1 + u * 0.12); this._pon(this.mGav, n++, b0.x + g.x + g.vx * s, b0.y + g.y + g.vy * u - u * u * 0.35, b0.z + g.z + g.vz * s, Math.atan2(g.vz, g.vx), 1.9, null, u * 15 + i * 2); }
    this.mGav.count = n;
    for (const m of [this.mCoche, this.mCocheL, this.mBus, this.mVagon, this.mBarca, this.mCofre, this.mGav]) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iCol.needsUpdate = true; }
  },

  // ---- sombras: una para toda la ciudad (se hornea al cambiar la luz) y otra cercana que sigue a Vera
  _sombras() {
    const blanco = (w, h) => { const t = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, stencilBuffer: false }); t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; return t; };
    this.sGrande = blanco(4096, 2048); this.sCerca = blanco(1024, 1024);
    this.cGrande = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cCerca = new THREE.OrthographicCamera(-28, 28, 28, -28, 1, 400); this.cCerca.layers.set(4);
    U.tSombra.value = this.sGrande.depthTexture; U.uSombraT.value.set(4096, 2048); U.tCerca.value = this.sCerca.depthTexture;
    this.sesgo = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  },
  // los árboles entran en un segundo fotograma, sobre lo ya horneado, para no juntarlo todo en uno
  _sombraVerdes() {
    const antes = this.escena.children.map(o => o.visible); this.escena.children.forEach(o => { o.visible = false; }); this.verdesLejos.forEach((o, i) => { o.visible = i % 4 === this.faltanVerdes - 1; });      // una cuarta parte por fotograma, con las copas ligeras
    this.escena.overrideMaterial = Materiales.profundidad; this.r.setRenderTarget(this.sGrande); this.r.render(this.escena, this.cGrande); this.escena.overrideMaterial = null; this.escena.children.forEach((o, i) => { o.visible = antes[i]; }); this.faltanVerdes--;
  },
  _sombraGrande() {
    const c = this.cGrande, L = U.uLuz.value; c.position.copy(L).multiplyScalar(1500); c.up.set(0, 1, 0); c.lookAt(0, 0, 0); c.updateMatrixWorld(true);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; const v = new THREE.Vector3();
    for (const x of [-670, 700]) for (const z of [-610, 610]) for (const y of [-3, 224]) { v.set(x, y, z).applyMatrix4(c.matrixWorldInverse); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); }
    c.left = x0; c.right = x1; c.bottom = y0; c.top = y1; c.near = -z1 - 2; c.far = -z0 + 2; c.updateProjectionMatrix();
    U.uSombraM.value.copy(this.sesgo).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const oc = [this.mar, this.parche, Cielo.malla, this.mCoche, this.mCocheL, this.mBus, this.mVagon, this.mBarca, this.mCofre, this.mGav].concat(this.extras || [], this.verdesLejos), antes = oc.map(o => o.visible); oc.forEach(o => { o.visible = false; }); this.detalles.forEach(o => { o.visible = false; }); this.verdes.forEach(o => { o.visible = false; }); this.faltanVerdes = Cielo.k >= 1 ? 4 : 0;   // lo menudo no da sombra a esta escala
    this.escena.overrideMaterial = Materiales.profundidad; this.r.setRenderTarget(this.sGrande); this.r.clear(); this.r.render(this.escena, c); this.escena.overrideMaterial = null;
    oc.forEach((o, i) => { o.visible = antes[i]; }); this.sombraVieja = false;
  },
  _sombraCerca() {
    const T = this.cal.sombra; U.uCercaT.value = T; if (!T) return;
    if (this.sCerca.width !== T) this.sCerca.setSize(T, T);
    const c = this.cCerca, L = U.uLuz.value, p = Vera.centro, w = 56 / T; c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(-L.x, -L.y, -L.z); c.updateMatrixWorld(true);
    const v = this._v || (this._v = new THREE.Vector3()); v.copy(p).applyMatrix4(c.matrixWorldInverse); v.x = Math.round(v.x / w) * w; v.y = Math.round(v.y / w) * w; v.applyMatrix4(c.matrixWorld);
    c.position.copy(v).addScaledVector(L, 200); c.updateMatrixWorld(true);
    U.uCercaM.value.copy(this.sesgo).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    this.r.setRenderTarget(this.sCerca); this.r.clear(); Vera.paraSombra(true); this.r.render(this.escena, c); Vera.paraSombra(false);
  },

  // ---- revelado: HDR, brillo, rayos de sol, ACES, viñeta y líneas de viento
  _revelado() {
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.pEscena = new THREE.Scene(); this.pCam = new THREE.Camera(); this.pMalla = new THREE.Mesh(tri); this.pMalla.frustumCulled = false; this.pEscena.add(this.pMalla);
    const vs = 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: 'varying vec2 vU;\n' + f, depthTest: false, depthWrite: false });
    this.mBaja = M({ t: { value: null }, p: { value: new THREE.Vector2() }, k: { value: 0 } }, `uniform sampler2D t; uniform vec2 p; uniform float k;
void main(){ vec3 a=texture2D(t,vU+p*vec2(-1.,-1.)).rgb,b=texture2D(t,vU+p*vec2(1.,-1.)).rgb,c=texture2D(t,vU+p*vec2(-1.,1.)).rgb,d=texture2D(t,vU+p).rgb,e=texture2D(t,vU).rgb;
 if(k>0.){ float wa=1./(1.+max(a.r,max(a.g,a.b))),wb=1./(1.+max(b.r,max(b.g,b.b))),wc=1./(1.+max(c.r,max(c.g,c.b))),wd=1./(1.+max(d.r,max(d.g,d.b)));
  vec3 q=(a*wa+b*wb+c*wc+d*wd)/(wa+wb+wc+wd); float l=max(q.r,max(q.g,q.b)); q*=smoothstep(1.15,2.6,l); gl_FragColor=vec4(min(q,vec3(9.)),1.); }
 else gl_FragColor=vec4((a+b+c+d)*.2+e*.2,1.); }`);
    this.mSube = M({ t: { value: null }, p: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 p;
void main(){ vec3 c=texture2D(t,vU).rgb*4.; c+=(texture2D(t,vU+p*vec2(1.,0.)).rgb+texture2D(t,vU-p*vec2(1.,0.)).rgb+texture2D(t,vU+p*vec2(0.,1.)).rgb+texture2D(t,vU-p*vec2(0.,1.)).rgb)*2.; c+=texture2D(t,vU+p).rgb+texture2D(t,vU-p).rgb+texture2D(t,vU+p*vec2(-1.,1.)).rgb+texture2D(t,vU+p*vec2(1.,-1.)).rgb; gl_FragColor=vec4(c/16.,1.); }`);
    this.mSube.blending = THREE.CustomBlending; this.mSube.blendSrc = this.mSube.blendDst = THREE.OneFactor; this.mSube.transparent = true;
    this.mRayos = M({ t: { value: null }, s: { value: new THREE.Vector2() }, k: { value: 0 } }, `uniform sampler2D t; uniform vec2 s; uniform float k;
void main(){ vec2 d=(s-vU)/36., u=vU; vec3 c=vec3(0.); float w=1.; for(int i=0;i<36;i++){ c+=texture2D(t,clamp(u,0.,1.)).rgb*w*smoothstep(.3,.06,length(u-s)); w*=.968; u+=d; } gl_FragColor=vec4(c/25.*k,1.); }`);
    // reflejos del suelo mojado: desde cada punto que refleja (alfa < 1 en la imagen) se sigue el rayo sobre la profundidad ya dibujada. A media resolución
    this.mCharco = M({ t: { value: null }, tP: { value: null }, uRuido: U.uRuido, uPV: { value: new THREE.Matrix4() }, uInv: { value: new THREE.Matrix4() }, uCam: U.uCam, uT: U.uT, uQuieto: { value: 0 } }, `uniform sampler2D t,tP,uRuido; uniform mat4 uPV,uInv; uniform vec3 uCam; uniform float uT,uQuieto;
vec3 mundo(vec2 u,float z){ vec4 q=uInv*vec4(vec3(u,z)*2.-1.,1.); return q.xyz/q.w; }
void main(){
 float m=1.-min(1.,texture2D(t,vU).a); gl_FragColor=vec4(0.); if(m<.02) return;
 vec3 p=mundo(vU,texture2D(tP,vU).r), V=normalize(p-uCam); float D=length(p-uCam);
 vec2 on=((texture2D(uRuido,p.xz*.09).gb-.5)*.028+(texture2D(uRuido,p.xz*.6+uT*.03*(1.-uQuieto)).gb-.5)*.022)*(1.-smoothstep(20.,90.,D));
 vec3 r=reflect(V,normalize(vec3(on.x,1.,on.y))); r.y=max(r.y,.01); r=normalize(r);
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), s=.25+.25*j, a=0.; vec2 u=vU; bool da=false;
 for(int i=0;i<30;i++){ float b=s; s=s*1.21+.12; vec4 q=uPV*vec4(p+r*s,1.); if(q.w<=0.) break; vec3 c=q.xyz/q.w*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) break;
  float z=texture2D(tP,c.xy).r; if(z<c.z&&z<.99999){ float d=length(mundo(c.xy,z)-uCam), l=length(p+r*s-uCam); if(l-d<max(1.2,(s-b)*2.2)){ float lo=b,hi=s; for(int k=0;k<5;k++){ float h=(lo+hi)*.5; vec4 e=uPV*vec4(p+r*h,1.); vec3 g=e.xyz/e.w*.5+.5; if(texture2D(tP,g.xy).r<g.z) hi=h; else lo=h; u=g.xy; } da=true; break; } } a=s; }
 if(!da) return; vec2 b=smoothstep(vec2(0.),vec2(.10),u)*smoothstep(vec2(0.),vec2(.10),1.-u); float w=m*b.x*b.y*smoothstep(120.,40.,s);
 float e=clamp(s*.0009,0.,.012); vec3 c=(texture2D(t,u).rgb*2.+texture2D(t,u+vec2(0.,e)).rgb+texture2D(t,u-vec2(0.,e)).rgb+texture2D(t,u+vec2(0.,2.*e)).rgb+texture2D(t,u-vec2(0.,2.*e)).rgb)/6.;
 gl_FragColor=vec4(min(c,vec3(6.)),w); }`);
    this.mFin = M({ tC: { value: null }, uC: { value: 0 }, t: { value: null }, tB: { value: null }, tR: { value: null }, uExpo: U.uExpo, uB: { value: 0 }, uR: { value: 0 }, uV: { value: 0 }, uT: U.uT, uAsp: { value: 1 }, uPix: { value: new THREE.Vector2() }, uFxaa: { value: 0 }, uFlash: { value: 0 }, uCine: { value: 0 }, uQuieto: { value: 0 }, uBala: { value: 0 }, uCentro: { value: new THREE.Vector2(0.5, 0.5) } }, `
uniform sampler2D t,tB,tR,tC; uniform float uC,uExpo,uB,uR,uV,uT,uAsp,uFxaa,uFlash,uBala,uCine,uQuieto; uniform vec2 uPix,uCentro;
vec3 aces(vec3 c){ c*=uExpo/.6; const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 vec3 v=A*c; v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081); return clamp(B*v,0.,1.); }
float L(vec3 c){ return dot(min(c,vec3(2.)),vec3(.3,.6,.1)); }
void main(){
 vec2 q=vU-uCentro; float r=length(q*vec2(uAsp,1.)); vec3 c;
 if(uV>.01){ c=vec3(0.); vec2 d=q*uV*.028*smoothstep(.22,.95,r); for(int i=0;i<5;i++) c+=texture2D(t,vU-d*float(i)).rgb; c/=5.; }   // arrastre de velocidad solo en los bordes
 else c=texture2D(t,vU).rgb;
 if(uFxaa>.5){ vec3 a=texture2D(t,vU+uPix*vec2(-.5,-.5)).rgb,b=texture2D(t,vU+uPix*vec2(.5,-.5)).rgb,e=texture2D(t,vU+uPix*vec2(-.5,.5)).rgb,f=texture2D(t,vU+uPix*.5).rgb; float la=L(a),lb=L(b),le=L(e),lf=L(f),lo=min(min(la,lb),min(le,lf)),hi=max(max(la,lb),max(le,lf));
  vec2 g=vec2(-((la+lb)-(le+lf)),(la+le)-(lb+lf)); float k=1./(min(abs(g.x),abs(g.y))+max((la+lb+le+lf)*.03,.008)); g=clamp(g*k,-6.,6.)*uPix; vec3 x=.5*(texture2D(t,vU+g*(1./3.-.5)).rgb+texture2D(t,vU+g*(2./3.-.5)).rgb),y=x*.5+.25*(texture2D(t,vU-g*.5).rgb+texture2D(t,vU+g*.5).rgb); float ly=L(y); c=(ly<lo||ly>hi)?x:y; }
 if(uCine>0.){ vec2 e=q*.0022*smoothstep(.35,1.,r); c.r=mix(c.r,texture2D(t,vU+e).r,.75); c.b=mix(c.b,texture2D(t,vU-e).b,.75); }     // leve franja de color solo en los bordes
 if(uC>0.){ float m=1.-min(1.,texture2D(t,vU).a); if(m>.01){ vec4 k=texture2D(tC,vU); if(k.a>0.) c=mix(c,k.rgb,min(1.,k.a)); } }
 c+=texture2D(tB,vU).rgb*uB; if(uR>0.) c+=texture2D(tR,vU).rgb*uR;
 if(uV>.01){ float a=atan(q.y,q.x*uAsp), s=floor(a*52.); float h=fract(sin(s*91.7)*4375.5), f=fract(h*7.+uT*(2.2+h*2.)-r*1.4); float l=smoothstep(.985,1.,h)*0.+step(.80,h)*smoothstep(.0,.12,f)*smoothstep(.5,.12,f)*smoothstep(.42,.95,r)*smoothstep(.5,.1,abs(fract(a*52.)-.5)); c+=vec3(.8,.95,.9)*l*uV*.34; }
 c=aces(c+vec3(1.,.9,.7)*uFlash); c*=1.-.32*smoothstep(.45,1.15,length((vU-.5)*vec2(uAsp*.72,1.1)));
 if(uCine>0.){ float l=L(c); c=mix(c,c*vec3(.90,1.00,1.13)+vec3(.000,.004,.012),(1.-smoothstep(0.,.42,l))*.8); c=mix(c,c*vec3(1.05,.985,.96),smoothstep(.45,1.,l)*.7); c=mix(vec3(l),c,1.08); c=max(c,0.); }   // color de cine: sombras azules y luces cálidas
 c=mix(c,vec3(L(c))*vec3(.87,1.,1.05),uBala);
 c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
 c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 gl_FragColor=vec4(c,1.); }`);
  },
  _blanco(w, h, op) { return new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), Object.assign({ type: this.flotante ? THREE.HalfFloatType : THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, op)); },
  tamano() {
    if (!this.cal) return;
    const c = this.cal, w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 1.25);
    this.r.setPixelRatio(1); this.r.setSize(Math.round(w * d), Math.round(h * d), false);
    const W = Math.round(w * d * c.escala), H = Math.round(h * d * c.escala); this.W = W; this.H = H;
    for (const t of [this.tHDR, this.tEsp, this.tRay, this.tCharco].concat(this.tB || [])) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }
    this.tHDR = this._blanco(W, H, { depthBuffer: true, samples: c.msaa }); this.tHDR.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.tB = []; let a = W / 2, b = H / 2; for (let i = 0; i < 6; i++) { this.tB.push(this._blanco(a, b)); a /= 2; b /= 2; }
    this.tRay = this._blanco(W / 4, H / 4); this.tCharco = c.reflejo ? this._blanco(W / 2, H / 2) : null;
    this.tEsp = c.reflejo ? this._blanco(W * c.reflejo, H * c.reflejo, { depthBuffer: true }) : null; if (this.tEsp) { this.tEsp.depthTexture = new THREE.DepthTexture(this.tEsp.width, this.tEsp.height, THREE.UnsignedIntType); this.cEsp = new THREE.PerspectiveCamera(); this.cEsp.layers.set(3); }
    this.camara.aspect = Camara.aspecto = w / h;
  },
  _pase(m, destino) { this.pMalla.material = m; this.r.setRenderTarget(destino); this.r.render(this.pEscena, this.pCam); },

  _espejo() {
    // cámara reflejada en el plano del mar; solo la ciudad gruesa
    const c = this.cEsp, k = this.camara, y = CFG.mar.nivel; c.projectionMatrix.copy(k.projectionMatrix); c.projectionMatrixInverse.copy(k.projectionMatrixInverse);
    const m = c.matrixWorld.copy(k.matrixWorld), e = m.elements; e[1] = -e[1]; e[5] = -e[5]; e[9] = -e[9]; e[13] = 2 * y - e[13];
    c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; c.matrixWorldInverse.copy(m).invert();
    const cam = U.uCam.value.clone(); U.uCam.value.y = 2 * y - cam.y;
    for (const s of this.sectores) s.material = Materiales.edificioEspejo;
    const coche = this.mCoche.visible; this.mCoche.visible = this.mCocheL.visible = false;
    this.r.setRenderTarget(this.tEsp); this.r.setClearColor(0x000000, 0); this.r.clear(); this.r.render(this.escena, c); this.r.setClearColor(0x000000, 1);
    this.mCoche.visible = this.mCocheL.visible = coche; const mat = this.cal.interior ? Materiales.edificio : Materiales.edificioSimple; for (const s of this.sectores) s.material = s.suplida ? mat.suplida : mat;
    U.uCam.value.copy(cam);
  },

  cuadro(dt) {
    const r = this.r, k = this.camara, C = Camara;
    if (!r) return;
    r.info.reset();
    if (!Interiores.fijo) Cielo.fotograma(dt); else U.uT.value += dt;       // dentro la hora no avanza, pero el tiempo de los sombreadores sí
    AguaVista.cuadro(dt);
    k.near = C.primera || Interiores.vagon ? CFG.camara.cercaOjos : 0.15;
    // Las mediciones por píxeles pueden ocultar a Vega temporalmente en tercera persona.
    if (this._primera !== C.primera) {
      this._primera = C.primera;
      Vera.tela.visible = !C.primera;
    }
    { const ve = !C.primera || Jugador.modo === 'moto' || Moto.bajando > 0; if (this._veVera !== ve) { this._veVera = ve; Vera.malla.visible = ve; } }   // en la moto, solo los brazos (Vera.cuadro)
    k.fov = C.fov; k.position.set(C.x, C.y, C.z); k.up.set(0, 1, 0); k.lookAt(C.x + C.fx, C.y + C.fy, C.z + C.fz); if (C.balanceo) k.rotateZ(-C.balanceo); k.updateProjectionMatrix(); k.updateMatrixWorld(true);
    U.uCam.value.copy(k.position);
    if (C.vagAnt) U.uVagon.value.set(C.vX, C.vZ, Math.cos(C.vA), Math.sin(C.vA));
    else U.uVagon.value.set(0, 0, 0, 0);
    if (Jugador.modo === 'moto') U.uGalerna.value.set(Math.sin(Jugador.rumbo),-Math.cos(Jugador.rumbo),Cielo.id!==7 ? 1 : 0,CFG.moto.gente.trama);
    else U.uGalerna.value.set(0,0,0,0);
    U.uLuzFarola.value = Cielo.id !== 7 && (Armas.de(0) === 'farola' || Armas.de(1) === 'farola') ? Farola.luz : 0;
    Vera.cuadro(dt); U.uVera.value.copy(Vera.centro); Efectos.cuadro(dt); VistaJefes.cuadro();
    Neon.cuadro(); Kit.cuadro(); Modelos.cuadro(); Fondo.cuadro(); CuadroMoto.cuadro(dt);
    if (!Interiores.fijo) {
      this._mueve(); Gente.cuadro(dt);
      if (this.sombraVieja && (Cielo.k >= 1 || ++this.nSombra % 4 === 0)) this._sombraGrande(); else if (this.faltanVerdes) this._sombraVerdes();     // mientras avanza la hora, una de cada cuatro y sin árboles
      // bajo el agua no se ve más allá de 3 veces la visibilidad: fuera todo lo que quede más lejos (también los sectores)
      // dentro del vagón (H5.4b, §1.10), la ciudad «con la calidad baja de lejos»: detalles a 60 m, verdes a 150 y sectores a 300
      const ag = AguaVista.k >= 1, V = CFG.estaciones.lejos, vg = !!Interiores.vagon && !ag, lejos = ag ? 3 * AguaVista.vis : vg ? V.sectores : 1e9;
      const D = Math.min(this.cal.detalle, lejos, vg ? V.detalles : 1e9); for (const m of this.detalles) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(k.position) - s.radius < D; }
      const DV = Math.min(this.cal.verde, lejos, vg ? V.verdes : 1e9);
      U.uVerdeR.value = CFG.dibujo.verdeLejos; for (let i = 0; i < this.verdes.length; i++) { const m = this.verdes[i], s = m.geometry.boundingSphere, d = s.center.distanceTo(k.position) - s.radius, f = d < CFG.dibujo.verdeLejos; m.visible = f && d < DV; }
      for (const q of this.verdesLejos) { const s = q.geometry.boundingSphere; q.visible = s.center.distanceTo(k.position) - s.radius < DV; }
      if (ag || vg || this.secAgua) { for (const m of this.sectores) { const s = m.geometry.boundingSphere; m.visible = !(ag || vg) || s.center.distanceTo(k.position) - s.radius < lejos; } this.secAgua = ag || vg; }
      this.lecho.visible = AguaVista.k > 0;
      this._sombraCerca();
    }
    const mira = this._mira || (this._mira = new THREE.Vector3()); k.getWorldDirection(mira);
    // reflejo: cerca de la costa, desde arriba o junto al canal y la dársena (que están «tierra adentro»); bajo el agua, nunca
    if (!Interiores.fijo) {
      const espejo = this.tEsp && AguaVista.k <= 0 && !Interiores.vagon && (Mundo.orilla(C.x, C.z) < 70 || C.y > 40 || Math.abs(C.x - 430) < 66 && C.z > -575 && C.z < 635); Materiales.mar.uniforms.uEspejo.value = espejo ? 1 : 0; if (espejo) { this._espejo(); Materiales.mar.uniforms.tEspejo.value = this.tEsp.texture; }
      Materiales.mar.uniforms.uPantalla.value.set(this.W, this.H); const ole = (this.oleaje || 0) * (Opciones.movimientoReducido ? 1 - AguaVista.k : 1);   // con movimiento reducido, bajo el agua la superficie no se mueve
      Materiales.mar.uniforms.uOleaje.value = ole; this.parche.visible = ole > 0 && (Mundo.orilla(C.x, C.z) < 320); Vera.u.uOlaV.value = this.parche.visible ? ole : 0;   // la pasada de Vega bajo la superficie (Vera._bajoSup) usa las mismas olas
    }
    r.setRenderTarget(this.tHDR); r.clear(); r.render(Interiores.fijo ? Interiores.escena : this.escena, k);
    this.llamadas = r.info.render.calls; this.triangulos = r.info.render.triangles;
    // brillo
    const B = this.tB; this.mBaja.uniforms.k.value = 1; let f = this.tHDR;
    for (let i = 0; i < B.length; i++) { this.mBaja.uniforms.t.value = f.texture; this.mBaja.uniforms.p.value.set((i ? 1 : 1) / f.width, 1 / f.height); this._pase(this.mBaja, B[i]); this.mBaja.uniforms.k.value = 0; f = B[i]; }
    // rayos desde el sol
    const s = this._s || (this._s = new THREE.Vector3()); s.copy(U.uSol.value).multiplyScalar(1000).add(k.position).project(k); const de = mira.dot(U.uSol.value); let ray = !Interiores.fijo && this.cal.rayos && de > 0 && U.uSol.value.y > -0.03 ? suave(de, 0.25, 0.8) : 0;
    if (ray > 0) { this.mRayos.uniforms.t.value = B[1].texture; this.mRayos.uniforms.s.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5); this.mRayos.uniforms.k.value = 1; this._pase(this.mRayos, this.tRay); }
    for (let i = B.length - 1; i > 0; i--) { this.mSube.uniforms.t.value = B[i].texture; this.mSube.uniforms.p.value.set(1 / B[i].width, 1 / B[i].height); this._pase(this.mSube, B[i - 1]); }
    const moja = this.tCharco && U.uMojado.value > 0 && AguaVista.k <= 0 && !Interiores.fijo;
    if (moja) { const q = this.mCharco.uniforms; q.t.value = this.tHDR.texture; q.tP.value = this.tHDR.depthTexture; q.uPV.value.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); q.uInv.value.copy(q.uPV.value).invert(); q.uQuieto.value = Opciones.movimientoReducido ? 1 : 0; this._pase(this.mCharco, this.tCharco); this.mFin.uniforms.tC.value = this.tCharco.texture; }
    this.mFin.uniforms.uC.value = moja ? 1 : 0;
    const u = this.mFin.uniforms; u.t.value = this.tHDR.texture; u.tB.value = B[0].texture; u.tR.value = this.tRay.texture; u.uB.value = this.cal.bloom ? (Neon.activo ? CFG.neon.brillo : 0.17) : 0; u.uCine.value = Neon.activo ? 1 : 0; u.uQuieto.value = Opciones.movimientoReducido ? 1 : 0; u.uR.value = ray * 0.34; u.uAsp.value = this.W / this.H; u.uPix.value.set(1 / this.W, 1 / this.H); u.uFxaa.value = this.cal.msaa ? 0 : 1;
    const ve = Opciones.movimientoReducido || C.mezclaPlano > 0.5 || Juego.escena ? 0 : suave(Jugador.vel(), CFG.camara.vientoDesde, 64); u.uV.value = tiende(u.uV.value, Juego.estado === 'jugando' ? ve : 0, 0.2, Math.max(dt, 0.001)); u.uFlash.value = Efectos.destello || 0;
    u.uBala.value = tiende(u.uBala.value, Defensa.escala < 1 || Defensa.bala ? (Opciones.movimientoReducido ? 0.18 : Defensa.bala ? 0.58 : 0.48) : 0, 0.09, dt);
    this._pase(this.mFin, null);
    if (this.automatica && dt > 0) this._mideRitmo(dt);
  },
  // Durante la carga. Los sombreadores y las imágenes de toda la escena, de uno en uno: así no se paran el menú ni el juego la primera vez que sale algo
  *prepara(peso) {
    const vistos = new Set(), l = [];
    // el mismo material da otro sombreador si la malla va en copias o con huesos
    this.escena.traverse(o => { const k = o.material && o.material.uuid + (o.isInstancedMesh ? 'c' : '') + (o.isSkinnedMesh ? 'h' : ''); if (k && !vistos.has(k)) { vistos.add(k); l.push(o); } });
    for (const o of l) {
      this.r.compile(o, this.camara);
      // y las imágenes de lo que aún no se ve: las de la gente se subían al saltar del faro y paraban el juego 0,4 s
      for (const k in o.material.uniforms) { const v = o.material.uniforms[k].value; if (v && v.isTexture && v.version && v.image && !v.isDepthTexture && !v.isRenderTargetTexture) this.r.initTexture(v); }
      yield peso / l.length;
    }
  },
  // espera a que la gráfica acabe de verdad (leer un punto la obliga)
  _acabaGrafica() { const gl = this.r.getContext(); this.r.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this._punto || (this._punto = new Uint8Array(4))); },
  // calidad automática: si la mejor de cinco vueltas ya va muy justa, a «baja» antes de que se vea nada y no a mitad del menú
  *tantea() {
    if (!this.automatica) return; let ms = 1e9;
    for (let i = 0; i < 5; i++) { const t = performance.now(); this.cuadro(0); this._acabaGrafica(); ms = Math.min(ms, performance.now() - t); yield 0; }
    if (ms > 34) { this.ponCalidad('baja'); yield* this.prepara(0); }
  },
  // calidad automática: si va lenta, baja un paso y no vuelve a subir hasta la siguiente carga
  _mideRitmo(dt) {
    if (this.calma > 0) { this.calma -= dt; return; }
    this.tMide += dt; this.nMide++;
    if (this.tMide < 2) return;
    const ms = this.tMide / this.nMide * 1000; this.tMide = this.nMide = 0;
    if (ms <= CFG.dibujo.msBaja) return;
    const c = this.cal; this.calma = 1.5;
    if (ms > 34 && this.calidad !== 'baja') { this.ponCalidad('baja'); this.calma = 1.5; return; }        // muy justa: directa a baja, sin hacer esperar
    if (ms > 25 && this.calidad === 'alta') { this.ponCalidad('media'); this.calma = 1.5; return; }
    if (c.reflejo > 0.3) c.reflejo = 0.25; else if (c.msaa > 2) c.msaa = 2; else if (c.escala > 0.85) c.escala = 0.8; else if (c.rayos) { c.rayos = false; c.reflejo = 0; } else if (this.calidad !== 'baja') { this.ponCalidad('baja'); return; } else if (c.escala > 0.55) c.escala = 0.55; else return;
    this.tamano();
  },
  medidas() { return { llamadas: this.llamadas, triangulos: this.triangulos, geometrias: this.r.info.memory.geometries, texturas: this.r.info.memory.textures, calidad: this.calidad, ancho: this.W, alto: this.H, particulas: Efectos.vivas || 0 }; },
};
