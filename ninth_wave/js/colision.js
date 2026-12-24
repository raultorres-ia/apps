// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · colisiones: cajas alineadas y cilindros en una rejilla, barrido continuo (sin túneles a 70 m/s),
// suelo y tejados como función de altura, y cuerpos que se mueven (tren, coches).
'use strict';
const Mundo = {
  n: 0, cap: 16384,
  x0: null, x1: null, y0: null, y1: null, z0: null, z1: null, rad: null, tipo: null,
  celda: 40, ox: -1200, oz: -1200, lado: 60,
  rejilla: null, sello: null, vuelta: 0,
  rects: [],            // isla: unión de rectángulos (x0, z0, x1, z1) medidos en la orilla
  losas: null,          // aceras: rejilla de alturas
  tejados: [], rejTejados: null,
  moviles: [],
  hasta: Infinity, finHasta: 0,   // H5.4b: con misión, carrera, patrulla o guion, las cajas [hasta, finHasta) (las estaciones) y sus rampas no cuentan
  ignora: null,         // H5.4b: con Vega dentro del vagón, las esquinas de dos edificios que el tren atraviesa (Estaciones.cortan)
  rampas: [], enRampa: null,   // planos inclinados que se mueven: {x0,y0,z0,x1,y1,z1,a (medio ancho),activa}
  // agua (H5.1, docs/DISENO-H5-1.md §0): el mar es todo lo que queda fuera de la isla; el canal, un rectángulo de agua dentro de ella.
  // «secos»: muelles que salen al mar (moles de la dársena, morros del canal), con el suelo a 0 y sin talud
  aguas: [], secos: [],

  vacia() {
    for (const k of ['x0', 'x1', 'y0', 'y1', 'z0', 'z1', 'rad']) this[k] = new Float64Array(this.cap);
    this.tipo = new Uint8Array(this.cap); this.sello = new Uint32Array(this.cap);
    this.n = 0; this.vuelta = 0; this.tejados = []; this.moviles = []; this.aguas = []; this.secos = [];
    this.tapas = new Float32Array(8192 * 6); this.nTapas = 0;
    this.rejTapas = Array.from({ length: this.lado * this.lado }, () => []);
    this.rejilla = Array.from({ length: this.lado * this.lado }, () => []);
    this.rejTejados = Array.from({ length: this.lado * this.lado }, () => []);
    this.losas = Array.from({ length: this.lado * this.lado }, () => []);
  },
  // Capas (H5.4, DISENO-H5-4 §1.2): la ciudad y un interior fijo, cada uno con todos sus campos. capa() solo cambia referencias;
  // la capa «interior» se crea una vez (la primera entrada) y limpiaCapa() la vacía sin crear nada. vacia() sigue siendo el arranque.
  _CAMPOS: ['n', 'cap', 'x0', 'x1', 'y0', 'y1', 'z0', 'z1', 'rad', 'tipo', 'sello', 'vuelta', 'rejilla', 'rects', 'losas', 'tejados',
    'rejTejados', 'moviles', 'rampas', 'enRampa', 'aguas', 'secos', 'tapas', 'nTapas', 'rejTapas'],
  _capas: {}, capaActual: 'ciudad',
  capa(nombre) {
    const antes = this.capaActual;
    if (nombre === antes) return antes;
    const g = this._capas[antes] || (this._capas[antes] = {});
    for (const k of this._CAMPOS) g[k] = this[k];
    let c = this._capas[nombre];
    if (!c && nombre === 'interior') c = this._capas.interior = this._nuevaCapa(CFG.interiores.capacidad);
    for (const k of this._CAMPOS) this[k] = c[k];
    this.capaActual = nombre; if (nombre !== 'ciudad') this.hasta = Infinity; this.ignora = null;
    return antes;
  },
  _nuevaCapa(cap) {
    const c = { n: 0, cap, vuelta: 0, rects: [], tejados: [], moviles: [], rampas: [], enRampa: null, aguas: [], secos: [], nTapas: 0 };
    for (const k of ['x0', 'x1', 'y0', 'y1', 'z0', 'z1', 'rad']) c[k] = new Float64Array(cap);
    c.tipo = new Uint8Array(cap); c.sello = new Uint32Array(cap); c.tapas = new Float32Array(512 * 6);
    for (const k of ['rejilla', 'rejTejados', 'losas', 'rejTapas']) c[k] = Array.from({ length: this.lado * this.lado }, () => []);
    return c;
  },
  // vacía la capa activa (solo la interior) sin crear objetos: listas a cero, cajas a cero
  limpiaCapa() {
    if (this.capaActual === 'ciudad') throw new Error('limpiaCapa solo vacía la capa interior');
    this.n = 0; this.nTapas = 0; this.vuelta = 0; this.sello.fill(0); this.enRampa = null;
    for (const k of ['rects', 'tejados', 'moviles', 'rampas', 'aguas', 'secos']) this[k].length = 0;
    for (const k of ['rejilla', 'rejTejados', 'losas', 'rejTapas']) for (const l of this[k]) if (l.length) l.length = 0;
  },
  // los campos de la ciudad, esté puesta o no (Vida.ajustaBarcas escribe siempre en los móviles de la ciudad)
  deCiudad() { return this.capaActual === 'ciudad' ? this : this._capas.ciudad; },
  movilesDe(nombre) { return nombre === this.capaActual ? this.moviles : this._capas[nombre].moviles; },
  // nombres del GDD §2.3
  guarda() { return this.capa('interior'); },
  repone() { return this.capa('ciudad'); },
  celdas(x0, z0, x1, z1, f) {
    const c = this.celda, L = this.lado;
    const a = Math.max(0, Math.floor((x0 - this.ox) / c)), b = Math.min(L - 1, Math.floor((x1 - this.ox) / c));
    const d = Math.max(0, Math.floor((z0 - this.oz) / c)), e = Math.min(L - 1, Math.floor((z1 - this.oz) / c));
    for (let j = d; j <= e; j++) for (let i = a; i <= b; i++) f(j * L + i);
  },
  // Las tapas impiden ver, pero se pueden atravesar. Centro y semiejes en planta, base y alto.
  tapa(x, y, z, w, h, d) {
    const i = this.nTapas++ * 6;
    if (i === this.tapas.length) {
      const t = new Float32Array(i * 2); t.set(this.tapas); this.tapas = t;
    }
    this.tapas.set([x, y, z, w/2, h, d/2], i);
    this.celdas(x-w/2, z-d/2, x+w/2, z+d/2, c => this.rejTapas[c].push(i));
  },
  tapado(x, y, z, dx, dy, dz, r, s) {
    const t = this.tapas, L = this.lado, c = this.celda;
    const a = Math.max(0, Math.floor((Math.min(x,x+dx)-r-this.ox)/c)), b = Math.min(L-1, Math.floor((Math.max(x,x+dx)+r-this.ox)/c));
    const u = Math.max(0, Math.floor((Math.min(z,z+dz)-r-this.oz)/c)), v = Math.min(L-1, Math.floor((Math.max(z,z+dz)+r-this.oz)/c));
    for (let f = u; f <= v; f++) for (let k = a; k <= b; k++) for (const i of this.rejTapas[f*L+k]) {
      if (t[i+1] > Math.max(y,y+dy)+r || t[i+1]+t[i+4] < Math.min(y,y+dy)-r) continue;
      this._caja(x-t[i], y-r-t[i+1], z-t[i+2], dx, dy, dz, t[i+3]+r, t[i+4], t[i+5]+r, 2*r, s, -1, null);
      if (s.t < 1) return true;
    }
    return false;
  },
  // tipo: 0 edificio, 1 pequeño (depósito, farola…), 2 pasarela o vía
  caja(x0, y0, z0, x1, y1, z1, tipo = 0) {
    const i = this.n++;
    if (i >= this.cap) throw new Error('demasiadas cajas');
    this.x0[i] = x0; this.x1[i] = x1; this.y0[i] = y0; this.y1[i] = y1; this.z0[i] = z0; this.z1[i] = z1;
    this.rad[i] = 0; this.tipo[i] = tipo;
    this.celdas(x0 - 1, z0 - 1, x1 + 1, z1 + 1, c => this.rejilla[c].push(i));
    return i;
  },
  cilindro(x, y0, z, r, y1, tipo = 0) {
    const i = this.caja(x - r, y0, z - r, x + r, y1, z + r, tipo);
    this.rad[i] = r;
    return i;
  },
  losa(x0, z0, x1, z1, h) { this.celdas(x0, z0, x1, z1, c => this.losas[c].push([x0, z0, x1, z1, h])); },
  // tejado a dos aguas: alero en y, sube «alza» hacia el centro; eje 'x' = cumbrera a lo largo de x
  tejado(x0, z0, x1, z1, y, alza, eje) {
    const t = { x0, z0, x1, z1, y, alza, eje };
    this.tejados.push(t);
    this.celdas(x0, z0, x1, z1, c => this.rejTejados[c].push(t));
  },
  // rampa fija de un solo lado (H5.4b, escaleras de las estaciones): plano inclinado de yA (en x0 o z0) a yB (en x1 o z1) a lo largo
  // de «eje». Va en la rejilla de los tejados y suelo() la lee en el mismo bucle. op.soloPie: la moto la trata como pared
  rampa(x0, z0, x1, z1, yA, yB, eje, op) {
    const t = { x0, z0, x1, z1, y: Math.min(yA, yB), alza: 0, eje, rampa: true, yA, yB, soloPie: !!(op && op.soloPie) };
    this.tejados.push(t);
    this.celdas(x0, z0, x1, z1, c => this.rejTejados[c].push(t));
    return t;
  },
  alturaRampa(t, x, z) {
    const u = t.eje === 'x' ? (x-t.x0)/(t.x1-t.x0) : (z-t.z0)/(t.z1-t.z0);
    return mezcla(t.yA,t.yB,limita(u,0,1));
  },
  // Solo las cuñas de la Galerna son macizas. Se puede pasar bajo las escaleras.
  _borde: {},
  _caras(t,x,y,z,dx,dy,dz,r,h,s) {
    const q = this._borde;
    q.t = s.t;
    this._caja(x-(t.x0+t.x1)/2,y-t.y,z-(t.z0+t.z1)/2,dx,dy,dz,
      (t.x1-t.x0)/2+r,Math.abs(t.yB-t.yA),(t.z1-t.z0)/2+r,h,q,-1,null);
    if (q.t >= s.t || q.ny) return;
    const cima = this.alturaRampa(t,x+dx*q.t,z+dz*q.t);
    if (y+dy*q.t < cima-.02) { Object.assign(s,q); s.cima = cima; }
  },
  celdaDe(x, z) {
    const i = Math.floor((x - this.ox) / this.celda), j = Math.floor((z - this.oz) / this.celda);
    return i < 0 || j < 0 || i >= this.lado || j >= this.lado ? -1 : j * this.lado + i;
  },

  // distancia a la orilla: positiva tierra adentro
  orilla(x, z) {
    let d = -1e9;
    for (let i = 0; i < this.rects.length; i++) {
      const r = this.rects[i];
      const a = Math.min(x - r[0], r[2] - x, z - r[1], r[3] - z);
      if (a > d) d = a;
    }
    return d;
  },
  _en(l, x, z) { for (let i = 0; i < l.length; i++) { const r = l[i]; if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return r; } return null; },
  // nivel del agua en (x, z) o null si es tierra
  agua(x, z) {
    if (this.aguas.length && this._en(this.aguas, x, z)) return CFG.mar.nivel;
    if (this.secos.length && this._en(this.secos, x, z)) return null;
    return this.orilla(x, z) <= 0 ? CFG.mar.nivel : null;
  },
  // altura del fondo en (x, z): el canal tiene el suyo; el mar baja de −4 en la costa a −20 a 120 m, y la bocana está dragada a −7
  fondo(x, z) {
    const c = this.aguas.length ? this._en(this.aguas, x, z) : null; if (c) return c.fondo;
    if (this.secos.length && this._en(this.secos, x, z)) return 0;
    const d = -this.orilla(x, z); if (d < 0) return this.terreno(x, z);
    const f = -4 - 16 * suave(d, 0, 120);
    return Math.abs(x - 430) < 20 && d < 60 ? Math.min(f, -7) : f;
  },
  terreno(x, z) {
    if (this.aguas.length && this._en(this.aguas, x, z)) return CFG.mar.nivel;
    if (this.secos.length && this._en(this.secos, x, z)) return 0;
    const d = this.orilla(x, z), m = CFG.mar.nivel;
    if (d <= 0) return m;
    if (d < 4) return m - m * d / 4;        // talud de la escollera: se sube corriendo
    const c = this.celdaDe(x, z);
    if (c >= 0) { const l = this.losas[c]; for (let i = 0; i < l.length; i++) { const s = l[i]; if (x >= s[0] && x <= s[2] && z >= s[1] && z <= s[3]) return s[4]; } }
    return 0;
  },
  // lo que sostiene los pies en (x, z) si están a la altura y: terreno o tejado inclinado. Con «hondo» (solo Jugador, con los pies
  // bajo el agua), en el agua cuenta el fondo y no la superficie
  suelo(x, z, y, hondo) {
    let h = this.terreno(x, z); this.enRampa = null;
    if (hondo && h === CFG.mar.nivel && this.agua(x, z) !== null) h = this.fondo(x, z);
    const c = this.celdaDe(x, z);
    if (c >= 0) {
      const l = this.rejTejados[c];
      for (let i = 0; i < l.length; i++) {
        const t = l[i];
        if (x < t.x0 || x > t.x1 || z < t.z0 || z > t.z1 || y < t.y - 0.6) continue;
        if (t.rampa) { if (this.hasta < this.finHasta) continue; const a = this.alturaRampa(t,x,z); if ((t.moto || y >= a - 0.6) && a > h) h = a; continue; }
        const u = t.eje === 'x' ? Math.abs(z - (t.z0 + t.z1) / 2) / ((t.z1 - t.z0) / 2) : Math.abs(x - (t.x0 + t.x1) / 2) / ((t.x1 - t.x0) / 2);
        const a = t.y + t.alza * (1 - u);
        if (a > h) h = a;
      }
    }
    for (let i = 0; i < this.rampas.length; i++) {
      const r = this.rampas[i]; if (!r.activa) continue; const ex = r.x1 - r.x0, ez = r.z1 - r.z0, L = ex * ex + ez * ez, t = ((x - r.x0) * ex + (z - r.z0) * ez) / L; if (t < 0 || t > 1) continue;
      if (Math.abs((x - r.x0) * ez - (z - r.z0) * ex) > r.a * Math.sqrt(L)) continue; const a = r.y0 + (r.y1 - r.y0) * t; if (a > h && y > a - 2) { h = a; this.enRampa = r; }
    }
    return h;
  },
  // primera superficie de apoyo por debajo de y (cajas incluidas)
  alturaBajo(x, z, y) {
    let h = this.suelo(x, z, y);
    const c = this.celdaDe(x, z);
    if (c >= 0) {
      const l = this.rejilla[c];
      for (let k = 0; k < l.length; k++) {
        const i = l[k];
        if (i >= this.hasta && i < this.finHasta || this.y1[i] > y + 0.3 || this.y1[i] <= h || x < this.x0[i] || x > this.x1[i] || z < this.z0[i] || z > this.z1[i]) continue;
        if (this.rad[i]) { const cx = (this.x0[i] + this.x1[i]) / 2, cz = (this.z0[i] + this.z1[i]) / 2; if ((x - cx) ** 2 + (z - cz) ** 2 > this.rad[i] ** 2) continue; }
        h = this.y1[i];
      }
    }
    return h;
  },

  // Barrido de una caja de medio ancho r y alto h, con los pies en (x, y, z), a lo largo de d.
  // Rellena «s» con el primer choque y devuelve true si lo hay.
  barre(x, y, z, dx, dy, dz, r, h, s, conMoviles = true) {
    s.t = 1; s.id = -1; s.movil = null; s.nx = s.ny = s.nz = 0;
    const c = this.celda, L = this.lado, v = ++this.vuelta;
    if (this.ignora) for (const q of this.ignora) this.sello[q] = v;      // cajas que no cuentan (dentro del vagón, H5.4b)
    const a = Math.max(0, Math.floor((Math.min(x, x + dx) - r - this.ox) / c)), b = Math.min(L - 1, Math.floor((Math.max(x, x + dx) + r - this.ox) / c));
    const d = Math.max(0, Math.floor((Math.min(z, z + dz) - r - this.oz) / c)), e = Math.min(L - 1, Math.floor((Math.max(z, z + dz) + r - this.oz) / c));
    const ymin = Math.min(y, y + dy), ymax = Math.max(y, y + dy) + h;
    for (let j = d; j <= e; j++) for (let i = a; i <= b; i++) {
      const celda = j * L + i, l = this.rejilla[celda];
      if (this.hasta >= this.finHasta && (dx || dz)) {
        const planos = this.rejTejados[celda];
        for (let k=0;k<planos.length;k++) {
          const t = planos[k];
          if (t.moto && ymin < Math.max(t.yA,t.yB) && ymax > t.y) this._caras(t,x,y,z,dx,dy,dz,r,h,s);
        }
      }
      for (let k = 0; k < l.length; k++) {
        const q = l[k];
        if (this.sello[q] === v || q >= this.hasta && q < this.finHasta) continue;
        this.sello[q] = v;
        if (this.y0[q] >= ymax || this.y1[q] <= ymin) continue;
        if (this.rad[q]) this._cilindro(q, x, y, z, dx, dy, dz, r, h, s);
        else this._caja(x - (this.x0[q] + this.x1[q]) / 2, y - this.y0[q], z - (this.z0[q] + this.z1[q]) / 2, dx, dy, dz,
          (this.x1[q] - this.x0[q]) / 2 + r, this.y1[q] - this.y0[q], (this.z1[q] - this.z0[q]) / 2 + r, h, s, q, null);
      }
    }
    if (conMoviles) for (let i = 0; i < this.moviles.length; i++) {
      const m = this.moviles[i], ax = x - m.x, az = z - m.z, R = m.hx + m.hz + r + Math.abs(dx) + Math.abs(dz);
      if (ax > R || ax < -R || az > R || az < -R || m.y >= ymax || m.y + m.alto <= ymin) continue;
      const t0 = s.t;
      // al sistema del cuerpo
      this._caja(ax * m.c + az * m.s, y - m.y, -ax * m.s + az * m.c, dx * m.c + dz * m.s, dy, -dx * m.s + dz * m.c, m.hx + r, m.alto, m.hz + r, h, s, -1, m);
      if (s.t < t0) { const nx = s.nx, nz = s.nz; s.nx = nx * m.c - nz * m.s; s.nz = nx * m.s + nz * m.c; }
    }
    return s.t < 1;
  },
  _caja(x, y, z, dx, dy, dz, hx, H, hz, h, s, id, movil) {
    let t0 = -1e9, t1 = 1e9, eje = 0, sg = 0;
    // x
    if (Math.abs(dx) < 1e-12) { if (x <= -hx || x >= hx) return; }
    else { let a = (-hx - x) / dx, b = (hx - x) / dx, g = -1; if (a > b) { const t = a; a = b; b = t; g = 1; } if (a > t0) { t0 = a; eje = 1; sg = g; } if (b < t1) t1 = b; }
    // y: la caja crece hacia abajo el alto del cuerpo
    if (Math.abs(dy) < 1e-12) { if (y <= -h || y >= H) return; }
    else { let a = (-h - y) / dy, b = (H - y) / dy, g = -1; if (a > b) { const t = a; a = b; b = t; g = 1; } if (a > t0) { t0 = a; eje = 2; sg = g; } if (b < t1) t1 = b; }
    if (Math.abs(dz) < 1e-12) { if (z <= -hz || z >= hz) return; }
    else { let a = (-hz - z) / dz, b = (hz - z) / dz, g = -1; if (a > b) { const t = a; a = b; b = t; g = 1; } if (a > t0) { t0 = a; eje = 3; sg = g; } if (b < t1) t1 = b; }
    if (t0 >= t1 || t0 >= s.t || t0 < -1e-7) return;
    s.t = Math.max(0, t0); s.id = id; s.movil = movil;
    s.nx = eje === 1 ? sg : 0; s.ny = eje === 2 ? sg : 0; s.nz = eje === 3 ? sg : 0;
  },
  _cilindro(q, x, y, z, dx, dy, dz, r, h, s) {
    const cx = (this.x0[q] + this.x1[q]) / 2, cz = (this.z0[q] + this.z1[q]) / 2, R = this.rad[q] + r;
    const ox = x - cx, oz = z - cz, A = dx * dx + dz * dz, B = ox * dx + oz * dz, C = ox * ox + oz * oz - R * R;
    let t0 = -1e9, t1 = 1e9, lado = false;
    if (A < 1e-12) { if (C >= 0) return; }
    else { const D = B * B - A * C; if (D <= 0) return; const w = Math.sqrt(D); t0 = (-B - w) / A; t1 = (-B + w) / A; lado = true; }
    let ny = 0;
    if (Math.abs(dy) < 1e-12) { if (y <= this.y0[q] - h || y >= this.y1[q]) return; }
    else { let a = (this.y0[q] - h - y) / dy, b = (this.y1[q] - y) / dy, g = -1; if (a > b) { const t = a; a = b; b = t; g = 1; } if (a > t0) { t0 = a; lado = false; ny = g; } if (b < t1) t1 = b; }
    if (t0 >= t1 || t0 >= s.t || t0 < -1e-7) return;
    s.t = Math.max(0, t0); s.id = q; s.movil = null;
    if (lado) { s.nx = (ox + dx * s.t) / R; s.nz = (oz + dz * s.t) / R; s.ny = 0; const m = Math.hypot(s.nx, s.nz); s.nx /= m; s.nz /= m; }
    else { s.nx = s.nz = 0; s.ny = ny; }
  },

  // ¿está la caja metida en un edificio? margen: lo que se tolera
  dentro(x, y, z, r, h, margen = 0.02) {
    const c = this.celdaDe(x, z);
    if (c < 0) return -1;
    const l = this.rejilla[c], a = r - margen;
    for (let k = 0; k < l.length; k++) {
      const i = l[k];
      if (y + h - margen <= this.y0[i] || y + margen >= this.y1[i] || i >= this.hasta && i < this.finHasta || this.ignora && this.ignora.includes(i)) continue;
      if (this.rad[i]) { const cx = (this.x0[i] + this.x1[i]) / 2, cz = (this.z0[i] + this.z1[i]) / 2; if (Math.hypot(x - cx, z - cz) < this.rad[i] + a) return i; }
      else if (x + a > this.x0[i] && x - a < this.x1[i] && z + a > this.z0[i] && z - a < this.z1[i]) return i;
    }
    return -1;
  },
  // red de seguridad: si algo la ha dejado dentro (un cuerpo móvil que empuja), la saca por el lado más corto
  saca(p, r, h) {
    for (let n = 0; n < 4; n++) {
      const i = this.dentro(p.x, p.y, p.z, r, h, 0.0005);
      if (i < 0) return n > 0;
      if (this.rad[i]) {
        const cx = (this.x0[i] + this.x1[i]) / 2, cz = (this.z0[i] + this.z1[i]) / 2, d = Math.hypot(p.x - cx, p.z - cz) || 1, R = this.rad[i] + r + 0.002;
        if (this.y1[i] - p.y < R - d) p.y = this.y1[i] + 0.001;
        else { p.x = cx + (p.x - cx) / d * R; p.z = cz + (p.z - cz) / d * R; }
        continue;
      }
      const a = p.x - this.x0[i] + r, b = this.x1[i] - p.x + r, c = p.z - this.z0[i] + r, d = this.z1[i] - p.z + r, e = this.y1[i] - p.y;
      const m = Math.min(a, b, c, d, e);
      if (m === e) p.y += e + 0.001; else if (m === a) p.x -= a + 0.001; else if (m === b) p.x += b + 0.001; else if (m === c) p.z -= c + 0.001; else p.z += d + 0.001;
    }
    return true;
  },
  // distancia horizontal a la fachada más cercana que esté a esa altura (hasta max). Deja el punto en «s».
  fachada(x, y, z, max, s) {
    let mejor = max;
    const c = this.celda, L = this.lado, v = ++this.vuelta;
    if (this.ignora) for (const q of this.ignora) this.sello[q] = v;      // cajas que no cuentan (dentro del vagón, H5.4b)
    const a = Math.max(0, Math.floor((x - max - this.ox) / c)), b = Math.min(L - 1, Math.floor((x + max - this.ox) / c));
    const d = Math.max(0, Math.floor((z - max - this.oz) / c)), e = Math.min(L - 1, Math.floor((z + max - this.oz) / c));
    for (let j = d; j <= e; j++) for (let i = a; i <= b; i++) {
      const l = this.rejilla[j * L + i];
      for (let k = 0; k < l.length; k++) {
        const q = l[k];
        if (this.sello[q] === v || this.tipo[q] === 1 || q >= this.hasta && q < this.finHasta) continue;
        this.sello[q] = v;
        if (this.y1[q] < y + 0.5 || this.y0[q] > y + 1.5) continue;
        const px = limita(x, this.x0[q], this.x1[q]), pz = limita(z, this.z0[q], this.z1[q]);
        const D = Math.hypot(x - px, z - pz);
        if (D < mejor) { mejor = D; if (s) { s.x = px; s.z = pz; } }
      }
    }
    return mejor;
  },
};
