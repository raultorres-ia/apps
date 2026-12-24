// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · El Dique, la máquina de 45 m. Solo lógica, a paso fijo; el dibujo está en colosos.js.
// Siempre mira al este. Coordenadas propias: lx hacia la derecha de la máquina (z del mundo), y arriba, lz hacia atrás (−lz es el frente).
'use strict';
const TIPOS = {};           // tipos de fase: los del jefe, los de final.js y los de misiones.js
const _jh = { x: 0, y: 0, z: 0 }, _jr = { x: 0, y: 0, z: 0 }, _jm = { x: 0, y: 0, z: 0 };
const Jefe = {
  activo: false, fase: 0, x: 0, y: 0, z: 0, vx: 0, t: 0, vida: [100, 100, 100], cuerpos: [], brazos: [], tapas: [], muros: [], cerrojos: [], turbina: null, cabina: null,
  estado: '', te: 0, abre: 0, rayas: 0, golpe: 9, turno: 0, espera: 0, hunde: 0, roto: 0, muro: 0, sube: 0, aspira: 0, giroT: 0,
  HOMBRO: 35.5, LARGO: 19, ANCHO: 3.2,                                    // altura del hombro, tramo del brazo y medio lomo

  mundo(lx, y, lz, o) { o.x = this.x - lz; o.y = this.y + y; o.z = this.z + lx; return o; },
  para() {
    if (!this.activo) return; this.activo = false; this.fase = 0; this.aspira = 0;
    Mundo.moviles = Mundo.moviles.filter(m => !m.dique); Mundo.rampas.length = 0; this.cuerpos = []; this.brazos = []; this.tapas = []; this.muros = []; this.cerrojos = []; this.turbina = this.cabina = null;
  },
  _cuerpo(lx, y, lz, hx, alto, hz) { const m = Vida.nuevoMovil(hx, alto, hz, y); m.dique = true; m.lx = lx; m.ly = y; m.lz = lz; m.a = PI / 2; m.c = m.ca = 0; m.s = m.sa = 1; Mundo.moviles.push(m); this._lleva(m, 0); return m; },
  _lleva(m, dt) { Vida._pon(m, this.x - m.lz, this.z + m.lx, PI / 2, dt); m.y = this.y + m.ly; },
  // deja la máquina lista para una fase: 0 presentación, 1 cerrojos, 2 turbina, 3 a la deriva, 4 remate
  prepara(n) {
    this.para(); this.tAupa = this.guia = 0; Object.assign(this, { activo: true, fase: n, x: -560, y: n ? 0 : -50, z: 0, vx: 0, t: 0, estado: 'espera', te: 0, abre: 0, rayas: 0, golpe: 9, turno: 0, espera: 2.4, hunde: 0, roto: n >= 4 ? 1 : n === 3 ? 0.45 : n === 2 ? 0.15 : 0, muro: n === 1 || n === 2 ? 1 : 0, sube: n === 1 || n === 2 ? 1 : 0, aspira: 0 });
    this.vida = [n > 1 ? 0 : 100, n > 2 ? 0 : 100, n > 3 ? 40 : 100];
    for (const s of [-1, 1]) this.cuerpos.push(this._cuerpo(s * 10, 0, 0, 5.6, 18, 8));
    this.cuerpos.push(this._cuerpo(0, 17, 0.5, 13.5, 19.5, 7)); this.cuerpos.push(this._cuerpo(0, 36.5, 1, 3.6, 4.6, 2.8));
    for (const s of [-1, 1]) this.muros.push(this._cuerpo(s * 11, 0, -134, 11, 14, 1.6));
    for (const s of [-1, 1]) this.brazos.push({ s, estado: n ? 'reposo' : 'quieto', t: 0, g: { x: 0, y: 0, z: 0 }, m: { x: 0, y: 0, z: 0 }, d: { x: 0, y: 0, z: 0 }, p: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, z: 0 })), r: { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, a: this.ANCHO, activa: false }, aviso: 0 });
    for (const b of this.brazos) { this._reposo(b, b.g); this._dobla(b); Mundo.rampas.push(b.r); }
    if (n === 1) [[-10, 10, 0], [7, 21, 1.7], [-11.6, 32, 3.1]].forEach(([lx, y, f], i) => {
      const c = Enemigos.nuevo('cerrojo', 0, 0, 0, { quieto: true, jefe: true, i, lx, ly: y, lz: -8.6 }); this.cerrojos.push(c); this._pega(c); const m = this._cuerpo(lx, y - 3.2, -11.4, 3.1, 6.4, 0.5); m.f = f; m.base = lx; m.de = c; m.cae = 0; this.tapas.push(m);
    });
    if (n === 2) { this.turbina = Enemigos.nuevo('turbina', 0, 0, 0, { quieto: true, jefe: true, lx: 0, ly: 27, lz: -7.4, filtro: (d, o) => this.estado !== 'aspira' ? 0 : o.ola || o.rompiente ? 100 : 25 }); this._pega(this.turbina); }
    if (n === 3) { this.cabina = Enemigos.nuevo('cabina', 0, 0, 0, { quieto: true, jefe: true, lx: 0, ly: 39.4, lz: -1, filtro: () => this.abre > 0.5 && this.golpe > 1 ? 90 : 0 }); this._pega(this.cabina); }
  },
  _pega(e) { this.mundo(e.lx, e.ly, e.lz, e.p); e.v.x = this.vx; e.rumbo = PI / 2; },
  _reposo(b, o) { return this.mundo(b.s * 23, 11 + Math.sin(this.t * 0.9 + b.s) * 0.9, -15, o); },
  hombro(b, o) { return this.mundo(b.s * 16.5, this.HOMBRO, -2, o); },
  // tres tramos rígidos entre el hombro y el puño, con el codo hacia arriba
  _dobla(b) {
    const P = b.p, L = this.LARGO, h = this.hombro(b, P[0]), g = b.g, dx = g.x - h.x, dy = g.y - h.y, dz = g.z - h.z, D = Math.hypot(dx, dy, dz) || 1, f = Math.sqrt(Math.max(0, 1 - Math.min(1, D / (3 * L)) ** 2)) * L * 1.1;
    for (const i of [1, 2]) { P[i].x = h.x + dx * i / 3 - (i === 1 ? 0.2 * f : 0); P[i].y = h.y + dy * i / 3 + f; P[i].z = h.z + dz * i / 3 + b.s * f * 0.3; } P[3].x = g.x; P[3].y = g.y; P[3].z = g.z;
    for (let n = 0; n < 4; n++) { for (let i = 2; i >= 1; i--) this._tira(P[i + 1], P[i], L); for (let i = 0; i < 2; i++) this._tira(P[i], P[i + 1], L); }
  },
  _tira(a, b, L) { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, k = L / (Math.hypot(x, y, z) || 1); b.x = a.x + x * k; b.y = a.y + y * k; b.z = a.z + z * k; },
  // dónde puede caer el puño: en el suelo, con el brazo extendido
  _alcanza(b, x, z, o) {
    const h = this.hombro(b, _jh), R = Math.sqrt(9 * this.LARGO * this.LARGO - this.HOMBRO * this.HOMBRO) - 0.3, dx = Math.max(x - h.x, 14), dz = limita(z - h.z, -dx * 0.75, dx * 0.75), m = Math.hypot(dx, dz), k = R / m;
    o.x = h.x + dx * k; o.z = limita(h.z + dz * k, -30, 30); o.y = 0.2; return o;
  },

  // ¿está a punto de darle? (para la contracorriente justa)
  amenaza() { const j = Jugador.p; for (const b of this.brazos) if (b.estado === 'apunta' && b.aviso > 0.75 && Math.hypot(b.m.x - j.x, b.m.z - j.z) < 8.5 && j.y < 6) return b; return null; },
  // detrás de la máquina no pasa nada: se avisa y se señala el frente
  detras() { return Jugador.p.x < this.x + 4; },
  clavado() { for (const b of this.brazos) if (b.estado === 'clavado') return b; return null; },

  paso(dt) {
    const j = Jugador, p = j.p, ay = Misiones.ayuda; this.t += dt; this.te += dt; this.golpe += dt; this.giroT += dt * (this.estado === 'aspira' ? 9 : this.abre > 0.1 ? 4 : 0.6);
    // anda sobre orugas
    const anda = this.fase === 3 && this.x < -352 && !this.clavado() && this.golpe > 2; this.vx = tiende(this.vx, anda ? 3.2 : 0, 0.5, dt); this.x += this.vx * dt;
    this.sube = tiende(this.sube, this.muro, 0.5, dt); for (const m of this.muros) { m.ly = -15 * (1 - this.sube); m.lz = this.x + 426; }
    for (const m of this.cuerpos) this._lleva(m, dt); for (const m of this.muros) this._lleva(m, dt);
    for (const m of this.tapas) { if (!m.de.vivo) { m.cae += 22 * dt; m.ly = Math.max(-60, m.ly - m.cae * dt); } else m.lx = m.base + Math.sin(this.t * TAU / (ay ? 5.6 : 4.4) + m.f) * 6.2; this._lleva(m, dt); }
    for (const c of this.cerrojos) if (c.vivo) this._pega(c); if (this.turbina && this.turbina.vivo) this._pega(this.turbina); if (this.cabina && this.cabina.vivo) this._pega(this.cabina);
    if (this.cerrojos.some(c => c.vivo && c.zozobra) || this.turbina?.vivo && this.turbina.zozobra || this.cabina?.vivo && this.cabina.zozobra) {
      this.te -= dt; return;
    }
    for (const b of this.brazos) this._brazo(b, dt, ay);
    if (this.fase >= 1 && this.fase <= 3) this._ataca(dt, ay);
    if (this.fase === 1) this.vida[0] = this.cerrojos.reduce((s, c) => s + (c.vivo ? c.vida / c.C.vida : 0), 0) / 3 * 100;
    if (this.fase === 2) this._succion(dt, ay);
    if (this.fase === 3) { this.abre = haciaValor(this.abre, this.clavado() && this.golpe > 1.2 ? 1 : 0, dt * 2.2); this.vida[2] = Math.max(0, this.cabina.vida) / 180 * 60 + 40; }
    if (this.fase === 4) { this.abre = 1; if (!this.hunde) this.y = tiende(this.y, -3.5, 0.8, dt); this.vida[2] = this.hunde ? 0 : 40; }
    // quien va subida al brazo se mueve con él
    if (j.modo === 'suelo' && Mundo.enRampa && this.vx) { p.x += this.vx * dt; j.pa.x += this.vx * dt; }
  },
  // qué brazo pega y cuándo
  _ataca(dt, ay) {
    this.espera -= dt; if (this.espera > 0 || !Combate.enPie() || this.estado === 'aspira' || this.estado === 'abre') return;
    if (this.brazos.some(b => b.estado !== 'reposo')) return;
    const p = Jugador.p; if (p.x < this.x - 6 || Math.hypot(p.x - this.x, p.z) > 130) { this.espera = 1; return; }
    const b = this.brazos[this.turno++ % 2]; b.estado = 'apunta'; b.t = 0; this._alcanza(b, p.x, p.z, b.m); Eventos.emite('dique', 'apunta', b);
    this.espera = (this.fase === 3 ? 2.2 : 3.4) + ay * 0.8;
  },
  _brazo(b, dt, ay) {
    b.t += dt; const g = b.g, r = this._reposo(b, _jr), j = Jugador, p = j.p, AV = 1.15 + ay * 0.2, K = this.fase === 3 ? 7.5 + ay * 2 : 2.4;
    const va = (x, y, z, tau) => { g.x = tiende(g.x, x, tau, dt); g.y = tiende(g.y, y, tau, dt); g.z = tiende(g.z, z, tau, dt); };
    b.r.activa = false; b.aviso = 0;
    if (b.estado === 'apunta') {                              // levanta el puño y lo apunta; el último medio segundo ya no corrige
      b.aviso = Math.min(1, b.t / AV); if (b.aviso < 0.55) { this._alcanza(b, p.x + j.v.x * 0.35, p.z + j.v.z * 0.35, _jm); b.m.x = tiende(b.m.x, _jm.x, 0.12, dt); b.m.z = tiende(b.m.z, _jm.z, 0.12, dt); this._alcanza(b, b.m.x, b.m.z, b.m); }
      va(mezcla(b.m.x, this.x, 0.25), 44, b.m.z, 0.24); if (b.aviso >= 1) { b.estado = 'cae'; b.t = 0; Object.assign(b.d, g); }
    } else if (b.estado === 'cae') {
      const k = Math.min(1, b.t / 0.2), q = k * k; g.x = mezcla(b.d.x, b.m.x, q); g.y = mezcla(b.d.y, b.m.y, q); g.z = mezcla(b.d.z, b.m.z, q);
      if (k >= 1) { b.estado = 'clavado'; b.t = 0; Eventos.emite('dique', 'puño', b); if (Math.hypot(p.x - b.m.x, p.z - b.m.z) < 7.5 && p.y < 5) Combate.hiere(20, b.m.x - 2, b.m.z, null); }
    } else if (b.estado === 'clavado') {
      b.m.x += this.vx * dt; g.x = b.m.x; g.y = b.m.y; g.z = b.m.z; const h = this.hombro(b, _jh), q = b.r; q.activa = true; q.x0 = g.x; q.y0 = 0; q.z0 = g.z; q.x1 = h.x; q.y1 = h.y + 1; q.z1 = h.z;
      const encima = j.modo === 'suelo' && Mundo.enRampa === q;
      // el lomo es estrecho y se llega corriendo: al llegar al puño la aúpa y, mientras sube, la lleva por el centro
      const ux = q.x1 - q.x0, uz = q.z1 - q.z0, U = Math.hypot(ux, uz) || 1, sx = ux / U, sz = uz / U, l = -(p.x - q.x0) * sz + (p.z - q.z0) * sx, va2 = j.v.x * sx + j.v.z * sz;
      if (this.guia > 0) { this.guia -= dt; Camara.giro = haciaAngulo(Camara.giro, Math.atan2(sx, -sz), 6 * dt); if (j.modo === 'aire') { j.v.x = sx * 13 + l * sz * 2.6; j.v.z = sz * 13 - l * sx * 2.6; } }
      if (encima) { const k = 1 - Math.exp(-dt / 0.16); p.x += l * sz * k; p.z -= l * sx * k; if (va2 > 0) { const lv = -j.v.x * sz + j.v.z * sx, f = 1 - Math.exp(-dt / 0.08); j.v.x += lv * sz * f; j.v.z -= lv * sx * f; } }
      else if (j.modo === 'suelo' && b.t > 0.35 && this.t > (this.tAupa || 0) && p.y < 3 && j.velH() > 2 && Math.hypot(p.x - q.x0, p.z - q.z0) < 5.5) { this.tAupa = this.t + 1.6; this.guia = 0.7; j._despega(); j.v.x = sx * 13 + l * sz * 2.6; j.v.z = sz * 13 - l * sx * 2.6; j.v.y = 15; j.tSalto = 9; Eventos.emite('remonta', j); }
      if (b.t > K + (encima ? 3 : 0) || this.golpe < 0.6 && b.t > 0.5) { b.estado = 'sube'; b.t = 0; q.activa = false; if (encima) { j._despega(); j.v.y = 12; } Eventos.emite('dique', 'suelta', b); }
    } else if (b.estado === 'sube') { va(r.x, r.y + 8, r.z, 0.45); if (b.t > 1) { b.estado = 'reposo'; b.t = 0; } }
    else if (b.estado === 'quieto') { g.x = r.x; g.y = r.y; g.z = r.z; } else va(r.x, r.y, r.z, 0.5);
    this._dobla(b);
  },
  // fase 2: abre el pecho, aspira, descansa y suelta dos Rayas
  _succion(dt, ay) {
    const j = Jugador, p = j.p, v = j.v, T = this.turbina, e = this.estado, pasa = s => { this.estado = s; this.te = 0; Eventos.emite('dique', s, this); }; this.aspira = tiende(this.aspira, e === 'aspira' ? 1 : 0, 0.25, dt); this.vida[1] = Math.max(0, T.vida) / 3;
    if (e === 'espera') { this.abre = haciaValor(this.abre, 0, dt * 1.5); if (this.te > (this.rayas ? 8 : 2.5) || this.rayas && Enemigos.vivos() === 0 && this.te > 2.5) pasa('abre'); }
    else if (e === 'abre') { this.abre = haciaValor(this.abre, 1, dt); if (this.te > 1.2) { this.antes = T.vida; pasa('aspira'); } }
    else if (e === 'aspira') {
      const x = T.p.x - p.x, y = T.p.y - p.y - 0.9, z = T.p.z - p.z, d = Math.hypot(x, y, z) || 1;
      if (this.antes - T.vida >= 100 || T.vida <= 0) { pasa('cierra'); return; }
      if (d < 110 && x < 0 && Combate.enPie()) {
        if (j.modo === 'ola') { if (d < 70) Combate.arrolla(j, T); }                                            // la corriente coge la ola
        else if (j.modo === 'suelo' && !j.sobre && this.te > 0.5) { j._despega(); v.y = 8; j.tSalto = 9; Eventos.emite('dique', 'levanta', this); }
        else if (j.modo === 'aire' || j.modo === 'bruma') { const f = 30 * (1 - 0.4 * d / 110); v.x += x / d * f * dt; v.y += (y / d * f + 19) * dt; v.z += z / d * f * dt; const h = j.vel(); if (h > 27) { v.x *= 27 / h; v.y *= 27 / h; v.z *= 27 / h; } }
        if (d < 7.5 && (j.modo === 'aire' || j.modo === 'bruma' || j.modo === 'pared') && Combate.tGolpe > 0.35) { if (j.modo === 'bruma') Eventos.emite('brumaFin', j); j.modo = 'aire'; Combate.hiere(14, T.p.x, T.p.z, null); v.x = 40; v.y = 16; v.z = z > 0 ? -5 : 5; j.tAire = 0.1; Eventos.emite('dique', 'escupe', this); pasa('cierra'); return; }
      }
      if (this.te > 6 + ay) pasa('cierra');
    } else if (e === 'cierra') { this.abre = haciaValor(this.abre, 0, dt * 0.7); if (this.te > 1.6) { if (T.vivo && Enemigos.vivos() < 2) for (const s of [-1, 1]) if (ay < 2 || s > 0) Enemigos.nuevo('raya', this.x - 4, 46, s * 12, { sig: 1.8 }); this.rayas++; pasa('espera'); } }
  },
};

