// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · Marabrava, generada con semilla fija. Solo datos: piezas que se dibujan (dibujo.js) y choques (Mundo).
// Ninguna llamada a Math.random: misma semilla, mismas cajas.
'use strict';

// Estilos de superficie (los pinta el sombreador de edificios)
const EST = { LISO: 0, CRISTAL: 1, VENTANAS: 2, ENCALADO: 3, TERRAZA: 4, CALMA: 5, TEJA: 6, LUZ: 7, VIDRIO: 8, ACERA: 9, PASEO: 10, NAVE: 11, MADERA: 12, PLANTA: 13, PARED: 16 };      // 14 y 15 los usa el dibujo; PARED, las paredes de los interiores (materiales.js)

const Ciudad = {
  piezas: { caja: [], cilindro: [], prisma: [], arbol: [], palmera: [], farola: [] },
  manzanas: [],           // {x0,z0,x1,z1,barrio}: para peatones
  circuitos: [],          // tráfico
  azoteas: [],            // {x,y,z,w,d,barrio}: sitios seguros para posarse
  torres: [],
  sitios: {},             // lugares con nombre
  via: null,
  perlas: [],
  resumen: 0,

  genera(semilla = CFG.semilla) {
    Mundo.vacia(); this.luz = null;
    for (const k in this.piezas) this.piezas[k] = [];
    this.manzanas = []; this.circuitos = []; this.azoteas = []; this.torres = []; this.perlas = []; this.barcos = [];
    const r = azar(semilla);
    Mundo.rects = [[-665, -275, -100, 275], [-465, -605, 316, 605], [250, -515, 625, 515], [600, -45, 690, 45]];
    this._paseo(r);
    this._agujas(r);
    this._tejares(r);
    this._vergel(r);
    this._lonja(r);
    this._astillero(r);
    this._hitos(r);
    this._tren(r);
    this._trafico(r);
    this._perlas();
    this._mareografos();
    this._remates();
    this.resumen = this.huella();
  },

  luzCalle() {
    const W = 690, H = 620, X0 = -680, Z0 = -620, Q = 2, R = new Float32Array(W * H), G = new Float32Array(W * H);
    const suma = (A, x, z, v) => { const i = Math.floor((x - X0) / Q), j = Math.floor((z - Z0) / Q); if (i >= 0 && j >= 0 && i < W && j < H) A[j * W + i] += v; };
    // farolas: una campana de 3,2 m hasta 8 m; en el paseo, más fuerte
    for (const f of Ciudad.piezas.farola) {
      const x = f.x + Math.sin(f.giro) * 1.3, z = f.z + Math.cos(f.giro) * 1.3, pico = Math.abs(z) < 12 ? 1 : 0.75;
      for (let a = -8; a <= 8; a += Q) for (let b = -8; b <= 8; b += Q) { const d2 = a * a + b * b; if (d2 <= 64) suma(R, x + a, z + b, pico * Math.exp(-d2 / (2 * 3.2 * 3.2))); }
    }
    // escaparates: tramos de 5 m de fachada en planta baja; el 78 % abiertos (hash de posición, sin tocar el azar de la ciudad)
    const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
    for (const q of Ciudad.piezas.caja) {
      if (q.detalle || q.y >= 1 || q.h <= 6 || (q.estilo !== EST.CRISTAL && q.estilo !== EST.VENTANAS && q.estilo !== EST.TERRAZA)) continue;
      const c = Math.cos(q.giro), s = Math.sin(q.giro), mundo = (lx, lz) => [q.x + lx * c + lz * s, q.z - lx * s + lz * c];
      for (const [ax, az, L, nx, nz] of [[0, -q.d / 2, q.w, 0, -1], [0, q.d / 2, q.w, 0, 1], [-q.w / 2, 0, q.d, -1, 0], [q.w / 2, 0, q.d, 1, 0]]) {
        const tx = nz ? 1 : 0, tz = nx ? 1 : 0;
        for (let u = -L / 2; u < L / 2 - 0.5; u += 5) {
          const [hx, hz] = mundo(ax + tx * (u + 2.5), az + tz * (u + 2.5)); if (hash(Math.round(hx), Math.round(hz)) <= 0.22) continue;
          for (let k = 0; k < 5; k += Q) for (let d = 1; d <= 5; d += Q) { const [x, z] = mundo(ax + tx * (u + k + 1) + nx * d, az + tz * (u + k + 1) + nz * d); suma(G, x, z, 0.45 * Math.exp(-d / 1.8)); }
        }
      }
    }
    const datos = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) { datos[i * 4] = Math.min(255, R[i] * 255); datos[i * 4 + 1] = Math.min(255, G[i] * 255); datos[i * 4 + 3] = 255; }
    const mapa = new Uint8Array(W * H);
    for (let i = 0; i < mapa.length; i++) mapa[i] = Math.max(datos[4*i], datos[4*i+1]);
    this.luz = { mapa, W, H, X0, Z0, Q };
    return { datos, W, H, X0, Z0, Q };
  },

  // ---- piezas
  // x, z = centro; y = base. op: giro (rad), choca (tipo de choque o -1), brillo, detalle (solo se dibuja de cerca)
  pon(clase, x, y, z, w, h, d, estilo, color, op) {
    const o = op || {};
    this.piezas[clase].push({ x, y, z, w, h, d, estilo, color, giro: o.giro || 0, semilla: o.semilla === undefined ? (this.piezas.caja.length * 0.6180339) % 1 : o.semilla, brillo: o.brillo || 0, detalle: !!o.detalle });
    if (o.tapa) Mundo.tapa(x, y, z, w, h, d);
    if (clase === 'arbol') Mundo.tapa(x, y + h / 3, z, w, h * 2 / 3, w);
    if (o.choca >= 0) {
      if (clase === 'cilindro') Mundo.cilindro(x, y, z, w / 2, y + h, o.choca);
      else Mundo.caja(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, o.choca);
    }
  },
  caja(x, y, z, w, h, d, e, c, op) { this.pon('caja', x, y, z, w, h, d, e, c, Object.assign({ choca: 0 }, op)); },
  adorno(x, y, z, w, h, d, e, c, op) { this.pon('caja', x, y, z, w, h, d, e, c, Object.assign({ choca: -1, detalle: true }, op)); },
  // aparatos de Ilda (misión 1): uno por azotea, la más cercana a cada punto
  mareografos: [],
  _mareografos() {
    this.mareografos = [[111, 47], [206, -138], [475, -37]].map(([x, z]) => {
      const a = this.azoteas.reduce((m, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(m.x - x, m.z - z) ? q : m), h = this.hueco(a, -5, 6, 2.5); return { x: h.x, y: h.y, z: h.z, luz: 0, carga: 0 };
    });
  },
  // sitio libre más cercano a (a.x+dx, a.z+dz), a la misma altura que «a»
  // barrio de la manzana más cercana a (x, z) (H5.2b: rango de las máquinas). No cambia la generación
  barrioEn(x, z) {
    let b = 'lonja', n = 1e18;
    for (const m of this.manzanas) { const dx = Math.max(m.x0 - x, 0, x - m.x1), dz = Math.max(m.z0 - z, 0, z - m.z1), d = dx * dx + dz * dz; if (d < n) { n = d; b = m.barrio; if (!d) break; } }
    return b;
  },
  hueco(a, dx, dz, r) {
    const llano = (x, z) => Math.abs(Mundo.alturaBajo(x, z, a.y + 0.3) - a.y) < 0.3;
    for (let k = 0; k < 260; k++) {
      const u = k * 2.4, d = Math.sqrt(k) * 0.9, x = a.x + dx + Math.cos(u) * d, z = a.z + dz + Math.sin(u) * d;
      if (llano(x, z) && llano(x + r, z) && llano(x - r, z) && llano(x, z + r) && llano(x, z - r) && Mundo.dentro(x, a.y + 0.1, z, r, 2.2) < 0) return { x, y: a.y, z };
    }
    return { x: a.x, y: a.y, z: a.z };
  },
  azotea(x, y, z, w, d, barrio) { this.azoteas.push({ x, y, z, w, d, barrio }); },

  huella(n = Mundo.n) {                                   // resumen para comprobar que la ciudad sale siempre igual
    let h = 2166136261;
    for (let i = 0; i < n; i++) for (const a of [Mundo.x0, Mundo.y0, Mundo.z0, Mundo.x1, Mundo.y1, Mundo.z1]) h = Math.imul(h ^ Math.round(a[i] * 100), 16777619);
    return h >>> 0;
  },
  _reparte(a, b, manzana, calle) {
    const L = b - a, n = Math.max(1, Math.round((L + calle) / (manzana + calle))), t = (L - (n - 1) * calle) / n, l = [];
    for (let i = 0; i < n; i++) l.push([a + i * (t + calle), a + i * (t + calle) + t]);
    return l;
  },
  _manzana(x0, z0, x1, z1, barrio, estilo = EST.ACERA, color = '#8f8a90') {
    this.pon('caja', (x0 + x1) / 2, -0.4, (z0 + z1) / 2, x1 - x0, 0.55, z1 - z0, estilo, color, { choca: -1 });
    Mundo.losa(x0, z0, x1, z1, 0.15);
    this.manzanas.push({ x0, z0, x1, z1, barrio });
  },

  // ---- remates de azotea
  _cornisa(x, y, z, w, d, color, vuelo = 0.35, alto = 0.5) {
    const c = (a, b, e, f) => this.adorno(a, y - alto + 0.18, b, e, alto, f, EST.LISO, color, { detalle: false });
    c(x, z - d / 2, w + vuelo * 2, vuelo * 2); c(x, z + d / 2, w + vuelo * 2, vuelo * 2);
    c(x - w / 2, z, vuelo * 2, d); c(x + w / 2, z, vuelo * 2, d);
  },
  _trastos(r, x, y, z, w, d, n) {
    for (let i = 0; i < n; i++) {
      const a = x + r.entre(-0.34, 0.34) * w, b = z + r.entre(-0.34, 0.34) * d, t = r();
      if (t < 0.3) {                           // depósito de agua
        const R = r.entre(1.3, 2);
        this.pon('cilindro', a, y + 1.5, b, R * 2, 2.6, R * 2, EST.MADERA, '#8a6a55', { choca: 1 });
        this.pon('cilindro', a, y + 4.1, b, R * 2.2, 0.35, R * 2.2, EST.LISO, '#4a4450', { choca: -1 });
        for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.adorno(a + p * R * 0.6, y, b + q * R * 0.6, 0.18, 1.5, 0.18, EST.LISO, '#3d3a44');
      } else if (t < 0.62) {                   // máquinas
        const s = r.entre(1.4, 3);
        this.caja(a, y, b, s, r.entre(0.9, 1.6), s * 0.7, EST.LISO, r.de(['#9a9aa0', '#b5aca0', '#7d848c']), { choca: 1, detalle: true });
      } else if (t < 0.82) {                   // caseta de la escalera
        this.caja(a, y, b, 3.4, 2.7, 3, EST.LISO, r.de(['#b9a99a', '#8d8792']), { choca: 1 });
        this.adorno(a, y, b + 1.52, 1.1, 2.1, 0.06, EST.LUZ, '#ffc069', { brillo: 1.2 });
      } else {                                 // antena con luz
        const h = r.entre(5, 11);
        this.adorno(a, y, b, 0.16, h, 0.16, EST.LISO, '#4a4650');
        this.adorno(a, y + h * 0.7, b, 1.6, 0.08, 0.08, EST.LISO, '#4a4650');
        this.adorno(a, y + h, b, 0.3, 0.3, 0.3, EST.LUZ, '#ff6b4a', { brillo: 4 });
      }
    }
  },
  _toldos(r, x0, x1, z, sentido, y, eje) {
    for (let a = x0 + 2.5; a < x1 - 2.5; a += 5.2) if (r.si(0.6)) {
      const c = r.de(['#ff6b4a', '#f2e6d0', '#2f7f86', '#ffc069', '#c9503f']);
      if (eje === 'x') this.adorno(a, y, z + sentido * 0.9, 4, 0.12, 1.9, EST.LISO, c, { tapa: true });
      else this.adorno(z + sentido * 0.9, y, a, 1.9, 0.12, 4, EST.LISO, c, { tapa: true });
    }
  },

  // ---- el paseo
  _paseo(r) {
    const x0 = -600, x1 = 628;
    this.pon('caja', (x0 + x1) / 2, -0.4, 0, x1 - x0, 0.55, 14, EST.PASEO, '#b9a79a', { choca: -1 }); Mundo.losa(x0, -7, x1, 7, 0.15);
    for (let x = x0 + 10; x < x1 - 8; x += 15) {
      for (const s of [-1, 1]) {
        if (Math.abs(x - 430) > 12 && Math.abs(x + 300) > 12) this.pon('palmera', x, 0.1, s * 18.6, 1, r.entre(7.5, 10.5), 1, 0, '#5f7f52', { giro: r() * 6 });
        this.pon('farola', x + 7.5, 0.1, s * 8.2, 1, 7, 1, 0, '#ffc98a', { giro: s > 0 ? 0 : PI });
        if (r.si(0.55)) this.adorno(x + 3, 0.15, s * 5.6, 2.4, 0.45, 0.7, EST.MADERA, '#a57a58');
        if (r.si(0.5)) { this.adorno(x - 3, 0.15, s * 5.8, 3, 0.5, 1.2, EST.LISO, '#cfc2b6'); this.adorno(x - 3, 0.6, s * 5.8, 2.7, 0.45, 0.9, EST.PLANTA, '#557a4e'); }
      }
    }
    for (let x = x0 + 4; x < x1; x += 9) for (const s of [-1, 1]) this.adorno(x, 0.02, s * 11.6, 3.2, 0.035, 0.16, EST.LISO, '#d9cfc4');
    this.sitios.paseo = { x: 0, z: 0 };
  },

  // ---- Las Agujas: torres finas escalonadas de cristal
  _agujas(r) {
    const X = this._reparte(-150, 300, 60, 16), Z = this._reparte(-258, -22, 60, 16).concat(this._reparte(22, 258, 60, 16));
    const cristales = ['#2b5560', '#385a6b', '#5a4a5e', '#6d5648', '#31505a', '#4b6468', '#7a6250'];
    const piedras = ['#c9b8a8', '#a89a98', '#d8cab8', '#8c8790', '#bfa28e'];
    X.forEach((ax, i) => Z.forEach((az, j) => {
      const [x0, x1] = ax, [z0, z1] = az, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
      this._manzana(x0, z0, x1, z1, 'agujas');
      this._arbolesAcera(r, x0, z0, x1, z1, 0.45);
      if (i === 2 && j === 1) { this.sitios.calma = { x: cx, z: cz }; return; }
      if (i === 0 && j === 2) {                // la azotea de Tano: donde acaba el arranque
        this.caja(cx, 0, cz, 46, 62, 48, EST.VENTANAS, '#b98a6a');
        this._cornisa(cx, 62, cz, 46, 48, '#e8d9c4', 0.6, 0.9);
        this.caja(cx - 15, 62, cz - 16, 9, 3.2, 8, EST.LISO, '#d8cab8', { choca: 1 });
        this.adorno(cx - 10.4, 62.2, cz - 16, 0.08, 2.2, 3.4, EST.LUZ, '#ffc069', { brillo: 2.2 });
        this._trastos(azar(77), cx + 8, 62, cz - 14, 20, 12, 3);
        for (let k = 0; k < 9; k++) this.adorno(cx - 18 + k * 4.5, 64.6 - Math.sin(k / 8 * PI) * 0.7, cz + 20, 0.22, 0.28, 0.22, EST.LUZ, '#ffd08a', { brillo: 5 });
        this.adorno(cx - 18, 62, cz + 20, 0.14, 2.8, 0.14, EST.LISO, '#4a4450'); this.adorno(cx + 18, 62, cz + 20, 0.14, 2.8, 0.14, EST.LISO, '#4a4450');
        this.adorno(cx - 15, 65.2, cz - 16, 0.2, 9, 0.2, EST.LISO, '#4a4450'); this.adorno(cx - 15, 74, cz - 16, 0.4, 0.4, 0.4, EST.LUZ, '#ff6b4a', { brillo: 5 });
        // taller al aire libre: tarima, mesa de radio, sombrilla, macetas, ropa tendida y dos filas de bombillas
        const T = 62, m = (a, y, b, w, h, d, c, e = EST.LISO, o) => this.adorno(cx + a, T + y, cz + b, w, h, d, e, c, o);
        m(-6, 0, 6, 20, 0.03, 15, '#a8744e', EST.MADERA);
        for (const b of [-2.5, 14.5]) {
          for (const a of [-17, -5.5, 6]) { m(a, 0, b, 0.12, 3.5, 0.12, '#4a4450'); m(a, 0, b, 0.5, 0.35, 0.5, '#8d8792'); }
          for (let k = 0; k <= 20; k++) { const a = -17 + k * 1.15, u = (k % 10) / 10; m(a, 3.38 - Math.sin(u * PI) * 0.75, b, 0.16, 0.22, 0.16, '#ffd08a', EST.LUZ, { brillo: 4.5 }); }
        }
        m(-12.5, 0.72, 0.2, 3.2, 0.09, 1.1, '#8a5f43', EST.MADERA); for (const a of [-13.9, -11.1]) m(a, 0, 0.2, 0.1, 0.72, 0.9, '#4a4450');
        m(-13.1, 0.81, 0.1, 0.9, 0.5, 0.45, '#2f7f86'); m(-13.1, 0.93, 0.34, 0.5, 0.2, 0.04, '#ffc069', EST.LUZ, { brillo: 2.5 }); m(-12.7, 1.3, 0.1, 0.03, 0.9, 0.03, '#d8cab8'); m(-11.7, 0.81, 0.2, 0.35, 0.28, 0.3, '#ff6b4a');
        m(-12.5, 0, 1.6, 0.55, 0.46, 0.55, '#c9503f'); m(-12.5, 0.46, 1.84, 0.55, 0.5, 0.07, '#c9503f');
        const palo = (y, h, w, c) => this.pon('cilindro', cx - 15.2, T + y, cz + 12, w, h, w, EST.LISO, c, { choca: -1, detalle: true });
        palo(0, 2.5, 0.1, '#f0e2cc'); palo(2.4, 0.14, 3.6, '#ff6b4a'); palo(2.54, 0.16, 1.9, '#f0e2cc');
        for (const b of [10.6, 13.2]) { m(-15, 0.28, b, 1.7, 0.1, 0.7, '#f0e2cc'); m(-14.1, 0.28, b, 0.12, 0.75, 0.7, '#2f7f86'); m(-15, 0, b, 1.2, 0.28, 0.5, '#8a5f43', EST.MADERA); }
        for (const [a, b, s] of [[-20.5, -6, 1.1], [-20.5, -3, 0.8], [-20.5, 0, 1], [-20.5, 14, 1.2], [-20.5, 17.5, 0.9], [-6, 16.4, 0.9], [-2, 16.4, 1.1], [3, 16.4, 0.8]]) { m(a, 0, b, s, s * 0.7, s, '#b4553a'); m(a, s * 0.7, b, s * 1.25, s * (0.7 + (Math.round(b * 7) & 1) * 0.5), s * 1.25, '#5f8a4c', EST.PLANTA); }
        for (const [a, b] of [[-20, 20.4], [8.5, 17.5]]) { m(a, 0, b, 1.5, 0.9, 1.5, '#cfc2b6'); this.pon('arbol', cx + a, T + 0.8, cz + b, 2.6, 3.4, 1, 0, '#7d8a44', { giro: a }); }
        for (const b of [-13.5, -6]) m(-4.5, 0, b, 0.1, 2.5, 0.1, '#4a4450');
        ['#f0e2cc', '#ff6b4a', '#b7c4c0', '#2f7f86', '#f3ead9'].forEach((c, k) => m(-4.5, 0.95 + (k % 2) * 0.25, -12.6 + k * 1.45, 0.04, 1.45 - (k % 2) * 0.25, 1.15, c)); m(-4.5, 2.4, -9.75, 0.03, 0.03, 7.5, '#4a4450');
        this.sitios.tano = { x: cx, y: 62, z: cz };
        this.azotea(cx, 62, cz, 46, 48, 'agujas'); this.torres.push({ x: cx, z: cz, w: 46, d: 48, h: 62 });
        return;
      }
      const junto = j === 2 || j === 3, partes = r.si(0.5) ? 2 : 1;
      for (let k = 0; k < partes; k++) {
        const w = partes === 2 ? W / 2 - 5 : r.entre(34, 44), d = r.entre(34, 46);
        const x = partes === 2 ? cx + (k ? 1 : -1) * (W / 4) : cx + r.entre(-4, 4);
        // hacia el paseo, las fachadas se alinean: hacen el cañón de luz
        const z = junto ? (j === 2 ? z1 - 5 - d / 2 : z0 + 5 + d / 2) : cz + r.entre(-6, 6);
        const cerca = 1 - Math.min(1, Math.hypot(x - 60, z) / 330);
        let h = r.entre(62, 96) + cerca * r.entre(28, 82); if (junto) h = Math.min(h, r.entre(96, 118));
        this._torre(r, x, z, w, d, h, r.de(cristales), r.de(piedras));
      }
    }));
    // pasarelas entre torres vecinas
    let hechas = 0;
    const T = this.torres;
    for (let a = 0; a < T.length && hechas < 12; a++) for (let b = 0; b < T.length && hechas < 12; b++) {
      const p = T[a], q = T[b], hueco = (q.x - q.w / 2) - (p.x + p.w / 2);
      if (hueco < 8 || hueco > 34) continue;
      const z0 = Math.max(p.z - p.d / 2, q.z - q.d / 2), z1 = Math.min(p.z + p.d / 2, q.z + q.d / 2);
      if (z1 - z0 < 9 || !r.si(0.55)) continue;
      const alto = Math.min(p.hCuerpo || p.h, q.hCuerpo || q.h) - 6; if (alto < 44) continue;
      const y = r.entre(34, alto), z = r.entre(z0 + 4, z1 - 4), x = (p.x + p.w / 2 + q.x - q.w / 2) / 2;
      this.caja(x, y, z, hueco, 3.4, 4, EST.CRISTAL, '#6d8a90', { choca: 2 });
      this.adorno(x, y - 0.5, z, hueco, 0.5, 4.8, EST.LISO, '#cbbcab', { detalle: false }); this.adorno(x, y + 3.4, z, hueco, 0.4, 4.8, EST.LISO, '#cbbcab', { detalle: false });
      hechas++;
    }
  },
  _torre(r, x, z, w, d, h, cristal, piedra) {
    const pod = r.entre(9, 15), s = r();
    this.caja(x, 0, z, w + 4, pod, d + 4, EST.VENTANAS, piedra, { semilla: s });
    this._cornisa(x, pod, z, w + 4, d + 4, piedra);
    this._toldos(r, x - w / 2 - 2, x + w / 2 + 2, z + d / 2 + 2, 1, 4.1, 'x'); this._toldos(r, x - w / 2 - 2, x + w / 2 + 2, z - d / 2 - 2, -1, 4.1, 'x');
    const pisos = r.entero(2, 3), cortes = pisos === 2 ? [0.68, 1] : [0.5, 0.8, 1];
    let y = pod, ww = w, dd = d, hCuerpo = 0;
    const tipo = r();
    cortes.forEach((c, i) => {
      const alto = pod + (h - pod) * c - y;
      this.caja(x, y, z, ww, alto, dd, EST.CRISTAL, cristal, { semilla: s });
      if (tipo < 0.45) {                       // costillas verticales
        const n = Math.max(3, Math.round(ww / 7));
        for (let k = 0; k <= n; k++) for (const g of [-1, 1]) this.adorno(x - ww / 2 + ww * k / n, y, z + g * dd / 2, 0.5, alto + 0.6, 0.7, EST.LISO, piedra, { detalle: false });
      } else for (const a of [-1, 1]) for (const b of [-1, 1]) this.adorno(x + a * ww / 2, y, z + b * dd / 2, 1.5, alto + 0.5, 1.5, EST.LISO, piedra, { detalle: false });
      if (tipo > 0.7) for (let k = 1; k < alto / 18; k++) this.adorno(x, y + k * 18, z, ww + 1, 0.6, dd + 1, EST.LISO, piedra, { detalle: false });
      y += alto; if (!i) hCuerpo = y;
      this._cornisa(x, y, z, ww, dd, piedra, 0.4, 0.8);
      if (i < cortes.length - 1) { ww = Math.max(12, ww - r.entre(5, 9)); dd = Math.max(12, dd - r.entre(5, 9)); }
    });
    this.azotea(x, y, z, ww, dd, 'agujas');
    this.torres.push({ x, z, w, d, h: y, hCuerpo });
    const t = r();
    if (t < 0.4) {                             // aguja con luz de aviso
      const a = r.entre(12, 26);
      this.adorno(x, y, z, 2.2, a * 0.35, 2.2, EST.LISO, piedra, { detalle: false, choca: 1 }); this.adorno(x, y, z, 0.7, a, 0.7, EST.LISO, '#5c5862', { detalle: false });
      this.adorno(x, y + a, z, 0.9, 0.9, 0.9, EST.LUZ, '#ff6b4a', { brillo: 6, detalle: false });
    } else if (t < 0.7) this._trastos(r, x, y, z, ww, dd, 3);
    else { this.adorno(x, y, z, ww * 0.5, 4, dd * 0.5, EST.VIDRIO, '#ffcf93', { detalle: false, choca: 1 }); }
  },
  _arbolesAcera(r, x0, z0, x1, z1, p) {
    for (let x = x0 + 5; x < x1 - 4; x += 11) for (const z of [z0 + 1.5, z1 - 1.5]) if (Math.abs(z) > 24 && r.si(p)) this.pon('arbol', x, 0.1, z, r.entre(3.2, 4.6), r.entre(5, 7.5), 1, 0, r.de(['#5d7a45', '#6b8448', '#7d8a44', '#4f7050']), { giro: r() * 6 });
    for (let x = x0 + 9; x < x1; x += 24) for (const z of [z0 + 1, z1 - 1]) if (Math.abs(z) > 24) this.pon('farola', x, 0.1, z, 1, 6, 1, 0, '#ffc98a', { giro: z === z0 + 1 ? PI : 0 });
  },

  // ---- Tejares: casas bajas, tejados y campanarios
  _tejares(r) {
    const X = this._reparte(-450, 300, 36, 8), Z = this._reparte(-590, -278, 36, 8);
    const campanas = [[-320, -480], [-120, -380], [60, -520], [200, -350]], puestas = new Set();
    const paredes = ['#f0e2cc', '#e9cfa8', '#e3a67c', '#d98f70', '#f3ead9', '#c9b7a0', '#b7c4c0', '#e8b99a'], tejas = ['#b4553a', '#a4482f', '#c06a45', '#9a4a38'];
    this.sitios.campanarios = [];
    X.forEach(([x0, x1]) => Z.forEach(([z0, z1]) => {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
      this._manzana(x0, z0, x1, z1, 'tejares', EST.ACERA, '#a08c7c');
      const c = campanas.findIndex((p, k) => !puestas.has(k) && Math.abs(p[0] - cx) <= W / 2 + 4 && Math.abs(p[1] - cz) <= D / 2 + 4);
      if (c >= 0) { puestas.add(c); this._campanario(cx, cz); return; }
      if (r.si(0.06)) {                        // placita con árboles
        for (let k = 0; k < 7; k++) this.pon('arbol', cx + r.entre(-12, 12), 0.1, cz + r.entre(-12, 12), r.entre(4, 6), r.entre(6, 9), 1, 0, r.de(['#6f8a45', '#87923f', '#587a4a']), { giro: r() * 6 });
        this.pon('cilindro', cx, 0.1, cz, 6, 0.8, 6, EST.LISO, '#cdbba6', { choca: 1 }); return;
      }
      const nx = r.si(0.35) ? 3 : 2, nz = 2, w = (W - 3) / nx, d = (D - 3) / nz;
      for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
        const x = x0 + 1.5 + w * (a + 0.5), z = z0 + 1.5 + d * (b + 0.5), h = r.entre(8, 18.5), col = r.de(paredes), eje = w > d ? 'x' : 'z';
        this.caja(x, 0, z, w - 0.15, h, d - 0.15, EST.ENCALADO, col);
        if (r.si(0.78)) {
          const alza = r.entre(2.6, 4.2), ex = eje === 'x';
          this.pon('prisma', x, h, z, (ex ? w : d) + 0.9, alza, (ex ? d : w) + 0.9, EST.TEJA, r.de(tejas), { choca: -1, giro: ex ? 0 : PI / 2 });
          Mundo.tejado(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, alza, eje);
          if (r.si(0.7)) { const s = r.si(0.5) ? 1 : -1; this.adorno(x + s * w * 0.26, h + 0.5, z + s * d * 0.26, 1.1, alza + 1.1, 1.1, EST.LISO, '#d8c4ae', { detalle: false }); }
        } else {
          this._cornisa(x, h, z, w - 0.3, d - 0.3, '#d9c6b0'); this.azotea(x, h, z, w, d, 'tejares');
          if (r.si(0.6)) { for (let k = -2; k <= 2; k++) this.adorno(x + k * 1.5, h + 1.1, z, 1.1, 1.3, 0.04, EST.LISO, r.de(['#f5efe4', '#e7c9a5', '#8fb3b5', '#ff8d6e'])); this.adorno(x, h + 2.4, z, 8, 0.04, 0.04, EST.LISO, '#4a4450'); }
          this.pon('arbol', x + w * 0.3, h, z + d * 0.28, 1.6, 2.2, 1, 0, '#6f8a45', { detalle: true });
        }
        if (r.si(0.5)) this.adorno(x, r.entre(3, 3.4), z + (b ? 1 : -1) * d / 2, w * 0.5, 0.14, 1.6, EST.LISO, r.de(['#c9503f', '#2f7f86', '#e2b25c']));
      }
    }));
    this.sitios.tejares = { x: -120, z: -440 };
  },
  _campanario(x, z) {
    this.caja(x + 4, 0, z + 2, 17, 15, 26, EST.ENCALADO, '#efe0c8');
    this.pon('prisma', x + 4, 15, z + 2, 27.4, 6, 18.2, EST.TEJA, '#a4482f', { choca: -1, giro: PI / 2 }); Mundo.tejado(x - 4.5, z - 11, x + 12.5, z + 15, 15, 6, 'z');
    const t = [x - 9, z - 6];
    this.caja(t[0], 0, t[1], 8, 31, 8, EST.ENCALADO, '#f0dfc4', { semilla: 0.5 });
    this._cornisa(t[0], 31, t[1], 8, 8, '#d9b48c', 0.5, 0.8);
    for (const a of [-1, 1]) for (const b of [-1, 1]) this.caja(t[0] + a * 3.2, 31, t[1] + b * 3.2, 1.5, 7, 1.5, EST.LISO, '#f0dfc4', { choca: 1 });
    this.pon('cilindro', t[0], 33, t[1], 2.6, 2.6, 2.6, EST.LISO, '#d59a3f', { choca: -1 });
    this.adorno(t[0], 32, t[1], 1, 1, 1, EST.LUZ, '#ffc069', { brillo: 3, detalle: false });
    this.caja(t[0], 38, t[1], 8.8, 1.4, 8.8, EST.LISO, '#d9b48c', { choca: 2 });
    this.pon('cilindro', t[0], 39.4, t[1], 5.6, 2.4, 5.6, EST.LISO, '#2f7f86', { choca: 1 }); this.adorno(t[0], 41.8, t[1], 0.35, 4, 0.35, EST.LISO, '#d59a3f', { detalle: false });
    this.sitios.campanarios.push({ x: t[0], y: 41.8, z: t[1] });
  },

  // ---- El Vergel: terrazas con árboles e invernaderos
  _vergel(r) {
    const X = this._reparte(-450, 300, 60, 16), Z = this._reparte(278, 590, 60, 16);
    const muros = ['#d9c4a6', '#cfa98a', '#e4d6be', '#b9937a', '#a9aa98'], verdes = ['#5f8446', '#75934a', '#8c9a48', '#4d7650', '#a39a4a'];
    X.forEach(([x0, x1]) => Z.forEach(([z0, z1]) => {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
      this._manzana(x0, z0, x1, z1, 'vergel', EST.ACERA, '#9a9484');
      if (r.si(0.14)) {                        // parque
        this.adorno(cx, 0.1, cz, W - 8, 0.12, D - 8, EST.PLANTA, '#6c8a48', { detalle: false });
        for (let k = 0; k < 16; k++) this.pon('arbol', cx + r.entre(-24, 24), 0.2, cz + r.entre(-24, 24), r.entre(4.5, 7.5), r.entre(7, 12), 1, 0, r.de(verdes), { giro: r() * 6 });
        this.pon('cilindro', cx, 0.1, cz, 12, 0.7, 12, EST.VIDRIO, '#5fb0b0', { choca: -1 }); return;
      }
      this._arbolesAcera(r, x0, z0, x1, z1, 0.5);
      const niveles = r.entero(3, 6), muro = r.de(muros), sx = r.entre(-1, 1), sz = r.entre(-1, 1), sem = r();
      let w = W - 9, d = D - 9, y = 0, x = cx, z = cz;
      for (let n = 0; n < niveles; n++) {
        const h = r.entre(7.5, 13.5);
        this.caja(x, y, z, w, h, d, EST.TERRAZA, muro, { semilla: sem });
        y += h;
        this._cornisa(x, y, z, w, d, muro, 0.7, 1.3);
        const w2 = w - r.entre(8, 15), d2 = d - r.entre(8, 15), x2 = x + sx * (w - w2) * 0.3, z2 = z + sz * (d - d2) * 0.3;
        const ultimo = n === niveles - 1 || w2 <= 13 || d2 <= 13;
        // jardineras por el borde y árboles en la terraza
        for (let a = -w / 2 + 2; a < w / 2 - 1; a += 3.4) for (const s of [-1, 1]) if (r.si(0.75)) this.adorno(x + a, y, z + s * (d / 2 - 0.8), r.entre(2, 3.4), r.entre(0.5, 1.3), 1.3, EST.PLANTA, r.de(verdes), { tapa: true });
        for (let a = -d / 2 + 2; a < d / 2 - 1; a += 3.4) for (const s of [-1, 1]) if (r.si(0.75)) this.adorno(x + s * (w / 2 - 0.8), y, z + a, 1.3, r.entre(0.5, 1.3), r.entre(2, 3.4), EST.PLANTA, r.de(verdes), { tapa: true });
        for (let k = 0; k < 7; k++) {
          const a = x + r.entre(-0.46, 0.46) * w, b = z + r.entre(-0.46, 0.46) * d;
          if (!ultimo && Math.abs(a - x2) < w2 / 2 + 1.2 && Math.abs(b - z2) < d2 / 2 + 1.2) continue;
          this.pon('arbol', a, y, b, r.entre(2.6, 4.6), r.entre(3.4, 6.2), 1, 0, r.de(verdes), { giro: r() * 6 });
        }
        if (ultimo) {
          if (r.si(0.5)) { this.caja(x, y, z, w * 0.5, 4.2, d * 0.45, EST.VIDRIO, '#bfe0c0', { choca: 1 }); this.pon('prisma', x, y + 4.2, z, w * 0.52, 1.9, d * 0.47, EST.VIDRIO, '#cfe8cc', { choca: -1 });
            Mundo.tejado(x - w * 0.26, z - d * 0.235, x + w * 0.26, z + d * 0.235, y + 4.2, 1.9, 'x'); this.azotea(x, y, z + d * 0.34, w * 0.5, d * 0.28, 'vergel');   // el sitio para posarse, fuera del cristal
          } else this.azotea(x, y, z, w, d, 'vergel');
          break;
        }
        w = w2; d = d2; x = x2; z = z2;
      }
    }));
    this.sitios.vergel = { x: -60, z: 430 };
  },

  // ---- La Lonja: naves de colores, toldos, barcos inmóviles
  _lonja(r) {
    const X = this._reparte(316, 420, 60, 16).concat(this._reparte(440, 600, 60, 16)), Z = this._reparte(-500, -22, 60, 16).concat(this._reparte(22, 500, 60, 16));
    const colores = ['#d8694c', '#e0a352', '#3f8488', '#efe3cf', '#c9574a', '#7fa8a0', '#e7c48c', '#a5607a', '#5a7f9a'];
    X.forEach(([x0, x1]) => Z.forEach(([z0, z1]) => {
      const cx = (x0 + x1) / 2, W = x1 - x0, D = z1 - z0;
      this._manzana(x0, z0, x1, z1, 'lonja', EST.ACERA, '#97897f');
      const n = r.entero(2, 4), d = (D - 8) / n;
      for (let k = 0; k < n; k++) {
        const z = z0 + 4 + d * (k + 0.5), h = r.entre(8, 21), w = W - r.entre(8, 16), x = cx + r.entre(-2, 2), nave = r.si(0.6), col = r.de(colores);
        this.caja(x, 0, z, w, h, d - 1.4, nave ? EST.NAVE : EST.VENTANAS, col);
        if (nave) {
          const alza = r.entre(2.4, 4);
          this.pon('prisma', x, h, z, w + 0.8, alza, d - 0.5, EST.TEJA, r.de(['#8a5a4c', '#5c6a70', '#a4482f', '#78706c']), { choca: -1 }); Mundo.tejado(x - w / 2, z - (d - 1.4) / 2, x + w / 2, z + (d - 1.4) / 2, h, alza, 'x');
        } else { this._cornisa(x, h, z, w, d - 1.4, '#e8d9c4'); this.azotea(x, h, z, w, d - 1.4, 'lonja'); this._trastos(r, x, h, z, w, d - 2, 2); }
        for (const s of [-1, 1]) this._toldos(r, z - d / 2 + 0.5, z + d / 2 - 0.5, x + s * w / 2, s, 3.9, 'z');
        // cajas de pescado y género a la puerta
        if (r.si(0.7)) for (let q = 0; q < 4; q++) this.adorno(x + (r.si(0.5) ? 1 : -1) * (w / 2 + r.entre(1, 2.6)), 0.15, z + r.entre(-d * 0.4, d * 0.4), 1, r.entre(0.5, 1.4), 0.8, EST.MADERA, r.de(['#a57a58', '#7fa8a0', '#c98d52']), { tapa: true });
      }
    }));
    // muelles con contenedores y barcos
    for (const z of [-440, -330, -215, -115, 115, 215, 330, 440]) {
      this.caja(648, -4, z, 60, 4.05, 12, EST.MADERA, '#8d7566', { choca: 0 });
      const lado = r.si(0.5) ? 1 : -1;
      this._barco(r, 655 + r.entre(-6, 14), z + lado * 13, r.entre(16, 30), PI / 2 + r.entre(-0.06, 0.06));
      for (let k = 0; k < 5; k++) { const a = 606 + (k % 2) * 6.4, b = z - 10 - Math.floor(k / 2) * 3; this.caja(a, 0, b, 6, 2.6, 2.4, EST.NAVE, r.de(colores), { choca: 1 }); if (r.si(0.5)) this.caja(a, 2.6, b, 6, 2.6, 2.4, EST.NAVE, r.de(colores), { choca: 1 }); }
    }
    for (let k = 0; k < 14; k++) { const a = r() * TAU, R = r.entre(820, 1050); this._barco(r, Math.cos(a) * R, Math.sin(a) * R * 0.92, r.entre(10, 24), r() * 6); }
    this.sitios.lonja = { x: 520, z: 180 };
  },
  _barco(r, x, z, L, giro) {
    const c = r.de(['#efe3cf', '#3f6f78', '#c9574a', '#2d4a55']), w = L * 0.26; this.barcos.push({ x, z, L, giro });   // el casco choca (lo pone _canal)
    const P = (a, y, l, h, d, e, k, o) => this.adorno(x + Math.cos(giro) * a, y, z - Math.sin(giro) * a, l, h, d, e, k, Object.assign({ giro, detalle: false }, o));
    P(0, -3, L * 0.8, 3.4, w, EST.LISO, c); P(L * 0.42, -2.6, L * 0.16, 3.4, w * 0.55, EST.LISO, c); P(0, 0.4, L * 0.82, 0.25, w * 1.04, EST.LISO, '#f2e6d0');
    P(-L * 0.18, 0.6, L * 0.24, 2.6, w * 0.66, EST.VENTANAS, '#f2e6d0'); P(-L * 0.18, 3.2, L * 0.28, 0.25, w * 0.8, EST.LISO, '#c9574a');
    P(L * 0.12, 0.6, 0.3, L * 0.42, 0.3, EST.LISO, '#6a5548'); P(-L * 0.18, 3.5, 0.35, 0.35, 0.35, EST.LUZ, '#ffc069', { brillo: 5 });
  },

  // ---- Astillero Calma: blanco y gris, sin ventanas
  _astillero(r) {
    const X = this._reparte(-640, -310, 90, 20).concat([[-290, -166]]), Z = this._reparte(-258, -22, 90, 20).concat(this._reparte(22, 258, 90, 20));
    const g = ['#d5dadb', '#aeb8bd', '#e6e9e8', '#8f9aa0', '#c3cbce'];
    X.forEach(([x0, x1], i) => Z.forEach(([z0, z1], j) => {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
      this._manzana(x0, z0, x1, z1, 'astillero', EST.ACERA, '#a3aaae');
      if (i === 1 && (j === 1 || j === 2)) {   // el patio del Dique
        const s = j === 1 ? -1 : 1;
        for (let k = 0; k < 4; k++) this.pon('cilindro', x0 + 14 + k * 22, 0, cz + s * 34, 16, r.entre(16, 26), 16, EST.CALMA, r.de(g), { choca: 0 });
        return;
      }
      const t = r();
      if (t < 0.55) {
        const h = r.entre(22, 48), w = W - 14, d = D - 16;
        this.caja(cx, 0, cz, w, h, d, EST.CALMA, r.de(g));
        this._cornisa(cx, h, cz, w, d, '#e23d4b', 0.25, 0.5);
        const n = Math.floor(w / 12); for (let k = 0; k <= n; k++) for (const s of [-1, 1]) this.adorno(cx - w / 2 + k * w / n, 0, cz + s * d / 2, 1.2, h + 1.2, 1.6, EST.LISO, '#e6e9e8', { detalle: false });
        for (let k = 0; k < 3; k++) { const a = cx - w * 0.3 + k * w * 0.3; this.pon('cilindro', a, h, cz, 7, 5, 7, EST.CALMA, '#c3cbce', { choca: 1 }); this.pon('cilindro', a, h + 5, cz, 5, 0.6, 5, EST.LISO, '#59636a', { choca: -1 }); }
        this.azotea(cx, h, cz - d * 0.3, w, d * 0.3, 'astillero');
      } else if (t < 0.8) {
        for (let k = 0; k < 4; k++) {
          const a = cx + (k % 2 ? 1 : -1) * W * 0.22, b = cz + (k < 2 ? 1 : -1) * D * 0.22, R = Math.min(W, D) * 0.19, h = r.entre(18, 34);
          this.pon('cilindro', a, 0, b, R * 2, h, R * 2, EST.CALMA, r.de(g), { choca: 0 }); this.pon('cilindro', a, h - 1.4, b, R * 2 + 0.8, 0.5, R * 2 + 0.8, EST.LUZ, '#e23d4b', { choca: -1, brillo: 1.6 });
          this.azotea(a, h, b, R, R, 'astillero');
        }
        this.caja(cx, 13, cz, W * 0.5, 2, 2, EST.LISO, '#8f9aa0', { choca: 2 }); this.caja(cx, 13, cz, 2, 2, D * 0.5, EST.LISO, '#8f9aa0', { choca: 2 });
      } else {                                 // pórtico gigante
        const h = r.entre(44, 60);
        for (const a of [-1, 1]) for (const b of [-1, 1]) this.caja(cx + a * (W / 2 - 10), 0, cz + b * (D / 2 - 14), 4, h, 4, EST.CALMA, '#e6e9e8');
        for (const b of [-1, 1]) this.caja(cx, h, cz + b * (D / 2 - 14), W - 12, 5, 5, EST.CALMA, '#d5dadb', { choca: 2 });
        this.caja(cx + r.entre(-15, 15), h + 5, cz, 7, 4, D - 18, EST.CALMA, '#aeb8bd', { choca: 2 });
        this.caja(cx, 0, cz, W * 0.5, r.entre(8, 15), D * 0.4, EST.NAVE, '#aeb8bd');
        this.adorno(cx, h + 9.2, cz, 1, 1, 1, EST.LUZ, '#e23d4b', { brillo: 6, detalle: false });
        this.azotea(cx, h + 5, cz + D / 2 - 14, W - 14, 4, 'astillero');
      }
    }));
    this.sitios.astillero = { x: -520, z: 0 };
  },

  // ---- remates (H4.2): lo último que se genera, para no cambiar la semilla de nada de lo anterior
  _remates() {
    // cima del Faro Mayor: barandilla (con hueco para el botalón, al oeste) y linterna con cúpula
    const fx = 640, crema = '#f2e8da', hierro = '#2b3f48', R = 6.85;
    for (let k = 0; k < 36; k++) {
      const a = (k + 0.5) / 36 * TAU, x = fx + Math.cos(a) * R, z = Math.sin(a) * R, g = PI / 2 - a;
      if (Math.cos(a) < 0 && Math.abs(z) < 0.7) continue;
      this.adorno(x, 181.05, z, 1.2, 0.08, 0.1, EST.LISO, crema, { giro: g, detalle: false });
      for (const y of [180.35, 180.7]) this.adorno(x, y, z, 1.2, 0.04, 0.05, EST.LISO, hierro, { giro: g });
      this.adorno(x, 180, z, 0.07, 1.05, 0.07, EST.LISO, hierro, { giro: g });
    }
    this.pon('cilindro', fx, 180, 0, 5.6, 0.9, 5.6, EST.LISO, crema, { choca: 0 });
    this.pon('cilindro', fx, 180.9, 0, 4.6, 2.6, 4.6, EST.LUZ, '#ffca7a', { choca: 0, brillo: 2.2 });
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; this.adorno(fx + Math.cos(a) * 2.3, 180.9, Math.sin(a) * 2.3, 0.14, 2.6, 0.14, EST.LISO, hierro, { giro: -a, detalle: false }); }
    this.pon('cilindro', fx, 183.5, 0, 5.4, 0.25, 5.4, EST.LISO, '#d9b48c', { choca: -1 });
    [4.6, 3.4, 2.0].forEach((d, k) => this.pon('cilindro', fx, 183.75 + k * 0.35, 0, d, 0.35, d, EST.LISO, '#1f4a56', { choca: -1 }));
    this.pon('cilindro', fx, 184.8, 0, 0.5, 0.5, 0.5, EST.LISO, hierro, { choca: -1 });
    this.adorno(fx, 185.3, 0, 0.5, 0.5, 0.5, EST.LUZ, '#ff6b4a', { brillo: 4, detalle: false });

    // azotea de la Torre de Calma (misión 5), un mirador: barandilla a 0,15 m del borde, línea de luz al pie y un catalejo
    const c = this.sitios.calma, y = c.y, gris = '#d8dee0', X = 6 - 0.15, Z = 7 - 0.15;
    for (const [lx, lz] of [[X, 0], [0, Z]]) for (const s of [-1, 1]) {
      const ex = lx === 0, L = ex ? 2 * X : 2 * Z, x = c.x + s * lx, z = c.z + s * lz, w = ex ? L : 0.1, d = ex ? 0.1 : L;
      this.adorno(x, y + 1.04, z, w, 0.06, d, EST.LISO, gris, { detalle: false });
      this.adorno(x, y, z, ex ? L : 0.1, 0.12, ex ? 0.1 : L, EST.LUZ, '#ffc783', { brillo: 1.2, detalle: false });
      for (let k = 0; k <= L / 2; k++) { const a = -L / 2 + k * L / Math.round(L / 2); this.adorno(ex ? c.x + a : x, y, ex ? z : c.z + a, 0.08, 1.1, 0.08, EST.LISO, gris); }
    }
    const cx = c.x + 4.6, cz = c.z + 5.6;
    this.adorno(cx, y, cz, 0.16, 1.0, 0.16, EST.LISO, '#aeb8bd');
    this.adorno(cx + 0.08, y + 1.0, cz + 0.06, 0.3, 0.3, 0.42, EST.LISO, '#aeb8bd'); this.adorno(cx + 0.08, y + 1.12, cz + 0.36, 0.24, 0.24, 0.3, EST.LISO, '#8f9aa0');
    this._canal();
    this._huecos();
    this._estaciones(); this._rampasMoto();
  },
  // Dos en el paseo, dos en La Lonja, una en la dársena y otra en El Vergel.
  _rampasMoto() {
    this.rampasMoto = [];
    for (const [x,z,eje,s] of [[90,6,'x',-1],[-232,-6,'x',1],[440,-135,'z',1],[420,105,'z',-1],[440,465,'z',1],[-150,350,'z',1]]) {
      const u = eje === 'x' ? 3 : 2, w = eje === 'x' ? 2 : 3, h = Mundo.terreno(x,z);
      const r = Mundo.rampa(x-u,z-w,x+u,z+w,h+(s<0 ? 1.6 : 0),h+(s>0 ? 1.6 : 0),eje);
      r.moto = true; this.rampasMoto.push(r);
    }
  },

  // ---- estaciones (H5.4b, docs/DISENO-H5-4.md §4.4). La del paseo ya estaba (en _tren); aquí van las otras cuatro, las escaleras
  // de las cinco y los rótulos. Va lo último, para no cambiar nada de lo de antes: sus cajas empiezan en
  // «nBase» (la huella de las pruebas las descuenta). La escalera sigue la vía por fuera del andén `lado` (−1/+1) y baja 28 m.
  ESTACIONES: [
    { id: 'paseo', nombre: 'Paseo', x: 430, z: 0, eje: 'z', lado: 1, nueva: false },
    { id: 'gradas', nombre: 'Gradas', x: -300, z: 0, eje: 'z', lado: -1, nueva: true },
    { id: 'tejares', nombre: 'Tejares', x: -120, z: -268, eje: 'x', lado: -1, nueva: true },
    { id: 'agujas', nombre: 'Agujas', x: 150, z: -268, eje: 'x', lado: -1, nueva: true },
    { id: 'vergel', nombre: 'Vergel', x: -60, z: 268, eje: 'x', lado: 1, nueva: true },
  ],
  _estaciones() {
    this.nBase = Mundo.n; this.escaleras = []; this.bancos = []; for (const e of this.ESTACIONES) e.tramos = [];
    const y = CFG.tren.alto, Y = y + 0.3, hierro = '#2b3f48';
    for (const e of this.ESTACIONES) {
      const ez = e.eje === 'z', P = (u, w) => ez ? [e.x + w, e.z + u] : [e.x + u, e.z + w];      // u a lo largo de la vía, w de través
      const caja = (u, yy, w, lu, h, lw, est, col, op) => { const [x, z] = P(u, w); this.caja(x, yy, z, ez ? lw : lu, h, ez ? lu : lw, est, col, op); };
      const adorno = (u, yy, w, lu, h, lw, est, col, op) => { const [x, z] = P(u, w); this.adorno(x, yy, z, ez ? lw : lu, h, ez ? lu : lw, est, col, op); };
      if (e.nueva) for (const s of [-1, 1]) {          // como la del paseo
        caja(0, y - 1.5, s * 6, 40, 1.8, 6, EST.LISO, '#d9c4a6', { choca: 2 }); caja(0, y + 5, s * 7.6, 36, 0.4, 6.5, EST.LISO, '#c9574a', { choca: 2 });
        for (let k = -3; k <= 3; k += 2) adorno(k * 5.4, y + 0.3, s * 8, 0.25, 4.7, 0.25, EST.LISO, '#efe3cf', { detalle: false });   // 4 postes y no 7 (presupuesto)
        for (const q of [-1, 1]) caja(q * 19, 0, s * 6, 2.4, y - 1.5, 2.4, EST.LISO, '#d9c4a6', { choca: 1 });
        adorno(0, y + 4.6, s * 5, 32, 0.3, 0.3, EST.LUZ, '#ffd9a0', { brillo: 2.5, detalle: false });
      }
      for (const s of [-1, 1]) {           // placa del nombre colgada del techo (el texto lo pone Estaciones.empieza)
        adorno(0, Y + 2.84, s * 5.2, 3.5, 0.72, 0.06, EST.LISO, '#f2e8da');
        for (const q of [-1, 1]) adorno(q * 1.4, Y + 3.56, s * 5.2, 0.05, 1.14, 0.05, EST.LISO, hierro);
      }
      // Dos bancos por andén, mirando a la vía. El respaldo deja el asiento al alcance de la postura sentada.
      // Fuera de los círculos de M2 (Paseo) y Polizones (Tejares), también al acercarse.
      for (const s of [-1, 1]) for (const u of [-10, 10]) {
        const [x, z] = P(u, s * 7);
        this.bancos.push({ e, x, y: Y, z, rumbo: ez ? -s * PI / 2 : s > 0 ? 0 : PI });
        caja(u, Y + .42, s * 7.54, 3, .56, .12, EST.LISO, '#245463', { choca: 1 });
        adorno(u, Y + .37, s * 7.21, 3, .08, .54, EST.LISO, '#39838a', { detalle: false });
        adorno(u, Y + .85, s * 7.47, 2.92, .055, .025, EST.LISO, '#edc57c');
        for (const lado of [-1, 1]) adorno(u + lado * 1.13, Y, s * 7.24, .12, .37, .42, EST.LISO, hierro, { detalle: false });
      }
      // escalera: rellano de 0,8 m, tramo de 11,7, descansillo de 3 y otro tramo de 12,5, de Y (el andén) al suelo de abajo
      const w = e.lado * 7.8, [xb, zb] = P(48, w), abajo = Mundo.suelo(xb, zb, 0), medio = (Y + abajo) / 2;
      const tramos = [[20, 20.8, Y, Y], [20.8, 32.5, Y, medio], [32.5, 35.5, medio, medio], [35.5, 48, medio, abajo]];
      for (const [u0, u1, ya, yb] of tramos) {
        const [x0, z0] = P(u0, w - 1.2), [x1, z1] = P(u1, w + 1.2), crece = ez ? z1 > z0 : x1 > x0;
        Mundo.rampa(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), crece ? ya : yb, crece ? yb : ya, e.eje);      // sin soloPie desde v20261223r: la Galerna sube y baja por la escalera (Raül)
        if (ya === yb) { caja((u0 + u1) / 2, ya - 0.4, w, u1 - u0 + 0.02, 0.4, 2.4, EST.LISO, '#d9c4a6', { choca: -1, detalle: false }); continue; }
        e.tramos = e.tramos || []; e.tramos.push({ u0, u1, ya, yb, w });      // los peldaños y la barandilla, en una malla aparte (Estaciones)
      }
      // pilar del descansillo y una luz (no es una farola de la calle: la luz de calle horneada no cambia)
      caja(34, abajo, w, 0.7, medio - 0.4 - abajo, 0.7, EST.LISO, '#9a8d92', { choca: 1 });      // caja y no cilindro: 30 triángulos y no 400
      adorno(34, medio, w + e.lado * 1.05, 0.08, 2.6, 0.08, EST.LISO, hierro);
      adorno(34, medio + 2.6, w + e.lado * 0.8, 0.3, 0.3, 0.55, EST.LUZ, '#ffc98a', { brillo: 2.2 });
      e.escalera = { arriba: P(20, w), abajo: [xb, zb], yArriba: Y, yAbajo: abajo, medio };
      this.escaleras.push(e.escalera);
    }
    this.nFin = Mundo.n;
  },

  // El paso cruza el contenedor de norte a sur. No altera el azar de los muelles.
  _huecos() {
    this.huecos = [];
    for (const muelle of [-440, -330, -215, -115, 115, 215, 330, 440]) {
      const x = 612, z = muelle - 4;
      this.huecos.push({ x, y: 0, z });
      for (const lado of [-1, 1]) this.caja(x + lado * 2.7, 0, z, 0.6, 1.2, 2.4, EST.MADERA, '#89694f');
      this.caja(x, 1.2, z, 6, 2.6, 2.4, EST.NAVE, '#39757a', { choca: 1 });
    }
  },

  // ---- H5.1: Canal de la Lonja, dársena sur y fondo del mar (docs/DISENO-H5-1.md §2). Sin azar: nada de lo anterior cambia
  PUENTES: [[-445.43, -429.43], [-374.86, -358.86], [-304.29, -288.29], [-233.71, -217.71], [-163.14, -147.14], [-92.57, -76.57], [-22, 22], [76.57, 92.57], [147.14, 163.14], [217.71, 233.71], [288.29, 304.29], [358.86, 374.86], [429.43, 445.43]],
  ESCALERILLAS: [[-480, 0], [-420, 1], [-352, 0], [-284, 1], [-240, 0], [-180, 1], [-120, 0], [-60, 1], [28, 0], [60, 1], [120, 0], [180, 1], [240, 0], [308, 1], [380, 0], [420, 1], [480, 0]],
  _canal() {
    const W = Mundo, piedra = '#8e837c', fondo = '#5d6a62', hierro = '#2b3f48', X0 = 424, X1 = 436, Z = 515;
    W.aguas.push({ x0: X0, z0: -Z, x1: X1, z1: Z, fondo: -7 });
    // muros del canal: un choque por lado; el dibujo, en tramos de 40 m para que se descarten de lejos. Pasan 4 m de la costa (morros)
    for (const [a, b] of [[420, 424], [436, 440]]) {
      W.caja(a, -8, -Z - 4, b, 0, Z + 4, 0);
      for (let z = -Z - 4; z < Z + 4 - 0.01; z += 40) { const L = Math.min(40, Z + 4 - z); this.adorno((a + b) / 2, -8, z + L / 2, b - a, 8, L, EST.LISO, piedra, { detalle: false }); }
      for (const s of [-1, 1]) W.secos.push({ x0: a, z0: s < 0 ? -Z - 4 : Z, x1: b, z1: s < 0 ? -Z : Z + 4 });
    }
    // fondo del canal, a −7
    for (let z = -Z; z < Z - 0.01; z += 40) { const L = Math.min(40, Z - z); this.adorno(430, -8, z + L / 2, X1 - X0, 1, L, EST.LISO, fondo, { detalle: false }); }
    // puentes: 0,6 m de losa a la altura de la calle (el del Paseo, enrasado con su losa a 0,15)
    for (const [z0, z1] of this.PUENTES) {
      if (z0 === -22) { W.caja(X0, -0.6, -22, X1, 0, -7, 2); W.caja(X0, -0.6, -7, X1, 0.15, 7, 2); W.caja(X0, -0.6, 7, X1, 0, 22, 2); }
      else W.caja(X0, -0.6, z0, X1, 0, z1, 2);
      this.adorno(430, -0.6, (z0 + z1) / 2, X1 - X0, 0.6, z1 - z0, EST.ACERA, '#97897f', { detalle: false });
      for (const s of [-1, 1]) this.adorno(430, -0.6, s < 0 ? z0 + 0.15 : z1 - 0.15, X1 - X0, 0.6, 0.3, EST.LISO, piedra, { detalle: false });   // canto
    }
    // pilares del viaducto que caen en el agua: siguen hasta el fondo
    for (const q of this.piezas.cilindro.slice()) if (q.y === 0 && q.x - q.w / 2 > X0 - 0.01 && q.x + q.w / 2 < X1 + 0.01 && Math.abs(q.z) < Z) this.pon('cilindro', q.x, -7, q.z, q.w, 7, q.w, EST.LISO, '#7d7378', { choca: 1 });
    // escalerillas (adorno, no chocan: el aupa vale en todo el muro)
    for (const [z, e] of this.ESCALERILLAS) {
      const x = e ? X1 - 0.08 : X0 + 0.08;
      for (const s of [-0.28, 0.28]) this.adorno(x, -2.6, z + s, 0.08, 3.5, 0.08, EST.LISO, hierro);
      for (let k = 0; k < 7; k++) this.adorno(x, -2.4 + k * 0.42, z, 0.16, 0.05, 0.56, EST.LISO, hierro);
    }
    // dársena sur: dos moles y dos barcas quietas (con choque) entre ellos
    for (const a of [406, 450]) { W.caja(a, -8, 513, a + 4, 0, 575, 0); W.secos.push({ x0: a, z0: Z, x1: a + 4, z1: 575 }); this.adorno(a + 2, -8, 544, 4, 8, 62, EST.LISO, piedra, { detalle: false }); }
    const uno = { de: l => l[0] };
    this._barco(uno, 416, 545, 17.5, PI / 2); this._barco(uno, 444, 535, 17.5, -PI / 2);
    // muelles de la Lonja: bloques macizos hasta el fondo (si no, se bucea por debajo)
    for (const z of [-440, -330, -215, -115, 115, 215, 330, 440]) { W.caja(618, -20, z - 6, 678, -4, z + 6, 0); this.adorno(648, -20, z, 60, 16, 12, EST.LISO, piedra, { detalle: false }); }
    // cascos de las barcas cercanas: choque alineado que cubre el casco girado; cubierta a 0,58 (se puede auparse)
    for (const b of this.barcos) {
      if (Math.hypot(b.x, b.z) > 800) continue;
      const c = Math.abs(Math.cos(b.giro)), s = Math.abs(Math.sin(b.giro)), l = b.L * 0.9, w = b.L * 0.27, a = b.L * 0.05, cx = b.x + Math.cos(b.giro) * a, cz = b.z - Math.sin(b.giro) * a;
      const hx = c * l / 2 + s * w / 2, hz = s * l / 2 + c * w / 2; W.caja(cx - hx, -3, cz - hz, cx + hx, 0.58, cz + hz, 1);
      const k = -b.L * 0.18, kx = b.x + Math.cos(b.giro) * k, kz = b.z - Math.sin(b.giro) * k, kl = b.L * 0.24, kw = b.L * 0.26 * 0.66, gx = c * kl / 2 + s * kw / 2, gz = s * kl / 2 + c * kw / 2;
      W.caja(kx - gx, 0.58, kz - gz, kx + gx, 3.45, kz + gz, 1);
    }
    // 10 perlas de fondo, al final de la lista: las 60 de antes conservan su número
    for (const [x, z] of [[430, -530], [430, -437.4], [427, -296.3], [432.5, -131.4], [426, -40], [433, 84.6], [427, 225.7], [430, 366.9], [430, 545], [416, 562]]) this.perlas.push({ x, y: -5.8, z, fondo: true });
    this.sitios.canal = { x: 430, z: 0 }; this.sitios.darsena = { x: 430, z: 545 };
  },

  // ---- hitos
  _hitos() {
    // Faro Mayor, 180 m
    const fx = 640, blanco = '#f2e8da', mar = '#1f4a56';
    this.pon('cilindro', fx, 0, 0, 44, 5, 44, EST.LISO, '#b8a595', { choca: 0 }); this.pon('cilindro', fx, 5, 0, 32, 5, 32, EST.VENTANAS, '#d9c8b4', { choca: 0 });
    const N = 8; let y = 10;
    for (let k = 0; k < N; k++) { const R = mezcla(10.5, 6.4, k / (N - 1)), h = 18.2; this.pon('cilindro', fx, y, 0, R * 2, h, R * 2, EST.LISO, k % 2 ? mar : blanco, { choca: 0 }); this.pon('cilindro', fx, y + h - 0.5, 0, R * 2 + 0.6, 0.6, R * 2 + 0.6, EST.LISO, '#d9b48c', { choca: -1 }); y += h; }
    this.pon('cilindro', fx, y, 0, 19, 1.4, 19, EST.LISO, '#d9c8b4', { choca: 0 }); y += 1.4;     // galería
    this.pon('cilindro', fx, y, 0, 9.6, 14, 9.6, EST.LUZ, '#ffca7a', { choca: 0, brillo: 2.6 });
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; this.adorno(fx + Math.cos(a) * 5, y, Math.sin(a) * 5, 0.4, 14, 0.4, EST.LISO, '#2b3f48', { detalle: false, giro: -a }); }
    y += 14;
    this.pon('cilindro', fx, y, 0, 14, 180 - y, 14, EST.LISO, mar, { choca: 0 });
    this.pon('cilindro', fx, 179.8, 0, 14.6, 0.28, 14.6, EST.LISO, '#d9b48c', { choca: -1 });
    this.adorno(636.5, 180, -5.4, 0.25, 9, 0.25, EST.LISO, '#d9b48c', { detalle: false }); this.adorno(636.5, 189, -5.4, 0.6, 0.6, 0.6, EST.LUZ, '#ff6b4a', { brillo: 7, detalle: false });
    this.caja(631, 179.5, 0, 7, 0.5, 0.8, EST.MADERA, '#e9dcc3', { choca: 1 }); this.adorno(633.2, 177.6, 0, 0.3, 2.2, 0.3, EST.LISO, '#d9b48c', { detalle: false });
    this.sitios.faro = { x: 628.1, y: 180, z: 0 };

    // Arco de Levante, 60 m
    const ax = 566, pc = '#e6cfae';
    for (const s of [-1, 1]) {
      this.caja(ax, 0, s * 29, 13, 46, 12, EST.ENCALADO, pc, { semilla: 0.2 }); this._cornisa(ax, 15, s * 29, 13, 12, '#d9b48c', 0.7, 1); this._cornisa(ax, 46, s * 29, 13, 12, '#d9b48c', 0.8, 1.2);
      this.caja(ax, 40, s * 21.5, 12, 6, 3.2, EST.LISO, pc); this.caja(ax, 43.5, s * 18.5, 12, 2.5, 3.2, EST.LISO, pc);
    }
    this.caja(ax, 46, 0, 13, 11, 70, EST.LISO, pc); this._cornisa(ax, 57, 0, 13, 70, '#d9b48c', 0.9, 1.3); this.caja(ax, 57, 0, 11, 3, 40, EST.LISO, pc);
    for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) this.adorno(ax + s * 6.6, 49, k * 6.6, 0.3, 4, 3, EST.LUZ, '#ffc069', { brillo: 1.4, detalle: false });
    this.sitios.arco = { x: ax, z: 0 };

    // Torre de Calma, 210 m: dos hojas pálidas con una rendija de luz
    const c = this.sitios.calma, bl = '#e2e7e8';
    this.caja(c.x, 0, c.z, 54, 8, 58, EST.CALMA, '#c3cbce');
    let t = 8;
    for (const [w, d, h] of [[30, 34, 62], [26, 30, 56], [22, 26, 44], [18, 22, 26]]) {
      this.caja(c.x, t, c.z, w - 8, h, d - 4, EST.LUZ, '#bfe6ea', { brillo: 0.9 });
      for (const s of [-1, 1]) { this.caja(c.x + s * (w / 2 - 3), t, c.z, 7, h, d, EST.CALMA, bl); this.caja(c.x, t, c.z + s * (d / 2 - 2), w - 12, h, 1.2, EST.CALMA, '#aeb8bd', { choca: -1 }); }
      for (let k = 0; k < h; k += 4) for (const s of [-1, 1]) this.adorno(c.x, t + k, c.z + s * (d / 2 - 1.2), w - 10, 0.35, 0.5, EST.LISO, '#59636a');
      t += h;
      this.adorno(c.x, t - 0.6, c.z, w + 0.5, 0.35, d + 0.5, EST.LUZ, '#e23d4b', { brillo: 2.6, detalle: false });
    }
    this.caja(c.x, t, c.z, 12, 8, 14, EST.CALMA, bl); t += 8;
    this.adorno(c.x + 5, t, c.z - 6, 0.7, 10, 0.7, EST.LISO, '#8f9aa0', { detalle: false }); this.adorno(c.x + 5, t + 10, c.z - 6, 1.2, 1.2, 1.2, EST.LUZ, '#e23d4b', { brillo: 9, detalle: false });
    c.y = t; this.azotea(c.x, t, c.z, 12, 14, 'calma');

    // El Dique: cierra el paseo por el oeste; el sol se pone justo detrás
    const dx = -652, gr = '#9aa5ab';
    for (const s of [-1, 1]) {
      this.caja(dx, -4, s * 42, 22, 78, 22, EST.CALMA, '#c9d1d4'); this.caja(dx, 74, s * 42, 26, 5, 26, EST.CALMA, gr); this.caja(dx, 79, s * 42, 14, 7, 14, EST.CALMA, '#c9d1d4');
      this.adorno(dx, 86, s * 42, 1.4, 1.4, 1.4, EST.LUZ, '#e23d4b', { brillo: 9, detalle: false }); this.adorno(dx + 11.2, 22, s * 42, 0.3, 40, 1.6, EST.LUZ, '#e23d4b', { brillo: 2.4, detalle: false });
      this.caja(dx, -4, s * 102, 16, 40, 98, EST.CALMA, gr); for (let k = 0; k < 6; k++) this.adorno(dx + 7.05, 0, s * (58 + k * 17), 2.4, 38, 3, EST.LISO, '#c9d1d4', { detalle: false });
    }
    this.caja(dx, -4, 0, 9, 34, 62, EST.CALMA, '#8f9aa0');
    for (let k = -4; k <= 4; k++) this.adorno(dx + 3.95, 0, k * 7, 1.6, 29, 1.4, EST.LISO, '#c3cbce', { detalle: false });
    for (const h of [9, 19, 28]) this.adorno(dx + 5.2, h, 0, 1, 0.7, 60, EST.LUZ, '#e23d4b', { brillo: 1.6, detalle: false });
    this.azotea(dx, 30, 0, 9, 60, 'astillero');
    this.sitios.dique = { x: dx, y: 30, z: 0 };
  },

  // ---- tren elevado: rectángulo redondeado a 18 m
  _tren() {
    const T = CFG.tren, R = T.radio, A = T.x1 - T.x0 - 2 * R, B = T.z1 - T.z0 - 2 * R, Q = PI / 2 * R, largo = 2 * A + 2 * B + 4 * Q;
    const recta = (o, x, z, a, u) => { o.x = x + Math.cos(a) * u; o.z = z + Math.sin(a) * u; o.a = a; return o; };
    const arco = (o, cx, cz, a0, u) => { const a = a0 + u / R; o.x = cx + Math.cos(a) * R; o.z = cz + Math.sin(a) * R; o.a = a + PI / 2; return o; };
    const via = this.via = {
      largo,
      // recorre: norte hacia el este, este hacia el sur, sur hacia el oeste, oeste hacia el norte. Ángulo 0 = +x
      en(s, o) {
        s = ((s % largo) + largo) % largo;
        if (s < A) return recta(o, T.x0 + R, T.z0, 0, s); s -= A;
        if (s < Q) return arco(o, T.x1 - R, T.z0 + R, -PI / 2, s); s -= Q;
        if (s < B) return recta(o, T.x1, T.z0 + R, PI / 2, s); s -= B;
        if (s < Q) return arco(o, T.x1 - R, T.z1 - R, 0, s); s -= Q;
        if (s < A) return recta(o, T.x1 - R, T.z1, PI, s); s -= A;
        if (s < Q) return arco(o, T.x0 + R, T.z1 - R, PI / 2, s); s -= Q;
        if (s < B) return recta(o, T.x0, T.z1 - R, -PI / 2, s); s -= B;
        return arco(o, T.x0 + R, T.z0 + R, PI, s);
      },
    };
    via.norteAPaseo = A + Q + B / 2 + 40;                                   // recorrido con el tren a caballo del paseo, lado este
    const o = { x: 0, z: 0, a: 0 }, y = T.alto, col = '#8c8088';
    for (const [x0, z0, x1, z1] of [[T.x0 + R, T.z0, T.x1 - R, T.z0], [T.x0 + R, T.z1, T.x1 - R, T.z1], [T.x0, T.z0 + R, T.x0, T.z1 - R], [T.x1, T.z0 + R, T.x1, T.z1 - R]]) {
      const ex = x1 - x0 > 1, L = ex ? x1 - x0 : z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      this.caja(cx, y - 1.5, cz, ex ? L : 5, 1.3, ex ? 5 : L, EST.LISO, col, { choca: 2 });
      for (const s of [-1, 1]) { this.adorno(cx + (ex ? 0 : s * 2.4), y - 0.4, cz + (ex ? s * 2.4 : 0), ex ? L : 0.25, 0.7, ex ? 0.25 : L, EST.LISO, '#b5a6a2', { detalle: false }); this.adorno(cx + (ex ? 0 : s * 0.8), y - 0.2, cz + (ex ? s * 0.8 : 0), ex ? L : 0.14, 0.14, ex ? 0.14 : L, EST.LISO, '#d9cfc4'); }
    }
    for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) {
      const base = [A, A + Q + B, 2 * A + 2 * Q + B, 2 * A + 3 * Q + 2 * B][k]; via.en(base + (i + 0.5) * Q / 6, o);
      this.adorno(o.x, y - 1.5, o.z, Q / 6 + 1.1, 1.3, 5, EST.LISO, col, { giro: -o.a, detalle: false });
      Mundo.caja(o.x - 2.6, y - 1.5, o.z - 2.6, o.x + 2.6, y - 0.2, o.z + 2.6, 2);
    }
    for (let s = 12; s < largo; s += 26) { via.en(s, o); if (Math.abs(o.z) < 24) continue; this.pon('cilindro', o.x, 0, o.z, 2, y - 1.5, 2, EST.LISO, '#9a8d92', { choca: 1 }); this.adorno(o.x, y - 2.6, o.z, 3.4, 1.1, 3.4, EST.LISO, '#9a8d92', { detalle: false }); }
    // estación sobre el paseo
    for (const s of [-1, 1]) {
      const ex = 430 + s * 6;
      this.caja(ex, y - 1.5, 0, 6, 1.8, 40, EST.LISO, '#d9c4a6', { choca: 2 }); this.caja(430 + s * 7.6, y + 5, 0, 6.5, 0.4, 36, EST.LISO, '#c9574a', { choca: 2 });
      for (let k = -3; k <= 3; k++) this.adorno(430 + s * 8, y + 0.3, k * 5.4, 0.25, 4.7, 0.25, EST.LISO, '#efe3cf', { detalle: false });
      for (const q of [-1, 1]) this.caja(ex, 0, q * 19, 2.4, y - 1.5, 2.4, EST.LISO, '#d9c4a6', { choca: 1 });
      this.adorno(430 + s * 5, y + 4.6, 0, 0.3, 0.3, 32, EST.LUZ, '#ffd9a0', { brillo: 2.5, detalle: false });
    }
    this.sitios.estacion = { x: 430, y, z: 0 };
  },

  // ---- calzada: el asfalto entre las manzanas y los puentes del canal. No son calzada las aceras, las plazas, el Paseo, los muelles
  // ni el paseo marítimo (dibujo.js, «anillo»: 4,6 × 4 m desde la orilla)
  calzada(x, z) {
    if (Mundo.orilla(x, z) < 18.4) return false;
    if (x > 420 && x < 440 && (Math.abs(z) < 7 || !this.PUENTES.some(p => z >= p[0] && z <= p[1]))) return false;
    return Mundo.terreno(x, z) === (x > 424 && x < 436 ? CFG.mar.nivel : 0);
  },
  // rumbo de la calle en (x, z): el del tráfico si pasa por ahí; si no, el eje por el que la calle sigue más, hacia donde mira «g»
  sentidoCalle(x, z, g) {
    let d = 8, r = null;
    const mira = (dentro, a, rumbo) => { if (dentro && a < d) { d = a; r = rumbo; } };
    for (const c of this.circuitos) {
      const s = c.sentido, enX = x >= c.x0 && x <= c.x1, enZ = z >= c.z0 && z <= c.z1;
      mira(enX, Math.abs(z - c.z0), -s * PI / 2); mira(enX, Math.abs(z - c.z1), s * PI / 2);
      mira(enZ, Math.abs(x - c.x0), s > 0 ? PI : 0); mira(enZ, Math.abs(x - c.x1), s > 0 ? 0 : PI);
    }
    if (r !== null) return r;
    const largo = (dx, dz) => { let n = 0; for (const s of [-1, 1]) for (let k = 3; k <= 30 && this.calzada(x + s * k * dx, z + s * k * dz); k += 3) n++; return n; };
    const h = largo(1, 0), v = largo(0, 1), ex = h === v ? Math.abs(Math.sin(g)) > Math.abs(Math.cos(g)) : h > v;
    return ex ? (Math.sin(g) < 0 ? -PI / 2 : PI / 2) : Math.cos(g) < 0 ? PI : 0;
  },

  // ---- tráfico: circuitos rectangulares por el centro de las calles, por la derecha
  _trafico() {
    const c = (x0, z0, x1, z1, n, sentido = 1) => this.circuitos.push({ x0, z0, x1, z1, n, sentido });   // 1 = norte hacia el oeste
    const s = 11.6;                            // carriles del paseo
    c(-158, -s, 308, s, 22);                   // paseo, de punta a punta de las Agujas
    c(312, -s - 2.2, 604, s + 2.2, 8);
    c(-595, -s - 2.2, -162, s + 2.2, 8);
    const XA = this._reparte(-150, 300, 60, 16), ZN = this._reparte(-258, -22, 60, 16), ZS = this._reparte(22, 258, 60, 16);
    const calle = (l, i) => (l[i][1] + l[i + 1][0]) / 2, q = 2.6;
    const lazo = (xa, xb, za, zb, n) => c(xa + q, za + q, xb - q, zb - q, n, -1);
    lazo(calle(XA, 0), calle(XA, 2), calle(ZN, 0), calle(ZN, 1), 6); lazo(calle(XA, 2), calle(XA, 4), calle(ZN, 0), calle(ZN, 1), 6);
    lazo(calle(XA, 0), calle(XA, 2), calle(ZS, 0), calle(ZS, 1), 6); lazo(calle(XA, 2), calle(XA, 4), calle(ZS, 0), calle(ZS, 1), 6);
    lazo(-158, 308, -268, calle(ZN, 1), 9); lazo(-158, 308, calle(ZS, 0), 268, 9);
  },

  // ---- 60 perlas de sal, en sitios que enseñan una buena ruta
  _perlas() {
    const libre = (x, y, z) => { while (Mundo.dentro(x, y - 0.9, z, 0.8, 1.8) >= 0 && y < 230) y += 2; this.perlas.push({ x, y, z }); };
    for (const x of [300, 180, 60, -230, -380]) libre(x, 26, 0);                                 // línea del paseo
    const s = this.sitios;
    libre(s.tano.x + 12, 63.5, s.tano.z + 8); libre(s.calma.x, s.calma.y + 1.6, s.calma.z + 5); libre(s.dique.x, 31.6, 0); libre(s.arco.x, 61.6, 0); libre(s.estacion.x, 20, 0);
    for (const c of s.campanarios) libre(c.x, c.y + 5, c.z);
    const de = (b, n) => { const l = this.azoteas.filter(a => a.barrio === b); for (let i = 0; i < n; i++) { const a = l[Math.floor((i + 0.5) * l.length / n)]; libre(a.x, a.y + 1.4, a.z); } };
    de('vergel', 3); de('lonja', 2); de('agujas', 1);
    // las 40 siguientes van detrás para que las partidas guardadas no cambien de perla: azoteas repartidas, calles altas y puntos de paso
    const lejos = (x, z) => this.perlas.every(q => Math.hypot(q.x - x, q.z - z) > 42), rep = (b, n) => { const l = this.azoteas.filter(a => a.barrio === b); for (let i = 0, k = 0; k < n && i < 400; i++) { const a = l[Math.floor((i * 0.618034 + 0.31) % 1 * l.length)]; if (a && lejos(a.x, a.z)) { libre(a.x, a.y + 1.4, a.z); k++; } } };
    rep('tejares', 7); rep('vergel', 7); rep('agujas', 8); rep('lonja', 6);
    for (const [x, y, z] of [[-150, 34, -200], [-150, 34, 200], [302, 30, -180], [302, 30, 190], [430, 24, -300], [430, 24, 300], [-440, 34, -120], [-440, 34, 120], [520, 14, 0], [-520, 22, 60], [120, 46, 0], [-80, 40, 0]]) libre(x, y, z);
  },
};