// ---- fases de la misión 6
Object.assign(TIPOS, {
  cerrojos: {
    empieza(F, d, M) { Jefe.prepara(1); M.pon(0, 0, 0); d.n = 3; },
    paso(F, d, M) {
      const J = Jugador.p; let n = 0, m = 1e9; for (const c of Jefe.cerrojos) if (c.vivo) { n++; const q = Math.hypot(c.p.x - J.x, c.p.y - J.y, c.p.z - J.z); if (q < m) { m = q; Object.assign(M.sitio, c.p); } }
      if (n < d.n) { d.n = n; Eventos.emite('dique', 'cerrojo', Jefe); if (n) M._pinta(n === 1 ? 'Rompe el último cerrojo' : 'Rompe los cerrojos rojos: quedan ' + n); } return n === 0;
    },
  },
  succion: {
    empieza(F, d, M) { Jefe.prepara(2); M.pon(0, 0, 0); },
    paso(F, d, M) {
      const at = Jefe.detras(), e = at ? 'detras' : Jefe.estado; if (at) { M.sitio.x = Jefe.x + 45; M.sitio.y = 1; M.sitio.z = 0; } else Object.assign(M.sitio, Jefe.turbina.p);
      if (e !== d.e) { d.e = e; M.leccion = e === 'aspira' ? 'Mantén|[salto]|para abrir una ola y la corriente te lanza' : ''; M.fija = e === 'aspira'; M._pinta(at ? 'Ponte delante del Dique' : e === 'aspira' ? '¡Ahora! Abre una ola contra la turbina' : e === 'abre' ? 'El Dique abre el pecho: va a aspirar' : 'Aguanta hasta que abra el pecho'); }
      return !Jefe.turbina.vivo;
    },
  },
  deriva: {
    empieza(F, d, M) { Jefe.prepara(3); OlaCero.asoma(); M.pon(0, 0, 0); },
    paso(F, d, M) {
      const b = Jefe.clavado(), j = Jugador, J = j.p, c = Jefe.cabina; if (b && J.y < 12 && Math.hypot(J.x - b.r.x0, J.z - b.r.z0) > 5) { M.sitio.x = b.r.x0; M.sitio.y = 1; M.sitio.z = b.r.z0; } else if (Jefe.detras() && !b) { M.sitio.x = Jefe.x + 34; M.sitio.y = 1; M.sitio.z = 0; } else Object.assign(M.sitio, c.p);
      const q = b ? 1 : Jefe.detras() && J.y < 30 ? 2 : 0; if (q !== d.q) { d.q = q; M._pinta(q === 2 ? 'Ponte delante del Dique' : q ? 'El brazo se ha clavado: sube por él hasta la cabina' : 'Esquiva el brazo hasta que se clave'); }
      if (c.vida < (d.v === undefined ? 180 : d.v)) { d.v = c.vida; Jefe.golpe = 0; if (c.vivo) { j.modo = 'aire'; j.v.x = 26; j.v.y = 17; j.v.z = J.z < 0 ? -6 : 6; j.tAire = 0.1; Combate.objetivo = null; } Eventos.emite('dique', 'sacude', Jefe); }
      return !c.vivo;
    },
  },
  remate: {
    empieza(F, d, M) { const x = Jefe.activo && Jefe.fase === 3 ? Jefe.x : -420; Jefe.prepara(4); Jefe.x = x; OlaCero.asoma(); M.regalo = M.fija = true; M.pon(x, 24, 0); },
    paso(F, d, M) { const p = Jugador.p; M.sitio.x = Jefe.x; if (Jugador.modo === 'rompiente' && Math.hypot(p.x - Jefe.x, p.z) < 18) { Jefe.hunde = 0.01; Eventos.emite('dique', 'revienta', Jefe); return true; } return false; },
  },
});
